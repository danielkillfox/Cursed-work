// ===== Данные карточек карусели =====
// carouselCards — массив объектов-данных: каждый объект описывает одну карточку
// (путь к картинке, заголовок, описание). Данные отделены от вёрстки намеренно:
// HTML карточек будет собран из этого массива автоматически, поэтому чтобы
// добавить или убрать карточку, достаточно изменить список, а не править разметку.
// Хочешь свои фото — замени поле img на путь к файлу (например "images/art1.jpg").
const carouselCards = [
    { img: "https://picsum.photos/seed/art1/400/250", title: "Импрессионизм", desc: "Свет, воздух и мгновение." },
    { img: "https://picsum.photos/seed/art2/400/250", title: "Абстракционизм", desc: "Форма и цвет без предмета." },
    { img: "https://picsum.photos/seed/art3/400/250", title: "Поп-арт", desc: "Яркие образы массовой культуры." },
    { img: "https://picsum.photos/seed/art4/400/250", title: "Мультяшный стиль", desc: "Игривость и округлые формы." },
    { img: "https://picsum.photos/seed/art5/400/250", title: "Минимализм", desc: "Ничего лишнего." },
];

// Находим элементы на странице по id.
// document.getElementById возвращает найденный элемент ИЛИ null, если на этой
// странице нет элемента с таким id (например, скрипт подключили не туда).
// Поэтому ниже каждое обращение к этим переменным защищено проверкой if (!...).
const track = document.getElementById("carouselTrack");
const prevBtn = document.getElementById("carouselPrev");
const nextBtn = document.getElementById("carouselNext");

// Рисуем карточки в ленту.
// Если контейнера track на странице нет, выходим сразу: чтение track.innerHTML
// у null вызвало бы ошибку и остановило бы весь скрипт.
function renderCarousel(cards) {
    if (!track) return;
    // Строка ниже заключена в обратные кавычки — это шаблонная строка.
    // Внутри неё можно вставлять значения через ${...}, не склеивая "строку" + переменную.
    // cards.map(c => ...) превращает КАЖДЫЙ объект данных в кусок HTML-строки,
    // а .join("") склеивает все куски в одну строку без разделителей.
    // Готовую строку можно сразу записать в innerHTML — браузер сам создаст элементы.
    track.innerHTML = cards.map(c => `
        <article class="card">
            <img src="${c.img}" alt="${c.title}">
            <div class="card__body">
                <h3 class="card__title">${c.title}</h3>
                <p class="card__desc">${c.desc}</p>
            </div>
        </article>
    `).join("");
}

// Прокрутка карусели на одну карточку влево/вправо.
// direction — это -1 (влево) или 1 (вправо), поэтому direction * step даёт
// знак смещения, а step — его величину.
function scrollCarousel(direction) {
    if (!track) return;
    // Берём первую реально отрисованную карточку, чтобы узнать её ширину.
    const card = track.querySelector(".card");
    // Шаг = ширина карточки + зазор (gap) между карточками: так лента сдвинется
    // ровно на одну карточку. Число 276 — запасной шаг, если карточек пока нет
    // (querySelector тоже может вернуть null, и это нужно учесть заранее).
    const step = card ? card.offsetWidth + 16 : 276; // ширина карточки + gap
    // scrollBy двигает полосу прокрутки ОТНОСИТЕЛЬНО текущей позиции
    // (scrollTo, наоборот, задаёт абсолютную позицию).
    // behavior: "smooth" включает плавную анимацию вместо мгновенного прыжка.
    track.scrollBy({ left: direction * step, behavior: "smooth" });
}

// Инициализация: сначала рисуем карточки, затем «слушаем» кнопки.
// addEventListener("click", ...) вызывает функцию-обработчик при каждом нажатии.
// () => scrollCarousel(-1) — стрелочная функция, короткая запись обработчика.
// Проверка if (prevBtn) нужна, потому что кнопки может не быть на странице.
renderCarousel(carouselCards);

if (prevBtn) prevBtn.addEventListener("click", () => scrollCarousel(-1));
if (nextBtn) nextBtn.addEventListener("click", () => scrollCarousel(1));
