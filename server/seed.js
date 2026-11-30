import { list, insert, getSetting, setSetting } from './db.js';

const PRODUCTS = [
  {
    name: 'Белое утро',
    price: 12000,
    image_path: 'assets/flowers/flower_1769088803_69722723cc9da.jpg',
    description: 'Нежный букет из пышных белых хризантем и с ветками рускуса, собранный с акцентом на чистоту и свежесть.\nИдеален для признания, благодарности или просто «без повода» — когда хочется подарить светлое настроение.\n\nНе кричит, а трогает. Подойдёт для мамы, подруги, коллеги. Красиво смотрится в руках и на фото.',
    category: 'Букеты'
  },
  {
    name: 'Солнечный шёпот',
    price: 12000,
    image_path: 'assets/flowers/flower_1769088844_6972274c2d4b7.jpg',
    description: 'Букет из нежных жёлтых кустовых роз с облаком гипсофилы. Лёгкий, воздушный, очень тёплый по настроению.\nОн про заботу, поддержку и мягкую радость — когда не нужно громких слов.\n\nНежный и романтичный. Идеален для свидания, благодарности, комплимента. Очень красиво смотрится на фото.',
    category: 'Букеты'
  },
  {
    name: 'Сладкий акцент',
    price: 15000,
    image_path: 'assets/flowers/flower_1769088868_69722764c957b.jpg',
    description: 'Яркая композиция в стильной коробке с жёлтой розой, хризантемами и декоративной ваксой.\nТот самый букет, который сразу поднимает настроение.\n\nКонтрастный и запоминающийся. Отличный вариант для дня рождения или сюрприза — когда хочется сказать: «ты особенная».',
    category: 'Композиции в коробке'
  },
  {
    name: 'Красный акцент',
    price: 15000,
    image_path: 'assets/flowers/flower_1769088727_697226d736fe9.jpg',
    description: 'Яркая композиция в стильной красной коробке с пышной французской розой, хризантемой и ветками лимонеума и контрастными деталями.\nБукет-эмоция. Про страсть, внимание и «я выбрал именно тебя».\n\nЭффектный и заметный. Для признания, дня рождения, сюрприза — когда хочется вау-эффекта.',
    category: 'Композиции в коробке'
  },
  {
    name: 'Нежность в цвете',
    price: 12000,
    image_path: 'assets/flowers/flower_1769089168_6972289087437.jpg',
    description: 'Утончённая композиция в мятной коробке с белыми хризантемами и французской розой лавандовыми акцентами.\nОчень спокойный, воздушный, с ощущением заботы и тепла.\n\nНежный и гармоничный. Подойдёт для романтичного подарка или важного момента. Любят за элегантность и мягкие оттенки.',
    category: 'Композиции в коробке'
  }
];

export async function seedLocal() {
  if (await getSetting('seeded_local')) return;
  if ((await list('products')).length) {
    await setSetting('seeded_local', '1');
    return;
  }
  const byName = new Map();
  for (const name of ['Букеты', 'Композиции в коробке']) {
    const created = await insert('categories', { name, slug: name === 'Букеты' ? 'bouquets' : 'boxes', sort: byName.size });
    byName.set(name, created.id);
  }
  for (const item of PRODUCTS) {
    await insert('products', {
      name: item.name,
      price: item.price,
      description: item.description,
      image_path: item.image_path,
      category_id: byName.get(item.category) || null,
      stock: 0,
      published: true,
      popular: false
    });
  }
  await setSetting('seeded_local', '1');
  console.log('Local demo catalog seeded (5 products)');
}