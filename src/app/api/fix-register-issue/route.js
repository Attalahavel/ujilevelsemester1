import { NextResponse } from 'next/server';
import mysql from 'mysql2/promise';

async function getConnection() {
  return await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'db_perpus'
  });
}

export async function POST() {
  let connection;
  
  try {
    connection = await getConnection();
    
    // Lihat struktur tabel saat ini
    const [describe] = await connection.execute('DESCRIBE users');
    console.log('Current table structure:', describe);
    
    // Drop dan recreate kolom role dengan ukuran yang benar
    const fixes = [
      // Hapus foreign key constraints terlebih dahulu jika ada
      `SET FOREIGN_KEY_CHECKS = 0`,
      
      // Drop kolom role lama
      `ALTER TABLE users DROP COLUMN IF EXISTS role`,
      
      // Tambah kolom role baru dengan definisi yang benar
      `ALTER TABLE users ADD COLUMN role ENUM('user', 'admin', 'librarian') DEFAULT 'user' AFTER status`,
      
      // Drop kolom status lama dan buat ulang
      `ALTER TABLE users DROP COLUMN IF EXISTS status`,
      `ALTER TABLE users ADD COLUMN status ENUM('Aktif', 'Nonaktif', 'Suspended') DEFAULT 'Aktif' AFTER phone`,
      
      // Restore foreign key checks
      `SET FOREIGN_KEY_CHECKS = 1`
    ];

    const results = [];
    
    for (const fix of fixes) {
      try {
        await connection.execute(fix);
        results.push(`✅ ${fix}`);
      } catch (error) {
        results.push(`❌ ${fix}: ${error.message}`);
      }
    }

    // Test insert
    try {
      await connection.execute(
        `INSERT INTO users (name, email, password, phone, status, role) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        ['Test User Fix', 'testfix@test.com', 'hash123', '08123', 'Aktif', 'user']
      );
      
      // Delete test user
      await connection.execute(
        `DELETE FROM users WHERE email = 'testfix@test.com'`
      );
      
      results.push('✅ Insert test after fix: PASSED');
      
    } catch (insertError) {
      results.push(`❌ Insert test failed: ${insertError.message}`);
    }

    // Lihat struktur tabel setelah fix
    const [newDescribe] = await connection.execute('DESCRIBE users');
    
    await connection.end();

    return NextResponse.json({
      message: 'Database structure fixed',
      results: results,
      oldStructure: describe,
      newStructure: newDescribe
    });

  } catch (error) {
    console.error('❌ Fix error:', error);
    
    if (connection) {
      await connection.end().catch(() => {});
    }

    return NextResponse.json(
      { message: 'Error fixing database', error: error.message },
      { status: 500 }
    );
  }
}