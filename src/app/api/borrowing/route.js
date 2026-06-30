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

// GET - Ambil semua borrowing requests
export async function GET(request) {
  let connection;
  
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const status = searchParams.get('status');
    const role = searchParams.get('role');

    connection = await getConnection();

    let query = `
      SELECT 
        br.*,
        b.title as book_title,
        b.author as book_author,
        b.cover_image as book_cover,
        u.name as user_name,
        u.email as user_email
      FROM borrowing br
      LEFT JOIN books b ON br.book_id = b.id
      LEFT JOIN users u ON br.user_id = u.id
    `;
    
    const params = [];
    const whereConditions = [];

    // Filter berdasarkan role
    if (role === 'admin') {
      // Admin melihat semua request
      if (status) {
        whereConditions.push('br.status = ?');
        params.push(status);
      }
    } else if (userId) {
      // Siswa hanya melihat request mereka sendiri
      whereConditions.push('br.user_id = ?');
      params.push(userId);
      
      if (status) {
        whereConditions.push('br.status = ?');
        params.push(status);
      }
    }

    if (whereConditions.length > 0) {
      query += ' WHERE ' + whereConditions.join(' AND ');
    }

    query += ' ORDER BY br.created_at DESC';

    const [borrowings] = await connection.execute(query, params);

    await connection.end();

    return NextResponse.json(borrowings);

  } catch (error) {
    console.error('Error fetching borrowings:', error);
    
    if (connection) {
      await connection.end().catch(() => {});
    }

    return NextResponse.json(
      { error: 'Gagal mengambil data peminjaman' },
      { status: 500 }
    );
  }
}

// POST - Buat borrowing request baru (siswa)
export async function POST(request) {
  let connection;
  
  try {
    const data = await request.json();
    const { userId, bookId, notes } = data;

    if (!userId || !bookId) {
      return NextResponse.json(
        { error: 'User ID dan Book ID diperlukan' },
        { status: 400 }
      );
    }

    connection = await getConnection();

    // Cek apakah buku tersedia
    const [bookCheck] = await connection.execute(
      'SELECT available_stock FROM books WHERE id = ?',
      [bookId]
    );

    if (bookCheck.length === 0) {
      await connection.end();
      return NextResponse.json(
        { error: 'Buku tidak ditemukan' },
        { status: 404 }
      );
    }

    if (bookCheck[0].available_stock <= 0) {
      await connection.end();
      return NextResponse.json(
        { error: 'Buku sedang tidak tersedia' },
        { status: 400 }
      );
    }

    // Cek apakah user sudah pinjam buku ini dan belum kembalikan
    const [existingBorrow] = await connection.execute(
      'SELECT id FROM borrowing WHERE user_id = ? AND book_id = ? AND status IN ("pending", "approved", "ready_pickup", "borrowed")',
      [userId, bookId]
    );

    if (existingBorrow.length > 0) {
      await connection.end();
      return NextResponse.json(
        { error: 'Anda sudah memiliki permintaan peminjaman untuk buku ini' },
        { status: 400 }
      );
    }

    // Buat borrowing request
    const [result] = await connection.execute(`
      INSERT INTO borrowing 
      (user_id, book_id, borrow_date, due_date, status, notes) 
      VALUES (?, ?, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 14 DAY), 'pending', ?)
    `, [userId, bookId, notes || null]);

    // Log aktivitas
    await connection.execute(
      'INSERT INTO aktivitas (user_id, aksi, deskripsi) VALUES (?, ?, ?)',
      [userId, 'request_borrow', `Mengajukan peminjaman buku ID ${bookId}`]
    );

    await connection.end();

    return NextResponse.json({
      message: 'Permintaan peminjaman berhasil diajukan',
      borrowingId: result.insertId
    }, { status: 201 });

  } catch (error) {
    console.error('Error creating borrowing request:', error);
    
    if (connection) {
      await connection.end().catch(() => {});
    }

    return NextResponse.json(
      { error: 'Gagal mengajukan permintaan peminjaman' },
      { status: 500 }
    );
  }
}