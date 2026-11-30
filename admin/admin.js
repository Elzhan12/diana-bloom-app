const state = { view: 'home', products: [], categories: [], orders: [], stats: null, driver: 'local', editing: null, orderFilter: 'all', orderQuery: '' };

const $ = (sel) => document.querySelector(sel);
const content = $('#content');
const toasts = $('#toasts');

function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function money(value) {
  return Number(value || 0).toLocaleString('ru-RU') + ' ₸';
}

function toast(message, kind) {
  const el = document.createElement('div');
  el.className = 'toast' + (kind ? ' toast--' + kind : '');
  el.textContent = message;
  toasts.appendChild(el);
  setTimeout(() => el.remove(), 3600);
}

async function api(path, options) {
  const opts = Object.assign({ headers: {} }, options || {});
  if (opts.body && typeof opts.body !== 'string') {
    opts.headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(opts.body);
  }
  const res = await fetch(path, opts);
  let data = null;
  try { data = await res.json(); } catch (_) { data = null; }
  if (!res.ok) {
    if (res.status === 401) {
      showLogin();
    }
    throw new Error((data && data.error) || 'Ошибка запроса');
  }
  return data;
}

function confirmDialog(text) {
  return new Promise((resolve) => {
    const modal = $('#confirm');
    $('#confirmText').textContent = text;
    modal.hidden = false;
    const close = (value) => {
      modal.hidden = true;
      $('#confirmOk').onclick = null;
      modal.querySelectorAll('[data-cancel]').forEach((b) => (b.onclick = null));
      resolve(value);
    };
    $('#confirmOk').onclick = () => close(true);
    modal.querySelectorAll('[data-cancel]').forEach((b) => (b.onclick = () => close(false)));
  });
}

function setLoading(btn, loading, label) {
  if (!btn) return;
  if (loading) {
    btn.dataset.label = btn.textContent;
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> ' + (label || 'Сохраняем…');
  } else {
    btn.disabled = false;
    btn.textContent = btn.dataset.label || btn.textContent;
  }
}

/* ---------- Auth ---------- */
function showLogin() {
  $('#app').hidden = true;
  $('#login').hidden = false;
  setTimeout(() => $('#password').focus(), 60);
}

function showApp() {
  $('#login').hidden = true;
  $('#app').hidden = false;
  navigate('home');
}

$('#eye').addEventListener('click', () => {
  const input = $('#password');
  const show = input.type === 'password';
  input.type = show ? 'text' : 'password';
  $('#eye').setAttribute('aria-label', show ? 'Скрыть пароль' : 'Показать пароль');
  input.focus();
});

$('#loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = $('#loginBtn');
  const error = $('#loginError');
  error.hidden = true;
  setLoading(btn, true, 'Входим…');
  try {
    await api('/api/admin/login', { method: 'POST', body: { password: $('#password').value } });
    $('#password').value = '';
    toast('Добро пожаловать', 'ok');
    await boot();
  } catch (err) {
    error.textContent = err.message;
    error.hidden = false;
  } finally {
    setLoading(btn, false);
  }
});

$('#logout').addEventListener('click', async () => {
  try { await api('/api/admin/logout', { method: 'POST' }); } catch (_) { /* ignore */ }
  state.products = [];
  state.categories = [];
  state.orders = [];
  showLogin();
  toast('Вы вышли из аккаунта');
});

/* ---------- Navigation ---------- */
const TITLES = { home: 'Главная', products: 'Товары', 'product-new': 'Добавить товар', categories: 'Категории', orders: 'Заказы', settings: 'Настройки' };

function navigate(view) {
  state.view = view;
  if (view === 'product-new') state.editing = null;
  $$('.nav__item').forEach((b) => b.classList.toggle('is-active', b.dataset.view === view || (view === 'product-edit' && b.dataset.view === 'products')));
  $('#viewTitle').textContent = view === 'product-edit' ? 'Редактирование товара' : (TITLES[view] || 'Главная');
  $('#sidebar').classList.remove('is-open');
  render();
}

function $$(sel) {
  return Array.from(document.querySelectorAll(sel));
}

$$('.nav__item').forEach((btn) => btn.addEventListener('click', () => navigate(btn.dataset.view)));
$('#navOpen').addEventListener('click', () => $('#sidebar').classList.add('is-open'));
$('#navClose').addEventListener('click', () => $('#sidebar').classList.remove('is-open'));

/* ---------- Render ---------- */
async function render() {
  if (state.view === 'home') return renderHome();
  if (state.view === 'products') return renderProducts();
  if (state.view === 'product-new' || state.view === 'product-edit') return renderProductForm();
  if (state.view === 'categories') return renderCategories();
  if (state.view === 'orders') return renderOrders();
  if (state.view === 'settings') return renderSettings();
}

