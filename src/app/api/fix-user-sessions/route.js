import { db } from '../../lib/db.js';
import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const { email, name } = await request.json();

    if (!email) {
      return NextResponse.json({ error: 'Email wajib diisi' }, { status: 400 });
    }

    // Get connection for transaction
    const connection = await db.getConnection();
    
    try {
      await connection.beginTransaction();

      // Check if user exists by email
      const [existingUser] = await connection.execute(
        'SELECT * FROM users WHERE email = ?',
        [email]
      );

      let userData;

      if (existingUser.length === 0) {
        // Create new user with unique ID
        const [result] = await connection.execute(`
          INSERT INTO users (name, email, password, phone, status, role, created_at) 
          VALUES (?, ?, '$2a$10$vQ8qN0.9XGK7qVk8QUxODej5yNqFx6gNZqFzKpU9YQfZQwdwdwdwd', '08123456789', 'Aktif', 'user', NOW())
        `, [name || 'User', email]);
        
        userData = {
          id: result.insertId,
          name: name || 'User',
          email: email,
          role: 'user'
        };
        
        console.log(`✅ Created new user: ${email} with ID: ${result.insertId}`);
      } else {
        // User exists, use existing data but update name if provided
        userData = {
          id: existingUser[0].id,
          name: name || existingUser[0].name,
          email: existingUser[0].email,
          role: existingUser[0].role
        };

        // Update name if different
        if (name && existingUser[0].name !== name) {
          await connection.execute(
            'UPDATE users SET name = ? WHERE id = ?',
            [name, existingUser[0].id]
          );
          console.log(`✅ Updated user name: ${name} for ID: ${existingUser[0].id}`);
        }
      }

      // Log activity
      await connection.execute(
        'INSERT INTO aktivitas (user_id, aksi, deskripsi) VALUES (?, ?, ?)',
        [userData.id, 'user_session_fixed', `Session diperbaiki untuk email ${email}`]
      );

      await connection.commit();

      return NextResponse.json({
        success: true,
        message: '✅ User session berhasil diperbaiki!',
        user: userData,
        userCreated: existingUser.length === 0
      });

    } finally {
      connection.release();
    }

  } catch (error) {
    console.error('Fix user session error:', error);
    return NextResponse.json({
      success: false,
      error: error.message,
      message: 'Gagal memperbaiki session user'
    }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    message: "🔧 Fix User Sessions API",
    usage: "POST with { email, name } to ensure unique user sessions",
    example: {
      method: "POST",
      body: {
        email: "atala@gmail.com",
        name: "Atala"
      }
    }
  });
}