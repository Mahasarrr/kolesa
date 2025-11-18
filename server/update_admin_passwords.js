import mysql from 'mysql2/promise';

async function updateAdminPasswords() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '1234Qwer',
    database: 'kolesa'
  });

  try {
    // Хэши из hashAdmins.js
    const hash1 = '$2b$10$7O/V9fcqvRKHZLZwb8jBk.SBZOKg/HQ1j/HDLxTOGsPiaClR97SIe'; // для 12345
    const hash2 = '$2b$10$mmUvRRL7OJZOF2/CRjQjre6x3JlPsriI9k16LozfJ242vFlz2VMPK'; // для admin2mahasar

    console.log('Проверяем существующих администраторов...');
    
    // Проверяем Мочалову
    const [mochalovaRows] = await connection.execute(
      'SELECT * FROM clients WHERE email = ?',
      ['mochalova@internet.ru']
    );
    
    if (mochalovaRows.length > 0) {
      // Обновляем пароль
      await connection.execute(
        'UPDATE clients SET password = ?, status = 1 WHERE email = ?',
        [hash1, 'mochalova@internet.ru']
      );
      console.log('✓ Обновлен пароль для mochalova@internet.ru');
    } else {
      // Добавляем нового админа
      await connection.execute(
        'INSERT INTO clients (name, email, phone, password, status) VALUES (?, ?, ?, ?, ?)',
        ['Мочалова', 'mochalova@internet.ru', '+7 (999) 000-00-01', hash1, 1]
      );
      console.log('✓ Добавлен новый администратор mochalova@internet.ru');
    }

    // Проверяем Сарухановой
    const [sarukhanovaRows] = await connection.execute(
      'SELECT * FROM clients WHERE email = ?',
      ['mashasarukhan@gmail.com']
    );
    
    if (sarukhanovaRows.length > 0) {
      // Обновляем пароль
      await connection.execute(
        'UPDATE clients SET password = ?, status = 1 WHERE email = ?',
        [hash2, 'mashasarukhan@gmail.com']
      );
      console.log('✓ Обновлен пароль для mashasarukhan@gmail.com');
    } else {
      // Добавляем нового админа
      await connection.execute(
        'INSERT INTO clients (name, email, phone, password, status) VALUES (?, ?, ?, ?, ?)',
        ['Саруханова', 'mashasarukhan@gmail.com', '+7 (999) 000-00-02', hash2, 1]
      );
      console.log('✓ Добавлен новый администратор mashasarukhan@gmail.com');
    }

    console.log('\n✅ Администраторы успешно обновлены в базе данных!');
    console.log('\nТестовые логины:');
    console.log('1. Email: mochalova@internet.ru, Пароль: 12345');
    console.log('2. Email: mashasarukhan@gmail.com, Пароль: admin2mahasar');

  } catch (err) {
    console.error('❌ Ошибка при обновлении администраторов:', err);
  } finally {
    await connection.end();
  }
}

updateAdminPasswords();
