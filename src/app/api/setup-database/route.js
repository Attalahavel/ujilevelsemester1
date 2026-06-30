import { db } from '../../lib/db.js';
import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    console.log('🛠️ Starting database update...');
    
    // Get connection for multiple queries
    const connection = await db.getConnection();
    
    try {
      // 1. Update enum status pada tabel borrowing
      console.log('📝 Updating borrowing status enum...');
      await connection.execute(`
        ALTER TABLE borrowing 
        MODIFY status ENUM('pending', 'approved', 'ready_pickup', 'borrowed', 'returned', 'rejected', 'overdue', 'lost') 
        DEFAULT 'pending'
      `);

      // 2. Add new columns (check if exists first)
      console.log('➕ Adding new columns...');
      
      // Check if columns exist
      const [columns] = await connection.execute(`
        SELECT COLUMN_NAME 
        FROM INFORMATION_SCHEMA.COLUMNS 
        WHERE TABLE_SCHEMA = 'db_perpus' 
        AND TABLE_NAME = 'borrowing'
      `);
      
      const existingColumns = columns.map(col => col.COLUMN_NAME);
      
      if (!existingColumns.includes('approved_by')) {
        await connection.execute(`
          ALTER TABLE borrowing 
          ADD COLUMN approved_by INT NULL AFTER notes
        `);
      }
      
      if (!existingColumns.includes('approved_at')) {
        await connection.execute(`
          ALTER TABLE borrowing 
          ADD COLUMN approved_at TIMESTAMP NULL AFTER approved_by
        `);
      }
      
      if (!existingColumns.includes('pickup_date')) {
        await connection.execute(`
          ALTER TABLE borrowing 
          ADD COLUMN pickup_date DATE NULL AFTER approved_at
        `);
      }
      
      if (!existingColumns.includes('rejection_reason')) {
        await connection.execute(`
          ALTER TABLE borrowing 
          ADD COLUMN rejection_reason TEXT NULL AFTER pickup_date
        `);
      }

      // 3. Add foreign key (check if exists first)
      console.log('🔗 Adding foreign key constraint...');
      try {
        const [constraints] = await connection.execute(`
          SELECT CONSTRAINT_NAME 
          FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE 
          WHERE TABLE_SCHEMA = 'db_perpus' 
          AND TABLE_NAME = 'borrowing' 
          AND CONSTRAINT_NAME = 'fk_borrowing_approved_by'
        `);
        
        if (constraints.length === 0) {
          await connection.execute(`
            ALTER TABLE borrowing 
            ADD CONSTRAINT fk_borrowing_approved_by 
            FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL
          `);
        }
      } catch (fkError) {
        console.log('ℹ️ Foreign key constraint already exists or users table not ready');
      }

      // 4. Create indexes (ignore if exists)
      console.log('📊 Creating indexes...');
      try {
        await connection.execute(`CREATE INDEX idx_borrowing_approved_by ON borrowing(approved_by)`);
      } catch (indexError) {
        console.log('ℹ️ Index idx_borrowing_approved_by already exists');
      }
      
      try {
        await connection.execute(`CREATE INDEX idx_borrowing_pickup_date ON borrowing(pickup_date)`);
      } catch (indexError) {
        console.log('ℹ️ Index idx_borrowing_pickup_date already exists');
      }

      // 5. Insert sample data for testing
      console.log('📚 Adding sample data...');
      
      // Check if books exist
      const [bookCount] = await connection.execute(`SELECT COUNT(*) as count FROM books`);
      
      if (bookCount[0].count < 3) {
        await connection.execute(`
          INSERT IGNORE INTO books (title, author, category_id, isbn, publisher, publication_year, description, stock, available_stock, location, status) 
          VALUES 
          ('Harry Potter dan Batu Bertuah', 'J.K. Rowling', 1, '9786020377019', 'Gramedia Pustaka Utama', 2020, 'Novel fantasi terkenal tentang seorang penyihir muda.', 3, 3, 'Rak A1', 'Available'),
          ('Clean Code', 'Robert C. Martin', 1, '9780132350884', 'Prentice Hall', 2008, 'Buku panduan menulis kode yang bersih dan mudah dipahami.', 2, 2, 'Rak B2', 'Available'),
          ('Sapiens', 'Yuval Noah Harari', 1, '9786024246945', 'Pustaka Alvabet', 2019, 'Sejarah singkat umat manusia dari masa lampau hingga sekarang.', 1, 1, 'Rak C3', 'Available')
        `);
      }

      // 6. Get final table structure
      const [tableStructure] = await connection.execute(`DESCRIBE borrowing`);
      
      console.log('✅ Database update completed successfully!');
      
      return NextResponse.json({
        success: true,
        message: '🎉 Database berhasil diupdate! Sistem approval perpustakaan siap digunakan.',
        tableStructure: tableStructure,
        summary: {
          'Status Enum': 'Updated with pending, approved, rejected, etc.',
          'New Columns': 'approved_by, approved_at, pickup_date, rejection_reason',
          'Foreign Keys': 'approved_by → users(id)',
          'Indexes': 'idx_borrowing_approved_by, idx_borrowing_pickup_date',
          'Sample Data': 'Books added for testing'
        }
      });

    } finally {
      connection.release();
    }
    
  } catch (error) {
    console.error('❌ Database update error:', error);
    return NextResponse.json({
      success: false,
      error: error.message,
      message: 'Gagal update database. Periksa log untuk detail error.'
    }, { status: 500 });
  }
}