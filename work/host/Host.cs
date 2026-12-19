using System;
using System.Collections.Generic;
using System.Device.Location;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
using FormsTimer = System.Windows.Forms.Timer;

[assembly: System.Reflection.AssemblyTitle("苔灯日和")]
[assembly: System.Reflection.AssemblyProduct("苔灯日和")]

namespace Mosslight
{
    static class Program
    {
        public const string Title = "苔灯日和";
        public static readonly string Root = AppDomain.CurrentDomain.BaseDirectory;
        public static readonly string Data = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Mosslight");
        public static readonly string[] Args = Environment.GetCommandLineArgs();
        public static readonly bool Test = Args.Contains("--test");
        public static readonly bool Mock = Test && Args.Contains("--mock");
        public static readonly bool Offscreen = Mock || (Test && Args.Contains("--offscreen"));
        public static readonly string Profile = Test
            ? Path.Combine(Path.GetTempPath(), "Mosslight-test-" + Guid.NewGuid().ToString("N")) : Path.Combine(Data, "WebView2");
        public static readonly string LogFile = Test ? Path.Combine(Root, "host-test.log") : Path.Combine(Data, "host.log");
        public static EventWaitHandle Wake;
        public static int Option(string name)
        {
            var s = Args.FirstOrDefault(arg => arg.StartsWith("--" + name + "=", StringComparison.Ordinal));
            int n;
            return s != null && Int32.TryParse(s.Substring(name.Length + 3), out n) && n > 0 && n <= 3600 ? n : 0;
        }
        public static void Log(string message)
        {
            try
            {
                File.AppendAllText(LogFile, DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss.fff") + " " + message + Environment.NewLine);
            }
            catch { }
        }
        public static void Error(string message)
        {
            Log(message);
            if (!Test) MessageBox.Show(message, Title, MessageBoxButtons.OK, MessageBoxIcon.Information);
        }
        [STAThread]
        static void Main()
        {
            bool first;
            using (var gate = new Mutex(false, Test ? null : @"Local\Mosslight.App.v1", out first))
            using (Wake = new EventWaitHandle(false, EventResetMode.AutoReset, Test ? null : @"Local\Mosslight.Show.v1"))
            {
                if (!first && !Test) { Wake.Set(); return; }
                try
                {
                    if (!Test) Directory.CreateDirectory(Data);
                    if (File.Exists(LogFile) && (Test || new FileInfo(LogFile).Length > 524288))
                        File.WriteAllText(LogFile, "");
                    if (!File.Exists(Path.Combine(Root, "app", "index.html")))
                    {
                        Error("没有找到 app 文件夹。请先完整解压苔灯日和，再从解压后的目录启动。");
                        return;
                    }
                    Log(Test ? "test start" : "start");
                    Application.EnableVisualStyles();
                    Application.SetCompatibleTextRenderingDefault(false);
                    Application.ThreadException += delegate(object sender, ThreadExceptionEventArgs e)
                    { Log("UI exception " + e.Exception); };
                    using (var main = new TownWindow()) Application.Run(main);
                    Log("closed");
                }
                catch (Exception ex) { Error("苔灯日和无法启动。\n" + ex.Message); Log(ex.ToString()); }
                finally { if (Test) ClearTestProfile(); }
            }
        }
        static void ClearTestProfile()
        {
            string path = Path.GetFullPath(Profile);
            string parent = Path.GetFullPath(Path.GetTempPath()).TrimEnd('\\');
            if (!String.Equals(Path.GetDirectoryName(path), parent, StringComparison.OrdinalIgnoreCase)
                || !Path.GetFileName(path).StartsWith("Mosslight-test-", StringComparison.Ordinal)) return;
            for (int i = 0; i < 24 && Directory.Exists(path); ++i)
            {
                Application.DoEvents();
                Thread.Sleep(120);
                try
                {
                    if ((File.GetAttributes(path) & FileAttributes.ReparsePoint) == 0)
                        Directory.Delete(path, true);
                    return;
                }
                catch (IOException) { }
                catch (UnauthorizedAccessException) { }
            }
        }
    }
    // Keep the last valid snapshot if writing a new one is interrupted.
    sealed class StateFile
    {
        readonly string state, backup;
        readonly JavaScriptSerializer parser = new JavaScriptSerializer { MaxJsonLength = 8388608, RecursionLimit = 96 };
        bool badPrimary;
        public StateFile(string directory)
        {
            state = Path.Combine(directory, "state.json");
            backup = Path.Combine(directory, "state.bak.json");
        }
        public string Read()
        {
            badPrimary = false;
            foreach (string file in new [] { state, backup })
            {
                if (!File.Exists(file)) continue;
                try
                {
                    string data = File.ReadAllText(file, new UTF8Encoding(false, true));
                    if (parser.DeserializeObject(data) is Dictionary<string, object>) return data;
                }
                catch (Exception) { }
                if (file == state) badPrimary = true;
            }
            return null;
        }
        public void Write(string data)
        {
            if (String.IsNullOrWhiteSpace(data) || data.Length > 4000000
                || !(parser.DeserializeObject(data) is Dictionary<string, object>))
                throw new InvalidDataException("存档格式不正确。");
            string pending = state + ".tmp";
            File.WriteAllText(pending, data, new UTF8Encoding(false, true));
            if (File.Exists(state)) File.Replace(pending, state, badPrimary ? null : backup, true);
            else File.Move(pending, state);
            badPrimary = false;
        }
    }
    sealed class TownWindow : Form
    {
        sealed class MockDesktop : Form
        {
            protected override bool ShowWithoutActivation { get { return true; } }
            protected override CreateParams CreateParams
            {
                get { var p = base.CreateParams; p.ExStyle |= 0x08000000; return p; }
            }
        }
        const int MaxPostcard = 24 * 1024 * 1024; // Base64 characters
        readonly JavaScriptSerializer json = new JavaScriptSerializer { MaxJsonLength = MaxPostcard + 1024, RecursionLimit = 96 };
        readonly WebView2 web = new WebView2();
        readonly NotifyIcon tray = new NotifyIcon();
        readonly ContextMenuStrip menu = new ContextMenuStrip();
        readonly ToolStripItem attach;
        readonly FormsTimer timer = new FormsTimer { Interval = 600 };
        readonly FormsTimer finish = new FormsTimer { Interval = 3000 };
        readonly StateFile snapshot = new StateFile(Program.Data);
        readonly bool capturing = Program.Test && Program.Option("capture") > 0;
        bool saveFailed;
        bool ready, closing, final, waitingGeo, launchDesktop;
        bool hidden, previouslyCovered;
        DesktopSurface surface;
        DesktopClicks clicks;
        Form mock;
        public TownWindow()
        {
            Text = Program.Title;
            Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
            BackColor = Color.FromArgb(240, 237, 212);
            StartPosition = FormStartPosition.Manual;
            AutoScaleMode = AutoScaleMode.None;
            var area = Screen.PrimaryScreen.WorkingArea;
            double scale;
            using (Graphics graphics = Graphics.FromHwnd(IntPtr.Zero)) scale = graphics.DpiX / 96.0;
            ClientSize = new Size(Math.Min((int)(1280*scale), (int)(area.Width*.91)),
                Math.Min((int)(760*scale), (int)(area.Height*.88)));
            MinimumSize = new Size(Math.Min(680, area.Width), Math.Min(440, area.Height));
            Location = Program.Offscreen ? new Point(-12000, -12000)
                : new Point(area.Left + (area.Width - Width)/2, area.Top + (area.Height - Height)/2);
            ShowInTaskbar = !Program.Offscreen;
            web.Dock = DockStyle.Fill;
            web.DefaultBackgroundColor = BackColor;
            Controls.Add(web);
            tray.Icon = Icon;
            tray.Text = Program.Title;
            menu.Items.Add("打开" + Program.Title, null, delegate { Restore(); });
            attach = menu.Items.Add("设为桌面背景", null, delegate { EnterDesktop(); });
            attach.Enabled = false;
            menu.Items.Add(new ToolStripSeparator());
            menu.Items.Add("选择主角", null, delegate { Command("animals"); });
            menu.Items.Add("约朋友见面", null, delegate { Command("invite"); });
            menu.Items.Add("调整小镇时间", null, delegate { Command("time"); });
            menu.Items.Add("切换小镇季节", null, delegate { Command("season"); });
            menu.Items.Add("随机换主角", null, delegate { Command("random"); });
            menu.Items.Add("小镇设置", null, delegate { Restore(); Command("settings"); });
            menu.Items.Add(new ToolStripSeparator());
            menu.Items.Add("保存并退出", null, delegate { Close(); });
            tray.ContextMenuStrip = menu;
            tray.MouseDoubleClick += delegate(object sender, MouseEventArgs e) { if (e.Button == MouseButtons.Left) Restore(); };
            tray.Visible = !Program.Offscreen;
            launchDesktop = Program.Mock || Program.Args.Contains("--desktop");
            timer.Tick += Tick;
            finish.Tick += delegate { finish.Stop(); CompleteClose(false); };
            timer.Start();
        }
        protected override bool ShowWithoutActivation { get { return Program.Offscreen; } }
        protected override async void OnShown(EventArgs args)
        {
            base.OnShown(args);
            if (Program.Test)
            {
                Later(Program.Option("seconds"), Close);
                Later(Program.Option("capture"), CapturePreview);
                Later(Program.Option("restore"), Restore);
            }
            try
            {
                var options = new CoreWebView2EnvironmentOptions();
                options.AdditionalBrowserArguments = "--disable-features=CalculateNativeWinOcclusion --autoplay-policy=no-user-gesture-required";
                var env = await CoreWebView2Environment.CreateAsync(null, Program.Profile, options);
                if (IsDisposed) return;
                await web.EnsureCoreWebView2Async(env);
                if (IsDisposed) return;
                var core = web.CoreWebView2;
                core.SetVirtualHostNameToFolderMapping("moss.local", Path.Combine(Program.Root, "app"), CoreWebView2HostResourceAccessKind.DenyCors);
                core.Settings.AreDefaultContextMenusEnabled = false;
                core.Settings.AreDevToolsEnabled = Program.Test;
                core.Settings.IsStatusBarEnabled = false;
                core.Settings.IsZoomControlEnabled = false;
                core.Settings.IsPinchZoomEnabled = false;
                core.Settings.AreBrowserAcceleratorKeysEnabled = false;
                core.Settings.IsSwipeNavigationEnabled = false;
                core.Settings.IsWebMessageEnabled = true;
                core.NewWindowRequested += delegate(object o, CoreWebView2NewWindowRequestedEventArgs e)
                {
                    e.Handled = true;
                    if (e.IsUserInitiated && IsLocal(core.Source)) OpenCredit(e.Uri);
                };
                core.NavigationStarting += delegate(object o, CoreWebView2NavigationStartingEventArgs e)
                {
                    if (IsLocal(e.Uri)) return;
                    e.Cancel = true;
                    if (e.IsUserInitiated && IsLocal(core.Source)) OpenCredit(e.Uri);
                };
                core.NavigationCompleted += delegate(object o, CoreWebView2NavigationCompletedEventArgs e)
                { Program.Log("navigation " + (e.IsSuccess ? "ok" : e.WebErrorStatus.ToString())); };
                core.DownloadStarting += delegate(object o, CoreWebView2DownloadStartingEventArgs e) { e.Cancel = true; };
                core.PermissionRequested += delegate(object o, CoreWebView2PermissionRequestedEventArgs e)
                { e.State = CoreWebView2PermissionState.Deny; };
                core.WebMessageReceived += OnMessage;
                core.ProcessFailed += delegate(object o, CoreWebView2ProcessFailedEventArgs e)
                {
                    Program.Log("webview " + e.ProcessFailedKind);
                    if (e.ProcessFailedKind == CoreWebView2ProcessFailedKind.RenderProcessExited && !closing)
                    {
                        ready = false;
                        if (clicks != null) clicks.SetInteractive(false);
                        core.Reload();
                    }
                    if (e.ProcessFailedKind == CoreWebView2ProcessFailedKind.BrowserProcessExited && !closing)
                    {
                        ready = false;
                        if (clicks != null) clicks.SetInteractive(false);
                        Program.Error("小镇的绘图进程意外退出。重新打开后会恢复最近一次存档。");
                        Close();
                    }
                };
                if (Program.Test)
                {
                    await core.AddScriptToExecuteOnDocumentCreatedAsync(
                        "addEventListener('error',e=>chrome.webview.postMessage({type:'js-error',data:String(e.message)+' @'+e.lineno}));" +
                        "addEventListener('unhandledrejection',e=>chrome.webview.postMessage({type:'js-error',data:String(e.reason)}));");
                }
                if (!IsDisposed) core.Navigate("https://moss.local/index.html?v=" + typeof(TownWindow).Assembly.GetName().Version.ToString(3));
            }
            catch (Exception ex)
            {
                if (IsDisposed || closing) return;
                Program.Log(ex.ToString());
                Program.Error("无法打开画面，请检查 Microsoft Edge WebView2 运行时是否已安装。\n" + ex.Message);
                Close();
            }
        }
        static bool IsLocal(string address)
        {
            Uri uri;
            return Uri.TryCreate(address, UriKind.Absolute, out uri) && uri.Scheme == "https" && uri.Host == "moss.local"
                && uri.IsDefaultPort && uri.AbsolutePath == "/index.html";
        }
        static void OpenCredit(string uri)
        {
            if (uri != "https://open-meteo.com/" && uri != "https://creativecommons.org/licenses/by/4.0/") return;
            if (Program.Test) { Program.Log("credit " + uri); return; }
            try { Process.Start(new ProcessStartInfo(uri) { UseShellExecute = true }); }
            catch (Exception ex) { Program.Log("external browser " + ex.GetType().Name); }
        }
        void OnMessage(object sender, CoreWebView2WebMessageReceivedEventArgs e)
        {
            if (!IsLocal(e.Source) || IsDisposed) return;
            try
            {
                string message = e.WebMessageAsJson;
                if (message.Length > json.MaxJsonLength)
                {
                    Send(new {type="postcard-result", ok=false, filename=""});
                    return;
                }
                var item = json.Deserialize<Dictionary<string, object>>(message);
                object t, data, id;
                if (item == null || !item.TryGetValue("type", out t)) return;
                item.TryGetValue("data", out data);
                item.TryGetValue("requestId", out id);
                switch (t as string)
                {
                    case "ready":
                        ready = true;
                        Program.Log("ready");
                        Send(new {type="load", data=Program.Test ? null : snapshot.Read()});
                        SendMode();
                        if (launchDesktop)
                        {
                            launchDesktop = false;
                            BeginInvoke(new Action(EnterDesktop));
                        }
                        break;
                    case "save":
                        bool written = data is string && SaveState((string)data);
                        if (closing && !final) CompleteClose(written);
                        break;
                    case "postcard": SavePostcard(data as string); break;
                    case "geo": Locate(id is int ? id : null); break;
                    case "interaction":
                        if (clicks != null && ready && !closing && data is bool)
                            clicks.SetInteractive((bool)data, delegate {
                                Program.Log("desktop gesture unavailable");
                                Send(new {type="interaction-failed"});
                                tray.ShowBalloonTip(4000, Program.Title, "暂时无法接管桌面拖动。请在窗口里移动镜头。", ToolTipIcon.Info);
                            });
                        break;
                    case "desktop": BeginInvoke(new Action(EnterDesktop)); break;
                    case "window": BeginInvoke(new Action(Restore)); break;
                    case "quit": BeginInvoke(new Action(Close)); break;
                    case "js-error": if (Program.Test) Program.Log("JS " + data); break;
                }
            }
            catch (Exception ex) { Program.Log("message error " + ex.Message); }
        }
        void Send(object value)
        {
            if (!ready || IsDisposed || web.IsDisposed) return;
            try { web.CoreWebView2.PostWebMessageAsJson(json.Serialize(value)); }
            catch (Exception ex) { Program.Log("send " + ex.Message); }
        }
        void Command(string name) { Send(new {type="command", command=name}); }
        void SendMode()
        {
            if (clicks != null) { clicks.SetInteractive(false); clicks.Cancel(); }
            attach.Enabled = ready && surface == null;
            Send(new {type="mode", desktop=surface != null});
            previouslyCovered = false;
            ReportVisibility(false, true);
            if (Program.Test) Program.Log("mode=" + (surface == null ? "window" : "desktop") + " web=" + web.ClientSize);
        }
        void ReportVisibility(bool covered, bool force)
        {
            // Require two positive samples before slowing down, wake on the first clear one.
            bool next = covered && previouslyCovered;
            previouslyCovered = covered;
            if (next == hidden && !force) return;
            hidden = next;
            if (hidden && clicks != null) clicks.Cancel();
            Send(new {type="visibility", hidden=next});
            if (Program.Test) Program.Log("visibility hidden=" + next);
        }
        void CompleteClose(bool written)
        {
            finish.Stop();
            if (written || Program.Test) { final = true; BeginInvoke(new Action(Close)); return; }
            // Keep dialogs outside WebView2 callbacks. Never intercept Windows session end.
            closing = false;
            BeginInvoke(new Action(delegate {
                if (IsDisposed || closing) return;
                Restore();
                if (MessageBox.Show(this, "没有确认最新进度已写入存档。仍要退出吗？\n选择“否”会留在小镇并自动重试。",
                    Program.Title, MessageBoxButtons.YesNo, MessageBoxIcon.Warning, MessageBoxDefaultButton.Button2)
                    == DialogResult.Yes) { final = true; Close(); }
            }));
        }
        bool SaveState(string data)
        {
            if (Program.Test) { Program.Log("test save " + data.Length + " chars"); return true; }
            try
            {
                snapshot.Write(data);
                if (saveFailed) { saveFailed = false; Send(new {type="save-ok"}); }
                return true;
            }
            catch (Exception ex)
            {
                Program.Log("state save " + ex.GetType().Name);
                saveFailed = true;
                Send(new {type="save-error"});
                return false;
            }
        }
        void SavePostcard(string data)
        {
            string filename = "";
            try
            {
                const string prefix = "data:image/png;base64,";
                if (data == null || data.Length > MaxPostcard + prefix.Length ||
                    !data.StartsWith(prefix, StringComparison.Ordinal)) throw new InvalidDataException();
                byte[] bytes = Convert.FromBase64String(data.Substring(prefix.Length));
                byte[] signature = {137,80,78,71,13,10,26,10};
                if (bytes.Length < 57 || !bytes.Take(8).SequenceEqual(signature) ||
                    Encoding.ASCII.GetString(bytes, 12, 4) != "IHDR" ||
                    Encoding.ASCII.GetString(bytes, bytes.Length - 8, 4) != "IEND")
                    throw new InvalidDataException();
                string root = Program.Test ? Program.Root :
                    Environment.GetFolderPath(Environment.SpecialFolder.MyPictures, Environment.SpecialFolderOption.Create);
                if (String.IsNullOrEmpty(root)) throw new DirectoryNotFoundException();
                var folder = Directory.CreateDirectory(Path.Combine(root, Program.Test ? "postcards-test" : Program.Title));
                if ((folder.Attributes & FileAttributes.ReparsePoint) != 0) throw new IOException();
                string name = Program.Title + "-" + DateTime.Now.ToString("yyyyMMdd-HHmmss-fff") +
                    "-" + Guid.NewGuid().ToString("N").Substring(0, 6) + ".png";
                using (var file = new FileStream(Path.Combine(folder.FullName, name), FileMode.CreateNew, FileAccess.Write))
                    file.Write(bytes, 0, bytes.Length);
                filename = name;
            }
            catch (Exception ex) { Program.Log("postcard " + ex.GetType().Name); }
            Send(new {type="postcard-result", ok=filename.Length != 0, filename=filename});
        }
        async void Locate(object id)
        {
            if (waitingGeo) { Send(new {type="geo", requestId=id, error=true}); return; }
            waitingGeo = true;
            GeoCoordinate coord = null;
            try
            {
                coord = await Task.Run(delegate
                {
                    using (var watcher = new GeoCoordinateWatcher(GeoPositionAccuracy.Default))
                    {
                        if (!watcher.TryStart(true, TimeSpan.FromSeconds(3.5))) return null;
                        for (int i = 0; i < 10 && watcher.Position.Location.IsUnknown; ++i) Thread.Sleep(100);
                        return watcher.Position.Location;
                    }
                });
            }
            catch (Exception ex) { Program.Log("location " + ex.GetType().Name); }
            finally { waitingGeo = false; }
            if (coord == null || coord.IsUnknown) Send(new {type="geo", requestId=id, error=true});
            else Send(new {type="geo", requestId=id, lat=coord.Latitude, lon=coord.Longitude});
            if (Program.Test) Program.Log("geo " + (coord == null || coord.IsUnknown ? "unavailable" : "ok"));
        }
        void EnterDesktop()
        {
            if (!ready || surface != null || closing) return;
            try
            {
                if (Program.Mock)
                {
                    mock = new MockDesktop { ShowInTaskbar=false, StartPosition=FormStartPosition.Manual,
                        Location=new Point(-10000, -10000), ClientSize=new Size(960, 540) };
                    mock.Controls.Add(new Panel { Size=new Size(1, 1) });
                    mock.Show();
                }
                surface = new DesktopSurface(mock == null ? IntPtr.Zero : mock.Handle);
                surface.Attach();
                web.Parent = surface;
                if (!Program.Mock) clicks = new DesktopClicks(Handle, surface, DesktopScale, Send, delegate {
                    // An accepted desktop press can precede the next visibility sample.
                    if (hidden) ReportVisibility(false, false);
                });
                Hide();
                SendMode();
            }
            catch (Exception ex)
            {
                Program.Log("attach " + ex);
                Restore();
                Program.Error("无法嵌入桌面，已恢复窗口模式。\n" + ex.Message);
            }
        }
        double DesktopScale()
        {
            double dpi = Math.Max(1, (int)Native.GetDpiForWindow(web.Handle)) * web.ZoomFactor / 96.0;
            return dpi < 0.5 ? 1 : dpi;
        }
        void ReleaseDesktop()
        {
            if (clicks != null) { clicks.Dispose(); clicks = null; }
            if (surface != null)
            {
                var old = surface;
                surface = null;
                if (!web.IsDisposed && web.Parent == old) web.Parent = this;
                old.Dispose();
            }
            if (mock != null) { mock.Dispose(); mock = null; }
        }
        void Restore()
        {
            if (closing || IsDisposed) return;
            launchDesktop = false;
            ReleaseDesktop();
            if (WindowState == FormWindowState.Minimized) WindowState = FormWindowState.Normal;
            Show();
            if (!Program.Offscreen) { Activate(); BringToFront(); web.Focus(); }
            SendMode();
        }
        void Tick(object sender, EventArgs e)
        {
            if (closing) return;
            if (Program.Wake.WaitOne(0)) Restore();
            if (surface == null) return;
            try
            {
                if (!surface.Healthy) { Restore(); return; }
                if (surface.Resized)
                {
                    if (clicks != null) clicks.Cancel();
                    surface.Reposition();
                }
                ReportVisibility(!capturing && Native.PrimaryCovered(Handle), false);
            }
            catch (Exception ex) { Program.Log("display " + ex.Message); Restore(); }
        }
        protected override void WndProc(ref Message message)
        {
            if (message.Msg == 0x00FF && clicks != null && !closing && ready)
            {
                try { clicks.Read(message.LParam); }
                catch (Exception ex)
                {
                    if (clicks != null) clicks.Cancel();
                    Program.Log("mouse " + ex.GetType().Name);
                }
            }
            base.WndProc(ref message);
        }
        protected override void OnFormClosing(FormClosingEventArgs e)
        {
            if (!final && ready && e.CloseReason == CloseReason.UserClosing)
            {
                e.Cancel = true;
                if (!closing)
                {
                    if (clicks != null) { clicks.SetInteractive(false); clicks.Cancel(); }
                    closing = true;
                    Command("save");
                    finish.Start();
                }
                return;
            }
            closing = true;
            timer.Stop();
            finish.Stop();
            tray.Visible = false;
            ReleaseDesktop();
            base.OnFormClosing(e);
        }
        protected override void Dispose(bool disposing)
        {
            if (disposing)
            {
                timer.Dispose();
                finish.Dispose();
                tray.Dispose();
                menu.Dispose();
            }
            base.Dispose(disposing);
        }
        async void Later(int seconds, Action action)
        {
            if (seconds == 0) return;
            await Task.Delay(seconds * 1000);
            if (!closing && !IsDisposed) action();
        }
        async void CapturePreview()
        {
            try
            {
                var core = web.CoreWebView2;
                string info = await core.ExecuteScriptAsync("[innerWidth,innerHeight,devicePixelRatio,document.visibilityState]");
                Program.Log("capture viewport " + info);
                using (var file = File.Create(Path.Combine(Program.Root, "host-test.png")))
                    await core.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png, file);
            }
            catch (Exception ex) { Program.Log("capture failed " + ex.Message); }
        }
    }
}
