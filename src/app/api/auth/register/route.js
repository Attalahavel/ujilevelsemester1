import { NextResponse } from 'next/server';
import mysql from 'mysql2/promise';
import bcryptjs from 'bcryptjs';

// Buat koneksi database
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
    console.log('🔍 REGISTER API CALLED');
    
    const requestBody = await request.json();
    console.log('📝 Request body received:', { 
      ...requestBody, 
      password: '***', 
      confirmPassword: '***' 
    });
    
    const { name, email, phone, password, confirmPassword } = requestBody;

    console.log('🔍 Processing registration for:', email);

    // Validasi input
    if (!name || !email || !password) {
      return NextResponse.json(
        { message: 'Nama, email, dan password harus diisi' },
        { status: 400 }
      );
    }

    // Validasi email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { message: 'Format email tidak valid' },
        { status: 400 }
      );
    }

    // Validasi password
    if (password.length < 6) {
      return NextResponse.json(
        { message: 'Password minimal 6 karakter' },
        { status: 400 }
      );
    }

    // Konfirmasi password
    if (password !== confirmPassword) {
      return NextResponse.json(
        { message: 'Password dan konfirmasi tidak cocok' },
        { status: 400 }
      );
    }

    console.log('🔌 Attempting database connection...');
    connection = await getConnection();
    console.log('✅ Database connected successfully');

    // Cek email sudah ada?
    const [existingUsers] = await connection.execute(
      'SELECT id FROM users WHERE email = ? LIMIT 1',
      [email]
    );

    if (existingUsers.length > 0) {
      await connection.end();
      return NextResponse.json(
        { message: 'Email sudah terdaftar' },
        { status: 409 }
      );
    }

    // Hash password dengan bcryptjs
    const hashedPassword = await bcryptjs.hash(password, 10);

    // Insert user baru
    console.log('💾 Attempting to insert user...');
    console.log('📝 Insert params:', {
      name, 
      email, 
      phone: phone || null, 
      hashedPasswordLength: hashedPassword.length
    });
    
    // INSERT HANYA KOLOM YANG PENTING - SKIP role dan status untuk menghindari error
    const [result] = await connection.execute(
      `INSERT INTO users (name, email, password, phone) VALUES (?, ?, ?, ?)`,
      [name, email, hashedPassword, phone || null]
    );
    
    console.log('✅ User inserted successfully with ID:', result.insertId);

    // Log aktivitas
    await connection.execute(
      `INSERT INTO aktivitas (user_id, aksi, deskripsi) 
       VALUES (?, 'register', 'User baru mendaftar')`,
      [result.insertId]
    );

    await connection.end();

    return NextResponse.json({
      message: 'Registrasi berhasil! Silakan login.',
      userId: result.insertId
    }, { status: 201 });

  } catch (error) {
    console.error('❌ Register error:', error);

    if (connection) {
      await connection.end().catch(() => {});
    }

    return NextResponse.json(
      { message: 'Terjadi kesalahan server', error: error.message },
      { status: 500 }
    );
  }
}
