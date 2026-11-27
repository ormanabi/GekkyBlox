Set-Location $PSScriptRoot

$ghExe = "gh"
if (!(Get-Command gh -ErrorAction SilentlyContinue)) {
    if (Test-Path "C:\Program Files\GitHub CLI\gh.exe") {
        $ghExe = "C:\Program Files\GitHub CLI\gh.exe"
    } else {
        Write-Host "GitHub CLI (gh) kuruluyor..." -ForegroundColor Cyan
        winget install --id GitHub.cli -e --accept-source-agreements --accept-package-agreements
        $ghExe = "C:\Program Files\GitHub CLI\gh.exe"
    }
}

Write-Host "=== GekkyBlox GitHub & GitHub Pages Otomatik Yayıncı ===" -ForegroundColor Cyan
$ErrorActionPreference = "Continue"
& $ghExe auth status >$null 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "Tarayıcıda GitHub hesabınızı onaylayın..." -ForegroundColor Yellow
    "`n" | & $ghExe auth login --hostname github.com --git-protocol https --web -s workflow
    if ($LASTEXITCODE -ne 0) { throw "GitHub girişi tamamlanamadı." }
}

$owner = (& $ghExe api user --jq .login).Trim()
Write-Host "GitHub Kullanıcısı: $owner" -ForegroundColor Green

& $ghExe repo view "$owner/GekkyBlox" >$null 2>&1
if ($LASTEXITCODE -ne 0) {
    & $ghExe repo create GekkyBlox --public --source=. --remote=origin --push --description "GEKKY BLOX — Next-Generation 3D Gaming Universe, Gekky Studio, VR & Android Platform (.EXE + .APK + Web)"
} else {
    git remote remove origin >$null 2>&1
    git remote add origin "https://github.com/$owner/GekkyBlox.git"
    git push -u origin main --force
}

Write-Host "GitHub Pages (/docs) aktifleştiriliyor..." -ForegroundColor Cyan
& $ghExe api "repos/$owner/GekkyBlox/pages" -X POST -f "source[branch]=main" -f "source[path]=/docs" >$null 2>&1
if ($LASTEXITCODE -ne 0) {
    & $ghExe api "repos/$owner/GekkyBlox/pages" -X PUT -f "source[branch]=main" -f "source[path]=/docs" >$null 2>&1
}

Write-Host "GitHub Release v3.0.0 (.EXE ve .APK dosyaları) yükleniyor..." -ForegroundColor Cyan
$releaseAssets = @("$PSScriptRoot\GekkyBlox.exe", "$PSScriptRoot\GekkyBloxStudio.exe")
if (Test-Path "$PSScriptRoot\GekkyBlox.apk") {
    $releaseAssets += "$PSScriptRoot\GekkyBlox.apk"
}
& $ghExe release view v3.0.0 --repo "$owner/GekkyBlox" >$null 2>&1
if ($LASTEXITCODE -ne 0) {
    & $ghExe release create v3.0.0 @releaseAssets --repo "$owner/GekkyBlox" --title "GEKKY BLOX & Gekky Studio v3.0.0 (.EXE + .APK + VR)" --notes "GEKKY BLOX v3.0.0 Tam Sürüm: GekkyBlox.exe (Windows Masaüstü İstemcisi + VR + R6/R15 + Gekky Coin), GekkyBloxStudio.exe (3D Oyun Motoru + Terrain + AI + GekkyScript IDE) ve GekkyBlox.apk (Android Mobil & VR Paketi)."
} else {
    & $ghExe release upload v3.0.0 @releaseAssets --clobber --repo "$owner/GekkyBlox"
}

$repoUrl = "https://github.com/$owner/GekkyBlox"
$siteUrl = "https://$owner.github.io/GekkyBlox/"
Write-Host ""
Write-Host "==========================================================" -ForegroundColor Green
Write-Host "BAŞARIYLA YAYINLANDI!" -ForegroundColor Green
Write-Host "GitHub Deposu : $repoUrl" -ForegroundColor Cyan
Write-Host "Canlı Web Site: $siteUrl (1-2 dk içinde aktif olur)" -ForegroundColor Yellow
Write-Host "==========================================================" -ForegroundColor Green
Start-Process $repoUrl
