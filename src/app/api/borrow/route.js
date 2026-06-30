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
    console.log('📝 Borrow API called');
    const { userId, bookId } = await request.json();
    
    console.log('📊 Request data:', { userId, bookId });

    if (!userId || !bookId) {
      return NextResponse.json(
        { error: 'User ID dan Book ID wajib diisi' },
        { status: 400 }
      );
    }

    connection = await getConnection();
    console.log('✅ Database connected');

    // Cek apakah buku tersedia (dengan fallback untuk kolom yang berbeda)
    const [bookCheck] = await connection.execute(
      'SELECT * FROM books WHERE id = ?',
      [bookId]
    );

    console.log('📚 Book check result:', bookCheck);

    if (bookCheck.length === 0) {
      await connection.end();
      return NextResponse.json(
        { error: 'Buku tidak ditemukan' },
        { status: 404 }
      );
    }

    const book = bookCheck[0];
    // Try different possible stock column names
    const stock = book.available_stock || book.stock || book.stok || book.tersedia || 1; // Default to 1 if no stock column found
    
    console.log('📊 Book stock:', stock);

    if (stock <= 0) {
      await connection.end();
      return NextResponse.json(
        { error: 'Buku sedang tidak tersedia (stok habis)' },
        { status: 400 }
      );
    }

    // Cek apakah user sudah mengajukan peminjaman untuk buku ini
    const [existingBorrow] = await connection.execute(
      'SELECT id FROM borrowing WHERE user_id = ? AND book_id = ? AND status IN ("borrowed", "pending", "approved", "ready_pickup")',
      [userId, bookId]
    );

    console.log('🔍 Existing borrow check:', existingBorrow.length);

    if (existingBorrow.length > 0) {
      await connection.end();
      return NextResponse.json(
        { error: 'Anda sudah memiliki pengajuan peminjaman untuk buku ini' },
        { status: 400 }
      );
    }

    // Buat record pengajuan peminjaman (status: pending)
    console.log('💾 Creating borrowing record...');
    const [result] = await connection.execute(
      `INSERT INTO borrowing (user_id, book_id, borrow_date, due_date, status, created_at) 
       VALUES (?, ?, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 14 DAY), 'pending', NOW())`,
      [userId, bookId]
    );

    console.log('✅ Borrowing record created with ID:', result.insertId);

    await connection.end();

    return NextResponse.json({ 
      message: 'Pengajuan peminjaman buku berhasil diajukan. Menunggu persetujuan admin.',
      borrowingId: result.insertId,
      status: 'pending',
      nextStep: 'Tunggu persetujuan admin, kemudian ambil buku di perpustakaan',
      estimatedDueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    });
    
  } catch (error) {
    console.error('❌ Error borrowing book:', error);
    
    if (connection) {
      await connection.end().catch(() => {});
    }
    
    return NextResponse.json(
      { error: error.message }, 
      { status: 500 }
    );
  }
}