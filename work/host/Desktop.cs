using System;
using System.ComponentModel;
using System.Drawing;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;
using Accessibility;

namespace Mosslight
{
    // A separate child surface lets the normal app window keep its chrome, size
    // and DPI settings. No Explorer window is hidden, moved or restyled.
    sealed class DesktopSurface : Control
    {
        readonly IntPtr host, icons, list;
        readonly bool raised, sandbox;
        Rectangle monitor;
        public bool Healthy
        {
            get { return IsHandleCreated && Native.IsWindow(host) && Native.IsWindow(icons)
                      && Native.IsWindow(Handle) && Native.IsWindowVisible(Handle); }
        }
        public bool Resized { get { return !sandbox && monitor != Screen.PrimaryScreen.Bounds; } }
        public DesktopSurface(IntPtr mock)
        {
            sandbox = mock != IntPtr.Zero;
            if (sandbox)
            {
                host = mock;
                icons = Native.FindWindowEx(host, IntPtr.Zero, null, null);
                raised = true;
            }
            else
            {
                var progman = Native.FindWindow("Progman", null);
                if (progman == IntPtr.Zero) throw new Exception("找不到 Windows 桌面。");
                var view = Native.FindWindowEx(progman, IntPtr.Zero, "SHELLDLL_DefView", null);
                raised = view != IntPtr.Zero && (Native.GetWindowLong(progman, -20) & 0x200000) != 0;
                // In the raised desktop hierarchy we can join the existing stack.
                // Request a WorkerW only when the Explorer host has none yet.
                if (raised)
                {
                    if (Native.FindWindowEx(progman, IntPtr.Zero, "WorkerW", null) == IntPtr.Zero)
                        Native.PrepareWorker(progman);
                    host = progman;
                    icons = Native.FindWindowEx(host, IntPtr.Zero, "SHELLDLL_DefView", null);
                }
                else
                {
                    IntPtr worker;
                    if (!Native.FindSeparateWorker(out view, out worker))
                    {
                        Native.PrepareWorker(progman);
                        Native.FindSeparateWorker(out view, out worker);
                    }
                    host = worker;
                    icons = view;
                }
            }
            if (host == IntPtr.Zero || icons == IntPtr.Zero)
                throw new Exception("目前没有可用的桌面图层，小镇会留在窗口中。");
            list = Native.FindWindowEx(icons, IntPtr.Zero, "SysListView32", null);
            SetStyle(ControlStyles.Selectable, false);
            TabStop = false;
            Visible = false;
            BackColor = Color.FromArgb(230, 229, 197);
        }
        protected override CreateParams CreateParams
        {
            get
            {
                var p = base.CreateParams;
                p.Parent = host;
                p.Style = 0x40000000 | 0x04000000 | 0x02000000; // CHILD | CLIPSIBLINGS | CLIPCHILDREN
                p.ExStyle = 0x08000000 | 0x00000020 | (raised ? 0x80000 : 0); // NOACTIVATE | TRANSPARENT | LAYERED
                return p;
            }
        }
        public void Attach()
        {
            IntPtr hwnd = Handle;
            if (!Native.IsChild(host, hwnd))
                throw new Exception("桌面图层未能建立。");
            if (raised && !Native.SetLayeredWindowAttributes(hwnd, 0, 255, 2))
                throw new Win32Exception(Marshal.GetLastWin32Error());
            Visible = true;
            Reposition();
            if (!Healthy) throw new Exception("Windows 没有显示桌面图层。");
            Program.Log("desktop attached " + (raised ? "raised" : "legacy")
                + " layer=" + hwnd.ToInt64().ToString("x") + " size=" + ClientSize);
        }
        public void Reposition()
        {
            monitor = Screen.PrimaryScreen.Bounds;
            Point p = monitor.Location;
            Native.ScreenToClient(host, ref p);
            if (sandbox) { p = Point.Empty; monitor = new Rectangle(0, 0, 960, 540); }
            // Keep the icon list above the artwork in both input modes.
            if (!Native.SetWindowPos(Handle, raised ? icons : IntPtr.Zero, p.X, p.Y,
                monitor.Width, monitor.Height, 0x10 | 0x40))
                throw new Win32Exception(Marshal.GetLastWin32Error());
        }
        public bool IsDesktop(Point p, bool rejectIcon)
        {
            if (sandbox || !monitor.Contains(p)) return false;
            IntPtr hit = Native.WindowFromPoint(p);
            if (hit == IntPtr.Zero) return false;
            if (hit == icons || hit == host) return true;
            if (hit != list) return false;
            if (!rejectIcon) return true;
            // MSAA hit testing queries the visible object, never the text of icons.
            IAccessible item = null;
            try
            {
                var iid = typeof(IAccessible).GUID;
                if (Native.AccessibleObjectFromWindow(list, unchecked((uint)-4), ref iid, out item) != 0
                    || item == null) return false;
                object id = item.accHitTest(p.X, p.Y);
                return id is int && (int)id == 0; // CHILDID_SELF identifies the empty list surface.
            }
            catch (COMException) { return false; }
            finally { if (item != null && Marshal.IsComObject(item)) Marshal.ReleaseComObject(item); }
        }
    }

