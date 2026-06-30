import { db } from '../../lib/db.js';
import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ error: 'Email wajib diisi' }, { status: 400 });
    }

    // Get connection
    const connection = await db.getConnection();
    
    try {
      await connection.beginTransaction();

      // Check if user exists by email
      const [existingUsers] = await connection.execute(
        'SELECT * FROM users WHERE email = ?',
        [email]
      );

      let userData;

      if (existingUsers.length === 0) {
        // Create new user with unique ID
        const userName = email.split('@')[0]; // Use email prefix as name
        const [result] = await connection.execute(`
          INSERT INTO users (name, email, password, phone, status, role, created_at) 
          VALUES (?, ?, '$2a$10$vQ8qN0.9XGK7qVk8QUxODej5yNqFx6gNZqFzKpU9YQfZQwdwdwdwd', '08123456789', 'Aktif', 'user', NOW())
        `, [userName, email]);
        
        userData = {
          id: result.insertId,
          name: userName,
          email: email,
          role: 'user',
          status: 'Aktif'
        };
        
        console.log(`✅ Created new user: ${email} with unique ID: ${result.insertId}`);
      } else {
        // Use existing user
        const user = existingUsers[0];
        userData = {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          status: user.status
        };
        
        console.log(`✅ Using existing user: ${email} with ID: ${user.id}`);
      }

      // Generate unique token
      const token = `token-${userData.id}-${Date.now()}-${Math.random().toString(36).substring(7)}`;

      // Log login activity
      await connection.execute(
        'INSERT INTO aktivitas (user_id, aksi, deskripsi) VALUES (?, ?, ?)',
        [userData.id, 'quick_login', `Quick login untuk email ${email} dengan ID unik ${userData.id}`]
      );

      await connection.commit();

      return NextResponse.json({
        success: true,
        message: `✅ Login berhasil untuk ${email}`,
        token: token,
        user: userData
      });

    } finally {
      connection.release();
    }

  } catch (error) {
    console.error('Quick login error:', error);
    return NextResponse.json({
      success: false,
      error: error.message,
      message: 'Gagal login'
    }, { status: 500 });
  }
}