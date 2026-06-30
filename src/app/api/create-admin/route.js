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
    console.log('🔧 Creating admin user...');
    
    const { name, email, password } = await request.json();

    // Default admin data jika tidak ada input
    const adminData = {
      name: name || 'Admin Perpustakaan',
      email: email || 'admin@perpus.com',
      password: password || 'admin123'
    };

    connection = await getConnection();
    
    // Cek apakah admin sudah ada
    const [existing] = await connection.execute(
      'SELECT id FROM users WHERE email = ? OR role = ?',
      [adminData.email, 'admin']
    );
    
    if (existing.length > 0) {
      await connection.end();
      return NextResponse.json({
        message: 'Admin user already exists',
        email: adminData.email
      });
    }

    // Hash password
    const hashedPassword = await bcryptjs.hash(adminData.password, 10);

    // Insert admin user - skip role kolom bermasalah
    const [result] = await connection.execute(
      `INSERT INTO users (name, email, password, phone) VALUES (?, ?, ?, ?)`,
      [adminData.name, adminData.email, hashedPassword, '08123456789']
    );

    // Update role setelah insert
    await connection.execute(
      `UPDATE users SET role = 'admin', status = 'Aktif' WHERE id = ?`,
      [result.insertId]
    );

    await connection.end();

    console.log('✅ Admin user created successfully!');

    return NextResponse.json({
      message: 'Admin user created successfully!',
      adminId: result.insertId,
      credentials: {
        email: adminData.email,
        password: adminData.password,
        name: adminData.name
      }
    });

  } catch (error) {
    console.error('❌ Create admin error:', error);
    
    if (connection) {
      await connection.end().catch(() => {});
    }

    return NextResponse.json(
      { 
        message: 'Failed to create admin user', 
        error: error.message 
      },
      { status: 500 }
    );
  }
}