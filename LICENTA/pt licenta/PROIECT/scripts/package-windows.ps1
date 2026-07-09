param(
  [switch]$SkipNpmInstall,
  [switch]$SkipTests
)

$ErrorActionPreference = "Stop"

$projectRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$backendDir = Join-Path $projectRoot "backend"
$desktopProject = Join-Path $projectRoot "desktop\StatFunctii.Desktop\StatFunctii.Desktop.csproj"
$distDir = Join-Path $projectRoot "dist-executable"
$inputDir = Join-Path $distDir "input"
$serverImageDir = Join-Path $distDir "server-image"
$desktopDir = Join-Path $distDir "desktop"

& (Join-Path $PSScriptRoot "build-app.ps1") -SkipNpmInstall:$SkipNpmInstall -SkipTests:$SkipTests

$jpackage = Get-Command "jpackage" -ErrorAction SilentlyContinue
if ($null -eq $jpackage) {
  throw "jpackage nu este disponibil in PATH. Foloseste JDK 21+ si verifica JAVA_HOME/PATH."
}

$jar = Get-ChildItem -Path (Join-Path $backendDir "target") -Filter "*.jar" |
  Where-Object { $_.Name -notlike "*.original" } |
  Sort-Object LastWriteTime -Descending |
  Select-Object -First 1

if ($null -eq $jar) {
  throw "Nu am gasit jar-ul in backend\target."
}

if (Test-Path $distDir) {
  Remove-Item -LiteralPath $distDir -Recurse -Force
}
New-Item -ItemType Directory -Path $inputDir | Out-Null
New-Item -ItemType Directory -Path $serverImageDir | Out-Null
New-Item -ItemType Directory -Path $desktopDir | Out-Null

Copy-Item -LiteralPath $jar.FullName -Destination (Join-Path $inputDir $jar.Name) -Force

Write-Host "==> Creating internal Java runtime image with jpackage"
& jpackage `
  --type app-image `
  --name "StatFunctiiServer" `
  --input $inputDir `
  --main-jar $jar.Name `
  --dest $serverImageDir `
  --win-console `
  --java-options "-Dfile.encoding=UTF-8" `
  --java-options "-Dspring.profiles.active=standalone" `
  --java-options "-Dapp.standalone.open-browser=false"

if ($LASTEXITCODE -ne 0) {
  throw "jpackage failed with exit code $LASTEXITCODE."
}

$serverAppDir = Join-Path $serverImageDir "StatFunctiiServer"
if (-not (Test-Path $serverAppDir)) {
  throw "Nu am gasit imaginea interna generata de jpackage: $serverAppDir"
}

Write-Host "==> Publishing desktop WebView wrapper"
& dotnet publish $desktopProject `
  -c Release `
  -r win-x64 `
  --self-contained true `
  -p:PublishSingleFile=true `
  -p:IncludeNativeLibrariesForSelfExtract=true `
  -p:EnableCompressionInSingleFile=true `
  -o $desktopDir

if ($LASTEXITCODE -ne 0) {
  throw "dotnet publish failed with exit code $LASTEXITCODE."
}

Copy-Item -LiteralPath $serverAppDir -Destination (Join-Path $desktopDir "server") -Recurse -Force

$exe = Join-Path $desktopDir "StatFunctii.exe"

Write-Host ""
Write-Host "Executabil generat:"
if (Test-Path $exe) {
  Write-Host "  $exe"
} else {
  Write-Host "  $desktopDir"
}
Write-Host ""
Write-Host "Important: executabilul este o aplicatie desktop WebView si foloseste baza locala H2 din %USERPROFILE%\\.statfunctii."
