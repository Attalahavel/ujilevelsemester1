import mysql from 'mysql2/promise';

// Create connection pool
const db = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "db_perpus",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0
});

// Test connection
db.getConnection()
  .then(connection => {
    console.log('✅ Database connected successfully via pool');
    connection.release();
  })
  .catch(err => {
    console.error('❌ Database connection failed:', err.message);
  });

// Optional: Event listeners for debugging
db.on('connection', (connection) => {
  console.log('🔗 New connection established:', connection.threadId);
});

db.on('release', (connection) => {
  console.log('🔄 Connection released:', connection.threadId);
});

export { db };