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
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    
    connection = await getConnection();

    // Build query dinamis
    let query = `
      SELECT 
        b.id,
        b.title as judul,
        b.author as penulis,
        b.publisher as penerbit,
        b.publication_year as tahun,
        b.description as deskripsi,
        b.stock as stok,
        b.available_stock as tersedia,
        b.cover_image as cover,
        b.location as lokasi,
        c.name as kategori_nama,
        COALESCE(b.stock - b.available_stock, 0) as dipinjam,
        200 as jumlah_halaman
      FROM books b
      LEFT JOIN categories c ON b.category_id = c.id
      WHERE 1=1
    `;
    
    const params = [];
    
    if (status === 'available') {
      query += ' AND b.available_stock > 0';
    }
    
    if (category && category !== 'Semua') {
      query += ' AND c.name = ?';
      params.push(category);
    }
    
    if (search) {
      query += ' AND (b.title LIKE ? OR b.author LIKE ? OR b.publisher LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }
    
    query += ' ORDER BY b.created_at DESC';
    
    const [books] = await connection.execute(query, params);
    
    await connection.end();
    
    return NextResponse.json(books);
    
  } catch (error) {
    console.error('Error fetching books:', error);
    
    if (connection) {
      await connection.end().catch(() => {});
    }
    
    return NextResponse.json(
      { error: 'Gagal mengambil data buku' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  let connection;
  
  try {
    const data = await request.json();
    console.log('Received data:', data);
    
    const { title, author, category_id, isbn, publisher, publication_year, description, stock, available_stock, location } = data;
    
    console.log('Extracted fields:', { title, author, category_id, isbn, publisher, publication_year, description, stock, available_stock, location });

    // Validasi
    if (!title || !author || stock === undefined || stock === null || stock === '') {
      console.log('Validation failed:', { title: !!title, author: !!author, stock });
      return NextResponse.json(
        { error: 'Judul, penulis, dan stok harus diisi' },
        { status: 400 }
      );
    }
    
    // Convert stock to number
    const stockNum = parseInt(stock);
    const availableStockNum = available_stock ? parseInt(available_stock) : stockNum;
    
    if (isNaN(stockNum) || stockNum < 0) {
      console.log('Invalid stock number:', stock);
      return NextResponse.json(
        { error: 'Stok harus berupa angka valid' },
        { status: 400 }
      );
    }

    connection = await getConnection();
    console.log('Database connection established');

    // Prepare values for insertion
    const insertValues = [
      title, 
      author, 
      category_id || null, 
      isbn || null, 
      publisher || null, 
      publication_year || new Date().getFullYear(), 
      description || null, 
      stockNum, 
      availableStockNum, 
      location || null
    ];
    
    console.log('Values to insert:', insertValues);

    // Insert buku baru
    const [result] = await connection.execute(`
      INSERT INTO books 
      (title, author, category_id, isbn, publisher, publication_year, description, stock, available_stock, location)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, insertValues);

    await connection.end();

    return NextResponse.json({
      message: 'Buku berhasil ditambahkan',
      bookId: result.insertId
    }, { status: 201 });

  } catch (error) {
    console.error('Error adding book:', error);
    
    if (connection) {
      await connection.end().catch(() => {});
    }

    return NextResponse.json(
      { error: 'Gagal menambah buku' },
      { status: 500 }
    );
  }
}