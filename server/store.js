import crypto from 'node:crypto';
import { list, insert, update, remove, deleteImage } from './db.js';

const STATUSES = ['new', 'confirmed', 'cooking', 'delivering', 'done', 'cancelled'];

function text(value, max = 500) {
  return String(value == null ? '' : value).trim().slice(0, max);
}

function int(value, fallback = 0) {
  const n = parseInt(value, 10);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

function money(value) {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : 0;
}

function slugify(value) {
  const map = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya' };
  const base = String(value || '').toLowerCase().split('').map((ch) => (map[ch] !== undefined ? map[ch] : ch)).join('');
  return base.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'category';
}

function productPayload(input) {
  const name = text(input.name, 120);
  if (!name) throw new Error('Укажите название товара');
  const price = money(input.price);
  if (price <= 0) throw new Error('Укажите цену больше нуля');
  const categoryId = text(input.category_id, 64) || null;
  return {
    name,
    price,
    description: text(input.description, 4000),
    category_id: categoryId,
    image_path: text(input.image_path, 500),
    stock: int(input.stock, 0),
    published: input.published !== false && input.published !== 'false',
    popular: input.popular === true || input.popular === 'true'
  };
}

export async function publicCatalog() {
  const [categories, products] = await Promise.all([
    list('categories', { order: 'sort.asc' }),
    list('products', { eq: { published: true }, order: 'created_at.desc' })
  ]);
  const byCat = new Map();
  for (const p of products) {
    const key = p.category_id || '';
    if (!byCat.has(key)) byCat.set(key, []);
    byCat.get(key).push(p);
  }
  return {
    categories: categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug })),
    products: products.map((p) => ({
      id: p.id,
      name: p.name,
      price: Number(p.price),
      description: p.description,
      image: p.image_path,
      stock: p.stock,
      popular: p.popular,
      category_id: p.category_id
    }))
  };
}

export async function adminProducts() {
  const [products, categories] = await Promise.all([
    list('products', { order: 'created_at.desc' }),
    list('categories', { order: 'sort.asc' })
  ]);
  const names = new Map(categories.map((c) => [c.id, c.name]));
  return products.map((p) => Object.assign({}, p, { category_name: names.get(p.category_id) || '' }));
}

export async function createProduct(input) {
  const payload = productPayload(input);
  return insert('products', payload);
}

export async function updateProduct(id, input) {
  const payload = productPayload(Object.assign({ image_path: '' }, input));
  const existing = (await list('products', { eq: { id } }))[0];
  if (!existing) throw new Error('Товар не найден');
  if (!payload.image_path) payload.image_path = existing.image_path;
  return update('products', id, payload);
}

export async function deleteProduct(id) {
  const existing = (await list('products', { eq: { id } }))[0];
  if (!existing) throw new Error('Товар не найден');
  await deleteImage(existing.image_path);
  return remove('products', id);
}

export async function adminCategories() {
  const [categories, products] = await Promise.all([
    list('categories', { order: 'sort.asc' }),
    list('products')
  ]);
  const counts = new Map();
  for (const p of products) counts.set(p.category_id || '', (counts.get(p.category_id || '') || 0) + 1);
  return categories.map((c) => Object.assign({}, c, { product_count: counts.get(c.id) || 0 }));
}

export async function createCategory(input) {
  const name = text(input.name, 120);
  if (!name) throw new Error('Укажите название категории');
  let slug = slugify(input.slug || name);
  const existing = await list('categories');
  if (existing.some((c) => c.slug === slug)) slug = slug + '-' + crypto.randomBytes(3).toString('hex');
  return insert('categories', { name, slug, sort: int(input.sort, existing.length) });
}

export async function updateCategory(id, input) {
  const existing = (await list('categories', { eq: { id } }))[0];
  if (!existing) throw new Error('Категория не найдена');
  const name = text(input.name, 120) || existing.name;
  const slug = slugify(input.slug || name);
  return update('categories', id, { name, slug: slug === existing.slug ? existing.slug : slug, sort: int(input.sort, existing.sort) });
}

export async function deleteCategory(id) {
  const existing = (await list('categories', { eq: { id } }))[0];
  if (!existing) throw new Error('Категория не найдена');
  const products = await list('products', { eq: { category_id: id } });
  for (const p of products) await update('products', p.id, { category_id: null });
  return remove('categories', id);
}

function orderNumber() {
  const d = new Date();
  const stamp = d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
  return 'DB-' + stamp + '-' + crypto.randomInt(1000, 9999);
}

export async function createOrder(input) {
  const name = text(input.customer_name, 120);
  const phone = text(input.phone, 32);
  const address = text(input.address, 300);
  const comment = text(input.comment, 1000);
  if (name.length < 2) throw new Error('Укажите имя покупателя');
  if (!/^[+\d][\d\s\-()]{6,20}$/.test(phone)) throw new Error('Укажите корректный номер телефона');
  const items = Array.isArray(input.items) ? input.items.slice(0, 50) : [];
  if (!items.length) throw new Error('Корзина пуста');
  const ids = items.map((i) => text(i.product_id, 64)).filter(Boolean);
  const products = await list('products');
  const byId = new Map(products.map((p) => [String(p.id), p]));
  const lines = [];
  let total = 0;
  for (const item of items) {
    const product = byId.get(String(item.product_id));
    if (!product || !product.published) throw new Error('Товар больше недоступен');
    const qty = Math.max(1, Math.min(99, int(item.qty, 1)));
    const price = Number(product.price);
    total += price * qty;
    lines.push({ product_id: product.id, name: product.name, price, qty });
  }
  const order = await insert('orders', {
    number: orderNumber(),
    customer_name: name,
    phone,
    address,
    comment,
    total: Math.round(total * 100) / 100,
    status: 'new'
  });
  for (const line of lines) {
    await insert('order_items', Object.assign({ order_id: order.id }, line));
  }
  return { number: order.number, total: order.total };
}

export async function adminOrders() {
  const [orders, items] = await Promise.all([
    list('orders', { order: 'created_at.desc' }),
    list('order_items')
  ]);
  const byOrder = new Map();
  for (const it of items) {
    if (!byOrder.has(it.order_id)) byOrder.set(it.order_id, []);
    byOrder.get(it.order_id).push({ name: it.name, price: Number(it.price), qty: it.qty });
  }
  return orders.map((o) => Object.assign({}, o, { items: byOrder.get(o.id) || [] }));
}

export async function setOrderStatus(id, status) {
  if (STATUSES.indexOf(status) < 0) throw new Error('Неизвестный статус заказа');
  const existing = (await list('orders', { eq: { id } }))[0];
  if (!existing) throw new Error('Заказ не найден');
  return update('orders', id, { status });
}

export async function stats() {
  const [products, orders] = await Promise.all([list('products'), list('orders')]);
  return {
    products: products.length,
    published: products.filter((p) => p.published).length,
    hidden: products.filter((p) => !p.published).length,
    orders: orders.length,
    newOrders: orders.filter((o) => o.status === 'new').length
  };
}

export { STATUSES };