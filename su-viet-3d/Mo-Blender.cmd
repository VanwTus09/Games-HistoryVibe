@echo off
setlocal
set "scene=%~dp0assets\TuPhuc.blend"
set "app=%~dp0.work\blender-4.5.18-windows-x64\blender.exe"
if exist "%app%" goto open
set "app=%ProgramFiles%\Blender Foundation\Blender 4.5\blender.exe"
if exist "%app%" goto open
where blender.exe >nul 2>&1
if errorlevel 1 (
    echo Mo assets\TuPhuc.blend bang Blender 4.5 LTS.
    pause
    exit /b 1
)
set "app=blender.exe"
:open
"%app%" "%scene%"
