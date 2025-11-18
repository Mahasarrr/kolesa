document.addEventListener("DOMContentLoaded", () => {
    const loginTab = document.getElementById("login-tab");
    const registerTab = document.getElementById("register-tab");
    const loginForm = document.getElementById("login-form");
    const registerForm = document.getElementById("register-form");

    // Переключение вкладок
    loginTab.addEventListener("click", () => {
        loginTab.classList.add("active");
        registerTab.classList.remove("active");
        loginForm.classList.add("active");
        registerForm.classList.remove("active");
    });

    registerTab.addEventListener("click", () => {
        registerTab.classList.add("active");
        loginTab.classList.remove("active");
        registerForm.classList.add("active");
        loginForm.classList.remove("active");
    });
});

// Плавная прокрутка при клике на ссылки
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;
        
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            const navbarHeight = document.querySelector('.navbar').offsetHeight;
            const targetPosition = targetElement.offsetTop - navbarHeight;
            
            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });
        }
    });
});

// Скрытие/показ шапки при прокрутке
let lastScrollTop = 0;
let scrollThreshold = 100; // Порог прокрутки для начала скрытия
const navbar = document.querySelector('.navbar');

window.addEventListener('scroll', function() {
    let scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    
    // Если в самом верху страницы - показываем шапку
    if (scrollTop <= scrollThreshold) {
        navbar.classList.remove('hidden');
    } 
    // Если прокручиваем вниз - скрываем
    else if (scrollTop > lastScrollTop && scrollTop > scrollThreshold) {
        navbar.classList.add('hidden');
    } 
    // Если прокручиваем вверх - показываем
    else if (scrollTop < lastScrollTop) {
        navbar.classList.remove('hidden');
    }
    
    lastScrollTop = scrollTop <= 0 ? 0 : scrollTop;
}, false);

// Переключение вкладок на странице профиля
document.addEventListener("DOMContentLoaded", () => {
    // Функция переключения вкладок
    const navBtns = document.querySelectorAll(".nav-btn");
    const tabPanes = document.querySelectorAll(".tab-pane");

    navBtns.forEach(btn => {
        btn.addEventListener("click", (e) => {
            // Если это ссылка выхода, не переключаем вкладку
            if (btn.classList.contains("logout-btn")) {
                return;
            }

            e.preventDefault();

            // Получаем ID целевой вкладки из data-target
            const targetId = btn.getAttribute("data-target");
            
            // Если это кнопка без data-target, пропускаем
            if (!targetId) return;

            // Убираем класс active у всех кнопок и вкладок
            navBtns.forEach(b => b.classList.remove("active"));
            tabPanes.forEach(pane => pane.classList.remove("active"));

            // Добавляем класс active к нажатой кнопке
            btn.classList.add("active");

            // Показываем целевую вкладку
            const targetPane = document.getElementById(targetId);
            if (targetPane) {
                targetPane.classList.add("active");
            }
        });
    });

    // Обработчик выхода из аккаунта
    const logoutBtn = document.querySelector(".logout-btn");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", (e) => {
            e.preventDefault();
            alert("Вы вышли из аккаунта!");
            localStorage.removeItem("userData");
            window.location.href = "{{ url_for('login') }}";
        });
    }

    // Обработчик удаления аккаунта
    const deleteBtn = document.querySelector(".delete-btn");
    if (deleteBtn) {
        deleteBtn.addEventListener("click", (e) => {
            e.preventDefault();
            const confirmDelete = confirm("Вы уверены, что хотите удалить аккаунт?");
            if (confirmDelete) {
                alert("Аккаунт удалён.");
                localStorage.removeItem("userData");
                window.location.href = "{{ url_for('index') }}";
            }
        });
    }
});


