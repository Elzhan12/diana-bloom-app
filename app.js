const BUNDLED = [
  {
    id: 1,
    name: 'Белое утро',
    price: 12000,
    image: 'assets/flowers/flower_1769088803_69722723cc9da.jpg',
    tag: 'Букет',
    tags: ['хризантемы', 'рускус'],
    short: 'Нежный букет из пышных белых хризантем с ветками рускуса — про чистоту и свежесть.',
    description: 'Нежный букет из пышных белых хризантем и с ветками рускуса, собранный с акцентом на чистоту и свежесть.\nИдеален для признания, благодарности или просто «без повода» — когда хочется подарить светлое настроение.\n\nНе кричит, а трогает. Подойдёт для мамы, подруги, коллеги. Красиво смотрится в руках и на фото.'
  },
  {
    id: 3,
    name: 'Солнечный шёпот',
    price: 12000,
    image: 'assets/flowers/flower_1769088844_6972274c2d4b7.jpg',
    tag: 'Букет',
    tags: ['кустовые розы', 'гипсофила'],
    short: 'Жёлтые кустовые розы с облаком гипсофилы — лёгкий, воздушный, очень тёплый букет.',
    description: 'Букет из нежных жёлтых кустовых роз с облаком гипсофилы. Лёгкий, воздушный, очень тёплый по настроению.\nОн про заботу, поддержку и мягкую радость — когда не нужно громких слов.\n\nНежный и романтичный. Идеален для свидания, благодарности, комплимента. Очень красиво смотрится на фото.'
  },
  {
    id: 4,
    name: 'Сладкий акцент',
    price: 15000,
    image: 'assets/flowers/flower_1769088868_69722764c957b.jpg',
    tag: 'Композиция в коробке',
    tags: ['жёлтая роза', 'хризантемы'],
    short: 'Яркая композиция в стильной коробке с жёлтой розой, хризантемами и декоративной ваксой.',
    description: 'Яркая композиция в стильной коробке с жёлтой розой, хризантемами и декоративной ваксой.\nТот самый букет, который сразу поднимает настроение.\n\nКонтрастный и запоминающийся. Отличный вариант для дня рождения или сюрприза — когда хочется сказать: «ты особенная».'
  },
  {
    id: 5,
    name: 'Красный акцент',
    price: 15000,
    image: 'assets/flowers/flower_1769088727_697226d736fe9.jpg',
    tag: 'Композиция в коробке',
    tags: ['французская роза', 'лимонеум'],
    short: 'Пышная французская роза, хризантема и ветки лимонеума в красной коробке. Букет-эмоция.',
    description: 'Яркая композиция в стильной красной коробке с пышной французской розой, хризантемой и ветками лимонеума и контрастными деталями.\nБукет-эмоция. Про страсть, внимание и «я выбрал именно тебя».\n\nЭффектный и заметный. Для признания, дня рождения, сюрприза — когда хочется вау-эффекта.'
  },
  {
    id: 6,
    name: 'Нежность в цвете',
    price: 12000,
    image: 'assets/flowers/flower_1769089168_6972289087437.jpg',
    tag: 'Композиция в коробке',
    tags: ['белые хризантемы', 'лавандовые акценты'],
    short: 'Утончённая композиция в мятной коробке с белыми хризантемами и французской розой.',
    description: 'Утончённая композиция в мятной коробке с белыми хризантемами и французской розой лавандовыми акцентами.\nОчень спокойный, воздушный, с ощущением заботы и тепла.\n\nНежный и гармоничный. Подойдёт для романтичного подарка или важного момента. Любят за элегантность и мягкие оттенки.'
  }
];

