param(
  [switch]$SkipNpmInstall,
  [switch]$SkipTests
)

$ErrorActionPreference = "Stop"

$projectRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$frontendDir = Join-Path $projectRoot "frontend\stat-frontend"
$backendDir = Join-Path $projectRoot "backend"
$frontendDist = Join-Path $frontendDir "dist"
$backendStatic = Join-Path $backendDir "src\main\resources\static"

Write-Host "==> Building frontend"
Push-Location $frontendDir
try {
  if (-not $SkipNpmInstall -and -not (Test-Path (Join-Path $frontendDir "node_modules"))) {
    npm install
  }
  npm run build
}
finally {
  Pop-Location
}

if (-not (Test-Path (Join-Path $frontendDist "index.html"))) {
  throw "Frontend build did not produce dist\index.html."
}

Write-Host "==> Copying frontend dist into backend static resources"
$resolvedStatic = Resolve-Path $backendStatic -ErrorAction SilentlyContinue
if ($null -eq $resolvedStatic) {
  New-Item -ItemType Directory -Path $backendStatic | Out-Null
  $resolvedStatic = Resolve-Path $backendStatic
}

$resolvedBackend = Resolve-Path $backendDir
if (-not $resolvedStatic.Path.StartsWith($resolvedBackend.Path, [System.StringComparison]::OrdinalIgnoreCase)) {
  throw "Refusing to clean a static directory outside backend: $($resolvedStatic.Path)"
}

Get-ChildItem -LiteralPath $resolvedStatic.Path -Force | ForEach-Object {
  Remove-Item -LiteralPath $_.FullName -Recurse -Force
}
Copy-Item -Path (Join-Path $frontendDist "*") -Destination $resolvedStatic.Path -Recurse -Force

Write-Host "==> Packaging Spring Boot jar"
Push-Location $backendDir
try {
  $mavenArgs = @("clean", "package")
  if ($SkipTests) {
    $mavenArgs += "-DskipTests"
  }
  & ".\mvnw.cmd" @mavenArgs
  if ($LASTEXITCODE -ne 0) {
    throw "Maven package failed with exit code $LASTEXITCODE."
  }
}
finally {
  Pop-Location
}

$jar = Get-ChildItem -Path (Join-Path $backendDir "target") -Filter "*.jar" |
  Where-Object { $_.Name -notlike "*.original" } |
  Sort-Object LastWriteTime -Descending |
  Select-Object -First 1

if ($null -eq $jar) {
  throw "No packaged jar found in backend\target."
}

Write-Host ""
Write-Host "Build complet:"
Write-Host "  $($jar.FullName)"
Write-Host ""
Write-Host "Pornire jar:"
Write-Host "  java -jar `"$($jar.FullName)`""
Write-Host "  apoi deschide http://localhost:8080"
