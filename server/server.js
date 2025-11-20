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

// Получить список машин только с именами (для dropdown в бронировании)
app.get('/api/cars-list', async (req, res) => {
  try {
    const [cars] = await pool.query('SELECT car_id as id, model as name FROM cars ORDER BY model');
    res.json(cars);
  } catch (err) {
    console.error('Error fetching cars list:', err);
    res.status(500).json({ message: 'Ошибка при загрузке списка машин' });
  }
});

// Создать новую бронь
app.post('/api/bookings', async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({ message: 'Не авторизован' });
    }

    const { car_id, start_date, end_date } = req.body;
    if (!car_id || !start_date || !end_date) {
      return res.status(400).json({ message: 'Заполните все поля' });
    }

    // Проверяем, существует ли машина
    const [carCheck] = await pool.query('SELECT car_id FROM cars WHERE car_id = ?', [car_id]);
    if (!carCheck.length) {
      return res.status(404).json({ message: 'Машина не найдена' });
    }

    // Сохраняем бронь с начальным статусом "pending"
    const [result] = await pool.query(
      'INSERT INTO bookings (client_id, car_id, date_start, date_end, status) VALUES (?, ?, ?, ?, ?)',
      [req.session.userId, car_id, start_date, end_date, 'pending']
    );

    const bookingId = result.insertId;
    console.log('Booking created:', bookingId);

    // Создаём запись в таблице trips с начальным статусом "ожидает подтверждения"
    try {
      await pool.query(
        "INSERT INTO trips (booking_id, status) VALUES (?, ?)",
        [bookingId, 'ожидает подтверждения']
      );
      console.log('Trip record created for booking:', bookingId);
    } catch (tripErr) {
      console.error('Error creating trip record:', tripErr.message);
      // Не критично, продолжаем
    }

    res.json({ 
      message: 'Бронь успешно создана',
      booking_id: bookingId,
      status: 'pending'
    });
  } catch (err) {
    console.error('Error creating booking:', err);
    res.status(500).json({ message: 'Ошибка при создании брони: ' + err.message });
  }
});

// Получить все брони текущего пользователя
app.get('/api/trips', async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({ message: 'Не авторизован' });
    }

    const [trips] = await pool.query(
      `SELECT b.booking_id, b.client_id, b.car_id, c.model as car_name, 
              b.date_start, b.date_end, b.status, b.created_at
       FROM bookings b
       JOIN cars c ON b.car_id = c.car_id
       WHERE b.client_id = ?
       ORDER BY b.created_at DESC`,
      [req.session.userId]
    );

    res.json(trips);
  } catch (err) {
    console.error('Error fetching trips:', err);
    res.status(500).json({ message: 'Ошибка при загрузке поездок' });
  }
});

// Получить все брони для администратора (со статусом pending)
app.get('/api/admin/bookings', async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({ message: 'Не авторизован' });
    }

    // Проверяем что это админ
    const [adminCheck] = await pool.query('SELECT status FROM clients WHERE client_id = ?', [req.session.userId]);
    if (!adminCheck.length || adminCheck[0].status !== 1) {
      return res.status(403).json({ message: 'Доступ запрещён - требуются права администратора' });
    }

    // Получаем все брони со статусом pending
    const [bookings] = await pool.query(
      `SELECT b.booking_id, b.client_id, b.car_id, c.model as car_name, 
              cl.name as client_name, cl.email, cl.phone,
              b.date_start, b.date_end, b.status, b.created_at
       FROM bookings b
       JOIN cars c ON b.car_id = c.car_id
       JOIN clients cl ON b.client_id = cl.client_id
       WHERE b.status = 'pending'
       ORDER BY b.created_at ASC`
    );

    res.json(bookings);
  } catch (err) {
    console.error('Error fetching admin bookings:', err);
    res.status(500).json({ message: 'Ошибка при загрузке заявок' });
  }
});

// Изменить статус брони (только для администратора)
app.post('/api/bookings/:id/status', async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({ message: 'Не авторизован' });
    }

    // Проверяем что это админ
    const [adminCheck] = await pool.query('SELECT status FROM clients WHERE client_id = ?', [req.session.userId]);
    if (!adminCheck.length || adminCheck[0].status !== 1) {
      return res.status(403).json({ message: 'Доступ запрещён' });
    }

    const { id } = req.params;
    const { status } = req.body;

    if (!status || !['pending', 'confirmed', 'active', 'completed', 'cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Некорректный статус' });
    }

    // Преобразуем статус для таблицы trips
    let tripStatus = 'ожидает подтверждения';
    if (status === 'confirmed') tripStatus = 'активная';
    if (status === 'completed' || status === 'active') tripStatus = 'активная';

    // Обновляем статус в bookings
    await pool.query('UPDATE bookings SET status = ? WHERE booking_id = ?', [status, id]);

    // Обновляем статус в trips
    await pool.query('UPDATE trips SET status = ? WHERE booking_id = ?', [tripStatus, id]);

    console.log(`Booking ${id} status updated to ${status}`);

    res.json({ message: 'Статус обновлён', status });
  } catch (err) {
    console.error('Error updating booking status:', err);
    res.status(500).json({ message: 'Ошибка при обновлении статуса' });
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
