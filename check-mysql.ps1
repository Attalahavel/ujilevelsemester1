# Script PowerShell untuk mengecek status MySQL
# Jalankan dengan: powershell -ExecutionPolicy Bypass -File check-mysql.ps1

Write-Host "🔍 Checking MySQL Status..." -ForegroundColor Blue
Write-Host "================================" -ForegroundColor Blue

# 1. Cek MySQL Service
Write-Host "`n1. 🔧 Checking MySQL Service Status..." -ForegroundColor Yellow
try {
    $mysqlService = Get-Service -Name "*mysql*" -ErrorAction SilentlyContinue
    if ($mysqlService) {
        foreach ($service in $mysqlService) {
            $status = if ($service.Status -eq 'Running') { "✅ RUNNING" } else { "❌ STOPPED" }
            Write-Host "   $($service.Name): $status" -ForegroundColor $(if ($service.Status -eq 'Running') { 'Green' } else { 'Red' })
        }
    } else {
        Write-Host "   ❌ No MySQL service found" -ForegroundColor Red
        Write-Host "   💡 Install MySQL Server or XAMPP/WAMP" -ForegroundColor Cyan
    }
} catch {
    Write-Host "   ❌ Error checking service: $_" -ForegroundColor Red
}

# 2. Cek Port MySQL (3306)
Write-Host "`n2. 🌐 Checking MySQL Port (3306)..." -ForegroundColor Yellow
try {
    $connection = Test-NetConnection -ComputerName localhost -Port 3306 -WarningAction SilentlyContinue
    if ($connection.TcpTestSucceeded) {
        Write-Host "   ✅ Port 3306 is OPEN (MySQL is listening)" -ForegroundColor Green
    } else {
        Write-Host "   ❌ Port 3306 is CLOSED (MySQL not running)" -ForegroundColor Red
    }
} catch {
    Write-Host "   ❌ Error checking port: $_" -ForegroundColor Red
}

# 3. Cek MySQL di Program Files
Write-Host "`n3. 📁 Checking MySQL Installation..." -ForegroundColor Yellow
$mysqlPaths = @(
    "C:\Program Files\MySQL",
    "C:\Program Files (x86)\MySQL", 
    "C:\xampp\mysql",
    "C:\wamp64\bin\mysql",
    "C:\wamp\bin\mysql"
)

$found = $false
foreach ($path in $mysqlPaths) {
    if (Test-Path $path) {
        Write-Host "   ✅ Found MySQL at: $path" -ForegroundColor Green
        $found = $true
        
        # Cek mysql.exe
        $mysqlExe = Get-ChildItem -Path $path -Recurse -Name "mysql.exe" -ErrorAction SilentlyContinue | Select-Object -First 1
        if ($mysqlExe) {
            Write-Host "   ✅ mysql.exe found" -ForegroundColor Green
        }
        
        # Cek mysqld.exe
        $mysqldExe = Get-ChildItem -Path $path -Recurse -Name "mysqld.exe" -ErrorAction SilentlyContinue | Select-Object -First 1
        if ($mysqldExe) {
            Write-Host "   ✅ mysqld.exe found" -ForegroundColor Green
        }
    }
}

if (-not $found) {
    Write-Host "   ❌ MySQL installation not found in common paths" -ForegroundColor Red
}

# 4. Cek Environment Variables
Write-Host "`n4. 🔧 Checking Environment Variables..." -ForegroundColor Yellow
$pathEnv = $env:PATH
if ($pathEnv -like "*mysql*") {
    Write-Host "   ✅ MySQL found in PATH environment variable" -ForegroundColor Green
} else {
    Write-Host "   ⚠️  MySQL not found in PATH" -ForegroundColor Yellow
    Write-Host "   💡 You may need to add MySQL bin folder to PATH" -ForegroundColor Cyan
}

# 5. Test MySQL Command
Write-Host "`n5. ⚡ Testing MySQL Command..." -ForegroundColor Yellow
try {
    $mysqlVersion = & mysql --version 2>$null
    if ($mysqlVersion) {
        Write-Host "   ✅ MySQL command works: $mysqlVersion" -ForegroundColor Green
    }
} catch {
    Write-Host "   ❌ MySQL command not working" -ForegroundColor Red
    Write-Host "   💡 Try: mysql -u root -p" -ForegroundColor Cyan
}

# 6. Cek file .env.local
Write-Host "`n6. ⚙️  Checking .env.local file..." -ForegroundColor Yellow
$envFile = ".\my-app\.env.local"
if (Test-Path $envFile) {
    Write-Host "   ✅ .env.local file exists" -ForegroundColor Green
    
    $envContent = Get-Content $envFile -ErrorAction SilentlyContinue
    $dbConfig = $envContent | Where-Object { $_ -match "^DB_" }
    
    if ($dbConfig) {
        Write-Host "   ✅ Database configuration found:" -ForegroundColor Green
        foreach ($config in $dbConfig) {
            Write-Host "      $config" -ForegroundColor Gray
        }
    } else {
        Write-Host "   ⚠️  No DB_ configuration found in .env.local" -ForegroundColor Yellow
    }
} else {
    Write-Host "   ❌ .env.local file not found" -ForegroundColor Red
    Write-Host "   💡 Create from .env.example template" -ForegroundColor Cyan
}

# 7. Summary dan Next Steps
Write-Host "`nSUMMARY & NEXT STEPS:" -ForegroundColor Blue
Write-Host "================================" -ForegroundColor Blue

Write-Host "`nTo start MySQL service:" -ForegroundColor Yellow
Write-Host "   net start mysql" -ForegroundColor Gray
Write-Host "   # or via Services.msc" -ForegroundColor Gray

Write-Host "`nTo test database connection:" -ForegroundColor Yellow
Write-Host "   mysql -u root -p" -ForegroundColor Gray
Write-Host "   # Then run: SHOW DATABASES;" -ForegroundColor Gray

Write-Host "`nTo test via web browser:" -ForegroundColor Yellow
Write-Host "   npm run dev" -ForegroundColor Gray
Write-Host "   # Then visit: http://localhost:3000/test-db" -ForegroundColor Gray

Write-Host "`nDatabase setup:" -ForegroundColor Yellow
Write-Host "   mysql -u root -p" -ForegroundColor Gray
Write-Host "   # Then paste the SQL script content" -ForegroundColor Gray

Write-Host "`nDone!" -ForegroundColor Green