// auth-check.js - Проверка авторизации и обновление навигации

async function checkAuthAndUpdateNavbar() {
  try {
    const res = await fetch('/api/me', { credentials: 'include' });
    
    if (res.ok) {
      // Пользователь авторизован
      const user = await res.json();
      console.log('User authenticated:', user);
      updateNavbarForAuthorized(user);
      
      // Если администратор, показываем админ панель
      if (user.status === 1) {
        showAdminPanel(user);
      }
    } else {
      // Пользователь не авторизован
      console.log('User not authenticated');
      updateNavbarForGuest();
    }
  } catch (err) {
    console.error('Auth check error:', err);
    updateNavbarForGuest();
  }
}

function updateNavbarForAuthorized(user) {
  const menu = document.querySelector('.menu');
  if (!menu) return;

  // Очищаем текущую навигацию
  menu.innerHTML = '';

  // Добавляем полную навигацию для авторизованного пользователя
  const links = [
    { href: '/', text: 'Главная' },
    { href: '/cars', text: 'Каталог' },
    { href: '/booking', text: 'Бронирование' },
    { href: '/trips', text: 'Поездки' },
    { href: '/profile', text: 'Личный кабинет' }
  ];

  links.forEach(link => {
    const a = document.createElement('a');
    a.href = link.href;
    a.textContent = link.text;
    menu.appendChild(a);
  });

  // Если администратор, добавляем админ панель
  if (user.status === 1) {
    const adminLink = document.createElement('a');
    adminLink.href = '/admin';
    adminLink.textContent = 'Панель администратора';
    adminLink.style.color = '#717070ff';
    adminLink.style.fontWeight = 'bold';
    menu.appendChild(adminLink);
  }

  // Добавляем кнопку выхода
  const logoutBtn = document.createElement('a');
  logoutBtn.href = '#';
  logoutBtn.textContent = 'Выход';
  logoutBtn.style.cursor = 'pointer';
  logoutBtn.style.color = '#999';
  logoutBtn.addEventListener('click', async (e) => {
    e.preventDefault();
    await fetch('/api/logout', { method: 'POST', credentials: 'include' });
    window.location.href = '/';
  });
  menu.appendChild(logoutBtn);
}

function updateNavbarForGuest() {
  const menu = document.querySelector('.menu');
  if (!menu) return;

  // Очищаем текущую навигацию
  menu.innerHTML = '';

  // Добавляем навигацию для неавторизованного пользователя
  const links = [
    { href: '/', text: 'Главная' },
    { href: '/cars', text: 'Каталог' },
    { href: '/login', text: 'Вход | Регистрация' }
  ];

  links.forEach(link => {
    const a = document.createElement('a');
    a.href = link.href;
    a.textContent = link.text;
    menu.appendChild(a);
  });
}

function showAdminPanel(user) {
  // Если на странице админ панели, показываем подтверждение
  const adminContent = document.querySelector('.admin-content');
  if (adminContent) {
    console.log('Admin panel found, showing for:', user.name);
    // Обновляем имя администратора
    const adminName = document.getElementById('adminName');
    if (adminName) {
      adminName.textContent = `Администратор: ${user.name}`;
    }
  }
  
  // Проверяем если это страница админа и пользователь не админ - редиректим
  if (window.location.pathname === '/admin' && user.status !== 1) {
    console.log('User is not admin, redirecting to profile');
    window.location.href = '/profile';
  }
}

// Проверяем авторизацию при загрузке страницы
document.addEventListener('DOMContentLoaded', checkAuthAndUpdateNavbar);
