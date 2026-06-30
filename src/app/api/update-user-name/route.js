import { db } from '../../lib/db.js';
import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const { userId, newName } = await request.json();

    if (!userId || !newName) {
      return NextResponse.json({ error: 'User ID dan nama baru wajib diisi' }, { status: 400 });
    }

    // Update nama di database
    const [result] = await db.execute(
      'UPDATE users SET name = ? WHERE id = ?',
      [newName.trim(), userId]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json({ error: 'User tidak ditemukan' }, { status: 404 });
    }

    // Get updated user data
    const [users] = await db.execute(
      'SELECT id, name, email, role, status FROM users WHERE id = ?',
      [userId]
    );

    // Log activity
    await db.execute(
      'INSERT INTO aktivitas (user_id, aksi, deskripsi) VALUES (?, ?, ?)',
      [userId, 'update_profile', `Mengubah nama menjadi "${newName}"`]
    );

    return NextResponse.json({
      success: true,
      message: `✅ Nama berhasil diubah menjadi "${newName}"`,
      user: users[0]
    });

  } catch (error) {
    console.error('Update name error:', error);
    return NextResponse.json({
      success: false,
      error: error.message,
      message: 'Gagal mengubah nama'
    }, { status: 500 });
  }
}