    // With the paw closed, raw input can recognise a tap but never changes
    // Explorer's handling of a gesture. Opening it gives empty-space presses
    // to the town before the shell can start a selection rectangle.
    sealed class DesktopClicks : IDisposable
    {
        readonly DesktopSurface surface;
        readonly Func<double> pixelsPerCss;
        readonly Action<object> send;
        readonly Action wake;
        readonly IntPtr buffer;
        readonly Size dragSize = SystemInformation.DragSize;
        DesktopGate gate;
        Point start, last;
        double scale;
        int lastSent;
        bool tracking, dragging, registered, disposed;
        const int BufferSize = 128;
        public DesktopClicks(IntPtr owner, DesktopSurface surface, Func<double> pixelsPerCss, Action<object> send, Action wake = null)
        {
            this.surface = surface;
            this.pixelsPerCss = pixelsPerCss;
            this.send = send;
            this.wake = wake;
            registered = Native.Listen(owner);
            buffer = Marshal.AllocHGlobal(BufferSize);
            if (!registered) Program.Log("desktop input unavailable.");
        }
        public void SetInteractive(bool enabled, Action failed = null)
        {
            if (disposed || enabled == (gate != null)) return;
            Cancel();
            if (!enabled)
            {
                var old = gate;
                gate = null;
                old.Dispose();
                return;
            }
            var current = new DesktopGate(surface.IsDesktop);
            gate = current;
            current.Start(delegate(int message, Point p, int ticks) {
                // The previous desktop or menu may already have been closed.
                if (gate != current) return;
                if (message == DesktopGate.Failed)
                {
                    SetInteractive(false);
                    if (failed != null) failed();
                }
                else if (message == DesktopGate.Wheel)
                {
                    // Wheel distance is independent of display scaling. Convert the
                    // pointer to CSS pixels, keeping fractional wheel steps intact.
                    if (wake != null) wake();
                    if (tracking && !dragging) Cancel();
                    Point local = surface.PointToClient(p);
                    double dpi = pixelsPerCss();
                    send(new {type="wheel", x=local.X/dpi, y=local.Y/dpi, deltaY=-ticks*100.0/120.0});
                }
                else if (message == DesktopGate.Down) Begin(p);
                else if (message == DesktopGate.Right) Cancel(revert: true);
                else if (message == DesktopGate.Cancel) Cancel();
                else Advance(p, message == DesktopGate.Up, true);
            });
        }
        public void Read(IntPtr raw)
        {
            if (disposed || gate != null) return; // Never process the same gesture twice.
            uint size = BufferSize;
            uint header = (uint)(8 + 2 * IntPtr.Size);
            uint read = Native.GetRawInputData(raw, 0x10000003, buffer, ref size, header);
            if (read == UInt32.MaxValue || read < header + 8 || Marshal.ReadInt32(buffer) != 0) return;
            int flags = Marshal.ReadInt16(buffer, (int)header + 4);
            if (!tracking && (flags & 1) == 0) return;
            int pos = Native.GetMessagePos();
            Point p = new Point(unchecked((short)pos), pos >> 16);
            if ((flags & 4) != 0) { Cancel(); return; }
            if ((flags & 1) != 0)
            {
                Cancel();
                if (!surface.IsDesktop(p, true) || gate != null || disposed) return;
                Begin(p);
            }
            Advance(p, (flags & 2) != 0, false);
        }
        void Begin(Point p)
        {
            Cancel();
            if (wake != null) wake();
            scale = pixelsPerCss();
            start = last = surface.PointToClient(p);
            tracking = true;
        }
        void Advance(Point p, bool end, bool active)
        {
            if (!tracking) return;
            if (!surface.IsDesktop(p, false)) { Cancel(); return; }
            Point current = surface.PointToClient(p);
            if (!end && current == last) return;
            last = current;
            int dx = last.X - start.X, dy = last.Y - start.Y;
            // Even a short marquee or a drag back to the starting point
            // must never turn into a passive call on release.
            if (!active && (Math.Abs(dx)*2 >= dragSize.Width || Math.Abs(dy)*2 >= dragSize.Height))
            { Cancel(); return; }
            if (!dragging && (double)dx*dx + (double)dy*dy <= 36*scale*scale)
            {
                if (!end) return;
                tracking = false;
                if (surface.IsDesktop(p, true) && active == (gate != null) && !disposed)
                    send(new {type="click", x=last.X/scale, y=last.Y/scale});
                return;
            }
            if (!active) { Cancel(); return; }
            int now = Environment.TickCount;
            if (dragging && !end && unchecked((uint)(now - lastSent)) < 12) return;
            lastSent = now;
            Drag(end, false);
        }
        void Drag(bool end, bool cancel, bool revert = false)
        {
            tracking = dragging = !end;
            send(new {type="drag", startX=start.X/scale, startY=start.Y/scale,
                      x=last.X/scale, y=last.Y/scale, end=end, cancel=cancel, revert=revert});
        }
        // Losing the desktop (taskbar, another window, mode changes) ends
        // capture. Only a deliberate right click asks to undo the gesture.
        public void Cancel(bool revert = false)
        {
            tracking = false;
            if (dragging) Drag(true, true, revert);
        }
        public void Dispose()
        {
            if (disposed) return;
            SetInteractive(false);
            Cancel();
            disposed = true;
            if (registered) Native.Listen(IntPtr.Zero);
            registered = false;
            Marshal.FreeHGlobal(buffer);
        }
    }

