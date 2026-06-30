import { db } from '../../lib/db.js';
import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    console.log('🛠️ Starting database update 2 (Return tracking)...');
    
    const connection = await db.getConnection();
    
    try {
      // Add return tracking columns
      console.log('📝 Adding return tracking columns...');
      
      const [columns] = await connection.execute(`
        SELECT COLUMN_NAME 
        FROM INFORMATION_SCHEMA.COLUMNS 
        WHERE TABLE_SCHEMA = 'db_perpus' 
        AND TABLE_NAME = 'borrowing'
      `);
      
      const existingColumns = columns.map(col => col.COLUMN_NAME);
      
      if (!existingColumns.includes('return_date')) {
        await connection.execute(`
          ALTER TABLE borrowing 
          ADD COLUMN return_date DATE NULL AFTER pickup_date
        `);
        console.log('✅ Added return_date column');
      }
      
      if (!existingColumns.includes('return_condition')) {
        await connection.execute(`
          ALTER TABLE borrowing 
          ADD COLUMN return_condition ENUM('good', 'damaged', 'lost') NULL AFTER return_date
        `);
        console.log('✅ Added return_condition column');
      }
      
      if (!existingColumns.includes('return_notes')) {
        await connection.execute(`
          ALTER TABLE borrowing 
          ADD COLUMN return_notes TEXT NULL AFTER return_condition
        `);
        console.log('✅ Added return_notes column');
      }

      // Update aktivitas aksi field to be more flexible
      console.log('📊 Updating aktivitas table...');
      try {
        await connection.execute(`
          ALTER TABLE aktivitas 
          MODIFY aksi VARCHAR(50) NOT NULL
        `);
        console.log('✅ Updated aktivitas.aksi field');
      } catch (alterError) {
        console.log('ℹ️ aktivitas.aksi field already updated or not needed');
      }

      // Create indexes for performance
      console.log('📈 Creating performance indexes...');
      try {
        await connection.execute(`CREATE INDEX idx_borrowing_return_date ON borrowing(return_date)`);
        console.log('✅ Created return_date index');
      } catch (indexError) {
        console.log('ℹ️ return_date index already exists');
      }
      
      try {
        await connection.execute(`CREATE INDEX idx_borrowing_status_date ON borrowing(status, created_at)`);
        console.log('✅ Created status_date index');
      } catch (indexError) {
        console.log('ℹ️ status_date index already exists');
      }

      // Update overdue status automatically
      console.log('⏰ Updating overdue status...');
      const [overdueUpdate] = await connection.execute(`
        UPDATE borrowing 
        SET status = 'overdue' 
        WHERE status = 'borrowed' 
        AND due_date < CURDATE() 
        AND return_date IS NULL
      `);
      console.log(`✅ Updated ${overdueUpdate.affectedRows} overdue records`);

      // Get final table structure
      const [tableStructure] = await connection.execute(`DESCRIBE borrowing`);
      
      console.log('✅ Database update 2 completed successfully!');
      
      return NextResponse.json({
        success: true,
        message: '🎉 Database Update 2 berhasil! Sistem return tracking siap digunakan.',
        updates: {
          'Return Tracking': 'return_date, return_condition, return_notes columns added',
          'Performance': 'New indexes for better query performance',
          'Auto Status': `${overdueUpdate.affectedRows} overdue records updated`,
          'Aktivitas Enhanced': 'More flexible activity logging'
        },
        tableStructure: tableStructure,
        overdueUpdated: overdueUpdate.affectedRows
      });

    } finally {
      connection.release();
    }
    
  } catch (error) {
    console.error('❌ Database update 2 error:', error);
    return NextResponse.json({
      success: false,
      error: error.message,
      message: 'Gagal update database 2. Periksa log untuk detail error.'
    }, { status: 500 });
  }
}