function renderHome() {
  const s = state.stats || { products: 0, published: 0, hidden: 0, orders: 0, newOrders: 0 };
  content.innerHTML = `
  <div class="stats">
    <div class="stat"><span class="stat__label">Всего товаров</span><span class="stat__value">${s.products}</span><span class="stat__hint">в каталоге</span></div>
    <div class="stat stat--sage"><span class="stat__label">Опубликовано</span><span class="stat__value">${s.published}</span><span class="stat__hint">видны покупателям</span></div>
    <div class="stat"><span class="stat__label">Скрыто</span><span class="stat__value">${s.hidden}</span><span class="stat__hint">не показываются</span></div>
    <div class="stat stat--rose"><span class="stat__label">Заказы</span><span class="stat__value">${s.orders}</span><span class="stat__hint">всего</span></div>
    <div class="stat stat--rose"><span class="stat__label">Новые заказы</span><span class="stat__value">${s.newOrders}</span><span class="stat__hint">ждут обработки</span></div>
  </div>
  <div class="section">
    <div class="panel">
      <div class="section__head">
        <div>
          <h2 class="section__title">Быстрые действия</h2>
          <p class="section__lead">Управление магазином в одном месте</p>
        </div>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <button class="btn btn--primary" data-go="product-new">Добавить товар</button>
        <button class="btn btn--ghost" data-go="products">Товары</button>
        <button class="btn btn--ghost" data-go="categories">Категории</button>
        <button class="btn btn--ghost" data-go="orders">Заказы${s.newOrders ? ' (' + s.newOrders + ')' : ''}</button>
      </div>
    </div>
  </div>`;
  $$('[data-go]').forEach((b) => b.addEventListener('click', () => navigate(b.dataset.go)));
}

function statusBadge(product) {
  if (!product.published) return '<span class="badge badge--off">Скрыт</span>';
  return '<span class="badge badge--ok">Опубликован</span>';
}

function renderProducts() {
  const rows = state.products.map((p) => `
    <tr>
      <td>
        <div class="cell-product">
          ${p.image_path ? `<img src="${esc(p.image_path)}" alt="" />` : '<img alt="" />'}
          <span><b>${esc(p.name)}</b><small>${esc(p.category_name || 'Без категории')}</small></span>
        </div>
      </td>
      <td>${money(p.price)}</td>
      <td>${p.stock}</td>
      <td>${statusBadge(p)}</td>
      <td>${p.popular ? '<span class="badge badge--popular">Популярный</span>' : '—'}</td>
      <td>
        <div class="row-actions">
          <button class="icon-btn" data-edit="${p.id}" title="Редактировать">✎</button>
          <button class="icon-btn icon-btn--danger" data-del="${p.id}" title="Удалить">✕</button>
        </div>
      </td>
    </tr>`).join('');

  content.innerHTML = `
  <div class="panel">
    <div class="section__head">
      <div>
        <h2 class="section__title">Каталог</h2>
        <p class="section__lead">Товары, цены, фотографии и статусы публикации</p>
      </div>
      <button class="btn btn--primary" data-go="product-new">Добавить товар</button>
    </div>
    ${state.products.length ? `<div class="table-wrap"><table>
      <thead><tr><th>Товар</th><th>Цена</th><th>Склад</th><th>Статус</th><th>Популярный</th><th></th></tr></thead>
      <tbody>${rows}</tbody>
    </table></div>` : '<div class="empty">Товаров пока нет — добавьте первый.</div>'}
  </div>`;

  $$('[data-go]').forEach((b) => b.addEventListener('click', () => navigate(b.dataset.go)));
  $$('[data-edit]').forEach((b) => b.addEventListener('click', () => {
    state.editing = state.products.find((p) => p.id === b.dataset.edit);
    navigate('product-edit');
  }));
  $$('[data-del]').forEach((b) => b.addEventListener('click', async () => {
    if (!(await confirmDialog('Удалить товар без возможности восстановления?'))) return;
    try {
      await api('/api/admin/products/' + b.dataset.del, { method: 'DELETE' });
      toast('Товар удалён', 'ok');
      await refreshAll();
      renderProducts();
    } catch (err) { toast(err.message, 'error'); }
  }));
}

function categoryOptions(selected) {
  return '<option value="">Без категории</option>' + state.categories.map((c) => `<option value="${c.id}" ${c.id === selected ? 'selected' : ''}>${esc(c.name)}</option>`).join('');
}