    // Only installed while the desktop paw is open. This thread does not
    // render, call WebView2, or wait for the game's UI message loop.
    sealed class DesktopGate : IDisposable
    {
        internal const int Move = 0x200, Down = 0x201, Up = 0x202, Right = 0x204, Wheel = 0x20A;
        internal const int Cancel = -1, Failed = -2;
        readonly Func<Point, bool, bool> hit;
        internal delegate void Packet(int message, Point p, int ticks = 0);
        Packet report;
        volatile bool stopping;
        bool owned, cancelled;
        Task<bool> pending;
        public DesktopGate(Func<Point, bool, bool> hit) { this.hit = hit; }
        public void Start(Packet receive)
        {
            // A generic SynchronizationContext dispatches packets on the thread pool
            // and can reorder a move and its release after reopening the paw.
            var ui = SynchronizationContext.Current as WindowsFormsSynchronizationContext
                     ?? new WindowsFormsSynchronizationContext();
            report = delegate(int message, Point p, int ticks) {
                ui.Post(delegate { if (!stopping) receive(message, p, ticks); }, null);
            };
            var thread = new Thread(Run) { IsBackground = true, Name = "Mosslight Desktop" };
            thread.Start();
        }
        void Run()
        {
            if (stopping) return;
            Native.MouseProc callback = Filter;
            IntPtr hook = Native.SetWindowsHookEx(14, callback, Native.GetModuleHandle(null), 0);
            if (hook == IntPtr.Zero) { report(Failed, Point.Empty); return; }
            try
            {
                // On shutdown immediately decline new presses. Only an already
                // owned release may still be consumed, with a bounded grace period.
                using (var timer = new System.Windows.Forms.Timer { Interval = 80 })
                {
                    int remaining = 12;
                    timer.Tick += delegate {
                        if (stopping && (!owned || --remaining == 0)) Application.ExitThread();
                    };
                    timer.Start();
                    Application.Run();
                }
            }
            finally
            {
                Native.UnhookWindowsHookEx(hook);
                GC.KeepAlive(callback);
            }
        }
        bool EmptyDesktop(Point p)
        {
            if (!hit(p, false) || Native.MenuOrCaptureActive()) return false;
            // MSAA talks to Explorer. Keep that work outside the hook thread.
            // A slow/unavailable shell or an ambiguous icon always keeps the click.
            if (pending != null && !pending.IsCompleted) return false;
            pending = Task.Run(delegate {
                try { return hit(p, true); }
                catch { return false; }
            });
            return pending.Wait(40) && pending.Result && !stopping;
        }
        IntPtr Filter(int code, IntPtr message, IntPtr data)
        {
            int msg = (int)message;
            if (code >= 0 && (msg == Down || msg == Wheel || (owned && (msg == Up || msg == Move || msg == Right))))
            {
                try
                {
                    var p = new Point(Marshal.ReadInt32(data), Marshal.ReadInt32(data, 4));
                    if (msg == Wheel)
                    {
                        // Signed high word of MSLLHOOKSTRUCT.mouseData, positive away from the user.
                        int ticks = Marshal.ReadInt16(data, 10);
                        if (!stopping && ticks != 0 && EmptyDesktop(p))
                        {
                            report(Wheel, p, ticks);
                            return new IntPtr(1);
                        }
                    }
                    else if (Route(msg, p)) return new IntPtr(1);
                }
                catch { if (msg != Wheel) owned = false; }
            }
            return Native.CallNextHookEx(IntPtr.Zero, code, message, data);
        }
        bool Route(int msg, Point p)
        {
            if (msg == Down)
            {
                if (owned && !stopping) report(Cancel, p);
                owned = cancelled = false;
                if (stopping || !EmptyDesktop(p)) return false;
                report(Down, p);
                owned = true;
                return true;
            }
            if (!owned) return false;
            if (msg == Up)
            {
                owned = false;
                if (!stopping && !cancelled) report(Up, p);
                return true;
            }
            if (!stopping && !cancelled)
            {
                if (msg == Right) { cancelled = true; report(Right, p); }
                else if (msg == Move) report(Move, p);
            }
            return false; // Cursor motion and right clicks stay native.
        }
        public void Dispose() { stopping = true; }
    }

