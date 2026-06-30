import { NextResponse } from 'next/server';
import mysql from 'mysql2/promise';

export async function GET() {
  let connection;
  
  try {
    console.log('🔍 Testing database connection...');
    
    // Test koneksi database
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'db_perpus'
    });

    console.log('✅ Database connected successfully');

    // Test tabel users exists
    const [tables] = await connection.execute("SHOW TABLES LIKE 'users'");
    console.log('📊 Users table check:', tables);

    if (tables.length === 0) {
      return NextResponse.json({
        status: 'error',
        message: 'Table users tidak ditemukan!',
        suggestion: 'Jalankan database_setup.sql terlebih dahulu'
      });
    }

    // Cek struktur tabel users
    const [describe] = await connection.execute('DESCRIBE users');
    console.log('🔍 Users table structure:', describe);

    // Test insert sederhana
    try {
      await connection.execute(
        `INSERT INTO users (name, email, password, phone, join_date, status, role) 
         VALUES (?, ?, ?, ?, CURDATE(), ?, ?)`,
        ['Test Connection', 'test_conn@test.com', 'test123', '08123', 'Aktif', 'user']
      );
      
      // Delete test record
      await connection.execute(
        `DELETE FROM users WHERE email = 'test_conn@test.com'`
      );
      
      console.log('✅ Insert test: PASSED');
      
    } catch (insertError) {
      console.error('❌ Insert test failed:', insertError);
      
      await connection.end();
      
      return NextResponse.json({
        status: 'error',
        message: 'Database insert test failed',
        error: insertError.message,
        code: insertError.code
      });
    }

    await connection.end();

    return NextResponse.json({
      status: 'success',
      message: 'Database connection and structure OK',
      tableStructure: describe
    });

  } catch (error) {
    console.error('❌ Database test error:', error);
    
    if (connection) {
      await connection.end().catch(() => {});
    }

    return NextResponse.json({
      status: 'error',
      message: 'Database connection failed',
      error: error.message,
      code: error.code
    });
  }
}