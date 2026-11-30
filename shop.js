// ===== Данные товаров магазина =====
// products — массив объектов-данных: в каждом объекте лежит один товар
// (id, название, стиль, цена, картинка). Вёрстка товаров НЕ хранится здесь:
// она будет сгенерирована из этих данных. Так данные легко менять и
// переиспользовать: один и тот же товар нужен и для сетки, и для корзины.
// Поле id — как «паспорт» товара: по нему корзина понимает, какой товар взять.
// Хочешь свои фото — замени поле img на путь к файлу (например "images/art1.jpg").
const products = [
    { id: 1, title: "Картина «Закат»", style: "Импрессионизм", price: 12000, img: "https://picsum.photos/seed/p1/400/250" },
    { id: 2, title: "Абстракция №7", style: "Абстракционизм", price: 9500, img: "https://picsum.photos/seed/p2/400/250" },
    { id: 3, title: "Поп-арт постер", style: "Поп-арт", price: 4500, img: "https://picsum.photos/seed/p3/400/250" },
    { id: 4, title: "Мультяшный герой", style: "Мультяшный", price: 3000, img: "https://picsum.photos/seed/p4/400/250" },
    { id: 5, title: "Минимал-панно", style: "Минимализм", price: 6000, img: "https://picsum.photos/seed/p5/400/250" },
    { id: 6, title: "Барокко-рама", style: "Барокко", price: 15000, img: "https://picsum.photos/seed/p6/400/250" },
];

// Ключ для хранения корзины в localStorage.
// localStorage — встроенное в браузер хранилище: данные сохраняются после перезагрузки
// страницы, но живут только в этом браузере и только как строки (ключ → строка).
// Один ключ = одна «ячейка», поэтому все товары корзины лежат под ключом uia_cart.
const CART_KEY = "uia_cart";

// Находим элементы на странице магазина.
// getElementById возвращает элемент или null, если такого id на странице нет.
// Проверки if (!...) ниже защищают код от попытки работать с null.
// Ключи хранилища (uia_cart в этом файле, uia_users и uia_session в auth.js)
// имеют общий префикс uia, чтобы не конфликтовать с другими скриптами сайта.
const productGrid = document.getElementById("productGrid");
const styleFilter = document.getElementById("styleFilter");
const cartItemsEl = document.getElementById("cartItems");
const cartTotalEl = document.getElementById("cartTotal");
const cartCountEl = document.getElementById("cartCount");
const clearCartBtn = document.getElementById("clearCart");
const checkoutBtn = document.getElementById("checkoutBtn");

// ===== Работа с корзиной (localStorage) =====
// Вся «грязная» работа с хранилищем спрятана в двух функциях ниже.
// Остальной код имеет дело с обычным массивом корзины и ничего не знает
// про ключи, строки и JSON. Это разделение ответственности: если захотим
// хранить корзину, например, на сервере, менять придётся только эти функции.

// Получить корзину из localStorage.
// getItem возвращает строку (или null, если ключа ещё нет). JSON.parse
// превращает строку вида '[{"id":1,"qty":2}]' обратно в массив объектов.
// || [] подменяет отсутствие данных пустой корзиной.
// try/catch нужен: если в хранилище оказался текст не в формате JSON,
// JSON.parse бросит ошибку — без перехвата весь скрипт бы остановился.
function getCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
    catch (e) { return []; }
}

// Сохранить корзину в localStorage.
// localStorage.setItem умеет писать только строки, поэтому JSON.stringify
// сериализует массив объектов в строку JSON. Записали — данные переживут
// обновление страницы.
function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

// Добавить товар в корзину.
// Схема корзины: [{ id: 1, qty: 2 }, ...] — храним не сам товар, а его id
// и количество. Название и цену потом находим по id в массиве products,
// поэтому данные товара не дублируются в корзине.
function addToCart(productId) {
    const cart = getCart();
    const item = cart.find(i => i.id === productId);
    if (item) item.qty += 1;          // если уже есть — увеличить количество
    else cart.push({ id: productId, qty: 1 }); // иначе добавить новый
    saveCart(cart);
    renderCart();
    updateCartCount();
}