    static class Native
    {
        internal delegate IntPtr MouseProc(int code, IntPtr message, IntPtr data);
        [DllImport("kernel32.dll", CharSet = CharSet.Unicode)] internal static extern IntPtr GetModuleHandle(string name);
        [DllImport("user32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
        internal static extern IntPtr SetWindowsHookEx(int kind, MouseProc callback, IntPtr module, uint thread);
        [DllImport("user32.dll")] internal static extern IntPtr CallNextHookEx(IntPtr hook, int code, IntPtr msg, IntPtr data);
        [DllImport("user32.dll")] internal static extern bool UnhookWindowsHookEx(IntPtr hook);
        [StructLayout(LayoutKind.Sequential)]
        struct ThreadInfo
        {
            public int Size, Flags;
            public IntPtr Active, Focus, Capture, MenuOwner, MoveSize, Caret;
            public Frame CaretRect;
        }
        [DllImport("user32.dll")] static extern bool GetGUIThreadInfo(uint thread, ref ThreadInfo info);
        internal static bool MenuOrCaptureActive()
        {
            var info = new ThreadInfo { Size = Marshal.SizeOf(typeof(ThreadInfo)) };
            return GetGUIThreadInfo(0, ref info) && (info.Capture != IntPtr.Zero
                || info.MenuOwner != IntPtr.Zero || (info.Flags & 0x1e) != 0);
        }

        [DllImport("user32.dll", CharSet = CharSet.Unicode)]
        public static extern IntPtr FindWindow(string cls, string title);
        [DllImport("user32.dll", CharSet = CharSet.Unicode)]
        public static extern IntPtr FindWindowEx(IntPtr parent, IntPtr after, string cls, string title);
        [DllImport("user32.dll")] public static extern int GetWindowLong(IntPtr h, int index);
        [DllImport("user32.dll")] public static extern bool IsChild(IntPtr parent, IntPtr h);
        [DllImport("user32.dll")] public static extern bool IsWindow(IntPtr h);
        [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
        [DllImport("user32.dll")] public static extern bool ScreenToClient(IntPtr h, ref Point p);
        [DllImport("user32.dll")] public static extern int GetMessagePos();
        [DllImport("user32.dll")] public static extern IntPtr WindowFromPoint(Point p);
        [DllImport("user32.dll")] public static extern uint GetDpiForWindow(IntPtr h);
        [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
        [DllImport("user32.dll")] static extern IntPtr GetShellWindow();
        [DllImport("user32.dll")] static extern IntPtr GetAncestor(IntPtr h, int kind);
        [DllImport("user32.dll")] static extern bool IsIconic(IntPtr h);
        [DllImport("user32.dll", CharSet=CharSet.Unicode)] static extern int GetClassName(IntPtr h, StringBuilder name, int length);
        [StructLayout(LayoutKind.Sequential)]
        struct Frame { public int Left, Top, Right, Bottom; }
        [DllImport("dwmapi.dll", EntryPoint="DwmGetWindowAttribute")]
        static extern int DwmFrame(IntPtr h, int attr, out Frame frame, int bytes);
        [DllImport("dwmapi.dll", EntryPoint="DwmGetWindowAttribute")]
        static extern int DwmFlag(IntPtr h, int attr, out int value, int bytes);
        // Only an ordinary, opaque foreground window can switch the wallpaper
        // into low power mode. Never infer occlusion from desktop child Z-order.
        static bool CanCover(string cls, int style, int ex, Rectangle bounds, Rectangle work)
        {
            if (String.IsNullOrEmpty(cls) || !bounds.Contains(work) || work.Width < 1 || work.Height < 1) return false;
            if ((style & 0x40000000) != 0 || (ex & (0x08000000 | 0x80000 | 0x80 | 0x20)) != 0) return false;
            if (cls.StartsWith("WPE", StringComparison.OrdinalIgnoreCase)
                || cls.IndexOf("Wallpaper", StringComparison.OrdinalIgnoreCase) >= 0) return false;
            switch (cls.ToLowerInvariant())
            {
                case "progman": case "workerw": case "shelldll_defview":
                case "syslistview32": case "shell_traywnd": case "shell_secondarytraywnd":
                    return false;
                default: return true;
            }
        }
        static bool Hit(IntPtr root, int x, int y)
        {
            return GetAncestor(WindowFromPoint(new Point(x, y)), 2) == root;
        }
        public static bool PrimaryCovered(IntPtr self)
        {
            IntPtr h = GetAncestor(GetForegroundWindow(), 2);
            if (h == IntPtr.Zero || h == self || h == GetShellWindow() || IsIconic(h) || !IsWindowVisible(h)) return false;
            Frame frame;
            int cloaked;
            if (DwmFlag(h, 14, out cloaked, 4) != 0 || cloaked != 0 || DwmFrame(h, 9, out frame, 16) != 0) return false;
            var bounds = Rectangle.FromLTRB(frame.Left, frame.Top, frame.Right, frame.Bottom);
            var area = Screen.PrimaryScreen.WorkingArea;
            var cls = new StringBuilder(256);
            if (GetClassName(h, cls, cls.Capacity) == 0 || !CanCover(cls.ToString(), GetWindowLong(h, -16),
                GetWindowLong(h, -20), bounds, area)) return false;
            return Hit(h, area.Left, area.Top) && Hit(h, area.Right - 1, area.Top)
                && Hit(h, area.Left, area.Bottom - 1) && Hit(h, area.Right - 1, area.Bottom - 1)
                && Hit(h, area.Left + area.Width / 2, area.Top + area.Height / 2);
        }
        [DllImport("user32.dll", SetLastError = true)]
        public static extern bool SetWindowPos(IntPtr h, IntPtr after, int x, int y, int w, int height, int flags);
        [DllImport("user32.dll", SetLastError = true)]
        public static extern bool SetLayeredWindowAttributes(IntPtr h, uint key, byte alpha, int flags);
        [DllImport("user32.dll", CharSet = CharSet.Unicode)]
        static extern IntPtr SendMessageTimeout(IntPtr h, int msg, IntPtr w, IntPtr l, int flags, int ms, out IntPtr result);
        [DllImport("oleacc.dll")]
        public static extern int AccessibleObjectFromWindow(IntPtr h, uint objid, ref Guid iid,
            [MarshalAs(UnmanagedType.Interface)] out IAccessible obj);
        delegate bool EnumProc(IntPtr h, IntPtr l);
        [DllImport("user32.dll")] static extern bool EnumWindows(EnumProc visit, IntPtr l);
        internal static bool FindSeparateWorker(out IntPtr view, out IntPtr worker)
        {
            IntPtr v = IntPtr.Zero, w = IntPtr.Zero;
            EnumWindows(delegate(IntPtr h, IntPtr ignored)
            {
                var def = FindWindowEx(h, IntPtr.Zero, "SHELLDLL_DefView", null);
                if (def == IntPtr.Zero) return true;
                v = def;
                w = FindWindowEx(IntPtr.Zero, h, "WorkerW", null);
                return false;
            }, IntPtr.Zero);
            view = v;
            worker = w;
            return worker != IntPtr.Zero;
        }
        internal static void PrepareWorker(IntPtr progman)
        {
            IntPtr ignored;
            SendMessageTimeout(progman, 0x052C, new IntPtr(13), new IntPtr(1), 2, 1500, out ignored);
        }
        [StructLayout(LayoutKind.Sequential)]
        struct RawDevice
        {
            public ushort Page, Usage;
            public uint Flags;
            public IntPtr Target;
        }
        [DllImport("user32.dll")] static extern bool RegisterRawInputDevices([In] RawDevice[] dev, uint count, uint size);
        [DllImport("user32.dll")] public static extern uint GetRawInputData(IntPtr h, uint cmd, IntPtr data, ref uint size, uint headerSize);
        public static bool Listen(IntPtr h)
        {
            var dev = new RawDevice { Page=1, Usage=2, Flags=h == IntPtr.Zero ? 1u : 0x100u, Target=h };
            return RegisterRawInputDevices(new [] { dev }, 1, (uint)Marshal.SizeOf(typeof(RawDevice)));
        }
    }
}
