import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from '../../../lib/db';

export async function POST(request) {
  let connection;
  
  try {
    const body = await request.json();
    const email = body.email ? body.email.trim() : '';
    const password = body.password;

    console.log('🔍 =========== LOGIN API CALLED ===========');
    console.log('📝 Email:', email);

    // Validasi input
    if (!email || !password) {
      return NextResponse.json(
        { 
          success: false,
          message: 'Email dan password harus diisi' 
        },
        { status: 400 }
      );
    }

    // Gunakan connection pool yang sudah ada
    try {
      connection = await db.getConnection();
      console.log('✅ Database connected via pool');
    } catch (connError) {
      console.error('❌ Database connection error:', connError);
      return NextResponse.json(
        { 
          success: false,
          message: 'Database connection error' 
        },
        { status: 500 }
      );
    }

    // Query user - SESUAIKAN DENGAN STRUKTUR TABEL ANDA
    const [users] = await connection.execute(
      `SELECT 
        id, name, email, password, role, status, 
        student_id, class, phone, address, avatar, 
        join_date, last_login, created_at
      FROM users 
      WHERE email = ? 
      LIMIT 1`,
      [email]
    );

    console.log('📊 Users found:', users.length);

    if (users.length === 0) {
      connection.release();
      return NextResponse.json(
        { 
          success: false,
          message: 'Email atau password salah' 
        },
        { status: 401 }
      );
    }

    const user = users[0];
    console.log('👤 User data:', {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      hasPassword: !!user.password
    });

    // Cek status aktif - SESUAI ENUM DI DATABASE ANDA
    if (user.status !== 'Aktif') {
      connection.release();
      return NextResponse.json(
        { 
          success: false,
          message: user.status === 'Nonaktif' 
            ? 'Akun Anda tidak aktif. Hubungi administrator.' 
            : 'Status akun tidak valid'
        },
        { status: 403 }
      );
    }

    // Verifikasi password
    // Pastikan user.password adalah string hash
    console.log('🔐 Comparing password...');
    const isPasswordValid = await bcrypt.compare(password, user.password);
    console.log('🔐 Password valid:', isPasswordValid);

    if (!isPasswordValid) {
      connection.release();
      return NextResponse.json(
        { 
          success: false,
          message: 'Email atau password salah' 
        },
        { status: 401 }
      );
    }

    // Update last_login
    await connection.execute(
      'UPDATE users SET last_login = NOW() WHERE id = ?',
      [user.id]
    );

    // Log aktivitas login
    await connection.execute(
      `INSERT INTO aktivitas (user_id, aksi, deskripsi) 
       VALUES (?, 'login', ?)`,
      [user.id, `User ${user.name} melakukan login`]
    );

    // Release connection back to pool
    connection.release();

    // Buat JWT token
    const jwtSecret = process.env.JWT_SECRET || 'rahasia_super_aman_123456_perpus';
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
        name: user.name,
        studentId: user.student_id,
        avatar: user.avatar,
        status: user.status
      },
      jwtSecret,
      { expiresIn: '7d' }
    );

    // Siapkan data user (tanpa password) - SESUAIKAN DENGAN STRUKTUR
    const userData = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      student_id: user.student_id,
      class: user.class,
      phone: user.phone,
      address: user.address,
      avatar: user.avatar,
      join_date: user.join_date,
      last_login: user.last_login,
      created_at: user.created_at
    };

    console.log('✅ Login successful for:', user.email);
    console.log('🎯 Role:', user.role);
    console.log('🏫 Class:', user.class);
    console.log('🎓 Student ID:', user.student_id);

    // Return response dengan token
    const response = NextResponse.json({
      success: true,
      message: 'Login berhasil',
      user: userData,
      token,
      expiresIn: 7 * 24 * 60 * 60 // 7 hari dalam detik
    }, { status: 200 });

    // Set cookie untuk token (opsional)
    response.cookies.set('auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 hari
      path: '/'
    });

    return response;

  } catch (error) {
    console.error('❌ Login error:', error);
    console.error('Error stack:', error.stack);
    
    // Pastikan koneksi direlease jika ada error
    if (connection) {
      try {
        connection.release();
      } catch (e) {
        console.error('Error releasing connection:', e);
      }
    }
    
    return NextResponse.json(
      { 
        success: false,
        message: 'Terjadi kesalahan server', 
        error: process.env.NODE_ENV === 'development' ? error.message : undefined,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
      },
      { status: 500 }
    );
  }
}