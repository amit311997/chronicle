# Dev mode: runs the backend and recompiles automatically when a file under src\main changes.
# spring-boot-devtools then restarts the app in ~2-5 s, so code / application.properties edits show up without a manual restart.
# Usage (from this folder):  powershell -ExecutionPolicy Bypass -File .\dev.ps1
$ErrorActionPreference = 'Stop'
$here = $PSScriptRoot
Set-Location $here

Write-Host "Compiling..." -ForegroundColor Cyan
mvn -q compile
$app = Start-Process mvn -ArgumentList '-q', 'spring-boot:run' -WorkingDirectory $here -NoNewWindow -PassThru

$watcher = New-Object IO.FileSystemWatcher (Join-Path $here 'src\main'), '*.*'
$watcher.IncludeSubdirectories = $true
$watcher.NotifyFilter = [IO.NotifyFilters]'LastWrite, FileName'
$watcher.EnableRaisingEvents = $true
Register-ObjectEvent $watcher Changed -SourceIdentifier src.changed | Out-Null
Register-ObjectEvent $watcher Created -SourceIdentifier src.created | Out-Null
Register-ObjectEvent $watcher Renamed -SourceIdentifier src.renamed | Out-Null
Write-Host "Watching src\main - save a file and the backend reloads automatically. Ctrl+C to stop." -ForegroundColor Green

try {
    while (-not $app.HasExited) {
        $e = Wait-Event -Timeout 1
        if (-not $e) { continue }
        Start-Sleep -Milliseconds 700   # debounce: editors save in several steps
        Get-Event | Remove-Event
        Write-Host "$(Get-Date -Format HH:mm:ss) change in $($e.SourceEventArgs.Name) - recompiling..." -ForegroundColor Yellow
        mvn -q compile
        if ($LASTEXITCODE -eq 0) { Write-Host "Compiled - devtools is restarting the app" -ForegroundColor Green }
        else { Write-Host "Compile failed - fix the error above (the app keeps running the last good build)" -ForegroundColor Red }
    }
} finally {
    Get-EventSubscriber | Unregister-Event
    $watcher.Dispose()
    if (-not $app.HasExited) { taskkill /PID $app.Id /T /F | Out-Null }   # also stops the forked java process
}