const REVIEWS = [
  {
    author: 'alua',
    meta: '6 отзывов · частый гость',
    text: 'Очень понравился магазин 💐\nБольшой выбор цветов, всё свежее и аккуратно оформлено\nОсобенно удобно, что можно собрать букет под себя — помогли, подсказали, всё сделали быстро и красиво 🌸\nПерсонал очень приятный, всё объясняют и относятся с вниманием\nТеперь буду брать цветы только здесь 💖'
  },
  {
    author: 'Тима',
    meta: '10 отзывов · 4 посещения',
    text: 'Спасибо Фаризе и ее команде за цветы, они получились очень прекрасными и свежайшие, аромат на всю квартиру, само оформление цветов выше всяких похвал, мой выбор всегда останется за Diana Bloom'
  },
  {
    author: 'Macbeth Matthew',
    meta: '18 отзывов · 1 посещение',
    text: 'Отличный цветочный магазин! Цветы всегда свежие, красивые букеты и приятные цены. Обслуживание на высшем уровне, персонал вежливый и помогает с выбором. Обязательно приду ещё!'
  },
  {
    author: 'Dake',
    meta: '22 отзыва · 1 посещение',
    text: 'Цветы превосходного качества и цена очень приемлемая. Спасибо большое за быструю и качественную работу❤️'
  },
  {
    author: 'Аяулым Ускенбай',
    meta: '10 отзывов',
    text: 'Получила цветы😍огромное спасибо❤️\nБыстрая доставка,цветы свежые а букет шикарный.Владелице и менеджеру очень благодарю,тёплое отношение❤️'
  },
  {
    author: 'Жанар Еменова',
    meta: '5 отзывов',
    text: 'Все вышло чудесно и отлично! Цветы приехали целыми и свежими очень, а менеджер с кем я переписывалась очень славная и вежливая девушка!'
  },
  {
    author: 'TNTahmina Nurumova',
    meta: '4 отзыва',
    text: 'Очень довольна )). Шикарные букеты , свежие цветы. Очень нравится оформление , спасибо большое за ваши необычные композиции .'
  },
  {
    author: 'Назира Ниязова',
    meta: '2 отзыва',
    text: 'Покупала здесь букет — осталась очень довольна! 💐 Цветы свежие, выглядят красиво и аккуратно. Флорист быстро собрал букет и учёл все пожелания. Отличный сервис и приятная атмосфера. Рекомендую этот магазин! 🌸'
  },
  {
    author: 'Румиля Ниязова',
    meta: '2 отзыва',
    text: 'Отличный цветочный магазин! 💐 Всегда свежие цветы и очень красивые букеты. Персонал вежливый и быстро помогает выбрать подходящий вариант. Заказ сделали аккуратно и вовремя. Цветы простояли долго и выглядели прекрасно. Спасибо за хороший сервис, обязательно вернусь снова!'
  },
  {
    author: 'Alima Kerimkulova',
    meta: '4 отзыва',
    text: 'В поисках красивого букета забрела в данный магазин и была приятно удивлена их ассортиментом, а самое главное цветочки были свежие!\nБольшое спасибо девочкам флористам за советы по уходу за букетом! Приду еще к вам!'
  },
  {
    author: 'abubakr asqaruly',
    meta: '7 отзывов · 2 посещения',
    text: 'Цветы прекрасные, всегда свежие и флористы очень вежливые'
  },
  {
    author: 'Виктор Ковалев',
    meta: '7 отзывов · 4 посещения',
    text: 'Прекрасные цветы!'
  }
];

const WHATSAPP = '77007368278';
const FALLBACK_IMAGE = 'assets/flowers/flower_1769088803_69722723cc9da.jpg';
const state = { query: '', price: 'all', category: 'all', sort: 'default', reviewsShown: 6, products: BUNDLED.slice(), categories: [], cart: [] };

const $ = (sel) => document.querySelector(sel);
const grid = $('#grid');
const empty = $('#empty');

function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function money(value) {
  return Number(value || 0).toLocaleString('ru-RU') + ' ₸';
}

function orderLink(product) {
  const text = 'Здравствуйте! Хочу заказать букет «' + product.name + '» за ' + money(product.price) + '.';
  return 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(text);
}

function matchesPrice(price) {
  if (state.price === 'low') return price <= 12000;
  if (state.price === 'mid') return price >= 12000 && price <= 15000;
  if (state.price === 'high') return price >= 15000;
  return true;
}

function words(text) {
  return String(text || '').toLowerCase().split(/[^a-zа-яё0-9]+/i).filter(Boolean);
}

function matchesQuery(product) {
  if (!state.query) return true;
  const haystack = words([product.name, product.tag, product.short, product.description, (product.tags || []).join(' ')].join(' '));
  return words(state.query).every((token) => {
    if (haystack.some((w) => w === token)) return true;
    if (token.length < 4) return false;
    const stem = token.slice(0, token.length - 1);
    return haystack.some((w) => w.startsWith(stem) || w.startsWith(token));
  });
}

function matchesCategory(product) {
  if (state.category === 'all') return true;
  if (state.category === 'none') return !product.category_id;
  return String(product.category_id) === String(state.category);
}

function visibleProducts() {
  const list = state.products.filter((p) => matchesPrice(p.price) && matchesQuery(p) && matchesCategory(p));
  if (state.sort === 'price-asc') list.sort((a, b) => a.price - b.price);
  else if (state.sort === 'price-desc') list.sort((a, b) => b.price - a.price);
  else if (state.sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name, 'ru'));
  return list;
}