// Удалить товар из корзины.
// filter оставляет только те записи, у которых id НЕ совпадает с нужным,
// то есть создаёт новый массив без удалённого товара.
function removeFromCart(productId) {
    const cart = getCart().filter(i => i.id !== productId);
    saveCart(cart);
    renderCart();
    updateCartCount();
}

// Изменить количество товара (+1 / -1).
// delta — «шаг»: +1 прибавляет одну штуку, -1 убавляет. Когда количество
// дошло до нуля, запись удаляется совсем: пустые строки в корзине не нужны.
function changeQty(productId, delta) {
    const cart = getCart();
    const item = cart.find(i => i.id === productId);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
        const idx = cart.indexOf(item);
        cart.splice(idx, 1); // убрать, если количество 0
    }
    saveCart(cart);
    renderCart();
    updateCartCount();
}

// Обновить счётчик товаров в меню.
// reduce «сворачивает» массив в одно число: складывает qty всех записей,
// чтобы в шапке отображалось общее количество штук, а не число позиций.
function updateCartCount() {
    const count = getCart().reduce((s, i) => s + i.qty, 0);
    if (cartCountEl) cartCountEl.textContent = count;
}

// ===== Отрисовка =====

// Нарисовать сетку товаров (с учётом фильтра по стилю).
// Фильтр — это просто ещё один массив: если стиль выбран, оставляем только
// подходящие товары, иначе берём весь список. Вёрстка при этом не меняется.
function renderProducts(filterStyle) {
    if (!productGrid) return;
    const list = filterStyle && filterStyle !== "all"
        ? products.filter(p => p.style === filterStyle)
        : products;
    // Шаблонная строка (обратные кавычки) позволяет вставлять данные через ${...}.
    // map превращает каждый товар в HTML-карточку, join("") склеивает их в
    // одну строку для innerHTML — так данные превращаются в готовую вёрстку.
    productGrid.innerHTML = list.map(p => `
        <article class="product-card">
            <img src="${p.img}" alt="${p.title}">
            <div class="product-card__body">
                <h3 class="product-card__title">${p.title}</h3>
                <p class="product-card__style">${p.style}</p>
                <p class="product-card__price">${p.price} ₽</p>
                <button type="button" data-add="${p.id}">В корзину</button>
            </div>
        </article>
    `).join("");

    // data-атрибут (data-add) — способ привязать к HTML-элементу свои данные.
    // В JavaScript он читается как btn.dataset.add (дефис убрался, имя стало
    // camelCase). Значение приходит строкой, поэтому Number(...)
    // превращает "3" в число 3, чтобы сравнивать его с числовым id товаров.
    // Кнопки создаются динамически (через innerHTML), и их ещё нет в момент
    // загрузки страницы: поэтому обработчик вешаем ПОСЛЕ отрисовки, сразу
    // на каждый свежесозданный элемент. При следующей перерисовке старые
    // кнопки исчезнут вместе со слушателями, и цикл навесит новые.
    // (Альтернатива для больших списков — делегирование: один слушатель на родителе.)
    productGrid.querySelectorAll("[data-add]").forEach(btn => {
        btn.addEventListener("click", () => addToCart(Number(btn.dataset.add)));
    });
}

