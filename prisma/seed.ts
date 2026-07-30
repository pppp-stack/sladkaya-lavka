import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const products = [
  {
    slug: "nabor-nostalgia",
    name: "Набор «Ностальгия»",
    shortDescription: "Классический подарочный набор советских сладостей 90-х",
    description:
      "Большой подарочный бокс с легендарными конфетами и печеньем эпохи 90-х. Идеальный подарок для тех, кто скучает по вкусу детства: батончики, жевательная резинка, фруктовые леденцы и шоколадные плитки в ретро-упаковке.",
    composition: [
      "Шоколад «Алёнка»",
      "Батончик «Ореховый»",
      "Жевательная резинка «Love is...»",
      "Леденцы «Барбарис»",
      "Печенье «Юбилейное»",
      "Ириски «Кис-кис»",
    ],
    price: 2490,
    oldPrice: 2990,
    images: ["/products/nostalgia.jpg"],
    tags: ["подарочный", "ностальгия", "хит"],
    isCorporate: false,
    isKids: false,
    isPopular: true,
    isNew: false,
  },
  {
    slug: "korporativnyj-ofis-90-h",
    name: "Корпоративный «Офис 90-х»",
    shortDescription: "Корпоративный бокс для коллег и партнёров",
    description:
      "Стильный корпоративный набор в крафт-коробке. Подходит для поздравления сотрудников, клиентов и партнёров. Можно добавить брендированную открытку и логотип.",
    composition: [
      "Шоколадные конфеты ассорти",
      "Кофейные конфеты",
      "Печенье с глазурью",
      "Карамель «Дюшес»",
      "Мармелад «Дольки»",
    ],
    price: 3490,
    oldPrice: null,
    images: ["/products/office-90s.jpg"],
    tags: ["корпоративный", "подарочный", "офис", "23 февраля"],
    isCorporate: true,
    isKids: false,
    isPopular: true,
    isNew: false,
  },
  {
    slug: "detskij-raduga",
    name: "Детский набор «Радуга»",
    shortDescription: "Яркий сладкий набор для маленьких сладкоежек",
    description:
      "Безопасный и весёлый набор сладостей для детей: фруктовые желейки, леденцы, воздушный рис и шоколадные фигурки. Яркая упаковка с радужным дизайном.",
    composition: [
      "Желейные мишки",
      "Леденцы на палочке",
      "Воздушный рис в глазури",
      "Шоколадные фигурки",
      "Мармеладные червячки",
    ],
    price: 1290,
    oldPrice: 1490,
    images: ["/products/rainbow-kids.svg"],
    tags: ["детский", "подарочный", "праздник"],
    isCorporate: false,
    isKids: true,
    isPopular: true,
    isNew: false,
  },
  {
    slug: "retro-lavka",
    name: "Набор «Ретро-лавка»",
    shortDescription: "Подборка редких вкусов из ларьков 90-х",
    description:
      "Собрали вкусы, которые продавались у каждого киоска: жвачки, чупа-чупсы, вафельные трубочки и шоколадки с героями мультфильмов.",
    composition: [
      "Жевательная резинка «Turbo»",
      "Чупа-чупс",
      "Вафельные трубочки",
      "Шоколад «Милка» мини",
      "Халва подсолнечная",
    ],
    price: 1990,
    oldPrice: null,
    images: ["/products/retro-lavka.svg"],
    tags: ["ностальгия", "ретро", "подарочный"],
    isCorporate: false,
    isKids: false,
    isPopular: true,
    isNew: true,
  },
  {
    slug: "chocolate-fantasy",
    name: "«Шоколадная фантастика»",
    shortDescription: "Для настоящих ценителей шоколада",
    description:
      "Плотный шоколадный бокс: плитки, трюфели, конфеты с орехами и пралине. Премиальный подарок без лишней мишуры.",
    composition: [
      "Трюфели ассорти",
      "Плитка тёмного шоколада 70%",
      "Конфеты с фундуком",
      "Пралине",
      "Шоколадные медальоны",
    ],
    price: 3990,
    oldPrice: 4490,
    images: ["/products/chocolate-fantasy.svg"],
    tags: ["шоколад", "премиум", "подарочный", "8 марта"],
    isCorporate: false,
    isKids: false,
    isPopular: false,
    isNew: true,
  },
  {
    slug: "mini-nostalgia",
    name: "Мини-набор «Ностальгия»",
    shortDescription: "Компактный сладкий привет из 90-х",
    description:
      "Маленький бокс для знакомства с коллекцией. Удобно дарить коллегам, учителям или как комплимент к основному подарку.",
    composition: [
      "Ириски",
      "Леденцы «Мятные»",
      "Жевательная конфета",
      "Мини-шоколадка",
    ],
    price: 690,
    oldPrice: null,
    images: ["/products/mini-nostalgia.jpg"],
    tags: ["мини", "ностальгия", "комплимент"],
    isCorporate: false,
    isKids: false,
    isPopular: true,
    isNew: false,
  },
  {
    slug: "family-party",
    name: "Семейный набор «Праздник»",
    shortDescription: "Большой бокс на всю семью",
    description:
      "Разнообразный ассортимент на 4–6 человек: печенье, конфеты, мармелад, халва и шоколад. Отличный вариант для домашних посиделок.",
    composition: [
      "Ассорти конфет 500 г",
      "Печенье сдобное",
      "Мармелад",
      "Халва",
      "Вафли",
      "Шоколад молочный",
    ],
    price: 4490,
    oldPrice: 4990,
    images: ["/products/family-party.svg"],
    tags: ["семейный", "большой", "подарочный", "новый год"],
    isCorporate: false,
    isKids: false,
    isPopular: false,
    isNew: false,
  },
  {
    slug: "corporate-vip",
    name: "Корпоративный VIP",
    shortDescription: "Премиум-бокс для топ-менеджмента и VIP-клиентов",
    description:
      "Элегантная подарочная упаковка, отборные сладости и возможность персонализации: лента, открытка, логотип компании.",
    composition: [
      "Бельгийский шоколад",
      "Конфеты ручной работы",
      "Орехи в глазури",
      "Сухофрукты ассорти",
      "Премиум-карамель",
    ],
    price: 4990,
    oldPrice: null,
    images: ["/products/corporate-vip.jpg"],
    tags: ["корпоративный", "премиум", "vip", "23 февраля"],
    isCorporate: true,
    isKids: false,
    isPopular: true,
    isNew: false,
  },
  {
    slug: "school-bag",
    name: "Набор «Школьный портфель»",
    shortDescription: "Сладости в стиле школьной перемены",
    description:
      "Всё, чем угощали на переменах: печенье, батончики, жвачки и лимонный мармелад. Забавная упаковка-портфель.",
    composition: [
      "Печенье «Чаепитие»",
      "Батончик злаковый",
      "Жевательная резинка",
      "Мармелад лимонный",
      "Конфеты «Маска»",
    ],
    price: 1590,
    oldPrice: null,
    images: ["/products/school-bag.svg"],
    tags: ["ностальгия", "школа", "детский", "выпускной"],
    isCorporate: false,
    isKids: true,
    isPopular: false,
    isNew: true,
  },
  {
    slug: "sweet-kiosk",
    name: "Набор «Сладкий киоск»",
    shortDescription: "Ассорти как из ларька у метро",
    description:
      "Собрали витрину типичного киоска 90-х: от семечек в глазури до ярких леденцов и вафель. Максимум ностальгии в одной коробке.",
    composition: [
      "Семечки в глазури",
      "Вафли «Артек»",
      "Леденцы «Петушок»",
      "Козинак",
      "Жевательные конфеты",
    ],
    price: 1790,
    oldPrice: 1990,
    images: ["/products/sweet-kiosk.svg"],
    tags: ["ностальгия", "киоск", "ретро"],
    isCorporate: false,
    isKids: false,
    isPopular: true,
    isNew: false,
  },
  {
    slug: "fruit-paradise",
    name: "Набор «Фруктовый рай»",
    shortDescription: "Лёгкие фруктовые сладости без тяжёлого шоколада",
    description:
      "Мармелад, цукаты, фруктовые пастилки и ягодный зефир — для тех, кто предпочитает фруктовые вкусы.",
    composition: [
      "Мармелад фруктовый",
      "Цукаты",
      "Пастила яблочная",
      "Зефир ягодный",
      "Фруктовые чипсы в сахаре",
    ],
    price: 1890,
    oldPrice: null,
    images: ["/products/fruit-paradise.svg"],
    tags: ["фруктовый", "лёгкий", "подарочный", "8 марта"],
    isCorporate: false,
    isKids: false,
    isPopular: false,
    isNew: true,
  },
  {
    slug: "for-teacher",
    name: "Набор «Для учителя»",
    shortDescription: "Изящный комплимент к 1 сентября и Дню учителя",
    description:
      "Аккуратный подарочный набор со сладостями и открыткой. Не слишком большой и не слишком скромный — идеальный баланс.",
    composition: [
      "Шоколадные конфеты",
      "Печенье в глазури",
      "Чай чёрный пакетированный",
      "Мармелад",
      "Открытка",
    ],
    price: 1490,
    oldPrice: null,
    images: ["/products/for-teacher.svg"],
    tags: ["праздник", "учитель", "подарочный", "выпускной"],
    isCorporate: false,
    isKids: false,
    isPopular: false,
    isNew: false,
  },
  {
    slug: "new-year-90s",
    name: "Новогодний «90-е»",
    shortDescription: "Праздничный бокс в духе ёлочных игрушек из детства",
    description:
      "Красно-золотая упаковка, хлопушки-конфеты и классические сладости под ёлку. Сезонный хит коллекции.",
    composition: [
      "Конфеты «Орешек»",
      "Шоколадные шарики",
      "Печенье новогоднее",
      "Леденцы «Ёлочка»",
      "Халва",
    ],
    price: 2790,
    oldPrice: 3190,
    images: ["/products/new-year-90s.svg"],
    tags: ["новый год", "новогодний", "праздник", "ностальгия"],
    isCorporate: false,
    isKids: false,
    isPopular: true,
    isNew: false,
  },
  {
    slug: "corporate-standard",
    name: "Корпоративный «Стандарт»",
    shortDescription: "Оптимальный набор для массовых корпоративных подарков",
    description:
      "Сбалансированная цена и наполнение. Удобно заказывать от 20 штук. Единый стиль упаковки для всей компании.",
    composition: [
      "Конфеты ассорти",
      "Печенье",
      "Вафли",
      "Шоколадка мини",
      "Карамель",
    ],
    price: 990,
    oldPrice: null,
    images: ["/products/corporate-standard.jpg"],
    tags: ["корпоративный", "опт", "стандарт", "новый год"],
    isCorporate: true,
    isKids: false,
    isPopular: true,
    isNew: false,
  },
  {
    slug: "gum-party",
    name: "Набор «Жевачка Party»",
    shortDescription: "Всё про жевательную резинку и яркие вкусы",
    description:
      "Коллекционный набор жевательных резинок и конфет 90-х с вкладышами и яркими обёртками. Для фанатов ретро-мерча.",
    composition: [
      "Жевательная резинка «Love is...»",
      "Жевательная резинка «Turbo»",
      "Жевательные конфеты",
      "Вкладыши-наклейки",
      "Леденцы фруктовые",
    ],
    price: 1190,
    oldPrice: null,
    images: ["/products/gum-party.svg"],
    tags: ["жвачка", "ностальгия", "коллекция"],
    isCorporate: false,
    isKids: true,
    isPopular: false,
    isNew: true,
  },
  {
    slug: "sweet-mail",
    name: "Набор «Сладкая почта»",
    shortDescription: "Коробка-посылка с сюрпризом внутри",
    description:
      "Упакован как почтовая посылка из 90-х. Внутри — микс сладостей и открытка с тёплым посланием. Удобно отправлять курьером.",
    composition: [
      "Конфеты «Белочка»",
      "Ириски",
      "Печенье",
      "Мармелад",
      "Мини-шоколад",
    ],
    price: 1690,
    oldPrice: 1890,
    images: ["/products/sweet-mail.svg"],
    tags: ["подарочный", "доставка", "сюрприз", "8 марта"],
    isCorporate: false,
    isKids: false,
    isPopular: false,
    isNew: false,
  },
  {
    slug: "oreo-moment",
    name: "Набор «Oreo-момент»",
    shortDescription: "Печенье, шоколад и молочные вкусы",
    description:
      "Современный твист на ностальгию: печенье с кремом, молочный шоколад и батончики. Для тех, кто любит классику в новом формате.",
    composition: [
      "Печенье с кремом",
      "Молочный шоколад",
      "Батончик ванильный",
      "Вафли молочные",
      "Конфеты с начинкой",
    ],
    price: 1390,
    oldPrice: null,
    images: ["/products/oreo-moment.svg"],
    tags: ["печенье", "шоколад", "молочный"],
    isCorporate: false,
    isKids: false,
    isPopular: false,
    isNew: true,
  },
  {
    slug: "budget-compliment",
    name: "Бюджетный «Комплимент»",
    shortDescription: "Недорогой, но милый сладкий жест",
    description:
      "Самый доступный набор в линейке. Подходит для массовых раздач, акций и небольших благодарностей.",
    composition: [
      "Карамель",
      "Леденцы",
      "Мини-печенье",
      "Жевательная конфета",
    ],
    price: 490,
    oldPrice: null,
    images: ["/products/budget-compliment.svg"],
    tags: ["бюджетный", "комплимент", "мини", "23 февраля"],
    isCorporate: true,
    isKids: false,
    isPopular: true,
    isNew: false,
  },
  {
    slug: "mega-nostalgia",
    name: "Мега-набор «Ностальгия XXL»",
    shortDescription: "Самый большой бокс коллекции — 30+ позиций",
    description:
      "Максимальная подборка легендарных сладостей 90-х в большой подарочной коробке. Для особых случаев и больших компаний.",
    composition: [
      "Шоколад ассорти",
      "Конфеты «Раковые шейки»",
      "Жевательная резинка микс",
      "Леденцы микс",
      "Печенье и вафли",
      "Халва и козинак",
      "Ириски и карамель",
      "Мармелад",
    ],
    price: 4990,
    oldPrice: null,
    images: ["/products/mega-nostalgia.jpg"],
    tags: ["большой", "ностальгия", "премиум", "хит", "новый год"],
    isCorporate: false,
    isKids: false,
    isPopular: true,
    isNew: false,
  },
];

