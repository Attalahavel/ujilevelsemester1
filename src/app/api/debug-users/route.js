import { db } from '../../lib/db.js';
import { NextResponse } from 'next/server';

export async function GET(request) {
  try {
    // Check current borrowing data with user info
    const [borrowings] = await db.execute(`
      SELECT 
        br.*,
        b.title as book_title,
        u.id as user_id,
        u.name as user_name,
        u.email as user_email
      FROM borrowing br
      LEFT JOIN books b ON br.book_id = b.id
      LEFT JOIN users u ON br.user_id = u.id
      ORDER BY br.created_at DESC
      LIMIT 10
    `);

    // Check all users
    const [users] = await db.execute(`
      SELECT id, name, email, role, created_at
      FROM users
      ORDER BY created_at DESC
    `);

    // Check if localStorage user exists in database
    const [authCheck] = await db.execute(`
      SELECT id, name, email 
      FROM users 
      WHERE email IN (
        SELECT DISTINCT email FROM users LIMIT 5
      )
    `);

    return NextResponse.json({
      message: "🔍 Debug User Data",
      borrowings: borrowings,
      users: users,
      authCheck: authCheck,
      summary: {
        totalBorrowings: borrowings.length,
        totalUsers: users.length,
        latestBorrowings: borrowings.slice(0, 3).map(b => ({
          id: b.id,
          user_name: b.user_name,
          user_email: b.user_email,
          book_title: b.book_title,
          status: b.status,
          created_at: b.created_at
        }))
      }
    });
    
  } catch (error) {
    console.error('Debug error:', error);
    return NextResponse.json({
      error: error.message,
      message: "Error debugging user data"
    }, { status: 500 });
  }
}