@echo off
cd /d "%~dp0"
title Deploy TLC reviews to Cloudflare Pages
set GIT_AUTHOR_NAME=tomc69-sys
set GIT_AUTHOR_EMAIL=tomc69-sys@users.noreply.github.com
set GIT_COMMITTER_NAME=tomc69-sys
set GIT_COMMITTER_EMAIL=tomc69-sys@users.noreply.github.com
set "GIT_EXE=C:\Program Files\Git\bin\git.exe"

echo === 1 of 3: Rebuilding reviews.html from approved reviews ===
"%LOCALAPPDATA%\Programs\Python\Python312\python.exe" tools\build_reviews.py
if errorlevel 1 (
    echo.
    echo Rebuild failed. Nothing was published.
    pause
    exit /b 1
)

echo === 2 of 3: Committing review changes ===
"%GIT_EXE%" add reviews.html data/reviews-approved.json
"%GIT_EXE%" diff --cached --quiet
if errorlevel 1 (
    "%GIT_EXE%" commit -m "Publish approved customer reviews."
    if errorlevel 1 (
        echo.
        echo Commit failed. Nothing was published.
        pause
        exit /b 1
    )
    "%GIT_EXE%" push origin HEAD
    if errorlevel 1 (
        echo.
        echo Push failed. The commit is saved locally - fix the git error and run this again.
        pause
        exit /b 1
    )
) else (
    echo No review changes to commit.
)

echo === 3 of 3: Deploying committed site to Cloudflare Pages ===
powershell -NoProfile -ExecutionPolicy Bypass -File "tools\deploy-pages.ps1"
if errorlevel 1 (
    echo.
    echo Deploy failed. Reviews are committed but not live yet - fix the error above and run this again.
    pause
    exit /b 1
)

echo.
echo === Done. Live at https://tlcpcrepairs.com/reviews ===
echo Note: only committed files were deployed. Uncommitted edits elsewhere
echo in this folder are NOT published - commit them first if you want them live.
pause
