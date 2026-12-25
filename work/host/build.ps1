param([string]$OutputDir = "$PSScriptRoot/../dist/Mosslight")
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$project = Split-Path -Parent $root
$cache = [IO.Directory]::CreateDirectory((Join-Path $project '.cache')).FullName
$pkg = Get-Content -LiteralPath (Join-Path $project 'package.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$version = $pkg.version
if ($version -notmatch '^\d+\.\d+\.\d+$') { throw 'Use a major.minor.patch version in package.json' }
$framework = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319'
$compiler = Join-Path $framework 'csc.exe'
if (!(Test-Path -LiteralPath $compiler)) { throw 'The .NET Framework 4.x x64 compiler is required.' }
$null = New-Item -ItemType Directory -Path $OutputDir -Force
$out = (Resolve-Path -LiteralPath $OutputDir).Path
$zip = Join-Path $cache 'sdk.zip'
$hash = 'EF128016DD1E51C59178C827ED5B8AA3322C57AFA8675D930F8109505542AD74'
function Test-WebViewPackage {
    if (!(Test-Path -LiteralPath $zip -PathType Leaf)) { return $false }
    $sha = [Security.Cryptography.SHA256]::Create()
    $stream = [IO.File]::OpenRead($zip)
    try { return [BitConverter]::ToString($sha.ComputeHash($stream)).Replace('-', '') -eq $hash }
    finally { $stream.Dispose(); $sha.Dispose() }
}
if (!(Test-WebViewPackage)) {
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    $uri = 'https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/1.0.2903.40/microsoft.web.webview2.1.0.2903.40.nupkg'
    Invoke-WebRequest -Uri $uri -OutFile $zip -UseBasicParsing
    if (!(Test-WebViewPackage)) { throw 'WebView2 SDK checksum mismatch.' }
}

# Read only the exact files needed by the x64 host.
Add-Type -AssemblyName System.IO.Compression.FileSystem
$items = @{
    'lib/net462/Microsoft.Web.WebView2.Core.dll' = 'Microsoft.Web.WebView2.Core.dll'
    'lib/net462/Microsoft.Web.WebView2.WinForms.dll' = 'Microsoft.Web.WebView2.WinForms.dll'
    'runtimes/win-x64/native/WebView2Loader.dll' = 'WebView2Loader.dll'
    'LICENSE.txt' = 'WebView2-LICENSE.txt'
    'NOTICE.txt' = 'WebView2-NOTICE.txt'
}
$archive = [IO.Compression.ZipFile]::OpenRead($zip)
try {
    foreach ($key in $items.Keys) {
        $file = $archive.GetEntry($key)
        if (!$file) { throw "Missing SDK entry $key" }
        [IO.Compression.ZipFileExtensions]::ExtractToFile($file, (Join-Path $out $items[$key]), $true)
    }
} finally { $archive.Dispose() }
# Only stamp the application identity. The Common Controls dependency has its own version.
$assemblyVersion = "$version.0"
$manifestPath = Join-Path $cache 'Mosslight.manifest'
$manifest = [xml][IO.File]::ReadAllText((Join-Path $root 'Mosslight.manifest'))
$manifest.DocumentElement.assemblyIdentity.SetAttribute('version', $assemblyVersion)
$manifest.Save($manifestPath)

$refs = @('System.dll','System.Core.dll','System.Drawing.dll','System.Windows.Forms.dll','System.Web.Extensions.dll','System.Device.dll','Accessibility.dll')
$options = @('/nologo','/codepage:65001','/target:winexe','/optimize+','/platform:x64',"/out:$out\Mosslight.exe","/win32manifest:$manifestPath")
foreach ($item in $refs) { $options += "/reference:$framework\$item" }
foreach ($item in @('Microsoft.Web.WebView2.Core.dll','Microsoft.Web.WebView2.WinForms.dll')) {
    $lib = Join-Path $out $item
    $options += "/reference:$lib"
}
$ico = Join-Path $root 'app.ico'
if (Test-Path -LiteralPath $ico) { $options += "/win32icon:$ico" }
$versionFile = Join-Path $cache 'Version.cs'
[IO.File]::WriteAllText($versionFile, ('[assembly: System.Reflection.AssemblyVersion("' + $assemblyVersion + '")]'))
& $compiler @options "$root\Host.cs" "$root\Desktop.cs" $versionFile
if ($LASTEXITCODE -ne 0) { throw "Build failed ($LASTEXITCODE)." }
$guide = [IO.File]::ReadAllText((Join-Path $project 'docs/guide.txt'))
$guide = $guide -replace '^([^\r\n]+)', ('$1 ' + $version)
[IO.File]::WriteAllText((Join-Path $out '游玩指南.txt'), $guide)
Write-Output "Built $out\Mosslight.exe ($version)"
