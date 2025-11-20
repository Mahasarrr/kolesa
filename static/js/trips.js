// trips.js - Загрузка и отображение поездок

async function loadTrips() {
  const tbody = document.querySelector('.trips-table tbody');
  
  try {
    const response = await fetch('/api/trips', { credentials: 'include' });
    
    if (response.status === 401) {
      // Пользователь не авторизован
      console.log('Не авторизован, редиректим на логин');
      window.location.href = '/login';
      return;
    }

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const trips = await response.json();
    console.log(`Загружено ${trips.length} поездок`);

    // Очищаем tbody
    tbody.innerHTML = '';

    if (trips.length === 0) {
      const row = tbody.insertRow();
      row.innerHTML = `
        <td colspan="5" style="text-align: center; color: #999; padding: 2rem;">
          У вас еще нет забронированных поездок. <a href="/booking" style="color: #007bff;">Забронировать авто</a>
        </td>
      `;
      return;
    }

    // Добавляем каждую поездку в таблицу
    trips.forEach((trip, index) => {
      const row = tbody.insertRow();
      row.innerHTML = `
        <td>${index + 1}</td>
        <td>${trip.car_name}</td>
        <td>${formatDate(trip.date_start)}</td>
        <td>${formatDate(trip.date_end)}</td>
        <td><span class="status ${getStatusClass(trip.status)}">${getStatusText(trip.status)}</span></td>
      `;
    });

  } catch (err) {
    console.error('Ошибка при загрузке поездок:', err);
    tbody.innerHTML = `
      <tr>
        <td colspan="5" style="text-align: center; color: #d32f2f; padding: 2rem;">
          ❌ Ошибка при загрузке данных: ${err.message}
        </td>
      </tr>
    `;
  }
}

function formatDate(dateString) {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleDateString('ru-RU', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
}

function getStatusClass(status) {
  switch (status) {
    case 'pending':
      return 'pending';
    case 'confirmed':
    case 'active':
      return 'active';
    case 'completed':
      return 'completed';
    case 'cancelled':
      return 'cancelled';
    default:
      return '';
  }
}

function getStatusText(status) {
  switch (status) {
    case 'pending':
      return 'Ожидает подтверждения';
    case 'confirmed':
      return 'Подтверждена';
    case 'active':
      return 'Активна';
    case 'completed':
      return 'Завершена';
    case 'cancelled':
      return 'Отменена';
    default:
      return status;
  }
}

// Загружаем поездки при загрузке страницы
document.addEventListener('DOMContentLoaded', loadTrips);

// Обновляем каждые 30 сек
setInterval(loadTrips, 30000);
