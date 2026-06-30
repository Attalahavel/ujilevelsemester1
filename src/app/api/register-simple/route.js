import { NextResponse } from 'next/server';
import mysql from 'mysql2/promise';
import bcryptjs from 'bcryptjs';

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
    console.log('🚀 SIMPLE REGISTER API CALLED');
    
    const { name, email, phone, password, confirmPassword } = await request.json();

    // Validasi input
    if (!name || !email || !password) {
      return NextResponse.json(
        { message: 'Name, email, and password are required' },
        { status: 400 }
      );
    }

    if (password !== confirmPassword) {
      return NextResponse.json(
        { message: 'Passwords do not match' },
        { status: 400 }
      );
    }

    console.log('✅ Input validation passed');

    // Koneksi database
    connection = await getConnection();
    console.log('✅ Database connected');

    // Cek email sudah ada
    const [existing] = await connection.execute(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );
    
    if (existing.length > 0) {
      await connection.end();
      return NextResponse.json(
        { message: 'Email already registered' },
        { status: 400 }
      );
    }

    console.log('✅ Email available');

    // Hash password
    const hashedPassword = await bcryptjs.hash(password, 10);
    console.log('✅ Password hashed');

    // INSERT HANYA KOLOM YANG PENTING - SKIP role dan status
    console.log('💾 Inserting user with minimal columns...');
    const [result] = await connection.execute(
      `INSERT INTO users (name, email, password, phone) VALUES (?, ?, ?, ?)`,
      [name, email, hashedPassword, phone || null]
    );

    const userId = result.insertId;
    console.log('✅ User inserted with ID:', userId);

    await connection.end();
    console.log('✅ Connection closed');

    return NextResponse.json({
      message: 'Registration successful!',
      userId: userId,
      name: name,
      email: email,
      simple: true
    });

  } catch (error) {
    console.error('❌ Simple register error:', error);
    console.log('Error details:', {
      message: error.message,
      code: error.code,
      errno: error.errno
    });
    
    if (connection) {
      await connection.end().catch(() => {});
    }

    return NextResponse.json(
      { 
        message: 'Registration failed', 
        error: error.message,
        simple: true
      },
      { status: 500 }
    );
  }
}