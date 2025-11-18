// admin-check.js - Проверка прав администратора

async function checkAdminAccess() {
  try {
    const res = await fetch('/api/me', { credentials: 'include' });
    
    if (!res.ok) {
      // Не авторизован - редиректим на логин
      console.log('Not authenticated, redirecting to login');
      window.location.href = '/login';
      return;
    }

    const user = await res.json();
    console.log('User:', user);

    if (user.status !== 1) {
      // Авторизован но не админ - редиректим на профиль
      console.log('User is not admin, redirecting to profile');
      window.location.href = '/profile';
      return;
    }

    // Пользователь админ - показываем админ панель
    console.log('Admin access granted for:', user.name);
    showAdminPanel(user);

  } catch (err) {
    console.error('Admin check error:', err);
    window.location.href = '/login';
  }
}

function showAdminPanel(user) {
  const adminName = document.getElementById('adminName');
  if (adminName) {
    adminName.textContent = `Администратор: ${user.name}`;
  }
  
  // Показываем админ контент
  const adminContent = document.querySelector('.admin-content');
  if (adminContent) {
    adminContent.style.display = 'block';
  }
}

// Проверяем права админа при загрузке страницы
document.addEventListener('DOMContentLoaded', checkAdminAccess);
