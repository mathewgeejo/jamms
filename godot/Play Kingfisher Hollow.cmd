@echo off
setlocal
pushd "%~dp0" || exit /b 1
where godot.exe >nul 2>&1 || (
    echo Open project.godot with Godot 4 to play Kingfisher Hollow.
    pause
    exit /b 1
)
if not exist ".godot\imported\land.png-*.ctex" (
    start "" /wait godot.exe --headless --editor --import --path .
    if errorlevel 1 exit /b 1
)
start "" godot.exe --path .
popd
