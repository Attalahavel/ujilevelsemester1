# Script untuk memperbaiki masalah approval database
# Pastikan MySQL sudah terinstall dan dapat diakses

Write-Host "🔧 Memperbaiki masalah approval database..." -ForegroundColor Yellow

# Cek apakah mysql command tersedia
try {
    mysql --version | Out-Null
    Write-Host "✅ MySQL client ditemukan" -ForegroundColor Green
} catch {
    Write-Host "❌ MySQL client tidak ditemukan. Pastikan MySQL sudah terinstall." -ForegroundColor Red
    exit 1
}

# Prompt untuk database credentials
$dbHost = Read-Host "Database Host (default: localhost)"
if ([string]::IsNullOrWhiteSpace($dbHost)) { $dbHost = "localhost" }

$dbUser = Read-Host "Database User (default: root)"
if ([string]::IsNullOrWhiteSpace($dbUser)) { $dbUser = "root" }

$dbPassword = Read-Host "Database Password" -AsSecureString
$dbPasswordPlain = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto([System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($dbPassword))

$dbName = Read-Host "Database Name (default: db_perpus)"
if ([string]::IsNullOrWhiteSpace($dbName)) { $dbName = "db_perpus" }

Write-Host "🔄 Menjalankan update database..." -ForegroundColor Blue

try {
    # Jalankan script SQL
    if ([string]::IsNullOrWhiteSpace($dbPasswordPlain)) {
        mysql -h $dbHost -u $dbUser $dbName -e "source tmp_rovodev_fix_approval.sql"
    } else {
        mysql -h $dbHost -u $dbUser -p$dbPasswordPlain $dbName -e "source tmp_rovodev_fix_approval.sql"
    }
    
    Write-Host "✅ Database berhasil diupdate!" -ForegroundColor Green
    Write-Host "✅ Kolom 'approved_by' dan 'approved_at' telah ditambahkan" -ForegroundColor Green
    Write-Host "✅ Status enum telah diupdate untuk mendukung workflow approval" -ForegroundColor Green
    
} catch {
    Write-Host "❌ Error saat mengupdate database: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "💡 Coba jalankan script SQL secara manual:" -ForegroundColor Yellow
    Write-Host "   mysql -h $dbHost -u $dbUser -p $dbName < tmp_rovodev_fix_approval.sql" -ForegroundColor Cyan
}

Write-Host "🎉 Selesai! Sekarang approval peminjaman seharusnya berfungsi normal." -ForegroundColor Green