// Нарисовать корзину.
// Здесь данные из двух массивов соединяются: в корзине лежат id и qty,
// а цена и название берутся из products по id. Если товар не найден
// (например, его удалили из каталога), функция возвращает пустую строку —
// join ничего не добавит за этот товар, и картинка не сломается.
function renderCart() {
    if (!cartItemsEl) return;
    const cart = getCart();
    // Пустая корзина — особый случай: вместо списка показываем надпись
    // и обнуляем итог, чтобы не делать лишнюю работу ниже.
    if (cart.length === 0) {
        cartItemsEl.innerHTML = "<p>Корзина пуста.</p>";
        if (cartTotalEl) cartTotalEl.textContent = "0";
        return;
    }
    // total накапливается внутри map: каждая итерация прибавляет
    // цену × количество. Так итог считается попутно с генерацией HTML.
    let total = 0;
    cartItemsEl.innerHTML = cart.map(item => {
        const p = products.find(x => x.id === item.id);
        if (!p) return "";
        const subtotal = p.price * item.qty;
        total += subtotal;
        return `
            <div class="cart__item">
                <span>${p.title}</span>
                <span>${p.price} ₽ × ${item.qty} = ${subtotal} ₽</span>
                <div class="cart__qty">
                    <button type="button" data-dec="${p.id}">−</button>
                    <button type="button" data-inc="${p.id}">+</button>
                    <button type="button" data-remove="${p.id}">Удалить</button>
                </div>
            </div>
        `;
    }).join("");
    if (cartTotalEl) cartTotalEl.textContent = total;

    // Навесить обработчики на кнопки количества/удаления.
    // У каждой кнопки свой data-атрибут с id товара: data-dec (−), data-inc (+),
    // data-remove. Опять же слушатели вешаются после innerHTML, потому что
    // эти кнопки создаются заново при каждом изменении корзины.
    // querySelectorAll("[data-dec]") находит все элементы с нужным атрибутом.
    cartItemsEl.querySelectorAll("[data-dec]").forEach(b =>
        b.addEventListener("click", () => changeQty(Number(b.dataset.dec), -1)));
    cartItemsEl.querySelectorAll("[data-inc]").forEach(b =>
        b.addEventListener("click", () => changeQty(Number(b.dataset.inc), 1)));
    cartItemsEl.querySelectorAll("[data-remove]").forEach(b =>
        b.addEventListener("click", () => removeFromCart(Number(b.dataset.remove))));
}

// Заполнить выпадающий список стилей.
// products.map(p => p.style) собирает все стили (с повторами), а Set
// автоматически оставляет только уникальные значения. Оператор ... (spread,
// «раскладка») превращает Set обратно в обычный массив стилей.
// Элементы <option> создаются через createElement и добавляются appendChild —
// это альтернатива innerHTML, когда нужно собрать HTML по одному элементу.
function initFilters() {
    if (!styleFilter) return;
    const styles = [...new Set(products.map(p => p.style))];
    styles.forEach(s => {
        const opt = document.createElement("option");
        opt.value = s;
        opt.textContent = s;
        styleFilter.appendChild(opt);
    });
    // change срабатывает, когда пользователь выбирает другой пункт списка;
    // value — выбранный стиль, его и передаём в renderProducts.
    styleFilter.addEventListener("change", () => renderProducts(styleFilter.value));
}

// ===== Инициализация при загрузке страницы =====
// Порядок важен: сначала варианты фильтра, потом сетка товаров (все товары),
// затем корзина и счётчик. Скрипт подключён в конце HTML, поэтому элементы
// уже существуют в DOM — отдельно ждать DOMContentLoaded здесь не нужно.
initFilters();
renderProducts("all");
renderCart();
updateCartCount();

// Кнопка «Очистить корзину»
if (clearCartBtn) {
    clearCartBtn.addEventListener("click", () => {
        saveCart([]);
        renderCart();
        updateCartCount();
    });
}

// Кнопка «Купить»: показать сумму и очистить корзину.
// Проверка if (checkoutBtn) защищает от отсутствия кнопки на странице,
// а typeof requireAuth === "function" — от ситуации, когда auth.js не подключён.
if (checkoutBtn) {
    checkoutBtn.addEventListener("click", () => {
        // requireAuth из auth.js проверяет вход в аккаунт: если пользователь
        // не вошёл, покажет сообщение, отправит на login.html и вернёт false.
        // return здесь прерывает покупку — дальше код просто не выполнится.
        // Это пример защиты «на входе»: проверка делается до всех действий.
        if (typeof requireAuth === "function" && !requireAuth()) return;

        const cart = getCart();
        if (cart.length === 0) {
            alert("Корзина пуста.");
            return;
        }
        // Тот же подсчёт, что и при отрисовке: по id находим товар и
        // прибавляем цену × количество. reduce накапливает всё в число s.
        const total = cart.reduce((s, i) => {
            const p = products.find(x => x.id === i.id);
            return s + (p ? p.price * i.qty : 0);
        }, 0);
        // Учебная «покупка»: просто показываем сумму в окне браузера.
        // Реальный сайт отправлял бы заказ на сервер — здесь сервера нет.
        alert("Заказ оформлен! Сумма: " + total + " ₽");
        // Очистка корзины: пустой массив, сохранённый через saveCart,
        // меняет данные и в localStorage, и на экране (перерисовка ниже).
        saveCart([]);
        renderCart();
        updateCartCount();
    });
}
