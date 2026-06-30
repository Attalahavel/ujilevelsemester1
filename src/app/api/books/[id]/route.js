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

export async function DELETE(request, { params }) {
  let connection;
  
  try {
    const { id } = params;

    connection = await getConnection();

    // Cek apakah buku sedang dipinjam
    const [borrowedCheck] = await connection.execute(
      'SELECT COUNT(*) as count FROM borrowing WHERE book_id = ? AND status = "Borrowed"',
      [id]
    );

    if (borrowedCheck[0].count > 0) {
      await connection.end();
      return NextResponse.json(
        { error: 'Tidak dapat menghapus buku yang sedang dipinjam' },
        { status: 400 }
      );
    }

    // Hapus buku
    const [result] = await connection.execute(
      'DELETE FROM books WHERE id = ?',
      [id]
    );

    await connection.end();

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { error: 'Buku tidak ditemukan' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: 'Buku berhasil dihapus'
    });

  } catch (error) {
    console.error('Error deleting book:', error);
    
    if (connection) {
      await connection.end().catch(() => {});
    }

    return NextResponse.json(
      { error: 'Gagal menghapus buku' },
      { status: 500 }
    );
  }
}

export async function GET(request, { params }) {
  let connection;
  
  try {
    const { id } = params;

    connection = await getConnection();

    const [books] = await connection.execute(`
      SELECT 
        b.*,
        c.name as category_name
      FROM books b
      LEFT JOIN categories c ON b.category_id = c.id
      WHERE b.id = ?
    `, [id]);

    await connection.end();

    if (books.length === 0) {
      return NextResponse.json(
        { error: 'Buku tidak ditemukan' },
        { status: 404 }
      );
    }

    return NextResponse.json(books[0]);

  } catch (error) {
    console.error('Error getting book:', error);
    
    if (connection) {
      await connection.end().catch(() => {});
    }

    return NextResponse.json(
      { error: 'Gagal mengambil data buku' },
      { status: 500 }
    );
  }
}

export async function PUT(request, { params }) {
  let connection;
  
  try {
    const { id } = params;
    const data = await request.json();
    const { title, author, category_id, isbn, publisher, publication_year, description, stock, available_stock, location } = data;

    // Validasi
    if (!title || !author || !stock) {
      return NextResponse.json(
        { error: 'Judul, penulis, dan stok harus diisi' },
        { status: 400 }
      );
    }

    connection = await getConnection();

    // Update buku
    const [result] = await connection.execute(`
      UPDATE books SET
        title = ?,
        author = ?,
        category_id = ?,
        isbn = ?,
        publisher = ?,
        publication_year = ?,
        description = ?,
        stock = ?,
        available_stock = ?,
        location = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [
      title,
      author,
      category_id || null,
      isbn || null,
      publisher || null,
      publication_year || new Date().getFullYear(),
      description || null,
      stock,
      available_stock || stock,
      location || null,
      id
    ]);

    await connection.end();

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { error: 'Buku tidak ditemukan' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: 'Buku berhasil diupdate'
    });

  } catch (error) {
    console.error('Error updating book:', error);
    
    if (connection) {
      await connection.end().catch(() => {});
    }

    return NextResponse.json(
      { error: 'Gagal mengupdate buku' },
      { status: 500 }
    );
  }
}