const sweetItems = [
  {
    name: "Конфеты «Белочка»",
    description: "Классические конфеты с ореховой начинкой",
    price: 180,
    image: "/sweets/belochka.svg",
    category: "конфеты",
  },
  {
    name: "Ириски «Кис-кис»",
    description: "Мягкие сливочные ириски",
    price: 90,
    image: "/sweets/kis-kis.svg",
    category: "ириски",
  },
  {
    name: "Жевательная резинка «Love is...»",
    description: "Легендарная жвачка с вкладышем",
    price: 70,
    image: "/sweets/love-is.svg",
    category: "жвачка",
  },
  {
    name: "Леденцы «Барбарис»",
    description: "Традиционные леденцы с кислинкой",
    price: 60,
    image: "/sweets/barbaris.svg",
    category: "леденцы",
  },
  {
    name: "Шоколад «Алёнка»",
    description: "Молочная плитка в ретро-обёртке",
    price: 120,
    image: "/sweets/alenka.svg",
    category: "шоколад",
  },
  {
    name: "Мармелад «Дольки»",
    description: "Фруктовые дольки в сахаре",
    price: 95,
    image: "/sweets/marmelad.svg",
    category: "мармелад",
  },
  {
    name: "Печенье «Юбилейное»",
    description: "Хрустящее сдобное печенье",
    price: 85,
    image: "/sweets/yubileynoe.svg",
    category: "печенье",
  },
  {
    name: "Халва подсолнечная",
    description: "Классическая халва брусочками",
    price: 110,
    image: "/sweets/halva.svg",
    category: "халва",
  },
  {
    name: "Вафли «Артек»",
    description: "Тонкие вафли с начинкой",
    price: 75,
    image: "/sweets/artek.svg",
    category: "вафли",
  },
  {
    name: "Карамель «Дюшес»",
    description: "Грушевая карамель в обёртке",
    price: 55,
    image: "/sweets/duchesse.svg",
    category: "карамель",
  },
  {
    name: "Зефир ягодный",
    description: "Нежный зефир с ягодным вкусом",
    price: 140,
    image: "/sweets/zephyr.svg",
    category: "зефир",
  },
  {
    name: "Козинак кунжутный",
    description: "Хрустящий козинак из кунжута",
    price: 100,
    image: "/sweets/kozinak.svg",
    category: "козинак",
  },
];

