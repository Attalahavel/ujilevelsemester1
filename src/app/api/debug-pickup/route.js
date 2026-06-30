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
    console.log('🔧 Debug pickup API called');
    const { borrowingId } = await request.json();
    
    console.log('📊 Request data:', { borrowingId });

    if (!borrowingId) {
      return NextResponse.json(
        { error: 'Borrowing ID wajib diisi' },
        { status: 400 }
      );
    }

    connection = await getConnection();
    console.log('✅ Database connected');
    
    // Check if borrowing exists and is approved
    const [borrowing] = await connection.execute(
      'SELECT * FROM borrowing WHERE id = ?',
      [borrowingId]
    );

    console.log('📋 Borrowing data:', borrowing);

    if (borrowing.length === 0) {
      await connection.end();
      return NextResponse.json({
        error: 'Peminjaman tidak ditemukan',
        borrowingId: borrowingId
      }, { status: 404 });
    }

    const borrowData = borrowing[0];
    console.log('📊 Current status:', borrowData.status);

    if (borrowData.status !== 'approved') {
      await connection.end();
      return NextResponse.json({
        error: `Status saat ini: ${borrowData.status}, harus 'approved' untuk pickup`,
        currentStatus: borrowData.status,
        borrowingData: borrowData
      }, { status: 400 });
    }

    // Check if pickup_date column exists
    const [columns] = await connection.execute(
      `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS 
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'borrowing' AND COLUMN_NAME = 'pickup_date'`,
      [process.env.DB_NAME || 'db_perpus']
    );

    console.log('🔍 pickup_date column exists:', columns.length > 0);

    // Get admin user for librarian
    const [adminUsers] = await connection.execute(
      'SELECT id FROM users WHERE role = ? LIMIT 1',
      ['admin']
    );

    const adminId = adminUsers.length > 0 ? adminUsers[0].id : null;
    console.log('👤 Admin ID for librarian:', adminId);

    // Try the update
    console.log('💾 Attempting update...');
    
    let updateQuery;
    let updateParams;
    
    if (columns.length > 0) {
      // pickup_date column exists
      updateQuery = 'UPDATE borrowing SET status = ?, pickup_date = CURDATE() WHERE id = ?';
      updateParams = ['borrowed', borrowingId];
    } else {
      // pickup_date column doesn't exist
      updateQuery = 'UPDATE borrowing SET status = ? WHERE id = ?';
      updateParams = ['borrowed', borrowingId];
    }
    
    console.log('📝 Update query:', updateQuery);
    console.log('📝 Update params:', updateParams);
    
    const [updateResult] = await connection.execute(updateQuery, updateParams);
    console.log('✅ Update result:', updateResult);

    await connection.end();

    return NextResponse.json({
      success: true,
      message: 'Pickup berhasil diproses (debug mode)',
      borrowingId: borrowingId,
      previousStatus: borrowData.status,
      newStatus: 'borrowed',
      affectedRows: updateResult.affectedRows,
      hasPickupDateColumn: columns.length > 0,
      adminId: adminId
    });
    
  } catch (error) {
    console.error('❌ Error in debug pickup:', error);
    
    if (connection) {
      await connection.end().catch(() => {});
    }
    
    return NextResponse.json(
      { 
        success: false,
        error: error.message,
        stack: error.stack,
        message: 'Debug pickup failed'
      }, 
      { status: 500 }
    );
  }
}