function renderProductForm() {
  const p = state.editing || { name: '', price: '', description: '', category_id: '', stock: 0, published: true, popular: false, image_path: '' };
  content.innerHTML = `
  <div class="panel">
    <form class="form" id="productForm">
      <div class="form__row form__row--full">
        <label class="form__label" for="fName">Название цветка</label>
        <input class="form__input" id="fName" value="${esc(p.name)}" placeholder="Например, Белое утро" required />
      </div>
      <div class="form__row">
        <label class="form__label" for="fPrice">Цена в тенге</label>
        <input class="form__input" id="fPrice" type="number" min="1" step="100" value="${p.price}" placeholder="12000" required />
      </div>
      <div class="form__row">
        <label class="form__label" for="fStock">Количество на складе</label>
        <input class="form__input" id="fStock" type="number" min="0" step="1" value="${p.stock}" />
      </div>
      <div class="form__row form__row--full">
        <label class="form__label" for="fDesc">Описание</label>
        <textarea class="form__textarea" id="fDesc" placeholder="Состав, настроение, повод">${esc(p.description)}</textarea>
      </div>
      <div class="form__row">
        <label class="form__label" for="fCat">Категория</label>
        <select class="form__select" id="fCat">${categoryOptions(p.category_id)}</select>
      </div>
      <div class="form__row">
        <label class="form__label" for="fImage">Фотография товара</label>
        <div class="upload">
          <div class="upload__preview" id="preview">
            ${p.image_path ? `<img src="${esc(p.image_path)}" alt="" />` : 'Нет фото'}
          </div>
          <div class="upload__body">
            <input class="form__input" type="file" id="fImage" accept="image/jpeg,image/png,image/webp" />
            <span class="upload__name" id="fileName">${p.image_path ? 'Текущее фото' : 'JPG, PNG или WEBP до 5 МБ'}</span>
            <span class="form__hint">Фото появится в каталоге сразу после сохранения.</span>
          </div>
        </div>
      </div>
      <div class="form__row form__row--full">
        <label class="check"><input type="checkbox" id="fPublished" ${p.published ? 'checked' : ''} /> Публиковать товар (виден покупателям)</label>
      </div>
      <div class="form__row form__row--full">
        <label class="check"><input type="checkbox" id="fPopular" ${p.popular ? 'checked' : ''} /> Популярный товар</label>
      </div>
      <div class="form__actions">
        <button class="btn btn--ghost" type="button" data-cancel>Отмена</button>
        <button class="btn btn--primary" type="submit" id="saveBtn">Сохранить</button>
      </div>
    </form>
  </div>`;

  $('#fImage').addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    $('#fileName').textContent = file.name;
    const reader = new FileReader();
    reader.onload = () => { $('#preview').innerHTML = `<img src="${reader.result}" alt="" />`; };
    reader.readAsDataURL(file);
  });

  $$('[data-cancel]').forEach((b) => b.addEventListener('click', () => navigate('products')));

  $('#productForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('#saveBtn');
    setLoading(btn, true);
    try {
      const file = $('#fImage').files && $('#fImage').files[0];
      let imagePath = p.image_path || '';
      if (file) {
        const body = new FormData();
        body.append('file', file);
        const res = await fetch('/api/admin/products/' + (state.editing ? state.editing.id : 'new') + '/image', { method: 'POST', body });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Не удалось загрузить фото');
        imagePath = data.url;
      }
      const payload = {
        name: $('#fName').value,
        price: $('#fPrice').value,
        description: $('#fDesc').value,
        category_id: $('#fCat').value || null,
        stock: $('#fStock').value,
        published: $('#fPublished').checked,
        popular: $('#fPopular').checked,
        image_path: imagePath
      };
      if (state.editing) {
        await api('/api/admin/products/' + state.editing.id, { method: 'PUT', body: payload });
        toast('Товар обновлён', 'ok');
      } else {
        await api('/api/admin/products', { method: 'POST', body: payload });
        toast('Товар добавлен', 'ok');
      }
      await refreshAll();
      navigate('products');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(btn, false);
    }
  });
}

