param([switch]$Headless)
# Run from pwsh or Windows PowerShell. Each test gets a fresh .NET Framework
# process for System.Web.Extensions and to release assembly locks on exit.
$ErrorActionPreference = 'Stop'
$frameworkShell = Join-Path $env:WINDIR 'System32/WindowsPowerShell/v1.0/powershell.exe'
if (![Environment]::Is64BitProcess) {
    $frameworkShell = Join-Path $env:WINDIR 'Sysnative/WindowsPowerShell/v1.0/powershell.exe'
}
$hostExe = "$PSScriptRoot/../../dist/Mosslight/Mosslight.exe"
if (!(Test-Path -LiteralPath $hostExe -PathType Leaf)) { throw "Build the host first. Missing $hostExe" }
$logs = [IO.Directory]::CreateDirectory("$PSScriptRoot/../../artifacts/tests/host").FullName
$tests = @('version','state','visibility','input')
# Hosted runners can test the host assembly without a desktop or WebView2 runtime.
if (!$Headless) { $tests += 'mock' }
foreach ($name in $tests) {
    Write-Output "Running $name"
    $log = Join-Path $logs "$name.log"
    & $frameworkShell -NoLogo -NoProfile -NonInteractive -File "$PSScriptRoot/$name-test.ps1" 2>&1 |
        Tee-Object -FilePath $log
    if ($LASTEXITCODE -ne 0) { throw "$name failed. See $log" }
}
Write-Output 'All host tests passed.'
