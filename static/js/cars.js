// cars.js - Динамическая загрузка и отображение автомобилей

async function loadCars() {
  const carsGrid = document.querySelector('.cars-grid');
  const loadingIndicator = document.getElementById('loading');

  try {
    // Показываем загрузку
    if (loadingIndicator) {
      loadingIndicator.style.display = 'block';
    }

    // Загружаем машины из API
    const response = await fetch('/api/cars');
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const cars = await response.json();
    console.log(`Загружено машин: ${cars.length}`);

    // Очищаем контейнер
    carsGrid.innerHTML = '';

    // Рендерим каждую машину
    cars.forEach(car => {
      const carCard = createCarCard(car);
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

function createCarCard(car) {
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
    <a href="/booking" class="btn-primary">Забронировать</a>
  `;

  return card;
}

// Загружаем машины при загрузке страницы
document.addEventListener('DOMContentLoaded', loadCars);
