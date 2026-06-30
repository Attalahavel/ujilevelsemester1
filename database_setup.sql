-- Database Setup untuk Sistem Perpustakaan
-- Jalankan script ini di MySQL untuk membuat tabel yang diperlukan

-- Buat database (opsional, jika belum ada)
CREATE DATABASE IF NOT EXISTS db_perpus CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE db_perpus;

-- Tabel Users
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NULL,
    join_date DATE NOT NULL DEFAULT (CURRENT_DATE),
    status ENUM('Aktif', 'Nonaktif', 'Suspended') DEFAULT 'Aktif',
    role ENUM('user', 'admin', 'librarian') DEFAULT 'user',
    profile_image VARCHAR(255) NULL,
    address TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabel Aktivitas untuk logging
CREATE TABLE IF NOT EXISTS aktivitas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    aksi VARCHAR(100) NOT NULL,
    deskripsi TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Tabel Categories untuk buku
CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    description TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Books
CREATE TABLE IF NOT EXISTS books (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(255) NOT NULL,
    category_id INT NULL,
    isbn VARCHAR(20) UNIQUE NULL,
    publisher VARCHAR(255) NULL,
    publication_year YEAR NULL,
    description TEXT NULL,
    stock INT DEFAULT 0,
    available_stock INT DEFAULT 0,
    cover_image VARCHAR(255) NULL,
    location VARCHAR(100) NULL,
    status ENUM('Available', 'Maintenance', 'Lost', 'Damaged') DEFAULT 'Available',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- Tabel Borrowing untuk peminjaman buku
CREATE TABLE IF NOT EXISTS borrowing (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    book_id INT NOT NULL,
    borrow_date DATE NOT NULL DEFAULT (CURRENT_DATE),
    due_date DATE NOT NULL,
    return_date DATE NULL,
    status ENUM('Borrowed', 'Returned', 'Overdue', 'Lost') DEFAULT 'Borrowed',
    fine_amount DECIMAL(10,2) DEFAULT 0.00,
    notes TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
);

-- Insert sample categories
INSERT IGNORE INTO categories (name, description) VALUES
('Fiksi', 'Novel, cerita pendek, dan karya fiksi lainnya'),
('Non-Fiksi', 'Buku faktual, biografi, sejarah'),
('Teknologi', 'Buku tentang teknologi, programming, IT'),
('Pendidikan', 'Buku pelajaran, referensi akademik'),
('Kesehatan', 'Buku tentang kesehatan, kedokteran, psikologi'),
('Bisnis', 'Buku tentang manajemen, ekonomi, entrepreneurship'),
('Agama', 'Buku-buku keagamaan dan spiritual'),
('Sains', 'Buku tentang matematika, fisika, kimia, biologi');

-- Insert sample admin user (password: admin123)
INSERT IGNORE INTO users (name, email, password, phone, status, role) VALUES
('Administrator', 'admin@perpus.com', '$2a$10$vQ8qN0.9XGK7qVk8QUxODej5yNqFx6gNZqFzKpU9YQfZQwdwdwdwd', '081234567890', 'Aktif', 'admin');

-- Indexes untuk performa
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_books_title ON books(title);
CREATE INDEX idx_books_author ON books(author);
CREATE INDEX idx_books_category ON books(category_id);
CREATE INDEX idx_borrowing_user ON borrowing(user_id);
CREATE INDEX idx_borrowing_book ON borrowing(book_id);
CREATE INDEX idx_borrowing_status ON borrowing(status);
CREATE INDEX idx_aktivitas_user ON aktivitas(user_id);

-- Tampilkan struktur tabel yang telah dibuat
SHOW TABLES;
DESCRIBE users;