$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$exe = [System.Reflection.Assembly]::LoadFrom((Resolve-Path -LiteralPath "$PSScriptRoot/../../dist/Mosslight/Mosslight.exe").Path)
$cls = $exe.GetType('Mosslight.Native')
$cover = $cls.GetMethod('CanCover',[System.Reflection.BindingFlags]'NonPublic,Static')
$monitor = [Drawing.Rectangle]::new(0,0,2560,1380)
$real = [Drawing.Rectangle]::new(0,0,2560,1440)
function Check-Cover([string]$name,[int]$style,[int]$extended,[Drawing.Rectangle]$rect,[bool]$expected){
  $actual = $cover.Invoke($null,[object[]]@($name,$style,$extended,$rect,$monitor))
  if($actual -ne $expected){throw "Bad result for $name, style $style ex $extended."}
}
Check-Cover 'Chrome_WidgetWin_1' 0 256 $monitor $true
Check-Cover 'GameWindow' 0 0 $real $true
Check-Cover 'GameWindow' 0 0 ([Drawing.Rectangle]::new(0,0,2559,1440)) $false
Check-Cover 'GameWindow' 0 0 ([Drawing.Rectangle]::new(-2560,0,2560,1440)) $false
Check-Cover 'GameWindow' 0 0 ([Drawing.Rectangle]::new(0,1,2560,1440)) $false
foreach($name in @('WPEVideoWallpaper','Progman','WorkerW','Shell_TrayWnd','SysListView32','SHELLDLL_DefView','Wallpaper Engine','WPEBrowserView')) { Check-Cover $name 0 0 $real $false }
foreach($ex in @(0x80,0x80000,0x20,0x08000000)){Check-Cover 'GameWindow' 0 $ex $real $false}
Check-Cover 'GameWindow' 0x40000000 0 $real $false
'18 cases passed.'
