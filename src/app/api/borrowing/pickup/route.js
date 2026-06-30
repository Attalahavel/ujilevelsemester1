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
  try {
    const { borrowingId, librarianId } = await request.json();

    if (!borrowingId) {
      return NextResponse.json(
        { error: 'Borrowing ID wajib diisi' },
        { status: 400 }
      );
    }

    const connection = await getConnection();
    
    try {
      // If librarianId is not provided, get first admin user
      let actualLibrarianId = librarianId;
      if (!actualLibrarianId) {
        const [adminUsers] = await connection.execute(
          'SELECT id FROM users WHERE role = ? LIMIT 1',
          ['admin']
        );
        if (adminUsers.length > 0) {
          actualLibrarianId = adminUsers[0].id;
        }
      }

      // Cek apakah borrowing sudah approved dan ready untuk pickup
      const [borrowing] = await connection.execute(
        'SELECT * FROM borrowing WHERE id = ? AND status = ?',
        [borrowingId, 'approved']
      );

      if (borrowing.length === 0) {
        await connection.end();
        return NextResponse.json(
          { error: 'Peminjaman tidak ditemukan atau belum disetujui' },
          { status: 404 }
        );
      }

      const borrowData = borrowing[0];

      // Check if pickup_date column exists
      const [columns] = await connection.execute(
        `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS 
         WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'borrowing' AND COLUMN_NAME = 'pickup_date'`,
        [process.env.DB_NAME || 'db_perpus']
      );

      // Update status menjadi borrowed (sudah diambil)
      let updateQuery, updateParams;
      if (columns.length > 0) {
        // pickup_date column exists
        updateQuery = 'UPDATE borrowing SET status = ?, pickup_date = CURDATE() WHERE id = ?';
        updateParams = ['borrowed', borrowingId];
      } else {
        // pickup_date column doesn't exist
        updateQuery = 'UPDATE borrowing SET status = ? WHERE id = ?';
        updateParams = ['borrowed', borrowingId];
      }
      
      await connection.execute(updateQuery, updateParams);

      // Log aktivitas pustakawan (only if we have a librarian ID)
      if (actualLibrarianId) {
        await connection.execute(
          'INSERT INTO aktivitas (user_id, aksi, deskripsi) VALUES (?, ?, ?)',
          [actualLibrarianId, 'book_handover', `Menyerahkan buku untuk peminjaman ID ${borrowingId}`]
        );
      }

      // Log aktivitas user
      await connection.execute(
        'INSERT INTO aktivitas (user_id, aksi, deskripsi) VALUES (?, ?, ?)',
        [borrowData.user_id, 'book_picked_up', `Mengambil buku untuk peminjaman ID ${borrowingId}`]
      );

      await connection.end();

      return NextResponse.json({
        message: 'Buku berhasil diserahkan kepada peminjam',
        borrowingId: borrowingId,
        dueDate: borrowData.due_date
      });
      
    } catch (innerError) {
      console.error('Error in pickup inner try:', innerError);
      
      if (connection) {
        await connection.end().catch(() => {});
      }
      
      throw innerError;
    }
    
  } catch (error) {
    console.error('Error processing book pickup:', error);
    
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}