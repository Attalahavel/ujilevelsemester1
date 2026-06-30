# 📚 Panduan Setup Database MySQL untuk Sistem Perpustakaan

## 🔧 Langkah-langkah Setup

### 1. Persiapan Database MySQL

1. **Pastikan MySQL sudah terinstall** di komputer Anda
2. **Login ke MySQL** dengan user root atau user dengan privilege CREATE DATABASE

```bash
mysql -u root -p
```

### 2. Jalankan Script Database

1. **Copy dan jalankan script** `database_setup.sql`:

```sql
source /path/to/your/project/my-app/database_setup.sql
```

Atau copy-paste isi file `database_setup.sql` ke MySQL command line.

### 3. Konfigurasi Environment Variables

1. **Copy file `.env.example`** menjadi `.env.local`:

```bash
cp .env.example .env.local
```

2. **Edit file `.env.local`** dengan konfigurasi database Anda:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=password_mysql_anda
DB_NAME=db_perpus
JWT_SECRET=rahasia_jwt_yang_panjang_dan_acak
```

### 4. Install Dependencies dan Jalankan Aplikasi

```bash
# Install dependencies
npm install

# Jalankan development server
npm run dev
```

## 📋 Struktur Database

### Tabel `users`
- **id**: Primary key (auto increment)
- **name**: Nama lengkap pengguna
- **email**: Email (unique)
- **password**: Password ter-hash dengan bcrypt
- **phone**: Nomor telepon
- **join_date**: Tanggal bergabung
- **status**: Status akun (Aktif/Nonaktif/Suspended)
- **role**: Role pengguna (user/admin/librarian)

### Tabel `aktivitas`
- **id**: Primary key (auto increment)
- **user_id**: Foreign key ke tabel users
- **aksi**: Jenis aktivitas (register, login, dll)
- **deskripsi**: Deskripsi aktivitas
- **created_at**: Waktu aktivitas

## 🔐 Fitur Register yang Sudah Dikonfigurasi

✅ **Validasi Input**:
- Semua field wajib diisi
- Format email valid
- Password minimal 6 karakter
- Konfirmasi password harus cocok

✅ **Keamanan**:
- Password di-hash menggunakan bcrypt
- Cek email duplikat
- Sanitasi input

✅ **Database Integration**:
- Simpan data ke tabel `users`
- Log aktivitas register ke tabel `aktivitas`
- Auto-assign role 'user' dan status 'Aktif'

✅ **Response Handling**:
- Error handling yang baik
- Success message
- Auto redirect ke login setelah berhasil register

## 🧪 Test Register Function

1. **Buka aplikasi** di `http://localhost:3000`
2. **Klik "Daftar"** atau navigasi ke `/register`
3. **Isi form** dengan data valid:
   - Nama: Test User
   - Email: test@example.com
   - Phone: 081234567890
   - Password: test123
   - Konfirmasi Password: test123
4. **Klik "Daftar Sekarang"**
5. **Cek database** untuk memastikan data tersimpan:

```sql
SELECT * FROM users WHERE email = 'test@example.com';
SELECT * FROM aktivitas WHERE aksi = 'register';
```

## 🚨 Troubleshooting

### Error: "Connection refused"
- Pastikan MySQL service sudah running
- Cek host dan port di file .env.local

### Error: "Table doesn't exist"
- Jalankan ulang script database_setup.sql
- Pastikan database db_perpus sudah dibuat

### Error: "Access denied"
- Cek username dan password MySQL di .env.local
- Pastikan user MySQL punya permission yang cukup

### Error: "Duplicate entry"
- Email sudah terdaftar di database
- Gunakan email yang berbeda untuk testing

## 📞 Support

Jika ada masalah, pastikan:
1. MySQL service running
2. File .env.local sudah dikonfigurasi dengan benar
3. Database dan tabel sudah dibuat
4. Dependencies sudah ter-install (npm install)

Happy coding! 🚀