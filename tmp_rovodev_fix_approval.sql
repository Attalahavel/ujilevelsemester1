-- Quick fix untuk approval issue
-- Menambah kolom yang diperlukan untuk approval system

USE db_perpus;

-- Cek apakah kolom sudah ada, jika belum tambahkan
SET @sql = '';
SELECT COUNT(*) INTO @exists FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_SCHEMA = 'db_perpus' 
AND TABLE_NAME = 'borrowing' 
AND COLUMN_NAME = 'approved_by';

SET @sql = CASE 
    WHEN @exists = 0 THEN 'ALTER TABLE borrowing ADD COLUMN approved_by INT NULL AFTER notes;'
    ELSE 'SELECT "Column approved_by already exists" as status;'
END;

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Cek dan tambah kolom approved_at
SELECT COUNT(*) INTO @exists FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_SCHEMA = 'db_perpus' 
AND TABLE_NAME = 'borrowing' 
AND COLUMN_NAME = 'approved_at';

SET @sql = CASE 
    WHEN @exists = 0 THEN 'ALTER TABLE borrowing ADD COLUMN approved_at TIMESTAMP NULL AFTER approved_by;'
    ELSE 'SELECT "Column approved_at already exists" as status;'
END;

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Update status enum untuk mendukung workflow approval
ALTER TABLE borrowing MODIFY status ENUM('pending', 'approved', 'ready_pickup', 'borrowed', 'returned', 'rejected', 'overdue', 'lost') DEFAULT 'pending';

-- Tambah foreign key jika belum ada
SET @fk_exists = 0;
SELECT COUNT(*) INTO @fk_exists FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE 
WHERE TABLE_SCHEMA = 'db_perpus' 
AND TABLE_NAME = 'borrowing' 
AND CONSTRAINT_NAME = 'fk_borrowing_approved_by';

SET @sql = CASE 
    WHEN @fk_exists = 0 THEN 'ALTER TABLE borrowing ADD CONSTRAINT fk_borrowing_approved_by FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL;'
    ELSE 'SELECT "Foreign key fk_borrowing_approved_by already exists" as status;'
END;

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Tampilkan struktur tabel yang sudah diupdate
DESCRIBE borrowing;