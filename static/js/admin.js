// admin.js - Управление заявками в админ-панели

async function loadAdminBookings() {
  const bookingsList = document.getElementById('bookings-list');
  const statCards = document.querySelectorAll('.stat-number');
  const statCard = statCards[0]; // Первый счётчик - "Новых заявок"

  try {
    const response = await fetch('/api/admin/bookings', { credentials: 'include' });

    if (response.status === 403) {
      console.log('Нет прав администратора');
      window.location.href = '/profile';
      return;
    }

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const bookings = await response.json();
    console.log(`Загружено ${bookings.length} заявок`);

    // Обновляем счётчик
    if (statCard) {
      statCard.textContent = bookings.length;
    }

    // Очищаем список
    bookingsList.innerHTML = '';

    if (bookings.length === 0) {
      bookingsList.innerHTML = '<p style="text-align: center; color: #999; padding: 2rem;">Нет новых заявок</p>';
      return;
    }

    // Добавляем каждую заявку
    bookings.forEach(booking => {
      const card = document.createElement('div');
      card.className = 'booking-card data-card';
      card.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1rem;">
          <div>
            <h4>Заявка #${booking.booking_id} | ${booking.car_name}</h4>
            <p><strong>Клиент:</strong> ${booking.client_name}</p>
            <p><strong>Email:</strong> <a href="mailto:${booking.email}">${booking.email}</a></p>
            <p><strong>Телефон:</strong> <a href="tel:${booking.phone}">${booking.phone}</a></p>
            <p><strong>Период:</strong> ${formatDate(booking.date_start)} - ${formatDate(booking.date_end)}</p>
          </div>
          <div style="display: flex; gap: 0.5rem; flex-direction: column;">
            <button class="action-btn" onclick="updateBookingStatus(${booking.booking_id}, 'confirmed')" style="background-color: #28a745;">
              ✓ Подтвердить
            </button>
            <button class="action-btn" onclick="updateBookingStatus(${booking.booking_id}, 'cancelled')" style="background-color: #dc3545;">
              ✗ Отклонить
            </button>
          </div>
        </div>
        <span class="status-tag status-new" style="display: inline-block;">Ожидает подтверждения</span>
      `;
      bookingsList.appendChild(card);
    });

  } catch (err) {
    console.error('Ошибка при загрузке заявок:', err);
    if (bookingsList) {
      bookingsList.innerHTML = `<p style="color: #d32f2f;">❌ Ошибка: ${err.message}</p>`;
    }
  }
}

async function updateBookingStatus(bookingId, newStatus) {
  const statusText = newStatus === 'confirmed' ? 'подтвердить' : 'отклонить';
  
  if (!confirm(`Вы уверены что хотите ${statusText} заявку #${bookingId}?`)) {
    return;
  }

  try {
    const response = await fetch(`/api/bookings/${bookingId}/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ status: newStatus })
    });

    const data = await response.json();

    if (!response.ok) {
      alert(`Ошибка: ${data.message}`);
      return;
    }

    console.log('✅ Статус обновлён:', data);
    alert(`✅ Заявка ${newStatus === 'confirmed' ? 'подтверждена' : 'отклонена'}`);

    // Перезагружаем список
    loadAdminBookings();

  } catch (err) {
    console.error('Ошибка при обновлении статуса:', err);
    alert('Ошибка при обновлении статуса: ' + err.message);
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

// Загружаем заявки при загрузке страницы
document.addEventListener('DOMContentLoaded', loadAdminBookings);

// Обновляем каждые 30 сек
setInterval(loadAdminBookings, 30000);
