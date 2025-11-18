# Скрипт для запуска Express сервера

Write-Host "========================================" -ForegroundColor Green
Write-Host "Запуск Autopark приложения" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green

$serverPath = "C:\Users\masha\Desktop\autopark\server"
$url = "http://localhost:4000"

Write-Host "`nПереход в папку сервера..." -ForegroundColor Yellow
cd $serverPath

Write-Host "Запуск Node.js сервера..." -ForegroundColor Yellow
node ./server.js

Write-Host "`nСервер доступен на: $url" -ForegroundColor Green
