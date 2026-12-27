# Deploy tlcpcrepairs.com to Cloudflare Pages from the committed tree.
# - Builds a clean staging export with `git archive HEAD` (tracked files only).
# - Excludes *.apk (Android toys downloads stay on GitHub Pages; _redirects sends
#   them to the github.io copy) and the GitHub-Pages-only CNAME/.nojekyll.
# - Deploys the staging dir with Wrangler. Production DNS is NOT touched here;
#   attach the custom domain once, separately, at cutover.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$stage = Join-Path $root '.axiom-scratch\pages-staging'
$tar = Join-Path $root '.axiom-scratch\staging.tar'

if (Test-Path $stage) { Remove-Item $stage -Recurse -Force }
New-Item -ItemType Directory -Path $stage | Out-Null

& 'C:\Program Files\Git\bin\git.exe' -C $root archive -o $tar HEAD
& 'C:\Windows\System32\tar.exe' -xf $tar -C $stage

Get-ChildItem $stage -Recurse -File -Filter '*.apk' | Remove-Item -Force
Remove-Item (Join-Path $stage 'CNAME') -ErrorAction SilentlyContinue
Remove-Item (Join-Path $stage '.nojekyll') -ErrorAction SilentlyContinue
# Keep internal tooling out of the public deploy (they stay in git + local workflows).
Remove-Item (Join-Path $stage 'tools') -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item (Join-Path $stage 'customizer') -Recurse -Force -ErrorAction SilentlyContinue
Get-ChildItem $stage -File -Filter '*.bat' | Remove-Item -Force
Remove-Item (Join-Path $stage '.gitignore') -ErrorAction SilentlyContinue
Remove-Item (Join-Path $stage 'data\reviews-pending.json') -ErrorAction SilentlyContinue

$apkLeft = (Get-ChildItem $stage -Recurse -File -Filter '*.apk').Count
Write-Host "Staging: $((Get-ChildItem $stage -Recurse -File).Count) files, $apkLeft APKs left (expect 0)"

& 'C:\Program Files\nodejs\npx.cmd' wrangler pages deploy $stage --project-name tlcpcrepairs --branch main --commit-dirty=true
