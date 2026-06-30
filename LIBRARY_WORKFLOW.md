# Sistem Peminjaman Buku Perpustakaan Online

## 🔄 Workflow Peminjaman Buku

### 1. **USER: Ajukan Peminjaman** 
- User browse buku di website
- User klik "Pinjam Buku" 
- Sistem cek ketersediaan
- Status: `pending`
- **API**: `POST /api/borrow`

### 2. **ADMIN: Review & Approval**
- Admin lihat daftar permintaan peminjaman
- Admin approve/reject permintaan
- Jika approve: stok buku di-reserve
- Status: `approved` atau `rejected`
- **API**: `POST /api/borrowing/approve`

### 3. **USER: Ambil Buku di Perpustakaan**
- User datang ke perpustakaan
- Pustakawan scan/input borrowing ID
- Buku diserahkan kepada user
- Status: `borrowed`
- **API**: `POST /api/borrowing/pickup`

### 4. **USER: Kembalikan Buku**
- User datang ke perpustakaan untuk kembalikan
- Pustakawan terima buku
- Status: `returned`
- Stok buku kembali tersedia

---

## 📊 Status Peminjaman

| Status | Deskripsi | Yang Bisa Akses |
|--------|-----------|-----------------|
| `pending` | Menunggu approval admin | Admin |
| `approved` | Disetujui, siap pickup | User, Pustakawan |
| `rejected` | Ditolak admin | User |
| `borrowed` | Buku sudah diambil | Pustakawan |
| `returned` | Buku sudah dikembalikan | Pustakawan |
| `overdue` | Terlambat mengembalikan | Pustakawan |

---

## 🔗 API Endpoints

### User Endpoints
- `POST /api/borrow` - Ajukan peminjaman
- `GET /api/borrowing?userId={id}` - Lihat status peminjaman

### Admin Endpoints  
- `GET /api/borrowing?role=admin` - Lihat semua permintaan
- `POST /api/borrowing/approve` - Approve/Reject permintaan

### Pustakawan Endpoints
- `POST /api/borrowing/pickup` - Proses pengambilan buku
- `POST /api/borrowing/return` - Proses pengembalian buku

---

## 💡 Keuntungan Sistem Ini

✅ **Kontrol Admin**: Admin bisa mengatur siapa yang boleh pinjam  
✅ **Manajemen Stok**: Stok terkontrol dengan baik  
✅ **Audit Trail**: Semua aktivitas tercatat  
✅ **User Experience**: User tahu status peminjaman real-time  
✅ **Efisiensi**: Mengurangi antrian di perpustakaan  

---

## 🚀 Next Steps

1. **Jalankan database update**:
   ```sql
   -- Jalankan file database_update.sql
   ```

2. **Test workflow**:
   - User ajukan peminjaman
   - Admin approve
   - Pustakawan proses pickup

3. **Frontend integration**:
   - Buat UI untuk admin approval
   - Update user dashboard untuk status tracking