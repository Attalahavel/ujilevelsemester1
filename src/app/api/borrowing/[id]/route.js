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

// PATCH - Update status borrowing (admin actions)
export async function PATCH(request, { params }) {
  let connection;
  
  try {
    const { id } = params;
    const data = await request.json();
    const { action, adminNotes } = data;

    connection = await getConnection();

    // Get current borrowing data
    const [currentBorrow] = await connection.execute(`
      SELECT br.*, b.title as book_title, u.name as user_name 
      FROM borrowing br 
      JOIN books b ON br.book_id = b.id 
      JOIN users u ON br.user_id = u.id 
      WHERE br.id = ?
    `, [id]);

    if (currentBorrow.length === 0) {
      await connection.end();
      return NextResponse.json(
        { error: 'Permintaan peminjaman tidak ditemukan' },
        { status: 404 }
      );
    }

    const borrowing = currentBorrow[0];
    let newStatus = borrowing.status;
    let updateFields = [];
    let updateValues = [];
    let activityDesc = '';

    switch (action) {
      case 'approve':
        if (borrowing.status !== 'pending') {
          await connection.end();
          return NextResponse.json(
            { error: 'Hanya permintaan pending yang bisa disetujui' },
            { status: 400 }
          );
        }
        
        newStatus = 'approved';
        updateFields.push('status = ?', 'approved_at = NOW()');
        updateValues.push(newStatus);
        activityDesc = `Permintaan peminjaman "${borrowing.book_title}" disetujui admin`;
        break;

      case 'reject':
        if (borrowing.status !== 'pending') {
          await connection.end();
          return NextResponse.json(
            { error: 'Hanya permintaan pending yang bisa ditolak' },
            { status: 400 }
          );
        }
        
        newStatus = 'rejected';
        updateFields.push('status = ?');
        updateValues.push(newStatus);
        activityDesc = `Permintaan peminjaman "${borrowing.book_title}" ditolak admin`;
        break;

      case 'mark_ready':
        if (borrowing.status !== 'approved') {
          await connection.end();
          return NextResponse.json(
            { error: 'Hanya permintaan yang sudah disetujui yang bisa ditandai siap diambil' },
            { status: 400 }
          );
        }
        
        newStatus = 'ready_pickup';
        updateFields.push('status = ?');
        updateValues.push(newStatus);
        activityDesc = `Buku "${borrowing.book_title}" siap diambil`;
        break;

      case 'mark_picked_up':
        if (borrowing.status !== 'ready_pickup') {
          await connection.end();
          return NextResponse.json(
            { error: 'Buku harus dalam status siap diambil' },
            { status: 400 }
          );
        }
        
        newStatus = 'borrowed';
        updateFields.push('status = ?', 'picked_up_at = NOW()', 'borrow_date = CURDATE()');
        updateValues.push(newStatus);
        
        // Update available stock
        await connection.execute(
          'UPDATE books SET available_stock = available_stock - 1 WHERE id = ?',
          [borrowing.book_id]
        );
        
        activityDesc = `Buku "${borrowing.book_title}" telah diambil dan peminjaman dimulai`;
        break;

      case 'mark_returned':
        if (borrowing.status !== 'borrowed') {
          await connection.end();
          return NextResponse.json(
            { error: 'Buku harus dalam status dipinjam untuk bisa dikembalikan' },
            { status: 400 }
          );
        }
        
        newStatus = 'returned';
        updateFields.push('status = ?', 'returned_at = NOW()', 'return_date = CURDATE()');
        updateValues.push(newStatus);
        
        // Update available stock
        await connection.execute(
          'UPDATE books SET available_stock = available_stock + 1 WHERE id = ?',
          [borrowing.book_id]
        );
        
        activityDesc = `Buku "${borrowing.book_title}" telah dikembalikan`;
        break;

      default:
        await connection.end();
        return NextResponse.json(
          { error: 'Action tidak valid' },
          { status: 400 }
        );
    }

    // Add admin notes if provided
    if (adminNotes) {
      updateFields.push('admin_notes = ?');
      updateValues.push(adminNotes);
    }

    // Update borrowing record
    updateValues.push(id);
    await connection.execute(
      `UPDATE borrowing SET ${updateFields.join(', ')}, updated_at = NOW() WHERE id = ?`,
      updateValues
    );

    // Log activity
    await connection.execute(
      'INSERT INTO aktivitas (user_id, aksi, deskripsi) VALUES (?, ?, ?)',
      [borrowing.user_id, action, activityDesc]
    );

    await connection.end();

    return NextResponse.json({
      message: 'Status peminjaman berhasil diupdate',
      newStatus: newStatus
    });

  } catch (error) {
    console.error('Error updating borrowing status:', error);
    
    if (connection) {
      await connection.end().catch(() => {});
    }

    return NextResponse.json(
      { error: 'Gagal mengupdate status peminjaman' },
      { status: 500 }
    );
  }
}

// GET - Get specific borrowing details
export async function GET(request, { params }) {
  let connection;
  
  try {
    const { id } = params;

    connection = await getConnection();

    const [borrowings] = await connection.execute(`
      SELECT 
        br.*,
        b.title as book_title,
        b.author as book_author,
        b.cover_image as book_cover,
        b.location as book_location,
        u.name as user_name,
        u.email as user_email
      FROM borrowing br
      JOIN books b ON br.book_id = b.id
      JOIN users u ON br.user_id = u.id
      WHERE br.id = ?
    `, [id]);

    await connection.end();

    if (borrowings.length === 0) {
      return NextResponse.json(
        { error: 'Peminjaman tidak ditemukan' },
        { status: 404 }
      );
    }

    return NextResponse.json(borrowings[0]);

  } catch (error) {
    console.error('Error getting borrowing details:', error);
    
    if (connection) {
      await connection.end().catch(() => {});
    }

    return NextResponse.json(
      { error: 'Gagal mengambil detail peminjaman' },
      { status: 500 }
    );
  }
}