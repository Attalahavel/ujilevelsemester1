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

export async function GET(request) {
  let connection;
  
  try {
    console.log('🔍 Testing database structure...');
    
    connection = await getConnection();
    console.log('✅ Database connected');
    
    // Check table structure
    const [structure] = await connection.execute('DESCRIBE borrowing');
    
    // Check if approved_by and approved_at columns exist
    const hasApprovedBy = structure.find(col => col.Field === 'approved_by');
    const hasApprovedAt = structure.find(col => col.Field === 'approved_at');
    
    // Get some sample data
    const [borrowings] = await connection.execute(
      'SELECT * FROM borrowing ORDER BY created_at DESC LIMIT 5'
    );
    
    await connection.end();
    
    return NextResponse.json({
      success: true,
      hasRequiredColumns: {
        approved_by: !!hasApprovedBy,
        approved_at: !!hasApprovedAt
      },
      tableStructure: structure,
      sampleBorrowings: borrowings,
      message: hasApprovedBy && hasApprovedAt 
        ? 'Database sudah siap untuk approval system!' 
        : 'Database belum memiliki kolom approval yang diperlukan!'
    });
    
  } catch (error) {
    console.error('❌ Error testing database:', error);
    
    if (connection) {
      await connection.end().catch(() => {});
    }
    
    return NextResponse.json(
      { 
        success: false,
        error: error.message,
        message: 'Failed to test database'
      }, 
      { status: 500 }
    );
  }
}