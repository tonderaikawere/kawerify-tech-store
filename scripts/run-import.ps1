$ErrorActionPreference = 'Stop'

$downloads = Join-Path $env:USERPROFILE 'Downloads'
$desktop = Join-Path $env:USERPROFILE 'Desktop'
$projectRoot = (Get-Location).Path

function Find-ServiceAccountJson {
  param([string[]]$SearchPaths)

  foreach ($p in $SearchPaths) {
    if (-not (Test-Path $p)) { continue }
    $found = Get-ChildItem -Path $p -Recurse -File -ErrorAction SilentlyContinue |
      Where-Object { $_.Name -match 'firebase-adminsdk-.*\.json$' } |
      Where-Object { $_.FullName -notmatch '\\node_modules\\' } |
      Select-Object -First 1

    if ($found) { return $found.FullName }
  }

  return $null
}

Write-Host "Searching for Firebase Admin SDK service account JSON..."
Write-Host "- Downloads: $downloads"
Write-Host "- Desktop:   $desktop"
Write-Host "- Project:   $projectRoot"

$serviceAccountPath = Find-ServiceAccountJson -SearchPaths @($downloads, $desktop, $projectRoot)

if (-not $serviceAccountPath) {
  Write-Host "\nI couldn't find a firebase-adminsdk-*.json automatically." -ForegroundColor Yellow
  Write-Host "This is NOT google-services.json. You must download it from Firebase Console -> Project Settings -> Service accounts -> Generate new private key." -ForegroundColor Yellow
  $serviceAccountPath = Read-Host "Paste the FULL path to your firebase-adminsdk-*.json file"
}

if (-not $serviceAccountPath -or -not (Test-Path $serviceAccountPath)) {
  throw "Service account path does not exist: $serviceAccountPath"
}

$env:GOOGLE_APPLICATION_CREDENTIALS = $serviceAccountPath
Write-Host "Using service account: $env:GOOGLE_APPLICATION_CREDENTIALS"

Write-Host "Running catalog import (products + categories) ..."
& npm run import:catalog
if ($LASTEXITCODE -ne 0) { throw "Catalog import failed" }

Write-Host "Deploying Firestore rules ..."
& npm run deploy:rules
if ($LASTEXITCODE -ne 0) { throw "Rules deploy failed" }

Write-Host "Verifying Firestore document counts ..."
& node scripts/verify-firestore.mjs
if ($LASTEXITCODE -ne 0) { throw "Verification failed" }

Write-Host "All done. Refresh /admin/products to see your full catalog." 
