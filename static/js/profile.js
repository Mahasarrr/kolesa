// Загрузка информации профиля
async function loadProfileInfo() {
  try {
    const res = await fetch('/api/me', { credentials: 'include' });
    if (!res.ok) {
      if (res.status === 401) {
        window.location.href = '/login';
      }
      return;
    }

    const user = await res.json();
    
    // Заполнение полей формы
    document.getElementById('edit-name').value = user.name || '';
    document.getElementById('edit-email').value = user.email || '';
    document.getElementById('edit-phone').value = user.phone || '';
  } catch (err) {
    console.error('Ошибка загрузки профиля:', err);
    alert('Ошибка загрузки профиля');
  }
}

// Смена пароля
document.querySelector('#password-tab .form-submit')?.addEventListener('click', async (e) => {
  e.preventDefault();
  const currentPassword = document.getElementById('current-password').value;
  const newPassword = document.getElementById('new-password').value;
  const confirmPassword = document.getElementById('confirm-password').value;

  if (newPassword !== confirmPassword) {
    alert('Новые пароли не совпадают');
    return;
  }

  try {
    const res = await fetch('/api/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        currentPassword,
        newPassword
      }),
      credentials: 'include'
    });

    const data = await res.json();
    alert(data.message);
    if (res.ok) {
      document.querySelector('#password-tab form').reset();
    }
  } catch (err) {
    console.error('Ошибка смены пароля:', err);
    alert('Ошибка при смене пароля');
  }
});

// Выход
document.querySelector('.logout-btn')?.addEventListener('click', async (e) => {
  e.preventDefault();
  await fetch('/api/logout', { method: 'POST', credentials: 'include' });
  window.location.href = '/login';
});

// Загрузить информацию профиля при загрузке страницы
document.addEventListener('DOMContentLoaded', loadProfileInfo);
