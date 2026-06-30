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

export async function PATCH(request, { params }) {
  let connection;
  
  try {
    const { id } = params;
    const data = await request.json();
    const { role, status } = data;

    // Validasi role
    const validRoles = ['siswa', 'admin', 'guard'];
    if (role && !validRoles.includes(role)) {
      return NextResponse.json(
        { error: 'Role tidak valid. Harus: siswa, admin, atau guard' },
        { status: 400 }
      );
    }

    connection = await getConnection();

    // Cek apakah user exists
    const [userCheck] = await connection.execute(
      'SELECT id FROM users WHERE id = ?',
      [id]
    );

    if (userCheck.length === 0) {
      await connection.end();
      return NextResponse.json(
        { error: 'User tidak ditemukan' },
        { status: 404 }
      );
    }

    // Build update query dinamis
    const updateFields = [];
    const updateValues = [];

    if (role) {
      updateFields.push('role = ?');
      updateValues.push(role);
    }

    if (status) {
      updateFields.push('status = ?');
      updateValues.push(status);
    }

    if (updateFields.length === 0) {
      await connection.end();
      return NextResponse.json(
        { error: 'Tidak ada data yang diupdate' },
        { status: 400 }
      );
    }

    // Update user
    updateValues.push(id);
    const [result] = await connection.execute(
      `UPDATE users SET ${updateFields.join(', ')}, updated_at = NOW() WHERE id = ?`,
      updateValues
    );

    await connection.end();

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { error: 'Gagal mengupdate user' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: 'User berhasil diupdate'
    });

  } catch (error) {
    console.error('Error updating user:', error);
    
    if (connection) {
      await connection.end().catch(() => {});
    }

    return NextResponse.json(
      { error: 'Gagal mengupdate user' },
      { status: 500 }
    );
  }
}

export async function GET(request, { params }) {
  let connection;
  
  try {
    const { id } = params;

    connection = await getConnection();

    const [users] = await connection.execute(`
      SELECT 
        id, 
        name, 
        email, 
        role, 
        status, 
        join_date,
        created_at,
        updated_at
      FROM users 
      WHERE id = ?
    `, [id]);

    await connection.end();

    if (users.length === 0) {
      return NextResponse.json(
        { error: 'User tidak ditemukan' },
        { status: 404 }
      );
    }

    return NextResponse.json(users[0]);

  } catch (error) {
    console.error('Error getting user:', error);
    
    if (connection) {
      await connection.end().catch(() => {});
    }

    return NextResponse.json(
      { error: 'Gagal mengambil data user' },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  let connection;
  
  try {
    const { id } = params;

    connection = await getConnection();

    // Cek apakah user sedang meminjam buku
    const [borrowCheck] = await connection.execute(
      'SELECT COUNT(*) as count FROM borrowing WHERE user_id = ? AND status = "Borrowed"',
      [id]
    );

    if (borrowCheck[0].count > 0) {
      await connection.end();
      return NextResponse.json(
        { error: 'Tidak dapat menghapus user yang sedang meminjam buku' },
        { status: 400 }
      );
    }

    // Hapus user
    const [result] = await connection.execute(
      'DELETE FROM users WHERE id = ?',
      [id]
    );

    await connection.end();

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { error: 'User tidak ditemukan' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: 'User berhasil dihapus'
    });

  } catch (error) {
    console.error('Error deleting user:', error);
    
    if (connection) {
      await connection.end().catch(() => {});
    }

    return NextResponse.json(
      { error: 'Gagal menghapus user' },
      { status: 500 }
    );
  }
}