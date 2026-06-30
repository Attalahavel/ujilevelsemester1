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
    console.log('🔄 Approval API called');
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
    
    // Get admin user ID from database (find first admin user)
    const [adminUsers] = await connection.execute(
      'SELECT id FROM users WHERE role = ? LIMIT 1',
      ['admin']
    );
    
    let adminId = null;
    if (adminUsers.length > 0) {
      adminId = adminUsers[0].id;
      console.log('👤 Admin ID found:', adminId);
    } else {
      console.log('⚠️ No admin user found, will use NULL');
    }
    
    // Cek apakah borrowing request exists dan masih pending
    const [borrowing] = await connection.execute(
      'SELECT * FROM borrowing WHERE id = ? AND status = ?',
      [borrowingId, 'pending']
    );

    console.log('📋 Borrowing check result:', borrowing.length);

    if (borrowing.length === 0) {
      await connection.end();
      return NextResponse.json(
        { error: 'Permintaan peminjaman tidak ditemukan atau sudah diproses' },
        { status: 404 }
      );
    }

    const borrowData = borrowing[0];
    console.log('📊 Borrowing data:', borrowData);

    // Update status menjadi approved (simplified - no stock check for now)
    console.log('💾 Updating borrowing status to approved...');
    const [updateResult] = await connection.execute(
      'UPDATE borrowing SET status = ?, approved_by = ?, approved_at = NOW() WHERE id = ?',
      ['approved', adminId, borrowingId]
    );

    console.log('✅ Update result:', updateResult);

    await connection.end();

    return NextResponse.json({
      message: 'Peminjaman berhasil disetujui. User dapat mengambil buku di perpustakaan.',
      borrowingId: borrowingId,
      affectedRows: updateResult.affectedRows
    });
    
  } catch (error) {
    console.error('❌ Error processing borrowing approval:', error);
    
    if (connection) {
      await connection.end().catch(() => {});
    }
    
    return NextResponse.json(
      { error: error.message }, 
      { status: 500 }
    );
  }
}