const faqs = [
  {
    question: "Как оформить заказ?",
    answer:
      "Выберите товары в каталоге или соберите свой набор в конструкторе, добавьте в корзину и оформите заказ. Мы свяжемся с вами для подтверждения.",
    sortOrder: 1,
  },
  {
    question: "Работаете ли вы с юридическими лицами?",
    answer:
      "Да. Для компаний выставляем счёт, предоставляем закрывающие документы. Корпоративные наборы можно брендировать.",
    sortOrder: 2,
  },
  {
    question: "Какие сроки доставки?",
    answer:
      "По Москве — обычно 1–2 рабочих дня. В регионы отправляем транспортными компаниями; срок зависит от направления.",
    sortOrder: 3,
  },
  {
    question: "Можно ли собрать индивидуальный набор?",
    answer:
      "Конечно! Воспользуйтесь конструктором на сайте или напишите нам — подберём наполнение под бюджет и повод.",
    sortOrder: 4,
  },
  {
    question: "Есть ли минимальный заказ для корпоративных клиентов?",
    answer:
      "Для стандартных наборов — от 10 штук. Для VIP и брендированных боксов обсуждаем индивидуально.",
    sortOrder: 5,
  },
  {
    question: "Как оплатить заказ?",
    answer:
      "Физлица — по ссылке или картой. Юрлица — по счёту на расчётный счёт. После оплаты пришлём подтверждение.",
    sortOrder: 6,
  },
];