function renderCategories() {
  const rows = state.categories.map((c) => `
    <tr>
      <td><b>${esc(c.name)}</b><br /><span class="form__hint">${esc(c.slug)}</span></td>
      <td>${c.product_count}</td>
      <td>
        <div class="row-actions">
          <button class="icon-btn" data-edit-cat="${c.id}" title="Редактировать">✎</button>
          <button class="icon-btn icon-btn--danger" data-del-cat="${c.id}" title="Удалить">✕</button>
        </div>
      </td>
    </tr>`).join('');

  content.innerHTML = `
  <div class="panel">
    <div class="section__head">
      <div>
        <h2 class="section__title">Категории</h2>
        <p class="section__lead">Категории автоматически появляются в каталоге на сайте</p>
      </div>
    </div>
    <form class="form" id="catForm" style="margin-bottom:22px">
      <div class="form__row">
        <label class="form__label" for="cName">Название категории</label>
        <input class="form__input" id="cName" placeholder="Например, Букеты" required />
      </div>
      <div class="form__row">
        <label class="form__label" for="cSort">Порядок</label>
        <input class="form__input" id="cSort" type="number" min="0" value="${state.categories.length}" />
      </div>
      <div class="form__actions">
        <button class="btn btn--ghost" type="button" id="catCancel" hidden>Отмена</button>
        <button class="btn btn--primary" type="submit" id="catSave">Создать категорию</button>
      </div>
    </form>
    ${state.categories.length ? `<div class="table-wrap"><table>
      <thead><tr><th>Категория</th><th>Товаров</th><th></th></tr></thead>
      <tbody>${rows}</tbody>
    </table></div>` : '<div class="empty">Категорий пока нет.</div>'}
  </div>`;

  let editingId = null;
  const reset = () => {
    editingId = null;
    $('#cName').value = '';
    $('#cSort').value = state.categories.length;
    $('#catSave').textContent = 'Создать категорию';
    $('#catCancel').hidden = true;
  };

  $('#catCancel').addEventListener('click', reset);

  $$('[data-edit-cat]').forEach((b) => b.addEventListener('click', () => {
    const cat = state.categories.find((c) => c.id === b.dataset.editCat);
    editingId = cat.id;
    $('#cName').value = cat.name;
    $('#cSort').value = cat.sort;
    $('#catSave').textContent = 'Сохранить';
    $('#catCancel').hidden = false;
    $('#cName').focus();
  }));

  $$('[data-del-cat]').forEach((b) => b.addEventListener('click', async () => {
    if (!(await confirmDialog('Удалить категорию? Товары останутся, но без категории.'))) return;
    try {
      await api('/api/admin/categories/' + b.dataset.delCat, { method: 'DELETE' });
      toast('Категория удалена', 'ok');
      await refreshAll();
      renderCategories();
    } catch (err) { toast(err.message, 'error'); }
  }));

  $('#catForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('#catSave');
    setLoading(btn, true, 'Сохраняем…');
    try {
      const body = { name: $('#cName').value, sort: $('#cSort').value };
      if (editingId) {
        await api('/api/admin/categories/' + editingId, { method: 'PUT', body });
        toast('Категория обновлена', 'ok');
      } else {
        await api('/api/admin/categories', { method: 'POST', body });
        toast('Категория создана', 'ok');
      }
      await refreshAll();
      renderCategories();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(btn, false);
    }
  });
}

const ORDER_STATUS = {
  new: 'Новый',
  confirmed: 'Подтверждён',
  cooking: 'Готовится',
  delivering: 'Передан в доставку',
  done: 'Выполнен',
  cancelled: 'Отменён'
};

