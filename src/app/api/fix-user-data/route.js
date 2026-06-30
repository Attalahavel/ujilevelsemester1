import { db } from '../../lib/db.js';
import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const { email, name } = await request.json();
    
    // Get connection for transaction
    const connection = await db.getConnection();
    
    try {
      await connection.beginTransaction();
      
      // Check if user exists
      const [existingUser] = await connection.execute(
        'SELECT * FROM users WHERE email = ?',
        [email]
      );
      
      let userId;
      
      if (existingUser.length === 0) {
        // Create new user
        const [result] = await connection.execute(`
          INSERT INTO users (name, email, password, phone, status, role, created_at) 
          VALUES (?, ?, '$2a$10$vQ8qN0.9XGK7qVk8QUxODej5yNqFx6gNZqFzKpU9YQfZQwdwdwdwd', '08123456789', 'Aktif', 'user', NOW())
        `, [name, email]);
        
        userId = result.insertId;
        console.log(`✅ Created new user: ${name} (${email}) with ID: ${userId}`);
      } else {
        // Update existing user name if different
        userId = existingUser[0].id;
        if (existingUser[0].name !== name) {
          await connection.execute(
            'UPDATE users SET name = ? WHERE id = ?',
            [name, userId]
          );
          console.log(`✅ Updated user name: ${name} for ID: ${userId}`);
        }
      }
      
      // Fix any orphaned borrowing records (borrowing tanpa user yang valid)
      const [orphanedBorrowings] = await connection.execute(`
        SELECT br.id, br.user_id 
        FROM borrowing br 
        LEFT JOIN users u ON br.user_id = u.id 
        WHERE u.id IS NULL
      `);
      
      if (orphanedBorrowings.length > 0) {
        console.log(`🔧 Found ${orphanedBorrowings.length} orphaned borrowing records`);
        // Assign orphaned records to the current user
        for (const borrowing of orphanedBorrowings) {
          await connection.execute(
            'UPDATE borrowing SET user_id = ? WHERE id = ?',
            [userId, borrowing.id]
          );
        }
        console.log(`✅ Fixed orphaned borrowing records`);
      }
      
      await connection.commit();
      
      // Get updated data
      const [updatedUser] = await connection.execute(
        'SELECT id, name, email, role FROM users WHERE id = ?',
        [userId]
      );
      
      const [userBorrowings] = await connection.execute(`
        SELECT br.*, b.title as book_title 
        FROM borrowing br 
        LEFT JOIN books b ON br.book_id = b.id 
        WHERE br.user_id = ? 
        ORDER BY br.created_at DESC
      `, [userId]);
      
      return NextResponse.json({
        success: true,
        message: '✅ User data berhasil diperbaiki!',
        user: updatedUser[0],
        borrowings: userBorrowings,
        fixes: {
          userCreated: existingUser.length === 0,
          nameUpdated: existingUser.length > 0 && existingUser[0].name !== name,
          orphanedFixed: orphanedBorrowings.length
        }
      });
      
    } finally {
      connection.release();
    }
    
  } catch (error) {
    console.error('Fix user data error:', error);
    return NextResponse.json({
      success: false,
      error: error.message,
      message: 'Gagal memperbaiki data user'
    }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    message: "🛠️ Fix User Data API",
    usage: "POST with { email, name } to fix user data issues",
    example: {
      method: "POST",
      body: {
        email: "your@email.com",
        name: "Your Real Name"
      }
    }
  });
}