function cardTemplate(product) {
  const tags = (product.tags || []).map((t) => '<span class="tag">' + esc(t) + '</span>').join('');
  return `
  <article class="card" data-id="${esc(product.id)}">
    <div class="card__media">
      <img src="${esc(product.image)}" alt="${esc(product.name)}" loading="lazy" />
      <span class="card__badge">${esc(product.tag)}</span>
    </div>
    <div class="card__body">
      <h3 class="card__title">${esc(product.name)}</h3>
      <p class="card__text">${esc(product.short)}</p>
      <div class="card__tags">${tags}</div>
      <div class="card__foot">
        <span class="card__price">${money(product.price)}</span>
        <div class="card__actions">
          <button class="card__btn" data-open="${esc(product.id)}">Подробнее</button>
          <button class="card__btn card__btn--order" data-add="${esc(product.id)}">В корзину</button>
        </div>
      </div>
    </div>
  </article>`;
}

function render() {
  const list = visibleProducts();
  grid.innerHTML = list.map(cardTemplate).join('');
  empty.hidden = list.length > 0;
  grid.querySelectorAll('[data-open]').forEach((btn) => {
    btn.addEventListener('click', () => openModal(btn.dataset.open));
  });
  grid.querySelectorAll('[data-add]').forEach((btn) => {
    btn.addEventListener('click', () => addToCart(btn.dataset.add));
  });
}

function renderCatChips() {
  const box = $('#catChips');
  if (!box) return;
  if (!state.categories.length) {
    box.hidden = true;
    box.innerHTML = '';
    return;
  }
  const items = [{ id: 'all', name: 'Все' }].concat(state.categories.map((c) => ({ id: c.id, name: c.name })));
  if (state.products.some((p) => !p.category_id)) items.push({ id: 'none', name: 'Без категории' });
  box.innerHTML = items.map((c) => '<button class="chip' + (String(state.category) === String(c.id) ? ' is-active' : '') + '" data-cat="' + esc(c.id) + '">' + esc(c.name) + '</button>').join('');
  box.hidden = false;
  box.querySelectorAll('[data-cat]').forEach((chip) => {
    chip.addEventListener('click', () => {
      state.category = chip.dataset.cat;
      renderCatChips();
      render();
    });
  });
}

function reviewTemplate(review) {
  return `
  <article class="review">
    <span class="review__badge">Отзыв подтверждён</span>
    <p class="review__text">${esc(review.text)}</p>
    <div class="review__foot">
      <span class="review__author">${esc(review.author)}</span>
      <span class="review__meta">${esc(review.meta)} · 2ГИС</span>
    </div>
  </article>`;
}

function renderReviews() {
  const box = $('#reviewsGrid');
  if (!box) return;
  const list = REVIEWS.slice(0, state.reviewsShown);
  box.innerHTML = list.map(reviewTemplate).join('');
  const more = $('#reviewsMore');
  if (more) more.hidden = state.reviewsShown >= REVIEWS.length;
}

const modal = $('#modal');
const orderModal = $('#orderModal');
const cartModal = $('#cartModal');
const CART_KEY = 'diana_cart_v1';
let checkoutItems = [];
let checkoutFromCart = false;

try {
  const saved = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
  if (Array.isArray(saved)) {
    state.cart = saved.filter((line) => line && line.id != null && line.qty > 0).map((line) => ({ id: line.id, qty: Math.min(99, Math.max(1, Number(line.qty) || 1)) }));
  }
} catch (_) { state.cart = []; }
updateCartBadge();

function cartProducts() {
  return state.cart.map((line) => {
    const product = state.products.find((p) => String(p.id) === String(line.id));
    return product ? { product, qty: line.qty } : null;
  }).filter(Boolean);
}

function cartTotal() {
  return cartProducts().reduce((sum, line) => sum + line.product.price * line.qty, 0);
}

function saveCart() {
  try { localStorage.setItem(CART_KEY, JSON.stringify(state.cart)); } catch (_) { /* ignore */ }
  updateCartBadge();
}

function updateCartBadge() {
  const count = state.cart.reduce((sum, line) => sum + line.qty, 0);
  const badge = $('#cartCount');
  if (!badge) return;
  badge.textContent = String(count);
  badge.hidden = count === 0;
}

function addToCart(id, qty) {
  const product = state.products.find((p) => String(p.id) === String(id));
  if (!product) return;
  const line = state.cart.find((l) => String(l.id) === String(id));
  const add = Math.max(1, qty || 1);
  if (line) line.qty = Math.min(99, line.qty + add);
  else state.cart.push({ id: product.id, qty: Math.min(99, add) });
  saveCart();
  renderCart();
  openCart();
}

