// ===== Система аккаунтов (хранение в localStorage) =====
// Внимание: это учебная реализация без сервера. Пароли хранятся в localStorage
// в виде простого хэша — для курсовой достаточно, но для реального сайта нужен бэкенд.

const USERS_KEY = "uia_users";
const SESSION_KEY = "uia_session";

// Простой хэш пароля (не криптостойкий, но лучше чем открытый текст)
function hashPassword(pw) {
    let h = 0;
    for (let i = 0; i < pw.length; i++) {
        h = (h << 5) - h + pw.charCodeAt(i);
        h |= 0;
    }
    return "h_" + Math.abs(h).toString(16);
}

// Получить список пользователей
function getUsers() {
    try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; }
    catch (e) { return []; }
}

// Сохранить список пользователей
function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// Текущий пользователь (объект) или null
function getCurrentUser() {
    const email = localStorage.getItem(SESSION_KEY);
    if (!email) return null;
    return getUsers().find(u => u.email === email) || null;
}

// Зарегистрировать нового пользователя. Возвращает {ok, message}
function registerUser(name, email, password) {
    email = email.trim().toLowerCase();
    if (!name.trim() || !email || !password) {
        return { ok: false, message: "Заполните все поля." };
    }
    if (password.length < 4) {
        return { ok: false, message: "Пароль должен быть не короче 4 символов." };
    }
    const users = getUsers();
    if (users.some(u => u.email === email)) {
        return { ok: false, message: "Пользователь с таким email уже существует." };
    }
    users.push({ name: name.trim(), email, password: hashPassword(password) });
    saveUsers(users);
    return { ok: true, message: "Регистрация успешна. Теперь войдите." };
}

// Войти. Возвращает {ok, message}
function loginUser(email, password) {
    email = email.trim().toLowerCase();
    const user = getUsers().find(u => u.email === email);
    if (!user || user.password !== hashPassword(password)) {
        return { ok: false, message: "Неверный email или пароль." };
    }
    localStorage.setItem(SESSION_KEY, email);
    return { ok: true, message: "Вход выполнен." };
}

// Выйти
function logoutUser() {
    localStorage.removeItem(SESSION_KEY);
}

// Обновить пункт «Аккаунт» в навигации (если он есть на странице)
function updateAuthNav() {
    const link = document.getElementById("authLink");
    if (!link) return;
    const user = getCurrentUser();
    if (user) {
        link.textContent = user.name + " (выйти)";
        link.href = "#";
        link.onclick = (e) => { e.preventDefault(); logoutUser(); location.reload(); };
    } else {
        link.textContent = "Вход";
        link.href = "login.html";
        link.onclick = null;
    }
}

// Проверка: залогинен ли пользователь (для покупки)
function requireAuth() {
    if (getCurrentUser()) return true;
    alert("Чтобы купить картины, войдите в аккаунт.");
    window.location.href = "login.html";
    return false;
}

// Инициализация при загрузке
document.addEventListener("DOMContentLoaded", updateAuthNav);
