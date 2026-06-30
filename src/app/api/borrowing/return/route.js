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
  try {
    const { borrowingId, librarianId, condition, notes } = await request.json();

    if (!borrowingId) {
      return NextResponse.json(
        { error: 'Borrowing ID wajib diisi' },
        { status: 400 }
      );
    }

    const connection = await getConnection();
    
    try {
      // If librarianId is not provided, get first admin user
      let actualLibrarianId = librarianId;
      if (!actualLibrarianId) {
        const [adminUsers] = await connection.execute(
          'SELECT id FROM users WHERE role = ? LIMIT 1',
          ['admin']
        );
        if (adminUsers.length > 0) {
          actualLibrarianId = adminUsers[0].id;
        }
      }

      // Cek apakah borrowing sedang dipinjam
      const [borrowing] = await connection.execute(
        'SELECT * FROM borrowing WHERE id = ? AND status IN (?, ?)',
        [borrowingId, 'borrowed', 'overdue']
      );

      if (borrowing.length === 0) {
        await connection.end();
        return NextResponse.json(
          { error: 'Peminjaman tidak ditemukan atau belum sedang dipinjam' },
          { status: 404 }
        );
      }

      const borrowData = borrowing[0];
      
      // Hitung apakah terlambat
      const today = new Date();
      const dueDate = new Date(borrowData.due_date);
      const isOverdue = today > dueDate;
      const daysLate = isOverdue ? Math.ceil((today - dueDate) / (1000 * 60 * 60 * 24)) : 0;

      // Check if return_date and return_condition columns exist
      const [columns] = await connection.execute(
        `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS 
         WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'borrowing' 
         AND COLUMN_NAME IN ('return_date', 'return_condition', 'return_notes')`,
        [process.env.DB_NAME || 'db_perpus']
      );

      const columnNames = columns.map(col => col.COLUMN_NAME);
      const hasReturnDate = columnNames.includes('return_date');
      const hasReturnCondition = columnNames.includes('return_condition');
      const hasReturnNotes = columnNames.includes('return_notes');

      // Update status menjadi returned
      let updateQuery = 'UPDATE borrowing SET status = ?';
      let updateParams = ['returned'];
      
      if (hasReturnDate) {
        updateQuery += ', return_date = CURDATE()';
      }
      if (hasReturnCondition) {
        updateQuery += ', return_condition = ?';
        updateParams.push(condition || 'good');
      }
      if (hasReturnNotes) {
        updateQuery += ', return_notes = ?';
        updateParams.push(notes || null);
      }
      
      updateQuery += ' WHERE id = ?';
      updateParams.push(borrowingId);

      await connection.execute(updateQuery, updateParams);

      // Kembalikan stok buku
      await connection.execute(
        'UPDATE books SET available_stock = available_stock + 1 WHERE id = ?',
        [borrowData.book_id]
      );

      // Log aktivitas pustakawan (only if we have librarian ID)
      if (actualLibrarianId) {
        await connection.execute(
          'INSERT INTO aktivitas (user_id, aksi, deskripsi) VALUES (?, ?, ?)',
          [actualLibrarianId, 'book_return_processed', `Memproses pengembalian buku untuk peminjaman ID ${borrowingId}${isOverdue ? ` (terlambat ${daysLate} hari)` : ''}`]
        );
      }

      // Log aktivitas user
      await connection.execute(
        'INSERT INTO aktivitas (user_id, aksi, deskripsi) VALUES (?, ?, ?)',
        [borrowData.user_id, 'book_returned', `Mengembalikan buku untuk peminjaman ID ${borrowingId}${isOverdue ? ` (terlambat ${daysLate} hari)` : ''}`]
      );

      // Jika terlambat, buat catatan denda (optional)
      if (isOverdue) {
        await connection.execute(
          'INSERT INTO aktivitas (user_id, aksi, deskripsi) VALUES (?, ?, ?)',
          [borrowData.user_id, 'late_fee', `Denda keterlambatan ${daysLate} hari untuk peminjaman ID ${borrowingId}`]
        );
      }

      await connection.end();

      return NextResponse.json({
        message: `Buku berhasil dikembalikan${isOverdue ? ` (terlambat ${daysLate} hari)` : ''}`,
        borrowingId: borrowingId,
        isOverdue: isOverdue,
        daysLate: daysLate,
        returnDate: today.toISOString().split('T')[0]
      });

    } catch (innerError) {
      console.error('Error in return inner try:', innerError);
      
      if (connection) {
        await connection.end().catch(() => {});
      }
      
      throw innerError;
    }
    
  } catch (error) {
    console.error('Error processing book return:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}