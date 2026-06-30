import { NextResponse } from 'next/server';
import bcryptjs from 'bcryptjs';
import mysql from 'mysql2/promise';

async function getConnection() {
  return await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'db_perpus'
  });
}

export async function GET() {
  let connection;
  
  try {
    connection = await getConnection();

    const [users] = await connection.execute(`
      SELECT 
        id, 
        name, 
        email, 
        role, 
        status, 
        join_date,
        created_at
      FROM users 
      ORDER BY role, name
    `);

    await connection.end();

    return NextResponse.json(users);

  } catch (error) {
    console.error('Error fetching users:', error);
    
    if (connection) {
      await connection.end().catch(() => {});
    }

    return NextResponse.json(
      { error: 'Gagal mengambil data users' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  let connection;
  
  try {
    const userData = await request.json();

    // Kalau admin tidak mengisi password, pakai default "password123"
    const rawPassword = userData.password || "password123";
    const hashedPassword = await bcryptjs.hash(rawPassword, 10);

    connection = await getConnection();

    const [result] = await connection.execute(
      `INSERT INTO users (name, email, password, phone, join_date, status, role)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        userData.name,
        userData.email,
        hashedPassword,
        userData.phone || null,
        userData.joinDate || new Date().toISOString().split('T')[0],
        userData.status || 'Aktif',
        userData.role || 'siswa'
      ]
    );
    
    await connection.end();
    
    return NextResponse.json({ 
      message: 'User berhasil ditambahkan', 
      id: result.insertId 
    });

  } catch (error) {
    console.error('Error adding user:', error);
    
    if (connection) {
      await connection.end().catch(() => {});
    }
    
    return NextResponse.json(
      { error: 'Gagal menambah user' },
      { status: 500 }
    );
  }
}
