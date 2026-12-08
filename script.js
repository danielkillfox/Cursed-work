// ===== Данные карточек карусели =====
// carouselSets — объект с наборами карточек. Ключ набора выбирается на странице
// через data-carousel на #carouselTrack:
//   data-carousel="abstract" — картины абстракционизма (Abstract.html);
//   data-carousel="retro"    — ретро-плакаты и винтаж (retro.html);
//   без атрибута или "styles" — прежняя карусель стилей (main.html, Mult.html).
// Каждый объект-карточка: путь к картинке (img), заголовок (title) и описание (desc).
// Данные отделены от вёрстки: HTML карточек собирается из массива в renderCarousel().
const carouselSets = {
    styles: [
        { img: "https://picsum.photos/seed/art1/400/250", title: "Импрессионизм", desc: "Свет, воздух и мгновение." },
        { img: "https://picsum.photos/seed/art2/400/250", title: "Абстракционизм", desc: "Форма и цвет без предмета." },
        { img: "https://picsum.photos/seed/art3/400/250", title: "Поп-арт", desc: "Яркие образы массовой культуры." },
        { img: "https://picsum.photos/seed/art4/400/250", title: "Мультяшный стиль", desc: "Игривость и округлые формы." },
        { img: "https://picsum.photos/seed/art5/400/250", title: "Минимализм", desc: "Ничего лишнего." },
    ],

    // Абстракционизм: Кандинский, Малевич, Мондриан.
    // Изображения — миниатюры Wikimedia Commons (свободные лицензии / public domain).
    abstract: [
        {
            img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/01/Composition_VII_-_Wassily_Kandinsky%2C_GAC.jpg/960px-Composition_VII_-_Wassily_Kandinsky%2C_GAC.jpg",
            title: "Композиция VII",
            desc: "Василий Кандинский, 1913. Цвет и форма как чистая музыка.",
        },
        {
            img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ad/Wassily_Kandinsky_Composition_VIII.jpg/960px-Wassily_Kandinsky_Composition_VIII.jpg",
            title: "Композиция VIII",
            desc: "Василий Кандинский, 1923. Геометрия в диалоге с цветом.",
        },
        {
            img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dc/Kazimir_Malevich%2C_1915%2C_Black_Suprematic_Square%2C_oil_on_linen_canvas%2C_79.5_x_79.5_cm%2C_Tretyakov_Gallery%2C_Moscow.jpg/960px-Kazimir_Malevich%2C_1915%2C_Black_Suprematic_Square%2C_oil_on_linen_canvas%2C_79.5_x_79.5_cm%2C_Tretyakov_Gallery%2C_Moscow.jpg",
            title: "Чёрный квадрат",
            desc: "Казимир Малевич, 1915. Манифест супрематизма.",
        },
        {
            img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/13/Suprematist_Composition_-_Kazimir_Malevich.jpg/960px-Suprematist_Composition_-_Kazimir_Malevich.jpg",
            title: "Супрематическая композиция",
            desc: "Казимир Малевич, 1916. Парящие плоскости на белом поле.",
        },
        {
            img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4c/White_on_White_%28Malevich%2C_1918%29.png/960px-White_on_White_%28Malevich%2C_1918%29.png",
            title: "Белое на белом",
            desc: "Казимир Малевич, 1918. Почти невидимые формы в белом космосе.",
        },
        {
            img: "https://upload.wikimedia.org/wikipedia/commons/7/76/Black_circle%2C_1915.jpg",
            title: "Чёрный круг",
            desc: "Казимир Малевич, 1915. Простая фигура как знак.",
        },
        {
            img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/30/Piet_Mondrian%2C_1942_-_Broadway_Boogie_Woogie.jpg/960px-Piet_Mondrian%2C_1942_-_Broadway_Boogie_Woogie.jpg",
            title: "Буги-вуги на Бродвее",
            desc: "Пит Мондриан, 1943. Ритм города в прямоугольниках.",
        },
        {
            img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/Piet_Mondriaan%2C_1930_-_Mondrian_Composition_II_in_Red%2C_Blue%2C_and_Yellow.jpg/960px-Piet_Mondriaan%2C_1930_-_Mondrian_Composition_II_in_Red%2C_Blue%2C_and_Yellow.jpg",
            title: "Композиция с красным, синим и жёлтым",
            desc: "Пит Мондриан, 1930. Строгий порядок чистых цветов.",
        },
    ],

    // Ретро: плакаты и винтажная живопись конца XIX — середины XX века.
    retro: [
        {
            img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c1/Henri_de_Toulouse-Lautrec%2C_Moulin_Rouge_-_La_Goulue%2C_1891_-_The_Metropolitan_Museum_of_Art.jpg/960px-Henri_de_Toulouse-Lautrec%2C_Moulin_Rouge_-_La_Goulue%2C_1891_-_The_Metropolitan_Museum_of_Art.jpg",
            title: "Мулен Руж: Ла Гулю",
            desc: "Анри де Тулуз-Лотрек, 1891. Плакат кабаре, ставший иконой эпохи.",
        },
        {
            img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/46/Le_Chat_noir_1929.jpg/960px-Le_Chat_noir_1929.jpg",
            title: "Чёрный кот",
            desc: "Теофиль Стейнлен, 1896. Визитная карточка парижского кабаре.",
        },
        {
            img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/19/JOB%2C_cigarette_paper_advertisement_by_Alfons_Mucha%2C_1898.jpg/960px-JOB%2C_cigarette_paper_advertisement_by_Alfons_Mucha%2C_1898.jpg",
            title: "JOB",
            desc: "Альфонс Муха, 1898. Реклама папиросной бумаги в духе ар-нуво.",
        },
        {
            img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bc/Automat-edward-hopper-1927.jpg/960px-Automat-edward-hopper-1927.jpg",
            title: "Автомат",
            desc: "Эдвард Хоппер, 1927. Одинокая фигура в свете ночного кафе.",
        },
        {
            img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a8/Nighthawks_by_Edward_Hopper_1942.jpg/960px-Nighthawks_by_Edward_Hopper_1942.jpg",
            title: "Полуночники",
            desc: "Эдвард Хоппер, 1942. Американская ночь и тишина стекла.",
        },
        {
            img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f7/Grant_Wood_-_American_Gothic_%281930%29.jpg/960px-Grant_Wood_-_American_Gothic_%281930%29.jpg",
            title: "Американская готика",
            desc: "Грант Вуд, 1930. Символ американской провинции.",
        },
        {
            img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a3/Campbell%27s_Soup_Cans_by_Andy_Warhol.jpg/960px-Campbell%27s_Soup_Cans_by_Andy_Warhol.jpg",
            title: "Банки супа Campbell's",
            desc: "Энди Уорхол, 1962. Поп-арт и тиражная иконография.",
        },
    ],
};

