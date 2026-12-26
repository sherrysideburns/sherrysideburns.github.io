// Voorbeeld op de pagina van TrackpadTool: een nagetekend scherm dat op vegen reageert.
{
  const demo = document.getElementById('demo');
  const screen = demo.querySelector('.screen'), said = demo.querySelector('.said');
  const tips = demo.querySelector('.tips'), pad = demo.querySelector('.pad');
  const switcher = demo.querySelector('.switch');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Plek op het scherm in procenten: links, boven, breedte, hoogte.
  const wins = [
    { name: 'Notities', color: '#d99400', home: [9, 13, 46, 52] },
    { name: 'Agenda', color: '#d2413a', home: [40, 25, 50, 54] },
    { name: 'Browser', color: '#1d55c0', home: [22, 19, 54, 58] },
  ];
  for (const w of wins) {
    w.el = document.createElement('div');
    w.el.className = 'win';
    w.el.innerHTML = `<b style="background:${w.color}">${w.name}</b><span></span><span></span><span></span>`;
    screen.append(w.el);
    screen.querySelector('.dock').insertAdjacentHTML('beforeend', `<i style="background:${w.color}"></i>`);
  }
  let combo = 'power', order, hidden, timer;

  const draw = () => {
    wins.forEach(w => {
      const [l, t, b, h] = w.at;
      Object.assign(w.el.style, { left: l + '%', top: t + '%', width: b + '%', height: h + '%', zIndex: order.indexOf(w) + 1 });
      w.el.classList.toggle('gone', w.min);
      w.el.classList.toggle('hid', hidden);
    });
  };
  const reset = () => {
    order = [...wins];
    hidden = false;
    wins.forEach(w => { w.at = w.home; w.min = false; });
  };
  const front = () => order.findLast(w => !w.min);

  const act = {
    power(dir) {
      let w = front();
      if (!w) { reset(); w = front(); }
      if (dir === 'left') { w.at = [1, 7, 48.5, 78]; return `${w.name} staat op de linkerhelft.`; }
      if (dir === 'right') { w.at = [50.5, 7, 48.5, 78]; return `${w.name} staat op de rechterhelft.`; }
      if (dir === 'up') {
        const big = w.at[2] > 90;
        w.at = big ? w.home : [1, 7, 98, 78];
        return big ? `${w.name} is weer zo groot als eerst.` : `${w.name} vult het scherm. Nog een keer omhoog zet het terug.`;
      }
      w.min = true;
      return `${w.name} is geminimaliseerd naar het Dock.`;
    },
    windows(dir) {
      if (dir === 'down') { hidden = true; return 'Alle apps zijn verborgen. Veeg omhoog om ze terug te halen.'; }
      if (dir === 'up') { const was = hidden; hidden = false; return was ? 'Alles staat er weer.' : 'Er is niets verborgen. Veeg eerst omlaag.'; }
      hidden = false;
      if (dir === 'left') order.push(order.shift()); else order.unshift(order.pop());
      const pick = front();
      switcher.innerHTML = wins.map(w => `<i class="${w === pick ? 'pick' : ''}" style="background:${w.color}"></i>`).join('');
      switcher.classList.add('on');
      clearTimeout(timer);
      timer = setTimeout(() => switcher.classList.remove('on'), 900);
      return `Je bent gewisseld naar ${pick.name}.`;
    },
  };
  const swipe = dir => {
    const [x, y] = { left: [-46, 0], right: [46, 0], up: [0, -34], down: [0, 34] }[dir];
    if (!calm) tips.animate([{ transform: 'none' }, { transform: `translate(${x}px,${y}px)`, offset: .55 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' });
    said.textContent = act[combo](dir);
    draw();
  };

  demo.querySelectorAll('[data-g]').forEach(b => b.addEventListener('click', () => swipe(b.dataset.g)));
  demo.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => {
    combo = b.dataset.c;
    demo.querySelectorAll('[data-c]').forEach(o => o.setAttribute('aria-pressed', o === b));
    reset(); draw();
    switcher.classList.remove('on');
    said.textContent = combo === 'power'
      ? 'Links en rechts verdelen het scherm, omhoog vergroot, omlaag minimaliseert.'
      : 'Links en rechts wisselen van app, omlaag verbergt alles, omhoog haalt het terug.';
  }));
  let start;
  pad.addEventListener('pointerdown', e => { start = [e.clientX, e.clientY]; pad.setPointerCapture(e.pointerId); });
  pad.addEventListener('pointerup', e => {
    if (!start) return;
    const dx = e.clientX - start[0], dy = e.clientY - start[1];
    start = null;
    if (Math.hypot(dx, dy) < 18) return;
    swipe(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down'));
  });
  reset(); draw();
}
