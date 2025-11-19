import mysql from 'mysql2/promise';

async function checkDatabaseStructure() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '1234Qwer',
    database: 'kolesa'
  });

  try {
    console.log('=== Все таблицы в БД ===');
    const [tables] = await connection.execute('SHOW TABLES');
    console.table(tables);

    console.log('\n=== Структура таблицы clients ===');
    const [clientsSchema] = await connection.execute('DESCRIBE clients');
    console.table(clientsSchema);

    // Проверяем есть ли таблица с машинами
    const [allTables] = await connection.execute(
      "SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = 'kolesa'"
    );
    
    const tableNames = allTables.map(t => Object.values(t)[0]);
    console.log('\n=== Найденные таблицы ===');
    console.log(tableNames);

    // Ищем таблицу с машинами
    const possibleCarsTables = ['cars', 'vehicles', 'автомобили', 'autos', 'machines'];
    const carTableFound = tableNames.find(name => 
      possibleCarsTables.includes(name.toLowerCase()) || 
      name.toLowerCase().includes('car') || 
      name.toLowerCase().includes('vehicle')
    );

    if (carTableFound) {
      console.log(`\n=== Найдена таблица: ${carTableFound} ===`);
      const [carsSchema] = await connection.execute(`DESCRIBE ${carTableFound}`);
      console.table(carsSchema);

      const [carsCount] = await connection.execute(`SELECT COUNT(*) as count FROM ${carTableFound}`);
      console.log(`\nВсего машин в таблице: ${carsCount[0].count}`);

      // Показываем первую машину
      const [firstCar] = await connection.execute(`SELECT * FROM ${carTableFound} LIMIT 1`);
      console.log('\nПример первой машины:');
      console.table(firstCar);
    } else {
      console.log('\n❌ Таблица с машинами не найдена!');
      console.log('Нужно создать таблицу cars со следующей структурой:');
      console.log(`
        CREATE TABLE cars (
          id INT PRIMARY KEY AUTO_INCREMENT,
          name VARCHAR(100),
          description TEXT,
          category VARCHAR(50),
          price_per_day INT,
          image_url VARCHAR(500),
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
      `);
    }

  } catch (err) {
    console.error('❌ Ошибка:', err.message);
  } finally {
    await connection.end();
  }
}

checkDatabaseStructure();
