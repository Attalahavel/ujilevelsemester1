import { db } from '../../../lib/db.js';
import { NextResponse } from 'next/server';

export async function GET(request, { params }) {
  try {
    const { id } = params;
    
    // Validasi ID
    if (!id || isNaN(id)) {
      return NextResponse.json({ error: 'ID buku tidak valid' }, { status: 400 });
    }

    console.log('Fetching book with ID:', id);
    
    const [books] = await db.execute(
      'SELECT b.*, k.nama as kategori FROM buku b LEFT JOIN kategori k ON b.kategori_id = k.id WHERE b.id = ? AND b.status != "deleted"',
      [id]
    );
    
    if (books.length === 0) {
      return NextResponse.json({ error: 'Buku tidak ditemukan' }, { status: 404 });
    }
    
    return NextResponse.json(books[0]);
  } catch (error) {
    console.error('Error fetching book:', error);
    return NextResponse.json({ 
      error: 'Failed to fetch book',
      details: error.message 
    }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const { id } = params;
    
    if (!id || isNaN(id)) {
      return NextResponse.json({ error: 'ID buku tidak valid' }, { status: 400 });
    }

    const bookData = await request.json();
    
    if (!bookData.judul || !bookData.penulis) {
      return NextResponse.json({ error: 'Judul dan penulis wajib diisi' }, { status: 400 });
    }

    console.log('Updating book ID:', id, 'with data:', bookData);

    const [result] = await db.execute(
      `UPDATE buku 
       SET judul=?, penulis=?, penerbit=?, tahun=?, kategori_id=?, isbn=?, jumlah_halaman=?, stok=?, tersedia=?, lokasi=?, deskripsi=?, bahasa=?
       WHERE id=? AND status != "deleted"`,
      [
        bookData.judul, bookData.penulis, bookData.penerbit, bookData.tahun,
        bookData.kategori_id, bookData.isbn, bookData.jumlah_halaman,
        bookData.stok, bookData.tersedia, bookData.lokasi, bookData.deskripsi, 
        bookData.bahasa, id
      ]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json({ error: 'Buku tidak ditemukan' }, { status: 404 });
    }
    
    return NextResponse.json({ 
      success: true,
      message: 'Buku berhasil diperbarui' 
    });
  } catch (error) {
    console.error('Error updating book:', error);
    return NextResponse.json({ 
      error: 'Failed to update book',
      details: error.message 
    }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = params;
    
    console.log('DELETE request for book ID:', id);
    
    // Validasi ID
    if (!id || isNaN(id)) {
      return NextResponse.json({ 
        error: 'ID buku tidak valid' 
      }, { status: 400 });
    }

    // Cek apakah buku exists
    const [existingBooks] = await db.execute(
      'SELECT id FROM buku WHERE id = ? AND status != "deleted"',
      [id]
    );
    
    if (existingBooks.length === 0) {
      return NextResponse.json({ 
        error: 'Buku tidak ditemukan' 
      }, { status: 404 });
    }

    // Soft delete
    const [result] = await db.execute(
      'UPDATE buku SET status = "deleted" WHERE id = ?', 
      [id]
    );
    
    console.log('Delete result:', result);

    if (result.affectedRows === 0) {
      return NextResponse.json({ 
        error: 'Gagal menghapus buku' 
      }, { status: 500 });
    }
    
    return NextResponse.json({ 
      success: true,
      message: 'Buku berhasil dihapus' 
    });
    
  } catch (error) {
    console.error('Error deleting book:', error);
    return NextResponse.json({ 
      error: 'Gagal menghapus buku',
      details: error.message 
    }, { status: 500 });
  }
}