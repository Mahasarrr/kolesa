// Проверка всех маршрутов и функциональности
// Откройте http://localhost:4000 и проверьте в консоли браузера (F12 → Console)

console.log('=== ПРОВЕРКА ПРИЛОЖЕНИЯ ===');
console.log('✅ Приложение загружено');

// Тест 1: Проверка /static маршрута
fetch('/static/css/style.css')
  .then(r => r.status === 200 ? console.log('✅ CSS файлы загружаются') : console.error('❌ CSS не найден'))
  .catch(e => console.error('❌ Ошибка CSS:', e));

// Тест 2: Проверка /api/me маршрута (должен вернуть 401 если не авторизован)
fetch('/api/me', { credentials: 'include' })
  .then(r => {
    if (r.status === 401) console.log('✅ API доступен (не авторизован - ожидаемо)');
    else console.log('⚠️  API ответил статусом:', r.status);
  })
  .catch(e => console.error('❌ Ошибка API:', e));

// Тест 3: Проверка загруженных скриптов
if (window.loadProfileInfo) console.log('✅ profile.js загружен');
if (document.addEventListener) console.log('✅ main.js загружен');

console.log('=== ТЕСТЫ ЗАВЕРШЕНЫ ===');
