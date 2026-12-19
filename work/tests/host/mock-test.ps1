$ErrorActionPreference = 'Stop'
$dist = (Resolve-Path -LiteralPath "$PSScriptRoot/../../dist/Mosslight").Path
$run = [IO.Directory]::CreateDirectory("$PSScriptRoot/../../artifacts/tests/host/mock/$([Guid]::NewGuid().ToString('N'))").FullName
Write-Output "Mock host artifacts in $run"
foreach ($file in 'Mosslight.exe','Microsoft.Web.WebView2.Core.dll','Microsoft.Web.WebView2.WinForms.dll','WebView2Loader.dll','app') {
    Copy-Item -LiteralPath (Join-Path $dist $file) -Destination $run -Recurse
}
# This script runs in its own process. Scope the WebView2 profile to this run.
$saved = @{}
foreach ($key in 'TEMP','TMP','WEBVIEW2_USER_DATA_FOLDER','WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS') {
    $saved[$key] = [Environment]::GetEnvironmentVariable($key)
}
try {
    $env:TEMP = $run
    $env:TMP = $run
    $env:WEBVIEW2_USER_DATA_FOLDER = $null
    $env:WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS = $null
    # Capture mode also suppresses the native desktop coverage probe.
    $process = Start-Process -FilePath "$run/Mosslight.exe" -WorkingDirectory $run -WindowStyle Hidden -PassThru -ArgumentList @(
        '--test','--mock','--offscreen','--capture=8','--seconds=12'
    )
} finally {
    foreach ($key in $saved.Keys) { [Environment]::SetEnvironmentVariable($key, $saved[$key]) }
}
# Keep the native handle open for ExitCode on Windows PowerShell.
$null = $process.Handle
if (!$process.WaitForExit(30000)) {
    if (!$process.HasExited) { $process.Kill() }
    throw "Mock host timed out in $run"
}
if ($process.ExitCode -ne 0) { throw "Mock host exit code $($process.ExitCode)" }
$log = Get-Content -LiteralPath "$run/host-test.log" -Encoding UTF8 -Raw
if ($log -match ' (JS |UI exception |webview |capture failed |message error |send |attach |display )') {
    throw "Mock host reported errors in $run/host-test.log"
}
foreach ($marker in 'test start','navigation ok','ready','desktop attached','mode=desktop','capture viewport','test save [1-9]\d* chars','closed') {
    if ($log -notmatch " $marker\b") { throw "Missing $marker in $run/host-test.log" }
}
if ((Get-Item -LiteralPath "$run/host-test.png").Length -lt 8) { throw 'Empty host capture' }
Write-Output 'Mock desktop, WebView2 capture, test save and shutdown passed.'
