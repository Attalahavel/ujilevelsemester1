import { NextResponse } from 'next/server';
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
    
    // Check books table structure
    const [booksStructure] = await connection.execute('DESCRIBE books');
    
    // Check borrowing table structure
    const [borrowingStructure] = await connection.execute('DESCRIBE borrowing');
    
    // Check users table structure
    const [usersStructure] = await connection.execute('DESCRIBE users');
    
    // Check sample data
    const [sampleBooks] = await connection.execute('SELECT * FROM books LIMIT 3');
    const [sampleUsers] = await connection.execute('SELECT id, name, email, role FROM users LIMIT 3');
    const [sampleBorrowings] = await connection.execute('SELECT * FROM borrowing LIMIT 3');
    
    await connection.end();
    
    return NextResponse.json({
      tables: {
        books: {
          structure: booksStructure,
          sample: sampleBooks
        },
        borrowing: {
          structure: borrowingStructure,
          sample: sampleBorrowings
        },
        users: {
          structure: usersStructure,
          sample: sampleUsers
        }
      }
    });
    
  } catch (error) {
    console.error('❌ Database structure check error:', error);
    
    if (connection) {
      await connection.end().catch(() => {});
    }
    
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}