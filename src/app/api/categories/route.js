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

export async function GET() {
  let connection;
  
  try {
    connection = await getConnection();

    // Ambil categories dari tabel yang benar
    const [categories] = await connection.execute(`
      SELECT 
        id,
        name as nama,
        description as deskripsi,
        created_at
      FROM categories
      ORDER BY name ASC
    `);

    await connection.end();

    return NextResponse.json(categories);

  } catch (error) {
    console.error('Error fetching categories:', error);
    
    if (connection) {
      await connection.end().catch(() => {});
    }

    return NextResponse.json(
      { error: 'Gagal mengambil data kategori' },
      { status: 500 }
    );
  }
}