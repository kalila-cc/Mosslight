# Package only release inputs. Never traverse the workspace, archives or profiles.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$root = Split-Path -Parent $PSScriptRoot
$dist = Join-Path $root 'dist'
$runtime = Join-Path $dist 'Mosslight'
$version = (Get-Content -LiteralPath "$root/package.json" -Raw -Encoding UTF8 | ConvertFrom-Json).version
if ((Get-Item -LiteralPath "$runtime/Mosslight.exe").VersionInfo.FileVersion -ne "$version.0") {
    throw 'Rebuild the Windows host for the current package version.'
}

$release = @(
    'Mosslight.exe', '游玩指南.txt', 'WebView2Loader.dll',
    'Microsoft.Web.WebView2.Core.dll', 'Microsoft.Web.WebView2.WinForms.dll',
    'WebView2-LICENSE.txt', 'WebView2-NOTICE.txt',
    'app/index.html', 'app/life.js', 'app/weather.js', 'app/ThirdParty.txt',
    'app/town.js', 'app/town.css', 'app/town.js.LEGAL.txt'
)

# GitHub supplies source archives for every tag. Only the Windows ZIP is a release asset.
$destination = Join-Path $dist 'Mosslight-Windows-x64.zip'
$temp = "$destination.part"
if (Test-Path -LiteralPath $temp) { throw "Unfinished package $temp. Check the previous run." }
$zip = [IO.Compression.ZipFile]::Open($temp, 'Create', [Text.Encoding]::UTF8)
try {
    foreach ($relative in $release) {
        $file = Get-Item -LiteralPath (Join-Path $runtime $relative) -Force
        if ($file.PSIsContainer -or $file.Attributes -band [IO.FileAttributes]::ReparsePoint) {
            throw "Invalid package input $relative"
        }
        $entry = 'Mosslight/' + $relative
        $null = [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $file.FullName, $entry, 'Optimal')
    }
} finally { $zip.Dispose() }
Move-Item -LiteralPath $temp -Destination $destination -Force
Write-Output "Packed $destination ($($release.Count) files)"