function setQty(id, qty) {
  const line = state.cart.find((l) => String(l.id) === String(id));
  if (!line) return;
  line.qty = Math.max(1, Math.min(99, qty));
  saveCart();
  renderCart();
}

function removeFromCart(id) {
  state.cart = state.cart.filter((l) => String(l.id) !== String(id));
  saveCart();
  renderCart();
}

function renderCart() {
  const box = $('#cartItems');
  if (!box) return;
  const lines = cartProducts();
  $('#cartEmpty').hidden = lines.length > 0;
  $('#cartCheckout').disabled = lines.length === 0;
  $('#cartTotal').textContent = money(cartTotal());
  box.innerHTML = lines.map((line) => `
    <div class="cart__row">
      <img src="${esc(line.product.image)}" alt="" />
      <div class="cart__info">
        <span class="cart__name">${esc(line.product.name)}</span>
        <span class="cart__price">${money(line.product.price)}</span>
      </div>
      <div class="cart__qty">
        <button type="button" data-dec="${esc(line.product.id)}" aria-label="Меньше">−</button>
        <span>${line.qty}</span>
        <button type="button" data-inc="${esc(line.product.id)}" aria-label="Больше">+</button>
      </div>
      <button class="cart__remove" type="button" data-remove="${esc(line.product.id)}" aria-label="Удалить">✕</button>
    </div>`).join('');
  box.querySelectorAll('[data-inc]').forEach((btn) => btn.addEventListener('click', () => {
    const line = state.cart.find((l) => String(l.id) === btn.dataset.inc);
    if (line) setQty(line.id, line.qty + 1);
  }));
  box.querySelectorAll('[data-dec]').forEach((btn) => btn.addEventListener('click', () => {
    const line = state.cart.find((l) => String(l.id) === btn.dataset.dec);
    if (line) setQty(line.id, line.qty - 1);
  }));
  box.querySelectorAll('[data-remove]').forEach((btn) => btn.addEventListener('click', () => removeFromCart(btn.dataset.remove)));
}

function openCart() {
  renderCart();
  cartModal.hidden = false;
  document.body.style.overflow = 'hidden';
  cartModal.querySelector('.modal__close').focus();
}

function closeCart() {
  cartModal.hidden = true;
  if (modal.hidden && orderModal.hidden) document.body.style.overflow = '';
}

cartModal.querySelectorAll('[data-close-cart]').forEach((el) => el.addEventListener('click', closeCart));
$('#cartBtn').addEventListener('click', openCart);

function openModal(id) {
  const product = state.products.find((p) => String(p.id) === String(id));
  if (!product) return;
  $('#modalImg').src = product.image || FALLBACK_IMAGE;
  $('#modalImg').alt = product.name;
  $('#modalTag').textContent = product.tag;
  $('#modalTitle').textContent = product.name;
  $('#modalPrice').textContent = money(product.price);
  $('#modalDesc').textContent = product.description;
  $('#modalWhats').href = orderLink(product);
  modal.dataset.product = product.id;
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  modal.querySelector('.modal__close').focus();
}

function closeModal() {
  modal.hidden = true;
  if (orderModal.hidden && cartModal.hidden) document.body.style.overflow = '';
}

modal.querySelectorAll('[data-close]').forEach((el) => el.addEventListener('click', closeModal));
$('#modalAdd').addEventListener('click', () => addToCart(modal.dataset.product, 1));

function checkoutText() {
  if (!checkoutItems.length) return '';
  if (checkoutItems.length === 1) {
    const line = checkoutItems[0];
    return 'Здравствуйте! Хочу заказать букет «' + line.product.name + '» × ' + line.qty + ' за ' + money(line.product.price * line.qty) + '.';
  }
  const lines = checkoutItems.map((line) => '• ' + line.product.name + ' × ' + line.qty + ' — ' + money(line.product.price * line.qty));
  const total = checkoutItems.reduce((sum, line) => sum + line.product.price * line.qty, 0);
  return 'Здравствуйте! Хочу заказать:\n' + lines.join('\n') + '\nИтого: ' + money(total);
}

function startCheckout(lines, fromCart) {
  const items = (lines || []).filter((line) => line && line.product && line.qty > 0);
  if (!items.length) return;
  checkoutItems = items.map((line) => ({ product: line.product, qty: line.qty }));
  checkoutFromCart = !!fromCart;
  const total = checkoutItems.reduce((sum, line) => sum + line.product.price * line.qty, 0);
  $('#orderTitle').textContent = checkoutItems.length === 1 ? 'Заказ «' + checkoutItems[0].product.name + '»' : 'Ваш заказ';
  $('#orderPrice').textContent = money(total);
  $('#orderForm').hidden = false;
  $('#orderSuccess').hidden = true;
  $('#orderError').hidden = true;
  $('#orderWhatsFallback').hidden = true;
  $('#orderForm').reset();
  closeModal();
  closeCart();
  orderModal.hidden = false;
  document.body.style.overflow = 'hidden';
  orderModal.querySelector('.modal__close').focus();
}

