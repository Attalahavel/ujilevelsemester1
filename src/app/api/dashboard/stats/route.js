import { db } from '../../../lib/db.js';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const [[totalBooks]] = await db.execute('SELECT COUNT(*) as count FROM buku WHERE status = "available"');
    const [[totalUsers]] = await db.execute('SELECT COUNT(*) as count FROM users WHERE role = "user" AND status = "Aktif"');
    const [[currentBorrows]] = await db.execute('SELECT COUNT(*) as count FROM peminjaman WHERE status = "dipinjam"');
    const [[overdueBooks]] = await db.execute('SELECT COUNT(*) as count FROM peminjaman WHERE status = "terlambat"');
    
    return NextResponse.json({
      totalBooks: totalBooks.count,
      totalUsers: totalUsers.count,
      currentBorrows: currentBorrows.count,
      overdueBooks: overdueBooks.count
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}