function renderOrders() {
  const query = state.orderQuery.toLowerCase();
  const list = state.orders.filter((o) => {
    if (state.orderFilter !== 'all' && o.status !== state.orderFilter) return false;
    if (!query) return true;
    return (o.number + ' ' + o.customer_name + ' ' + o.phone).toLowerCase().includes(query);
  });

  const rows = list.map((o) => `
    <tr>
      <td><b>${esc(o.number)}</b><br /><span class="form__hint">${new Date(o.created_at).toLocaleString('ru-RU')}</span></td>
      <td>${esc(o.customer_name)}<br /><span class="form__hint">${esc(o.phone)}</span></td>
      <td>
        <div class="order-items">
          ${o.items.map((i) => `<span><b>${esc(i.name)}</b> × ${i.qty} — ${money(i.price * i.qty)}</span>`).join('')}
        </div>
        ${o.address ? `<div class="form__hint" style="margin-top:6px">Адрес: ${esc(o.address)}</div>` : ''}
      </td>
      <td><b>${money(o.total)}</b></td>
      <td>
        <select class="status-select" data-status="${o.id}">
          ${Object.entries(ORDER_STATUS).map(([key, label]) => `<option value="${key}" ${o.status === key ? 'selected' : ''}>${label}</option>`).join('')}
        </select>
      </td>
    </tr>`).join('');

  content.innerHTML = `
  <div class="panel">
    <div class="section__head">
      <div>
        <h2 class="section__title">Заказы</h2>
        <p class="section__lead">Новые, подтверждённые, доставка и выполненные</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <input class="form__input" id="orderSearch" placeholder="Номер, имя, телефон" value="${esc(state.orderQuery)}" />
      </div>
    </div>
    <div class="toolbar">
      <button class="chip ${state.orderFilter === 'all' ? 'is-active' : ''}" data-filter="all">Все</button>
      ${Object.entries(ORDER_STATUS).map(([key, label]) => `<button class="chip ${state.orderFilter === key ? 'is-active' : ''}" data-filter="${key}">${label}</button>`).join('')}
    </div>
    ${list.length ? `<div class="table-wrap"><table>
      <thead><tr><th>Заказ</th><th>Покупатель</th><th>Состав</th><th>Сумма</th><th>Статус</th></tr></thead>
      <tbody>${rows}</tbody>
    </table></div>` : '<div class="empty">Заказов нет.</div>'}
  </div>`;

  $$('[data-filter]').forEach((b) => b.addEventListener('click', () => {
    state.orderFilter = b.dataset.filter;
    renderOrders();
  }));

  $('#orderSearch').addEventListener('input', (e) => {
    state.orderQuery = e.target.value;
    const pos = e.target.selectionStart;
    renderOrders();
    const input = $('#orderSearch');
    input.focus();
    input.setSelectionRange(pos, pos);
  });

  $$('[data-status]').forEach((sel) => sel.addEventListener('change', async () => {
    try {
      await api('/api/admin/orders/' + sel.dataset.status, { method: 'PATCH', body: { status: sel.value } });
      toast('Статус заказа обновлён', 'ok');
      await refreshAll();
      renderOrders();
    } catch (err) { toast(err.message, 'error'); }
  }));
}

function renderSettings() {
  content.innerHTML = `
  <div class="panel" style="max-width:560px">
    <div class="section__head">
      <div>
        <h2 class="section__title">Смена пароля</h2>
        <p class="section__lead">После смены пароля все сессии завершатся</p>
      </div>
    </div>
    <form class="form" id="passForm">
      <div class="form__row form__row--full">
        <label class="form__label" for="curPass">Текущий пароль</label>
        <input class="form__input" id="curPass" type="password" required />
      </div>
      <div class="form__row form__row--full">
        <label class="form__label" for="newPass">Новый пароль (не короче 6 символов)</label>
        <input class="form__input" id="newPass" type="password" minlength="6" required />
      </div>
      <div class="form__row form__row--full">
        <label class="form__label" for="newPass2">Повторите новый пароль</label>
        <input class="form__input" id="newPass2" type="password" minlength="6" required />
      </div>
      <div class="form__actions">
        <button class="btn btn--primary" type="submit" id="passBtn">Сохранить пароль</button>
      </div>
    </form>
  </div>
  <div class="panel" style="max-width:560px">
    <h2 class="section__title" style="margin-bottom:10px">Система</h2>
    <p class="section__lead">База данных: <b>${state.driver === 'supabase' ? 'Supabase' : 'локальная (только для разработки)'}</b></p>
    <p class="section__lead" style="margin-top:6px">Заказы: <b>${state.stats ? state.stats.orders : 0}</b> · Товары: <b>${state.stats ? state.stats.products : 0}</b></p>
  </div>`;

  $('#passForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    if ($('#newPass').value !== $('#newPass2').value) {
      toast('Новые пароли не совпадают', 'error');
      return;
    }
    const btn = $('#passBtn');
    setLoading(btn, true);
    try {
      await api('/api/admin/settings', { method: 'PUT', body: { currentPassword: $('#curPass').value, newPassword: $('#newPass').value } });
      toast('Пароль изменён, войдите снова', 'ok');
      showLogin();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(btn, false);
    }
  });
}

/* ---------- Data ---------- */
async function refreshAll() {
  const [products, categories, orders, stats, session] = await Promise.all([
    api('/api/admin/products'),
    api('/api/admin/categories'),
    api('/api/admin/orders'),
    api('/api/admin/stats'),
    api('/api/admin/session')
  ]);
  state.products = products;
  state.categories = categories;
  state.orders = orders;
  state.stats = stats;
  state.driver = session.driver || 'local';
  $('#driverLabel').textContent = state.driver === 'supabase' ? 'Supabase подключён' : 'Локальная база';
  $('#driverDot').classList.toggle('is-local', state.driver !== 'supabase');
}

async function boot() {
  try {
    const session = await api('/api/admin/session');
    if (!session.authenticated) {
      showLogin();
      return;
    }
    state.driver = session.driver || 'local';
    await refreshAll();
    showApp();
  } catch (_) {
    showLogin();
  }
}

boot();