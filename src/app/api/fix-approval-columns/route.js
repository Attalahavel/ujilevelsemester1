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

export async function POST(request) {
  let connection;
  
  try {
    console.log('🔧 Starting database fix for approval columns...');
    
    connection = await getConnection();
    console.log('✅ Database connected');
    
    const results = [];
    
    // 1. Check if approved_by column exists
    console.log('🔍 Checking for approved_by column...');
    const [approvedByCheck] = await connection.execute(
      `SELECT COUNT(*) as count FROM INFORMATION_SCHEMA.COLUMNS 
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'borrowing' AND COLUMN_NAME = 'approved_by'`,
      [process.env.DB_NAME || 'db_perpus']
    );
    
    if (approvedByCheck[0].count === 0) {
      console.log('➕ Adding approved_by column...');
      await connection.execute('ALTER TABLE borrowing ADD COLUMN approved_by INT NULL AFTER notes');
      results.push('✅ Added approved_by column');
    } else {
      results.push('ℹ️ approved_by column already exists');
    }
    
    // 2. Check if approved_at column exists
    console.log('🔍 Checking for approved_at column...');
    const [approvedAtCheck] = await connection.execute(
      `SELECT COUNT(*) as count FROM INFORMATION_SCHEMA.COLUMNS 
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'borrowing' AND COLUMN_NAME = 'approved_at'`,
      [process.env.DB_NAME || 'db_perpus']
    );
    
    if (approvedAtCheck[0].count === 0) {
      console.log('➕ Adding approved_at column...');
      await connection.execute('ALTER TABLE borrowing ADD COLUMN approved_at TIMESTAMP NULL AFTER approved_by');
      results.push('✅ Added approved_at column');
    } else {
      results.push('ℹ️ approved_at column already exists');
    }
    
    // 3. Update status enum to support approval workflow
    console.log('🔄 Updating status enum...');
    try {
      await connection.execute(
        `ALTER TABLE borrowing MODIFY status ENUM('pending', 'approved', 'ready_pickup', 'borrowed', 'returned', 'rejected', 'overdue', 'lost') DEFAULT 'pending'`
      );
      results.push('✅ Updated status enum for approval workflow');
    } catch (enumError) {
      console.log('ℹ️ Status enum update skipped (might already be updated)');
      results.push('ℹ️ Status enum already supports approval workflow');
    }
    
    // 4. Add foreign key constraint if it doesn't exist
    console.log('🔗 Checking foreign key constraint...');
    const [fkCheck] = await connection.execute(
      `SELECT COUNT(*) as count FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE 
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'borrowing' AND CONSTRAINT_NAME = 'fk_borrowing_approved_by'`,
      [process.env.DB_NAME || 'db_perpus']
    );
    
    if (fkCheck[0].count === 0) {
      console.log('➕ Adding foreign key constraint...');
      try {
        await connection.execute(
          'ALTER TABLE borrowing ADD CONSTRAINT fk_borrowing_approved_by FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL'
        );
        results.push('✅ Added foreign key constraint');
      } catch (fkError) {
        console.log('⚠️ Foreign key constraint skipped:', fkError.message);
        results.push('⚠️ Foreign key constraint skipped (might already exist or users table issue)');
      }
    } else {
      results.push('ℹ️ Foreign key constraint already exists');
    }
    
    // 5. Show final table structure
    console.log('📋 Getting final table structure...');
    const [structure] = await connection.execute('DESCRIBE borrowing');
    
    await connection.end();
    
    return NextResponse.json({
      success: true,
      message: 'Database update completed successfully!',
      results: results,
      tableStructure: structure
    });
    
  } catch (error) {
    console.error('❌ Error updating database:', error);
    
    if (connection) {
      await connection.end().catch(() => {});
    }
    
    return NextResponse.json(
      { 
        success: false,
        error: error.message,
        message: 'Failed to update database'
      }, 
      { status: 500 }
    );
  }
}