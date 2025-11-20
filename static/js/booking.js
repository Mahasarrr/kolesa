// booking.js - Загрузка машин и отправка брони

async function loadCarsForBooking() {
  const carSelect = document.getElementById('car');
  
  try {
    const response = await fetch('/api/cars-list');
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const cars = await response.json();
    console.log(`Загружено ${cars.length} машин`);

    // Очищаем стандартные опции кроме первой
    while (carSelect.options.length > 1) {
      carSelect.remove(1);
    }

    // Добавляем машины в select
    cars.forEach(car => {
      const option = document.createElement('option');
      option.value = car.id;
      option.textContent = car.name;
      carSelect.appendChild(option);
    });

    // Если в URL передан car_id — пытаемся его предварительно выбрать
    try {
      const params = new URLSearchParams(window.location.search);
      const preselectId = params.get('car_id');
      if (preselectId) {
        // Устанавливаем значение только если такой опции существует
        const optionExists = Array.from(carSelect.options).some(o => o.value === preselectId);
        if (optionExists) {
          carSelect.value = preselectId;
          // Прокручиваем к форме, чтобы пользователь видел выбор
          const bookingForm = document.getElementById('bookingForm');
          if (bookingForm) bookingForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    } catch (e) {
      console.warn('Не удалось прочитать параметр car_id из URL:', e);
    }

  } catch (err) {
    console.error('Ошибка при загрузке машин:', err);
    const option = document.createElement('option');
    option.value = '';
    option.textContent = '❌ Ошибка загрузки';
    carSelect.appendChild(option);
  }
}

// Обработка отправки формы
function handleBookingSubmit(e) {
  e.preventDefault();

  const carId = document.getElementById('car').value;
  const startDate = document.getElementById('start-date').value;
  const endDate = document.getElementById('end-date').value;

  if (!carId || !startDate || !endDate) {
    alert('Пожалуйста, заполните все поля');
    return;
  }

  // Проверяем что дата конца позже даты начала
  if (new Date(endDate) <= new Date(startDate)) {
    alert('Дата окончания должна быть позже даты начала');
    return;
  }

  submitBooking(carId, startDate, endDate);
}

async function submitBooking(carId, startDate, endDate) {
  try {
    console.log('Отправляем бронь:', { carId, startDate, endDate });

    const response = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        car_id: parseInt(carId),
        start_date: startDate,
        end_date: endDate
      })
    });

    const data = await response.json();

    if (!response.ok) {
      alert(`Ошибка: ${data.message}`);
      return;
    }

    console.log('✅ Бронь создана:', data);
    alert('✅ Ваша бронь успешно создана! Статус: ' + data.status + '\nВы можете отследить её в разделе "Мои поездки"');
    
    // Очищаем форму
    document.getElementById('bookingForm').reset();
    document.getElementById('car').value = '';
    document.getElementById('start-date').value = '';
    document.getElementById('end-date').value = '';

  } catch (err) {
    console.error('Ошибка при отправке брони:', err);
    alert('Ошибка при отправке брони: ' + err.message);
  }
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
  loadCarsForBooking();
  
  const form = document.getElementById('bookingForm');
  if (form) {
    form.addEventListener('submit', handleBookingSubmit);
  }
});
