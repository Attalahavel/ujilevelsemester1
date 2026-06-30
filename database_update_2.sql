-- Database Update 2: Tambahan field untuk return dan tracking
USE db_perpus;

-- Tambah kolom untuk tracking pengembalian buku
ALTER TABLE borrowing 
ADD COLUMN IF NOT EXISTS return_date DATE NULL AFTER pickup_date,
ADD COLUMN IF NOT EXISTS return_condition ENUM('good', 'damaged', 'lost') NULL AFTER return_date,
ADD COLUMN IF NOT EXISTS return_notes TEXT NULL AFTER return_condition;

-- Update aktivitas table untuk lebih fleksibel
ALTER TABLE aktivitas 
MODIFY aksi VARCHAR(50) NOT NULL;

-- Tambah indexes untuk performance
CREATE INDEX IF NOT EXISTS idx_borrowing_return_date ON borrowing(return_date);
CREATE INDEX IF NOT EXISTS idx_borrowing_status_date ON borrowing(status, created_at);
CREATE INDEX IF NOT EXISTS idx_aktivitas_user_aksi ON aktivitas(user_id, aksi);

-- Insert sample aktivitas types untuk konsistensi
INSERT IGNORE INTO aktivitas (user_id, aksi, deskripsi, created_at) VALUES 
(1, 'request_borrow', 'Sample: Mengajukan peminjaman buku', NOW()),
(1, 'borrowing_approved', 'Sample: Peminjaman disetujui admin', NOW()),
(1, 'book_picked_up', 'Sample: Mengambil buku di perpustakaan', NOW()),
(1, 'book_returned', 'Sample: Mengembalikan buku', NOW()),
(1, 'late_fee', 'Sample: Denda keterlambatan', NOW());

-- Update status overdue otomatis untuk buku yang terlambat
UPDATE borrowing 
SET status = 'overdue' 
WHERE status = 'borrowed' 
AND due_date < CURDATE() 
AND return_date IS NULL;

-- Show updated structure
DESCRIBE borrowing;

SELECT 'Database Update 2 completed! Added return tracking fields.' as status;