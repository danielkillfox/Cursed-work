// ===== Данные товаров магазина =====
// Редактируй этот массив: добавляй/удаляй объекты.
// Подставь свои фото: замени поле img на путь к файлу (например "images/art1.jpg").
const products = [
    { id: 1, title: "Картина «Закат»", style: "Импрессионизм", price: 12000, img: "https://picsum.photos/seed/p1/400/250" },
    { id: 2, title: "Абстракция №7", style: "Абстракционизм", price: 9500, img: "https://picsum.photos/seed/p2/400/250" },
    { id: 3, title: "Поп-арт постер", style: "Поп-арт", price: 4500, img: "https://picsum.photos/seed/p3/400/250" },
    { id: 4, title: "Мультяшный герой", style: "Мультяшный", price: 3000, img: "https://picsum.photos/seed/p4/400/250" },
    { id: 5, title: "Минимал-панно", style: "Минимализм", price: 6000, img: "https://picsum.photos/seed/p5/400/250" },
    { id: 6, title: "Барокко-рама", style: "Барокко", price: 15000, img: "https://picsum.photos/seed/p6/400/250" },
];

// Ключ для хранения корзины в localStorage
const CART_KEY = "uia_cart";

// Находим элементы на странице магазина
const productGrid = document.getElementById("productGrid");
const styleFilter = document.getElementById("styleFilter");
const cartItemsEl = document.getElementById("cartItems");
const cartTotalEl = document.getElementById("cartTotal");
const cartCountEl = document.getElementById("cartCount");
const clearCartBtn = document.getElementById("clearCart");
const checkoutBtn = document.getElementById("checkoutBtn");

// ===== Работа с корзиной (localStorage) =====

// Получить корзину из localStorage
function getCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
    catch (e) { return []; }
}

// Сохранить корзину в localStorage
function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

// Добавить товар в корзину
function addToCart(productId) {
    const cart = getCart();
    const item = cart.find(i => i.id === productId);
    if (item) item.qty += 1;          // если уже есть — увеличить количество
    else cart.push({ id: productId, qty: 1 }); // иначе добавить новый
    saveCart(cart);
    renderCart();
    updateCartCount();
}

// Удалить товар из корзины
function removeFromCart(productId) {
    const cart = getCart().filter(i => i.id !== productId);
    saveCart(cart);
    renderCart();
    updateCartCount();
}

// Изменить количество товара (+1 / -1)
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

// Обновить счётчик товаров в меню
function updateCartCount() {
    const count = getCart().reduce((s, i) => s + i.qty, 0);
    if (cartCountEl) cartCountEl.textContent = count;
}

// ===== Отрисовка =====

// Нарисовать сетку товаров (с учётом фильтра по стилю)
function renderProducts(filterStyle) {
    if (!productGrid) return;
    const list = filterStyle && filterStyle !== "all"
        ? products.filter(p => p.style === filterStyle)
        : products;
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

    // Навесить обработчики на кнопки «В корзину»
    productGrid.querySelectorAll("[data-add]").forEach(btn => {
        btn.addEventListener("click", () => addToCart(Number(btn.dataset.add)));
    });
}

// Нарисовать корзину
function renderCart() {
    if (!cartItemsEl) return;
    const cart = getCart();
    if (cart.length === 0) {
        cartItemsEl.innerHTML = "<p>Корзина пуста.</p>";
        if (cartTotalEl) cartTotalEl.textContent = "0";
        return;
    }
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

    // Навесить обработчики на кнопки количества/удаления
    cartItemsEl.querySelectorAll("[data-dec]").forEach(b =>
        b.addEventListener("click", () => changeQty(Number(b.dataset.dec), -1)));
    cartItemsEl.querySelectorAll("[data-inc]").forEach(b =>
        b.addEventListener("click", () => changeQty(Number(b.dataset.inc), 1)));
    cartItemsEl.querySelectorAll("[data-remove]").forEach(b =>
        b.addEventListener("click", () => removeFromCart(Number(b.dataset.remove))));
}

// Заполнить выпадающий список стилей
function initFilters() {
    if (!styleFilter) return;
    const styles = [...new Set(products.map(p => p.style))];
    styles.forEach(s => {
        const opt = document.createElement("option");
        opt.value = s;
        opt.textContent = s;
        styleFilter.appendChild(opt);
    });
    styleFilter.addEventListener("change", () => renderProducts(styleFilter.value));
}

// ===== Инициализация при загрузке страницы =====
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

// Кнопка «Купить»: показать сумму и очистить корзину
if (checkoutBtn) {
    checkoutBtn.addEventListener("click", () => {
        // Без входа в аккаунт купить нельзя
        if (typeof requireAuth === "function" && !requireAuth()) return;

        const cart = getCart();
        if (cart.length === 0) {
            alert("Корзина пуста.");
            return;
        }
        const total = cart.reduce((s, i) => {
            const p = products.find(x => x.id === i.id);
            return s + (p ? p.price * i.qty : 0);
        }, 0);
        alert("Заказ оформлен! Сумма: " + total + " ₽");
        saveCart([]);
        renderCart();
        updateCartCount();
    });
}