function closeOrder() {
  orderModal.hidden = true;
  if (modal.hidden && cartModal.hidden) document.body.style.overflow = '';
}

orderModal.querySelectorAll('[data-close-order]').forEach((el) => el.addEventListener('click', closeOrder));

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (!cartModal.hidden) closeCart();
  else if (!orderModal.hidden) closeOrder();
  else if (!modal.hidden) closeModal();
});

$('#cartCheckout').addEventListener('click', () => startCheckout(cartProducts(), true));

$('#orderForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!checkoutItems.length) return;
  const btn = $('#orderSubmit');
  const error = $('#orderError');
  error.hidden = true;
  const label = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Отправляем…';
  try {
    const res = await fetch('api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customer_name: $('#oName').value.trim(),
        phone: $('#oPhone').value.trim(),
        address: $('#oAddress').value.trim(),
        comment: $('#oComment').value.trim(),
        items: checkoutItems.map((line) => ({ product_id: line.product.id, qty: line.qty }))
      })
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error((data && data.error) || 'Не удалось отправить заказ');
    $('#orderNumber').textContent = data.order.number;
    $('#orderForm').hidden = true;
    $('#orderSuccess').hidden = false;
    if (checkoutFromCart) {
      state.cart = [];
      saveCart();
      renderCart();
    }
    checkoutItems = [];
    checkoutFromCart = false;
  } catch (err) {
    error.textContent = 'Онлайн-заказ сейчас недоступен. Напишите нам в WhatsApp — примем заказ вручную.';
    error.hidden = false;
    $('#orderWhatsFallback').href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(checkoutText());
    $('#orderWhatsFallback').hidden = false;
  } finally {
    btn.disabled = false;
    btn.textContent = label;
  }
});

$('#search').addEventListener('input', (e) => {
  state.query = e.target.value.trim().toLowerCase();
  render();
});

$('#priceChips').addEventListener('click', (e) => {
  const chip = e.target.closest('.chip');
  if (!chip) return;
  state.price = chip.dataset.price;
  $('#priceChips').querySelectorAll('.chip').forEach((c) => c.classList.toggle('is-active', c === chip));
  render();
});

$('#sort').addEventListener('change', (e) => {
  state.sort = e.target.value;
  render();
});

const burger = $('#burger');
const nav = $('#nav');
burger.addEventListener('click', () => {
  const open = burger.getAttribute('aria-expanded') === 'true';
  burger.setAttribute('aria-expanded', String(!open));
  nav.classList.toggle('is-open', !open);
});
nav.querySelectorAll('.nav__link').forEach((link) => {
  link.addEventListener('click', () => {
    burger.setAttribute('aria-expanded', 'false');
    nav.classList.remove('is-open');
  });
});

const header = $('.header');
const onScroll = () => header.classList.toggle('is-stuck', window.scrollY > 8);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

$('#year').textContent = String(new Date().getFullYear());

$('#reviewsMore').addEventListener('click', () => {
  state.reviewsShown += 6;
  renderReviews();
});

function shortText(text) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  const first = clean.split('\n')[0];
  return first.length > 150 ? first.slice(0, 147).trim() + '…' : first;
}

function fromApi(row, categories) {
  const category = categories.find((c) => String(c.id) === String(row.category_id));
  const description = String(row.description || '').trim();
  return {
    id: row.id,
    name: row.name,
    price: Number(row.price) || 0,
    image: row.image || FALLBACK_IMAGE,
    tag: category ? category.name : 'Букет',
    tags: [],
    short: shortText(description) || 'Свежий букет ручной работы.',
    description: description || 'Свежий букет ручной работы.',
    category_id: row.category_id || null,
    popular: !!row.popular
  };
}

async function loadCatalog() {
  try {
    const res = await fetch('api/catalog', { headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error('catalog');
    const data = await res.json();
    if (!data || !Array.isArray(data.products)) throw new Error('catalog');
    state.categories = Array.isArray(data.categories) ? data.categories : [];
    state.products = data.products.map((row) => fromApi(row, state.categories));
  } catch (_) {
    state.products = BUNDLED.slice();
    state.categories = [];
  }
  renderCatChips();
  render();
}

render();
renderReviews();
loadCatalog();