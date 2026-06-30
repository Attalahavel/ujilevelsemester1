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

    console.log('✅ Database connection successful');

    // Test query sederhana
    const [rows] = await connection.execute('SELECT NOW() as current_time, DATABASE() as current_db, USER() as current_user');
    
    // Cek apakah tabel users sudah ada
    const [tables] = await connection.execute("SHOW TABLES LIKE 'users'");
    const usersTableExists = tables.length > 0;

    // Jika tabel users ada, cek strukturnya
    let usersStructure = null;
    if (usersTableExists) {
      const [structure] = await connection.execute('DESCRIBE users');
      usersStructure = structure;
    }

    // Cek jumlah user yang sudah terdaftar
    let userCount = 0;
    if (usersTableExists) {
      const [countResult] = await connection.execute('SELECT COUNT(*) as count FROM users');
      userCount = countResult[0].count;
    }

    await connection.end();

    return NextResponse.json({
      status: 'success',
      message: 'Database connection successful',
      connectionInfo: {
        currentTime: rows[0].current_time,
        currentDatabase: rows[0].current_db,
        currentUser: rows[0].current_user,
        usersTableExists,
        userCount,
        usersStructure
      },
      environment: {
        dbHost: process.env.DB_HOST || 'localhost',
        dbUser: process.env.DB_USER || 'root',
        dbName: process.env.DB_NAME || 'db_perpus'
      }
    }, { status: 200 });

  } catch (error) {
    console.error('❌ Database connection failed:', error);

    if (connection) {
      await connection.end().catch(() => {});
    }

    return NextResponse.json({
      status: 'error',
      message: 'Database connection failed',
      error: error.message,
      errorCode: error.code,
      environment: {
        dbHost: process.env.DB_HOST || 'localhost',
        dbUser: process.env.DB_USER || 'root',
        dbName: process.env.DB_NAME || 'db_perpus'
      },
      troubleshooting: {
        commonSolutions: [
          'Pastikan MySQL service sudah running',
          'Cek username dan password di file .env.local',
          'Pastikan database db_perpus sudah dibuat',
          'Cek host dan port MySQL (default: localhost:3306)',
          'Pastikan user MySQL punya permission yang cukup'
        ]
      }
    }, { status: 500 });
  }
}