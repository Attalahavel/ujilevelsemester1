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

export async function POST(request) {
  let connection;
  
  try {
    connection = await getConnection();
    
    // Fix struktur tabel users
    const fixes = [
      // Pastikan kolom role ada dan benar
      `ALTER TABLE users MODIFY COLUMN role ENUM('user', 'admin', 'librarian') DEFAULT 'user'`,
      
      // Pastikan kolom status ada dan benar  
      `ALTER TABLE users MODIFY COLUMN status ENUM('Aktif', 'Nonaktif', 'Suspended') DEFAULT 'Aktif'`,
      
      // Tambah kolom yang mungkin tidak ada
      `ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_image VARCHAR(255) NULL`,
      `ALTER TABLE users ADD COLUMN IF NOT EXISTS address TEXT NULL`,
      
      // Update charset jika perlu
      `ALTER TABLE users CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    ];

    const results = [];
    
    for (const fix of fixes) {
      try {
        await connection.execute(fix);
        results.push(`✅ ${fix}`);
      } catch (error) {
        if (error.code === 'ER_DUP_FIELDNAME') {
          results.push(`ℹ️ Column already exists: ${fix}`);
        } else {
          results.push(`❌ Error: ${fix} - ${error.message}`);
        }
      }
    }

    // Test insert untuk memastikan struktur benar
    try {
      await connection.execute(
        `INSERT INTO users (name, email, password, phone, status, role) 
         VALUES ('Test User', 'test_structure@test.com', 'test123', '08123456789', 'Aktif', 'user')`
      );
      
      // Hapus test user
      await connection.execute(
        `DELETE FROM users WHERE email = 'test_structure@test.com'`
      );
      
      results.push('✅ Database structure test: PASSED');
    } catch (error) {
      results.push(`❌ Database structure test: ${error.message}`);
    }

    // Ambil struktur tabel saat ini
    const [describe] = await connection.execute('DESCRIBE users');
    
    await connection.end();

    return NextResponse.json({
      message: 'Database fixes applied',
      results: results,
      tableStructure: describe
    });

  } catch (error) {
    console.error('❌ Database fix error:', error);
    
    if (connection) {
      await connection.end().catch(() => {});
    }

    return NextResponse.json(
      { message: 'Error fixing database', error: error.message },
      { status: 500 }
    );
  }
}