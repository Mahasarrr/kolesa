import fs from 'fs';
import path from 'path';
import mysql from 'mysql2/promise';

async function createPlaceholderImages() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '1234Qwer',
    database: 'kolesa'
  });

  try {
    const imagesDir = 'c:\\Users\\masha\\Desktop\\autopark\\static\\images';
    
    // Создаём директорию если её нет
    if (!fs.existsSync(imagesDir)) {
      fs.mkdirSync(imagesDir, { recursive: true });
      console.log(`✅ Created directory: ${imagesDir}`);
    }

    // Получаем все уникальные пути изображений из БД
    const [cars] = await connection.execute('SELECT DISTINCT image FROM cars ORDER BY image');
    
    console.log(`Found ${cars.length} unique images to create\n`);

    for (const row of cars) {
      const imagePath = row.image;
      const filename = path.basename(imagePath);
      const fullPath = path.join(imagesDir, filename);

      // Создаём простое текстовое описание как placeholder
      // В реальности это должны быть настоящие JPG файлы
      if (!fs.existsSync(fullPath)) {
        // Создаём пустой файл как placeholder
        fs.writeFileSync(fullPath, '');
        console.log(`✓ Created: ${filename}`);
      } else {
        console.log(`✓ Already exists: ${filename}`);
      }
    }

    console.log(`\n✅ All ${cars.length} image placeholders created in: ${imagesDir}`);
    console.log('\n📝 Note: These are empty placeholder files.');
    console.log('You need to replace them with actual JPG images.');

  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await connection.end();
  }
}

createPlaceholderImages();
