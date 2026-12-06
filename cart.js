const site = new URL('.', document.currentScript.src);
const models = [
  { id: '01', image: 'bag-1.webp' },
  { id: '02', image: 'IMG_8059.png' },
  { id: '03', image: 'IMG_8060.png' },
];
const price = 670;
const formatPrice = amount => new Intl.NumberFormat('ru-RU').format(amount) + ' ₽';
const quantities = new Map();

function readCart() {
  try {
    for (const { id } of models) {
      const quantity = Number(localStorage.getItem('dami-cart-' + id));
      quantities.set(id, Number.isSafeInteger(quantity) && quantity > 0 ? quantity : 0);
    }
  } catch {
    // Keep the current cart if browser storage is unavailable.
  }
}

function setQuantity(id, quantity) {
  quantities.set(id, quantity);
  try {
    localStorage.setItem('dami-cart-' + id, String(quantity));
  } catch {
    // Keep the current cart in memory.
  }
  renderCart();
}

const trigger = document.createElement('button');
trigger.type = 'button';
trigger.className = 'cart-trigger';
trigger.setAttribute('aria-label', 'Открыть корзину');
trigger.setAttribute('aria-haspopup', 'dialog');
trigger.innerHTML = '<svg aria-hidden="true" width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3h2l2.2 11.2a2 2 0 0 0 2 1.6h8.7a2 2 0 0 0 2-1.6L21 7H6"/><circle cx="10" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></svg><span class="cart-badge" aria-hidden="true" hidden></span>';
document.body.append(trigger);

const dialog = document.createElement('dialog');
dialog.className = 'cart-dialog';
dialog.setAttribute('aria-labelledby', 'cart-title');
dialog.innerHTML = `
  <div class="cart-heading">
    <h2 id="cart-title">Корзина</h2>
    <button class="cart-close" type="button" aria-label="Закрыть корзину">×</button>
  </div>
  <p class="cart-empty">Корзина пока пуста.</p>
  <ul class="cart-items" aria-label="Товары в корзине"></ul>
  <form class="cart-form" hidden>
    <p class="cart-total">Итого <strong></strong></p>
    <p class="preorder-note">Ожидаем к 20 декабря.</p>
    <label>ФИО <input name="name" autocomplete="name" required maxlength="120"></label>
    <label>Номер телефона <input name="phone" type="tel" autocomplete="tel" required maxlength="30"></label>
    <label>Город <input name="city" autocomplete="address-level2" required maxlength="100"></label>
    <button type="submit" class="primary product-buy">Оформить</button>
  </form>
  <p class="cart-message" role="status"></p>
`;
document.body.append(dialog);

const thanks = document.createElement('dialog');
thanks.className = 'cart-dialog thanks-dialog';
thanks.setAttribute('aria-labelledby', 'thanks-title');
thanks.innerHTML = `
  <button class="cart-close" type="button" aria-label="Закрыть окно">×</button>
  <h2 id="thanks-title">Благодарим вас за предзаказ!</h2>
  <p>Как только товар приедет к нам, мы сразу свяжемся с вами!</p>
`;
thanks.querySelector('button').addEventListener('click', () => thanks.close());
document.body.append(thanks);

const badge = trigger.querySelector('.cart-badge');
const list = dialog.querySelector('.cart-items');
const empty = dialog.querySelector('.cart-empty');
const form = dialog.querySelector('.cart-form');
const submit = form.querySelector('[type=submit]');
let sending = false;
const message = dialog.querySelector('.cart-message');
const total = dialog.querySelector('.cart-total strong');

