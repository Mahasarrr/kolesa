import mysql from 'mysql2/promise';

async function checkImagePaths() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '1234Qwer',
    database: 'kolesa'
  });

  try {
    console.log('=== Image paths in database ===\n');
    const [cars] = await connection.execute('SELECT car_id, model, image FROM cars LIMIT 10');
    
    cars.forEach(car => {
      console.log(`ID: ${car.car_id}, Model: ${car.model}`);
      console.log(`  Image path: ${car.image}\n`);
    });

    console.log('\n=== All unique image paths ===\n');
    const [uniquePaths] = await connection.execute('SELECT DISTINCT image FROM cars ORDER BY image');
    uniquePaths.forEach((row, idx) => {
      console.log(`${idx + 1}. ${row.image}`);
    });

  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    await connection.end();
  }
}

checkImagePaths();
