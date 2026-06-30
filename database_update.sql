-- Update untuk mendukung sistem approval perpustakaan
-- Jalankan script ini untuk update database yang sudah ada

USE db_perpus;

-- Update enum status pada tabel borrowing untuk workflow perpustakaan
ALTER TABLE borrowing MODIFY status ENUM('pending', 'approved', 'ready_pickup', 'borrowed', 'returned', 'rejected', 'overdue', 'lost') DEFAULT 'pending';

-- Tambah kolom untuk informasi pickup dan approval
ALTER TABLE borrowing 
ADD COLUMN approved_by INT NULL AFTER notes,
ADD COLUMN approved_at TIMESTAMP NULL AFTER approved_by,
ADD COLUMN pickup_date DATE NULL AFTER approved_at,
ADD COLUMN rejection_reason TEXT NULL AFTER pickup_date;

-- Tambah foreign key untuk approved_by
ALTER TABLE borrowing 
ADD CONSTRAINT fk_borrowing_approved_by 
FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL;

-- Update indexes
CREATE INDEX idx_borrowing_approved_by ON borrowing(approved_by);
CREATE INDEX idx_borrowing_pickup_date ON borrowing(pickup_date);

-- Tampilkan struktur tabel yang sudah diupdate
DESCRIBE borrowing;