function renderCart() {
  const count = [...quantities.values()].reduce((sum, quantity) => sum + quantity, 0);
  badge.hidden = count === 0;
  badge.textContent = count;
  trigger.setAttribute('aria-label', count ? 'Открыть корзину, товаров: ' + count : 'Открыть корзину');
  empty.hidden = count > 0;
  form.hidden = count === 0;
  total.textContent = formatPrice(count * price);
  list.replaceChildren();

  for (const { id, image } of models) {
    const quantity = quantities.get(id) || 0;
    if (!quantity) continue;

    const row = document.createElement('li');
    row.className = 'cart-row';
    const photo = document.createElement('img');
    photo.src = new URL('assets/' + image, site);
    photo.alt = '';
    const details = document.createElement('div');
    const link = document.createElement('a');
    link.href = new URL('catalog/' + id + '.html', site);
    link.textContent = 'Косметичка Dami ' + id;
    const subtotal = document.createElement('p');
    subtotal.textContent = quantity + ' шт. · ' + formatPrice(quantity * price);
    details.append(link, subtotal);

    const actions = document.createElement('div');
    actions.className = 'cart-actions';
    const controls = document.createElement('div');
    controls.className = 'cart-quantity';

    function quantityButton(symbol, label, nextQuantity, disabled = false) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = symbol;
      button.dataset.action = symbol;
      button.setAttribute('aria-label', label + ' Dami ' + id);
      button.disabled = disabled || sending;
      button.addEventListener('click', () => {
        setQuantity(id, nextQuantity);
        const replacement = [...list.querySelectorAll('button')].find(
          control => control.getAttribute('aria-label') === button.getAttribute('aria-label') && !control.disabled
        );
        (replacement || list.querySelector('button:enabled') || dialog.querySelector('.cart-close')).focus();
      });
      return button;
    }

    const amount = document.createElement('span');
    amount.textContent = quantity;
    controls.append(
      quantityButton('−', 'Уменьшить количество', quantity - 1, quantity <= 1),
      amount,
      quantityButton('+', 'Увеличить количество', quantity + 1)
    );
    actions.append(controls, quantityButton('×', 'Удалить косметичку', 0));
    row.append(photo, details, actions);
    list.append(row);
  }
}

function openCart() {
  if (!sending) message.textContent = '';
  renderCart();
  if (!dialog.open) dialog.showModal();
}

trigger.addEventListener('click', openCart);
dialog.querySelector('.cart-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const { left, right, top, bottom } = dialog.getBoundingClientRect();
  if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
});

const purchase = document.querySelector('[data-model]');
purchase?.addEventListener('click', () => {
  if (sending) return;
  const id = purchase.dataset.model;
  setQuantity(id, (quantities.get(id) || 0) + 1);
  openCart();
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (sending) return;
  const fields = new FormData(form);
  const name = fields.get('name').trim();
  const phone = fields.get('phone').trim();
  const city = fields.get('city').trim();
  if (!name || !city || !/^\+?[\d\s().-]+$/.test(phone) || !/^\d{7,15}$/.test(phone.replace(/\D/g, ''))) {
    message.textContent = 'Проверьте ФИО, город и номер телефона.';
    return;
  }

  const items = [...quantities].filter(([, quantity]) => quantity > 0).map(([id, quantity]) => ({ id, quantity, price }));
  if (!items.length) return;

  sending = true;
  submit.disabled = true;
  submit.textContent = 'Отправляем…';
  message.textContent = '';
  renderCart();

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);
  try {
    const response = await fetch('https://formsubmit.co/ajax/dvs2110@mail.ru', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        _subject: 'Новый предзаказ Dami',
        _template: 'table',
        'ФИО': name,
        'Телефон': phone,
        'Город': city,
        'Товары': items.map(({ id, quantity }) => 'Dami ' + id + ' × ' + quantity).join(', '),
        'Итого': formatPrice(items.reduce((sum, item) => sum + item.quantity * item.price, 0)),
      }),
      signal: controller.signal,
    });
    const result = await response.json();
    const status = String(result?.success).trim().toLowerCase();
    const activationPending = /(?:activate (?:your|the|this) form|activation (?:email|link)|form (?:is )?not (?:yet )?activated)/i.test(result?.message || '');

    if (activationPending) {
      message.textContent = 'Почтовый сервис просит подтвердить форму. Корзина сохранена.';
      return;
    }
    if (!response.ok || status === 'false') {
      message.textContent = 'Почтовый сервис вернул ошибку. Корзина сохранена.';
      return;
    }
    if (status !== 'true') throw new Error('Unrecognized submission response');

    form.reset();
    for (const { id } of items) setQuantity(id, 0);
    dialog.close();
    thanks.showModal();
  } catch {
    message.textContent = 'Сайт не получил подтверждение. Заявка могла поступить на почту. Для проверки свяжитесь с магазином: dvs2110@mail.ru.';
  } finally {
    clearTimeout(timeout);
    sending = false;
    submit.disabled = false;
    submit.textContent = 'Оформить';
    renderCart();
  }

});

window.addEventListener('pageshow', () => {
  readCart();
  renderCart();
});
readCart();
renderCart();
