// cars.js - Динамическая загрузка и отображение автомобилей

async function loadCars() {
  const carsGrid = document.querySelector('.cars-grid');
  const loadingIndicator = document.getElementById('loading');

  try {
    // Показываем загрузку
    if (loadingIndicator) {
      loadingIndicator.style.display = 'block';
    }

    // Параллельно запрашиваем информацию о текущем пользователе (если есть) и список машин
    const [meRes, carsRes] = await Promise.allSettled([
      fetch('/api/me', { credentials: 'include' }),
      fetch('/api/cars')
    ]);

    let isAuthenticated = false;
    if (meRes.status === 'fulfilled' && meRes.value.ok) {
      // если /api/me вернул 200 — пользователь авторизован
      isAuthenticated = true;
    }

    if (carsRes.status !== 'fulfilled' || !carsRes.value.ok) {
      const status = carsRes.status === 'fulfilled' ? carsRes.value.status : 'network error';
      throw new Error(`HTTP ${status}`);
    }

    const cars = await carsRes.value.json();
    console.log(`Загружено машин: ${cars.length}`);

    // Очищаем контейнер
    carsGrid.innerHTML = '';

    // Рендерим каждую машину, передавая флаг авторизации
    cars.forEach(car => {
      const carCard = createCarCard(car, isAuthenticated);
      carsGrid.appendChild(carCard);
    });

    // Скрываем загрузку
    if (loadingIndicator) {
      loadingIndicator.style.display = 'none';
    }

  } catch (err) {
    console.error('Ошибка при загрузке машин:', err);
    carsGrid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 2rem; color: #d32f2f;">
        <p>❌ Ошибка при загрузке каталога: ${err.message}</p>
        <p style="font-size: 0.9rem; color: #999;">Пожалуйста, обновите страницу</p>
      </div>
    `;
    if (loadingIndicator) {
      loadingIndicator.style.display = 'none';
    }
  }
}

function createCarCard(car, isAuthenticated = false) {
  const card = document.createElement('div');
  card.className = 'car-card';

  // Используем картинку из БД или default
  const imagePath = car.image ? `/static/${car.image}` : 'https://via.placeholder.com/300x200?text=No+Image';
  card.innerHTML = `
    <img src="${imagePath}" alt="${car.name}" class="car-img" onerror="this.src='https://via.placeholder.com/300x200?text=${encodeURIComponent(car.name)}'">
    <h3>${car.name}</h3>
    <p>${car.description}</p>
    <div class="car-details">
      <span>${car.category}</span>
      <span>от ${car.price_per_day} ₽/сутки</span>
    </div>
  `;

  // Создаем кнопку/ссылку для бронирования
  const btn = document.createElement('a');
  btn.className = 'btn-primary';
  btn.textContent = 'Забронировать';

  if (isAuthenticated) {
    // Для авторизованных — переходим на страницу бронирования с параметром car_id
    // используем маршрут /booking чтобы редиректы на сервере не обрезали query-string
    const id = car.id || car.car_id || car.carId;
    btn.href = `/booking?car_id=${encodeURIComponent(id)}`;
  } else {
    // Для неавторизованных — перенаправляем на страницу входа/регистрации
    btn.href = '/login.html';
  }

  card.appendChild(btn);
  return card;
}

// Загружаем машины при загрузке страницы
document.addEventListener('DOMContentLoaded', loadCars);
