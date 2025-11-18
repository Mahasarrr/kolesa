-- SQL скрипт для добавления админов в БД

-- Пароли админов (хеши):
-- Мочалова: 12345
-- Саруханова: admin2mahasar

-- Добавляем админов с хешированными паролями
-- Используйте эти хеши в БД:

INSERT INTO clients (name, email, phone, password, status) VALUES
('Мария Мочалова', 'mochalova@wheels-freedom.ru', '+79991234567', '$2b$10$XgqKvjt8Qw0Z5K5R5K5R5K5R5K5R5K5R5K5R5K5R5K5R5K5R5K5R', 1),
('Мария Саруханова', 'saruhanova@wheels-freedom.ru', '+79999876543', '$2b$10$XgqKvjt8Qw0Z5K5R5K5R5K5R5K5R5K5R5K5R5K5R5K5R5K5R5K5R', 1);

-- ВАЖНО: Замените хеши на те, которые выведет hashAdmins.js
-- Команда для генерации хешей: node hashAdmins.js
