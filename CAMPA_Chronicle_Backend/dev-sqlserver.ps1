# Runs the backend (with auto-reload) against Microsoft SQL Server instead of MySQL.
# Override DB_URL / DB_USERNAME / DB_PASSWORD to connect to another SQL Server.
if (-not $env:DB_URL) { $env:DB_URL = 'jdbc:sqlserver://localhost:1433;databaseName=campa_chronicle;encrypt=true;trustServerCertificate=true' }
if (-not $env:DB_USERNAME -and -not $env:DB_USER) { $env:DB_USERNAME = 'campa' }
if (-not $env:HIBERNATE_USE_NATIONALIZED_CHARACTER_DATA) { $env:HIBERNATE_USE_NATIONALIZED_CHARACTER_DATA = 'true' }
if (-not $env:HIBERNATE_AUTO_QUOTE_KEYWORD) { $env:HIBERNATE_AUTO_QUOTE_KEYWORD = 'true' }
& (Join-Path $PSScriptRoot 'dev.ps1')