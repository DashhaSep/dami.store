const items = [
  { image: 'watch', name: 'Часы' },
  { image: 'lighter', name: 'Зажигалка' },
  { image: 'balm', name: 'Бальзам для губ' },
  { image: 'clip', name: 'Заколка' },
];

const play = document.querySelector('#play');

for (const { image, name } of items) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'item ' + image;
  button.setAttribute('aria-label', name);
  button.setAttribute('aria-pressed', 'false');

  const picture = document.createElement('img');
  picture.src = 'assets/' + image + '.webp';
  picture.alt = '';
  picture.draggable = false;
  button.append(picture);

  button.addEventListener('click', () => {
    const packed = button.getAttribute('aria-pressed') === 'true';
    button.setAttribute('aria-pressed', String(!packed));
  });
  play.append(button);
}
