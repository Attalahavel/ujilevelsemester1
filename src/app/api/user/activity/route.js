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
    const userId = searchParams.get('userId');
    
    if (!userId) {
      return NextResponse.json(
        { error: 'User ID diperlukan' },
        { status: 400 }
      );
    }

    connection = await getConnection();

    // Ambil aktivitas terbaru user
    const [activities] = await connection.execute(`
      SELECT 
        a.id,
        a.aksi as action,
        a.deskripsi as description,
        a.created_at,
        b.title as book_title
      FROM aktivitas a
      LEFT JOIN books b ON a.buku_id = b.id
      WHERE a.user_id = ?
      ORDER BY a.created_at DESC
      LIMIT 10
    `, [userId]);

    // Format data untuk frontend
    const recentActivity = activities.map(activity => {
      let actionText = activity.action;
      let book = activity.book_title || 'Sistem';
      
      // Map action ke bahasa Indonesia yang lebih friendly
      switch (activity.action) {
        case 'pinjam':
          actionText = 'Meminjam';
          break;
        case 'kembali':
          actionText = 'Mengembalikan';
          break;
        case 'wishlist':
          actionText = 'Menambah ke wishlist';
          break;
        case 'register':
          actionText = 'Mendaftar';
          book = 'akun baru';
          break;
        case 'login':
          actionText = 'Login';
          book = 'sistem';
          break;
        default:
          actionText = activity.action;
      }

      // Hitung waktu relatif
      const now = new Date();
      const activityTime = new Date(activity.created_at);
      const diffMs = now - activityTime;
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      const diffDays = Math.floor(diffHours / 24);
      
      let timeText;
      if (diffDays > 0) {
        timeText = `${diffDays} hari yang lalu`;
      } else if (diffHours > 0) {
        timeText = `${diffHours} jam yang lalu`;
      } else {
        const diffMinutes = Math.floor(diffMs / (1000 * 60));
        timeText = diffMinutes > 0 ? `${diffMinutes} menit yang lalu` : 'Baru saja';
      }

      return {
        id: activity.id,
        action: actionText,
        book: book,
        time: timeText,
        type: activity.action
      };
    });

    await connection.end();

    return NextResponse.json(recentActivity);

  } catch (error) {
    console.error('Error fetching user activity:', error);
    
    if (connection) {
      await connection.end().catch(() => {});
    }

    return NextResponse.json(
      { error: 'Gagal mengambil data aktivitas' },
      { status: 500 }
    );
  }
}