// ===== Данные карточек карусели =====
// Редактируй этот массив: добавляй/удаляй объекты.
// Подставь свои фото: замени поле img на путь к файлу (например "images/art1.jpg").
const carouselCards = [
    { img: "https://picsum.photos/seed/art1/400/250", title: "Импрессионизм", desc: "Свет, воздух и мгновение." },
    { img: "https://picsum.photos/seed/art2/400/250", title: "Абстракционизм", desc: "Форма и цвет без предмета." },
    { img: "https://picsum.photos/seed/art3/400/250", title: "Поп-арт", desc: "Яркие образы массовой культуры." },
    { img: "https://picsum.photos/seed/art4/400/250", title: "Мультяшный стиль", desc: "Игривость и округлые формы." },
    { img: "https://picsum.photos/seed/art5/400/250", title: "Минимализм", desc: "Ничего лишнего." },
];

// Находим элементы на странице
const track = document.getElementById("carouselTrack");
const prevBtn = document.getElementById("carouselPrev");
const nextBtn = document.getElementById("carouselNext");

// Рисуем карточки в ленту
function renderCarousel(cards) {
    if (!track) return;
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

// Прокрутка карусели на одну карточку влево/вправо
function scrollCarousel(direction) {
    if (!track) return;
    const card = track.querySelector(".card");
    const step = card ? card.offsetWidth + 16 : 276; // ширина карточки + gap
    track.scrollBy({ left: direction * step, behavior: "smooth" });
}

// Инициализация
renderCarousel(carouselCards);

if (prevBtn) prevBtn.addEventListener("click", () => scrollCarousel(-1));
if (nextBtn) nextBtn.addEventListener("click", () => scrollCarousel(1));
