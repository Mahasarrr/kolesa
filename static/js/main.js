console.log('main.js loaded');

// Инициализация форм авторизации и регистрации
document.addEventListener('DOMContentLoaded', () => {
  console.log('DOM Content Loaded');
  
  // Форма логина
  const loginForm = document.getElementById('login-form');
  console.log('Login form:', loginForm);
  
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      console.log('Login form submitted');
      
      try {
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        
        console.log('Login data:', { email, password });
        
        const body = { email, password };
        
        const res = await fetch('/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
          credentials: 'include'
        });
        
        console.log('Login response status:', res.status);
        
        const data = await res.json();
        console.log('Login response data:', data);
        
        alert(data.message || JSON.stringify(data));
        if (res.ok) {
          console.log('Login successful, redirecting');
          // Обновляем навигацию перед редиректом
          if (typeof checkAuthAndUpdateNavbar === 'function') {
            checkAuthAndUpdateNavbar();
          }
          setTimeout(() => {
            window.location.href = '/profile';
          }, 100);
        }
      } catch (err) {
        console.error('Login error:', err);
        alert('Ошибка при входе: ' + err.message);
      }
    });
  }

  // Форма регистрации
  const registerForm = document.getElementById('register-form');
  console.log('Register form:', registerForm);
  
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      console.log('Register form submitted');
      
      try {
        const name = document.getElementById('reg-name').value;
        const email = document.getElementById('reg-email').value;
        const phone = document.getElementById('reg-phone').value;
        const password = document.getElementById('reg-password').value;
        
        console.log('Register data:', { name, email, phone, password });
        
        const body = { name, email, phone, password };
        
        const res = await fetch('/api/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
          credentials: 'include'
        });
        
        console.log('Register response status:', res.status);
        
        const data = await res.json();
        console.log('Register response data:', data);
        
        alert(data.message || JSON.stringify(data));
        if (res.ok) {
          console.log('Registration successful, redirecting');
          // Обновляем навигацию перед редиректом
          if (typeof checkAuthAndUpdateNavbar === 'function') {
            checkAuthAndUpdateNavbar();
          }
          setTimeout(() => {
            window.location.href = '/profile';
          }, 100);
        }
      } catch (err) {
        console.error('Register error:', err);
        alert('Ошибка при регистрации: ' + err.message);
      }
    });
  }

  // Загрузка информации профиля (если элемент info существует)
  const infoElement = document.getElementById('info');
  if (infoElement) {
    console.log('Loading profile info');
    loadProfileInfo();
  }

  // Обработчик выхода
  const logoutBtn = document.getElementById('logout');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async (e) => {
      e.preventDefault();
      try {
        await fetch('/api/logout', { method: 'POST', credentials: 'include' });
        window.location.href = '/login';
      } catch (err) {
        console.error('Logout error:', err);
      }
    });
  }
});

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
    const infoElement = document.getElementById('info');
    if (infoElement) {
      infoElement.innerHTML = `<p>Имя: ${user.name}</p><p>Email: ${user.email}</p><p>Статус: ${user.status}</p>`;
      if (user.status === 1) {
        const a = document.createElement('a');
        a.href = '/admin';
        a.innerText = 'Панель администратора';
        document.body.appendChild(a);
      }
    }
  } catch (err) {
    console.error('Load profile error:', err);
  }
}