const reviews = [
  {
    author: "Анна К.",
    text: "Заказывали «Ностальгию» на день рождения папы — он был в восторге! Всё свежее, упаковка красивая, доставили вовремя.",
    company: null,
    rating: 5,
    isPublished: true,
  },
  {
    author: "Игорь Смирнов",
    text: "Брали корпоративные наборы на 50 человек. Менеджер помог с персонализацией, счёт и документы без проблем. Рекомендую.",
    company: "ООО «ТехноСфера»",
    rating: 5,
    isPublished: true,
  },
  {
    author: "Мария Л.",
    text: "Собрали набор в конструкторе для подруги. Получилось очень душевно, цены адекватные. Будем заказывать ещё.",
    company: null,
    rating: 4,
    isPublished: true,
  },
  {
    author: "Елена В.",
    text: "Детский «Радуга» — хит на детском дне рождения. Дети разбирали коробку за минуты. Спасибо!",
    company: null,
    rating: 5,
    isPublished: true,
  },
];

const blogPosts = [
  {
    slug: "istoriya-sladostej-90-h",
    title: "История сладостей 90-х: что мы ели после школы",
    excerpt:
      "От жвачки «Love is...» до конфет у метро — вспоминаем вкусы, которые сформировали целое поколение.",
    content: `Девяностые подарили нам не только новые бренды, но и особую культуру уличных киосков.
Жевательная резинка с вкладышами, леденцы «петушок», вафли «Артек» и шоколадки в ярких обёртках —
всё это было частью повседневности.

В «Сладкой лавке» мы собираем эти вкусы заново: бережно, с вниманием к качеству и упаковке,
чтобы вы могли подарить близким кусочек тёплой ностальгии.`,
    coverImage: "/blog/history-90s.jpg",
    published: true,
    publishedAt: new Date("2026-05-12"),
  },
  {
    slug: "kak-vybrat-korporativnyj-podarok",
    title: "Как выбрать корпоративный сладкий подарок",
    excerpt:
      "Бюджет, брендинг, сроки и наполнение — коротко о том, на что смотреть при заказе для компании.",
    content: `Корпоративный подарок должен быть универсальным, презентабельным и удобным в логистике.
Определите бюджет на человека, решите, нужен ли логотип, и заложите 5–7 дней на производство брендированных боксов.

Наши наборы «Стандарт», «Офис 90-х» и VIP покрывают большинство сценариев —
от массовых подарков сотрудникам до презентов ключевым клиентам.`,
    coverImage: "/blog/corporate-gift.jpg",
    published: true,
    publishedAt: new Date("2026-06-03"),
  },
  {
    slug: "sobiraem-nabor-v-konstruktore",
    title: "Собираем идеальный набор в конструкторе",
    excerpt:
      "Пошаговый гид: как сочетать конфеты, печенье и шоколад, чтобы бокс выглядел цельно.",
    content: `Начните с базы — шоколад или конфеты (40–50% бюджета), добавьте хруст (печенье, вафли, козинак)
и яркий акцент (жвачка, леденцы, мармелад). Не забывайте про визуал: чередуйте цвета обёрток.

В конструкторе «Сладкой лавки» цены позиций прозрачны, а итоговая сумма считается сразу —
можно уложиться в любой бюджет от 500 до 5000 ₽.`,
    coverImage: "/blog/constructor-guide.jpg",
    published: true,
    publishedAt: new Date("2026-07-01"),
  },
];