// Находим элементы на странице по id.
// document.getElementById возвращает найденный элемент ИЛИ null, если на этой
// странице нет элемента с таким id (например, скрипт подключили не туда).
// Поэтому ниже каждое обращение к этим переменным защищено проверкой if (!...).
const track = document.getElementById("carouselTrack");
const prevBtn = document.getElementById("carouselPrev");
const nextBtn = document.getElementById("carouselNext");

// Выбираем набор карточек по data-carousel на ленте. Если атрибута нет или
// значение неизвестно — показываем прежний набор стилей.
const setName = track && track.dataset.carousel ? track.dataset.carousel : "styles";
const carouselCards = carouselSets[setName] || carouselSets.styles;

// Рисуем карточки в ленту.
// Если контейнера track на странице нет, выходим сразу: чтение track.innerHTML
// у null вызвало бы ошибку и остановило бы весь скрипт.
function renderCarousel(cards) {
    if (!track || !cards) return;
    // Строка ниже заключена в обратные кавычки — это шаблонная строка.
    // Внутри неё можно вставлять значения через ${...}, не склеивая "строку" + переменную.
    // cards.map(c => ...) превращает КАЖДЫЙ объект данных в кусок HTML-строки,
    // а .join("") склеивает все куски в одну строку без разделителей.
    // loading="lazy" откладывает загрузку картинок за пределами экрана.
    track.innerHTML = cards.map(c => `
        <article class="card">
            <img src="${c.img}" alt="${c.title}" loading="lazy" decoding="async">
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
    // Зазор (gap) берём из CSS через getComputedStyle, чтобы шаг совпадал
    // с реальным оформлением страницы, а не с зашитым числом.
    const styles = window.getComputedStyle(track);
    const gap = parseFloat(styles.columnGap || styles.gap) || 16;
    // Шаг = ширина карточки + зазор: так лента сдвинется ровно на одну карточку.
    // Число 276 — запасной шаг, если карточек пока нет.
    const step = card ? card.offsetWidth + gap : 276;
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
