// ===== Система аккаунтов (хранение в localStorage) =====
// Внимание: это учебная реализация без сервера. Пользователи и сессия лежат
// прямо в браузере: uia_users — массив аккаунтов, uia_session — email того,
// кто сейчас вошёл. В браузере видны хэши паролей и данные всех аккаунтов,
// поэтому для реального сайта нужен бэкенд и настоящая база данных.
// Хранилище трёх ключей этого проекта: uia_users, uia_session (здесь)
// и uia_cart (в shop.js). Префикс uia защищает от конфликтов с другими скриптами.

const USERS_KEY = "uia_users";
const SESSION_KEY = "uia_session";

// Простой хэш пароля (не криптостойкий, но лучше чем открытый текст).
// Хэш — это число, «перемешанное» из символов пароля: в цикле код берёт
// код каждой буквы (charCodeAt), сдвигает и складывает накопленное значение.
// h |= 0 удерживает число в пределах 32-битного целого, а в конце результат
// переводится в шестнадцатеричную строку с префиксом "h_".
// Почему это только для учёбы: такой хэш легко подобрать (подбором или
// таблицами), к тому же он хранится в браузере открыто. Для настоящего сайта
// пароли хэшируют на сервере специальными функциями (bcrypt и др.) с солью.
function hashPassword(pw) {
    let h = 0;
    for (let i = 0; i < pw.length; i++) {
        h = (h << 5) - h + pw.charCodeAt(i);
        h |= 0;
    }
    return "h_" + Math.abs(h).toString(16);
}

// Получить список пользователей.
// localStorage.getItem возвращает строку или null; JSON.parse превращает
// строку JSON обратно в массив объектов. || [] даёт пустой массив,
// если ключа ещё нет. try/catch защищает от битого/подделанного JSON:
// без перехвата ошибка остановила бы весь скрипт.
function getUsers() {
    try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; }
    catch (e) { return []; }
}

// Сохранить список пользователей.
// JSON.stringify сериализует массив объектов в строку, потому что
// localStorage умеет хранить только строки. Вместе с getUsers эта функция
// образует «слой хранилища»: остальной код работает с обычным массивом
// и не лезет в localStorage напрямую (кроме сессии ниже).
function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// Текущий пользователь (объект) или null.
// Сессия хранит только email вошедшего: это компактнее, чем копировать
// весь объект пользователя. По email находим нужную запись в uia_users.
// find тоже может вернуть undefined — || null приводит результат
// к одному типу (null), с которым удобно писать if (user) / if (!user).
function getCurrentUser() {
    const email = localStorage.getItem(SESSION_KEY);
    if (!email) return null;
    return getUsers().find(u => u.email === email) || null;
}

// Зарегистрировать нового пользователя. Возвращает объект { ok, message }.
// ok — булевый флаг успеха (true/false), message — текст для пользователя.
// Возвращать такой объект удобнее, чем просто true/false: форма сразу знает,
// что показать при ошибке (например, «пароль слишком короткий»).
// Все проверки — «ранний возврат»: при ошибке функция сразу выходит,
// не продолжая регистрацию.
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
    // В uia_users НЕ кладём исходный пароль: сохраняем его хэш.
    users.push({ name: name.trim(), email, password: hashPassword(password) });
    saveUsers(users);
    return { ok: true, message: "Регистрация успешна. Теперь войдите." };
}

// Войти. Возвращает тот же формат { ok, message }, что и registerUser —
// вызывающий код обрабатывает оба случая одинаково: if (result.ok) ...
// Пароль из формы НЕ сравнивается с текстом напрямую: он хэшируется
// той же функцией, что и при регистрации, и сравниваются два хэша.
function loginUser(email, password) {
    email = email.trim().toLowerCase();
    const user = getUsers().find(u => u.email === email);
    if (!user || user.password !== hashPassword(password)) {
        return { ok: false, message: "Неверный email или пароль." };
    }
    // Записали email в uia_session — с этого момента getCurrentUser()
    // считает пользователя вошедшим, в том числе после перезагрузки страницы.
    localStorage.setItem(SESSION_KEY, email);
    return { ok: true, message: "Вход выполнен." };
}

// Выйти.
// Удаляем только сессию (кто вошёл), но не сами аккаунты —
// список пользователей в uia_users остаётся на месте.
function logoutUser() {
    localStorage.removeItem(SESSION_KEY);
}

// Обновить пункт «Аккаунт» в навигации (если он есть на странице).
// document.getElementById может вернуть null (на странице нет такого id),
// поэтому без if (!link) попытка изменить link.textContent вызвала бы ошибку.
// Один и тот же скрипт подключён к нескольким страницам — отсюда и проверка.
function updateAuthNav() {
    const link = document.getElementById("authLink");
    if (!link) return;
    const user = getCurrentUser();
    // Состояние «вошёл» меняет и текст ссылки, и поведение:
    // preventDefault отменяет переход по href="#", вместо этого выходим
    // из аккаунта и перезагружаем страницу, чтобы всё перерисовалось заново.
    // Когда пользователя нет, обработчик снимается (onclick = null).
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

// Проверка: залогинен ли пользователь (для покупки).
// shop.js вызывает эту функцию перед оформлением заказа. Если вошедшего нет,
// показываем предупреждение, уходим на страницу входа и возвращаем false,
// чтобы вызывающий код прервал покупку через return.
// Возвращаемое true/false — простой «сигнал» другой части программы.
function requireAuth() {
    if (getCurrentUser()) return true;
    alert("Чтобы купить картины, войдите в аккаунт.");
    window.location.href = "login.html";
    return false;
}

// Инициализация при загрузке.
// DOMContentLoaded срабатывает, когда браузер уже построил DOM (элементы
// страницы доступны), но картинки ещё могут грузиться. Ждать этого события
// нужно, потому что updateAuthNav ищет ссылку #authLink в документе:
// если запустить код раньше, элемент ещё не существует и ссылка была бы null.
// Передаём саму функцию без скобок — addEventListener вызовет её позже.
document.addEventListener("DOMContentLoaded", updateAuthNav);