async function main() {
  console.log("Seeding database...");

  const passwordHash = await bcrypt.hash("Admin123!", 12);

  await prisma.user.upsert({
    where: { email: "admin@sladkaya-lavka.ru" },
    update: {
      passwordHash,
      role: Role.ADMIN,
      name: "Администратор",
    },
    create: {
      email: "admin@sladkaya-lavka.ru",
      passwordHash,
      name: "Администратор",
      role: Role.ADMIN,
    },
  });
  console.log("OK Admin user");

  for (const p of products) {
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: { ...p, isHidden: false, stock: 100 },
      create: { ...p, isHidden: false, stock: 100 },
    });
  }
  console.log(`OK ${products.length} products`);

  await prisma.sweetItem.deleteMany();
  await prisma.sweetItem.createMany({ data: sweetItems });
  console.log(`OK ${sweetItems.length} sweet items`);

  const existingFaqs = await prisma.faqItem.count();
  if (existingFaqs === 0) {
    await prisma.faqItem.createMany({
      data: faqs.map((f) => ({ ...f, isPublished: true })),
    });
  }
  console.log(`OK ${faqs.length} FAQ items`);

  const existingReviews = await prisma.review.count();
  if (existingReviews === 0) {
    await prisma.review.createMany({ data: reviews });
  }
  console.log(`OK ${reviews.length} reviews`);

  for (const post of blogPosts) {
    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      update: post,
      create: post,
    });
  }
  console.log(`OK ${blogPosts.length} blog posts`);

  const demoCases = [
    {
      slug: "romashka-ny",
      companyName: 'ООО «Ромашка»',
      logoUrl: "/images/placeholder.svg",
      showLogo: true,
      giftCount: 300,
      occasion: "Новый год",
      deadlineLabel: "5 дней",
      photos: ["/images/hero-gift.jpg", "/images/hero-corporate.jpg", "/images/constructor-hero.jpg"],
      task: "Подготовить 300 новогодних подарков для сотрудников.",
      solution: 'Набор «Ностальгия 90-х» с фирменной открыткой.',
      result: "Все подарки были доставлены за 5 дней.",
      sortOrder: 1,
      isPublished: true,
    },
    {
      slug: "sever-partners",
      companyName: "АО «Север Партнёры»",
      logoUrl: null,
      showLogo: false,
      giftCount: 120,
      occasion: "23 февраля",
      deadlineLabel: "7 дней",
      photos: ["/images/hero-corporate.jpg", "/images/hero-mockup.jpg"],
      task: "Закрыть поздравление партнёров и полевых сотрудников без сложной логистики.",
      solution: "Корпоративный стандартный набор + единая брендированная карточка.",
      result: "Доставка в 4 города в согласованный слот, без доработок по комплектации.",
      sortOrder: 2,
      isPublished: true,
    },
    {
      slug: "sunny-kids",
      companyName: "Сеть садов «Солнышко»",
      logoUrl: "/images/placeholder.svg",
      showLogo: true,
      giftCount: 450,
      occasion: "Выпускной / конец года",
      deadlineLabel: "10 дней",
      photos: ["/images/hero-gift.jpg", "/images/constructor-hero.jpg"],
      task: "Подарки воспитателям и сотрудникам сети — единый стиль, разный бюджет по ролям.",
      solution: "Два уровня наборов: мини-комплимент и расширенный ретро-бокс.",
      result: "Заказ выполнен в срок, повторный заказ на новый учебный год.",
      sortOrder: 3,
      isPublished: true,
    },
  ];

  for (const item of demoCases) {
    await prisma.clientCase.upsert({
      where: { slug: item.slug },
      update: item,
      create: item,
    });
  }
  console.log(`OK ${demoCases.length} client cases`);

  const bannerCount = await prisma.promoBanner.count();
  if (bannerCount === 0) {
    await prisma.promoBanner.create({
      data: {
        text: "🎄 Принимаем новогодние заказы до 15 декабря",
        isActive: true,
        publishAt: new Date(),
        endsAt: new Date("2026-12-15T23:59:59"),
      },
    });
    console.log("OK promo banner");
  } else {
    console.log("OK promo banners (existing)");
  }

  console.log("Seed completed");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
