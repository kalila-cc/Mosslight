$ErrorActionPreference='Stop'
# A fresh directory per run keeps recovery tests independent, including concurrent runs.
$target = Join-Path "$PSScriptRoot/../../artifacts/tests/host/states" ([Guid]::NewGuid().ToString('N'))
$directory = [IO.Directory]::CreateDirectory($target).FullName
$exe = [System.Reflection.Assembly]::LoadFrom((Resolve-Path -LiteralPath "$PSScriptRoot/../../dist/Mosslight/Mosslight.exe").Path)
$cls = $exe.GetType('Mosslight.StateFile')
function Start-StateFile {
    return [Activator]::CreateInstance($cls,[object[]]@($directory))
}
$first='{"title":"苔灯日和","hero":"呱呱 🐸","story":"等一阵小雨\n喵！","clock":20261216000000,"direction":{"x":1.5,"y":0.1}}'
$second='{"title":"松鼠与小狗","hero":"松栗","animal":{"friend":["阿橘","小白"]}}'
$third='{"title":"黎明","place":"雾中池塘","v":3}'
$state = Start-StateFile
if ($null -ne $state.Read()) {throw 'Expected empty first read.'}
$state.Write($first)
$state = Start-StateFile
if ($state.Read() -cne $first) { throw 'UTF-8 read failed.' }
$state.Write($second)
$state = Start-StateFile
if ($state.Read() -cne $second) { throw 'Overwrite failed.' }
[IO.File]::WriteAllText((Join-Path $directory 'state.json'), '{"broken":')
$state = Start-StateFile
if ($state.Read() -cne $first) { throw 'Backup read failed.' }
$state.Write($third)
$state = Start-StateFile
if ($state.Read() -cne $third) { throw 'Save after recovery failed.' }
if ([IO.File]::ReadAllText((Join-Path $directory 'state.bak.json')) -cne $first) {throw 'Backup corrupted during recovery.'}
Write-Output 'Passed UTF-8 Chinese and emoji, overwrite, backup recovery and recovery resave.'
