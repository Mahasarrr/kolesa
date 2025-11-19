const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
const session = require('express-session');
const cors = require('cors');
const path = require('path');

// Подключаем настройки БД из config.js
const dbConfig = require('./config');

const app = express();
app.use(express.json());
app.use(cors({ origin: true, credentials: true }));

// Сессии (в памяти — OK для разработки)
app.use(session({
  secret: 'change_this_secret',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24 * 60 * 60 * 1000, httpOnly: true }
}));

// Пул подключений к MySQL
const pool = mysql.createPool({
  host: dbConfig.host,
  user: dbConfig.user,
  password: dbConfig.password,
  database: dbConfig.database,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// ---- Вспомогательные функции ----
async function findUserByEmail(email) {
  const [rows] = await pool.query('SELECT client_id, name, email, phone, password, status FROM clients WHERE email = ?', [email]);
  return rows[0];
}

// ---- Роуты API ----

// Регистрация
app.post('/api/register', async (req, res) => {
  try {
    console.log('Register request body:', req.body);
    const { name, email, phone, password } = req.body;
    if (!name || !email || !phone || !password) {
      console.log('Missing fields:', { name, email, phone, password });
      return res.status(400).json({ message: 'Заполните все поля' });
    }

    // Проверка уникальности email/phone
    const [exists] = await pool.query('SELECT client_id FROM clients WHERE email = ? OR phone = ?', [email, phone]);
    if (exists.length) {
      console.log('User already exists:', email, phone);
      return res.status(409).json({ message: 'Пользователь с таким email или телефоном уже существует' });
    }

    // Хешируем пароль
    const hash = await bcrypt.hash(password, 10);
    console.log('Password hashed');

    // Вставляем
    const [result] = await pool.query('INSERT INTO clients (name, email, phone, password) VALUES (?, ?, ?, ?)', [name, email, phone, hash]);
    console.log('User created with ID:', result.insertId);

    // Сохраняем userId в сессии
    req.session.userId = result.insertId;
    req.session.save(() => {
      console.log('Session saved');
      res.json({ message: 'Регистрация успешна', client_id: result.insertId });
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ message: 'Ошибка сервера: ' + err.message });
  }
});

// Логин
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Укажите email и пароль' });

    const user = await findUserByEmail(email);
    if (!user) return res.status(401).json({ message: 'Неверный email или пароль' });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ message: 'Неверный email или пароль' });

    req.session.userId = user.client_id;
    req.session.save(() => {
      res.json({ message: 'Вход выполнен', client_id: user.client_id, status: user.status });
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Получить информацию о текущем пользователе
app.get('/api/me', async (req, res) => {
  try {
    if (!req.session.userId) return res.status(401).json({ message: 'Не авторизован' });
    const [rows] = await pool.query('SELECT client_id, name, email, phone, status FROM clients WHERE client_id = ?', [req.session.userId]);
    if (!rows.length) return res.status(404).json({ message: 'Пользователь не найден' });
    res.json(rows[0]);
  } catch (err) {
    console.error('Get me error:', err);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Смена пароля
app.post('/api/change-password', async (req, res) => {
  try {
    if (!req.session.userId) return res.status(401).json({ message: 'Не авторизован' });

    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) return res.status(400).json({ message: 'Заполните все поля' });

    const [rows] = await pool.query('SELECT password FROM clients WHERE client_id = ?', [req.session.userId]);
    if (!rows.length) return res.status(404).json({ message: 'Пользователь не найден' });

    const user = rows[0];
    const isValid = await bcrypt.compare(currentPassword, user.password);
    if (!isValid) return res.status(401).json({ message: 'Текущий пароль неверен' });

    const hash = await bcrypt.hash(newPassword, 10);
    await pool.query('UPDATE clients SET password = ? WHERE client_id = ?', [hash, req.session.userId]);

    res.json({ message: 'Пароль успешно изменен' });
  } catch (err) {
    console.error('Change password error:', err);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Logout
app.post('/api/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) {
      console.error('Logout error:', err);
      return res.status(500).json({ message: 'Ошибка при выходе' });
    }
    res.clearCookie('connect.sid');
    res.json({ message: 'Вы вышли' });
  });
});

// Получить все машины (до 50)
app.get('/api/cars', async (req, res) => {
  try {
    const [cars] = await pool.query('SELECT car_id as id, model as name, description, category, price as price_per_day, image FROM cars LIMIT 50');
    res.json(cars);
  } catch (err) {
    console.error('Error fetching cars:', err);
    res.status(500).json({ message: 'Ошибка при загрузке машин' });
  }
});

// Отдача статических файлов
app.use('/static', express.static(path.join(__dirname, '..', 'static')));

// ---- Роуты для HTML страниц ----
const templatesPath = path.join(__dirname, '..', 'templates');

app.get('/', (req, res) => res.sendFile(path.join(templatesPath, 'index.html')));
app.get('/index.html', (req, res) => res.redirect('/'));
app.get('/login', (req, res) => res.sendFile(path.join(templatesPath, 'login.html')));
app.get('/login.html', (req, res) => res.redirect('/login'));
app.get('/profile', (req, res) => res.sendFile(path.join(templatesPath, 'profile.html')));
app.get('/profile.html', (req, res) => res.redirect('/profile'));
app.get('/cars', (req, res) => res.sendFile(path.join(templatesPath, 'cars.html')));
app.get('/cars.html', (req, res) => res.redirect('/cars'));
app.get('/booking', (req, res) => res.sendFile(path.join(templatesPath, 'booking.html')));
app.get('/booking.html', (req, res) => res.redirect('/booking'));
app.get('/trips', (req, res) => res.sendFile(path.join(templatesPath, 'trips.html')));
app.get('/trips.html', (req, res) => res.redirect('/trips'));
app.get('/admin', (req, res) => res.sendFile(path.join(templatesPath, 'admin_dashboard.html')));
app.get('/admin_dashboard.html', (req, res) => res.redirect('/admin'));

// Обработчик ошибок 404 и глобальные ошибки
app.use((req, res, next) => {
  console.log(`404 - Запрос к несуществующему маршруту: ${req.method} ${req.url}`);
  res.status(404).sendFile(path.join(templatesPath, '500.html'));
});

// Глобальный обработчик ошибок
app.use((err, req, res, next) => {
  console.error('Ошибка сервера:', err);
  res.status(500).sendFile(path.join(templatesPath, '500.html'));
});

// Запуск сервера
const PORT = 4000;
const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server started on http://localhost:${PORT}`);
  console.log('Trying to connect to database...');
  // Проверяем подключение к БД
  pool.getConnection().then(conn => {
    console.log('✅ Database connection successful');
    conn.release();
  }).catch(err => {
    console.error('❌ Database connection failed:', err.message);
  });
});
