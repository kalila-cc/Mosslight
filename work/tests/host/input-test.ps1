# Production gesture code and simulated mouse packets. No system input.
$ErrorActionPreference = 'Stop'
$code = Get-Content -LiteralPath "$PSScriptRoot/../../host/Desktop.cs" -Raw -Encoding utf8
$from = $code.IndexOf('sealed class DesktopClicks')
$to = $code.IndexOf('static class Native')
if ($from -lt 0 -or $to -le $from) { throw 'Cannot locate DesktopClicks in Desktop.cs.' }
$test = @"
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Threading;
using System.Threading.Tasks;
using System.Runtime.InteropServices;
using System.Windows.Forms;

class Native {
    public static bool Listen(IntPtr h){return true;}
    public static int pos;
    public static int GetMessagePos(){return pos;}
    public static uint GetRawInputData(IntPtr h,uint cmd,IntPtr data, ref uint size,uint head){
        Marshal.WriteInt32(data,0);Marshal.WriteInt16(data,(int)head+4,(short)h.ToInt32());return head+8;
    }
    public delegate IntPtr MouseProc(int code, IntPtr message, IntPtr data);
    public static volatile MouseProc Hook;
    public static bool Busy, Fail;
    public static bool MenuOrCaptureActive(){return Busy;}
    public static IntPtr GetModuleHandle(string name){return IntPtr.Zero;}
    public static IntPtr SetWindowsHookEx(int kind,MouseProc callback,IntPtr module,uint thread){
        if(Fail)return IntPtr.Zero;
        Hook=callback;
        return new IntPtr(1);
    }
    public static bool UnhookWindowsHookEx(IntPtr h){Hook=null;return true;}
    public static IntPtr CallNextHookEx(IntPtr h,int code,IntPtr msg,IntPtr data){return IntPtr.Zero;}
}
class Program {public static void Log(string s){throw new Exception(s);}}
class DesktopSurface {
    public bool IsDesktop(Point p,bool rejectIcon){
        if(p.X==900&&rejectIcon)Thread.Sleep(90);
        return p.X>=0 && p.X<1000 && p.Y>=0 && p.Y<760 && !(rejectIcon && p.X==500);
    }
    public Point PointToClient(Point p){return new Point(p.X-10,p.Y-20);}
}
class Test {
    static List<dynamic> events=new List<dynamic>();
    static DesktopClicks player;
    static void Raw(int flags,int x,int y=50){Native.pos=(y<<16)|(x&65535);player.Read(new IntPtr(flags));}
    static void Require(bool ok,string msg){if(!ok)throw new Exception(msg);}
    static void Check(bool ok,string msg){Require(ok,msg);events.Clear();Console.WriteLine("OK "+msg);}
    static void Wait(Func<bool> condition){
        for(int i=0;i<250 && !condition();i++){Application.DoEvents();Thread.Sleep(5);}
        Require(condition(),"Timed out");
    }
    static void Mouse(int msg,int x,bool consumed=false,bool pump=true,short ticks=0,int y=50){
        var data=Marshal.AllocHGlobal(32); // x64 MSLLHOOKSTRUCT
        try{
            Marshal.Copy(new byte[32],0,data,32);
            Marshal.WriteInt32(data,0,x);Marshal.WriteInt32(data,4,y);
            Marshal.WriteInt16(data,10,ticks); // signed high word of mouseData
            bool taken=Native.Hook(0,new IntPtr(msg),data)!=IntPtr.Zero;
            Require(taken==consumed,"wrong Explorer routing: "+msg+" x="+x+" ticks="+ticks);
        }finally{Marshal.FreeHGlobal(data);}
        if(pump)Application.DoEvents();
    }
    [STAThread] static int Main(){
        try { Run();return 0; }
        catch(Exception ex){Console.WriteLine(ex.ToString());return 1;}
    }
    static void Run(){
        SynchronizationContext.SetSynchronizationContext(new WindowsFormsSynchronizationContext());
        int uiThread=Thread.CurrentThread.ManagedThreadId,wakes=0;
        player=new DesktopClicks(IntPtr.Zero,new DesktopSurface(),()=>1.5,packet=>{
            Require(Thread.CurrentThread.ManagedThreadId==uiThread,"input must stay on the UI thread");
            events.Add(packet);
        },()=>wakes++);
        Raw(1,40);Raw(2,40);
        Check(events.Count==1 && events[0].type=="click" && events[0].x==20 && events[0].y==20,"closed: click, scaled coordinates");
        Raw(1,40);Raw(0,90);Raw(2,40);Raw(1,40);Raw(2,190);
        Raw(1,500);Raw(2,500);Raw(1,-4);Raw(2,42);Raw(1,40);Raw(4,40);Raw(2,40);
        Check(events.Count==0 && Native.Hook==null,"closed: no panning, calls or input filtering on selection");
        const int D=0x201,U=0x202,M=0x200,R=0x204,W=0x20A,H=0x20E;
        player.SetInteractive(true);Wait(()=>Native.Hook!=null);
        Raw(1,40);Raw(2,40);
        Mouse(D,500);Mouse(M,610);Mouse(U,610);
        Mouse(D,-10);Mouse(M,40);Mouse(U,40);Mouse(R,40);Mouse(W,50);
        Native.Busy=true;Mouse(D,40);Mouse(U,40);Native.Busy=false;
        Check(events.Count==0,"open: icons, other windows, menus, right button, zero wheel and duplicate raw input");
        wakes=0;
        Mouse(W,500,ticks:120);Mouse(W,1100,ticks:-120);Mouse(H,40,ticks:120);
        Native.Busy=true;Mouse(W,40,ticks:120);Native.Busy=false;
        Check(wakes==0 && events.Count==0,"open: wheel stays native over icons, windows, menus and for horizontal scrolling");
        Mouse(W,70,true,ticks:120);Mouse(W,40,true,ticks:-120);Mouse(W,71,true,ticks:1);
        Check(wakes==3 && events.Count==3 && events[0].type=="wheel" && events[0].x==40 && events[0].y==20 && events[0].deltaY==-100 &&
            events[1].type=="wheel" && events[1].x==20 && events[1].y==20 && events[1].deltaY==100 &&
            events[2].type=="wheel" && Math.Abs(events[2].x-61.0/1.5)<1e-9 && events[2].y==20 &&
            Math.Abs(events[2].deltaY+100.0/120)<1e-9,"open: wheel direction, CSS coordinates and fine resolution");
        wakes=0;
        Mouse(D,40,true);Mouse(W,40,true,ticks:30);Mouse(U,40,true);
        Check(wakes==2 && events.Count==1 && events[0].type=="wheel" && events[0].deltaY==-25,"wheel during a press never becomes a call");
        Mouse(W,70,true,false,120);
        player.SetInteractive(false);Wait(()=>Native.Hook==null);Application.DoEvents();
        Check(events.Count==0,"closed: discard wheel queued before closing");
        SynchronizationContext.SetSynchronizationContext(new SynchronizationContext());
        player.SetInteractive(true);Wait(()=>Native.Hook!=null);
        Mouse(D,40,true);Mouse(U,44,true);
        Check(events.Count==1 && events[0].type=="click","open: click delivered exactly once");
        Mouse(D,40,true);Mouse(M,70);Mouse(U,40,true);
        Check(events.Count==2 && events[0].type=="drag" && !events[0].end && events[0].startX==20 && events[0].x==40 &&
            events[1].end && !events[1].cancel,"open: shell misses down and up, pan back to start without a tap");
        Mouse(D,40,true);Mouse(U,400,true);
        Check(events.Count==1 && events[0].type=="drag" && events[0].end,"open: fast drag with only release");
        Mouse(D,40,true);Mouse(M,80);Mouse(M,1100);Mouse(U,1200,true);
        Check(events.Count==2 && events[1].cancel && events[1].end && !events[1].revert,"interrupt on leaving desktop");
        Mouse(D,40,true);Mouse(M,65,y:743);Mouse(M,65,y:775);Mouse(M,100,y:701);Mouse(U,100,true,y:699);
        Check(events.Count==2 && events[1].end && events[1].cancel && !events[1].revert &&
            events[1].x==events[0].x && events[1].y==482,"taskbar ends drag at the last desktop point without a click on re-entry");
        Mouse(D,40,true);Mouse(U,40,true,y:775);
        Check(events.Count==0,"a release on the taskbar cannot trigger a click");
        Mouse(D,40,true);Mouse(M,80);Mouse(R,80);Mouse(U,80,true);
        Check(events.Count==2 && events[1].cancel && events[1].revert,"right click requests rollback");
        Mouse(D,900);Mouse(U,900);Thread.Sleep(100);
        Check(events.Count==0,"slow Explorer hit test passes through");
        Mouse(D,40,true);Mouse(M,80);Mouse(M,150,false,false);
        player.SetInteractive(false);Mouse(U,80,true);
        Wait(()=>Native.Hook==null);
        Check(events.Count==2 && events[1].cancel && !events[1].revert,"close during drag, ignore queued moves, remove hook");
        Raw(1,40);Raw(2,110);
        Check(events.Count==0,"back to native selection");
        Native.Fail=true;bool failed=false;
        player.SetInteractive(true,()=>failed=true);Wait(()=>failed);
        Raw(1,40);Raw(2,110);Raw(1,60);Raw(2,60);
        Check(events.Count==1 && events[0].type=="click" && Native.Hook==null,"registration failure leaves selection native");
        player.Dispose();
    }
}
"@
$test += [Environment]::NewLine + $code.Substring($from,$to-$from)
$framework = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319'
$temp = Join-Path ([IO.Directory]::CreateDirectory("$PSScriptRoot/../../artifacts/tests/host").FullName) ([Guid]::NewGuid().ToString("N"))
try {
    [IO.File]::WriteAllText("$temp.cs",$test)
    & "$framework/csc.exe" /nologo /codepage:65001 /platform:x64 /target:exe "/out:$temp.exe" /r:Microsoft.CSharp.dll /r:System.Windows.Forms.dll /r:System.Drawing.dll "$temp.cs"
    if ($LASTEXITCODE) { throw "test compilation failed" }
    & "$temp.exe"
    if ($LASTEXITCODE) { throw "input test failed" }
} finally {
    Remove-Item -LiteralPath "$temp.cs","$temp.exe" -ErrorAction SilentlyContinue
}
