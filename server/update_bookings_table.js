import mysql from 'mysql2/promise';

async function updateBookingsTable() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '1234Qwer',
    database: 'kolesa'
  });

  try {
    console.log('Checking bookings table structure...\n');
    const [columns] = await connection.execute('DESCRIBE bookings');
    const columnNames = columns.map(c => c.Field);
    
    console.log('Current columns:', columnNames);

    // Добавляем client_id если его нет
    if (!columnNames.includes('client_id')) {
      console.log('\n→ Adding client_id column...');
      await connection.execute('ALTER TABLE bookings ADD COLUMN client_id INT NOT NULL AFTER booking_id');
      console.log('✓ Added client_id');
    }

    // Добавляем status если его нет
    if (!columnNames.includes('status')) {
      console.log('→ Adding status column...');
      await connection.execute("ALTER TABLE bookings ADD COLUMN status VARCHAR(50) DEFAULT 'pending' AFTER date_end");
      console.log('✓ Added status');
    }

    // Добавляем created_at если его нет
    if (!columnNames.includes('created_at')) {
      console.log('→ Adding created_at column...');
      await connection.execute('ALTER TABLE bookings ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP AFTER status');
      console.log('✓ Added created_at');
    }

    console.log('\n✅ Bookings table is ready!');
    
    // Показываем новую структуру
    const [newColumns] = await connection.execute('DESCRIBE bookings');
    console.log('\nNew structure:');
    console.table(newColumns);

  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    await connection.end();
  }
}

updateBookingsTable();
