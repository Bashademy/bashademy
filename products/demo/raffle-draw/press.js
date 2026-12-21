/* The chief guest's button. Press(element, act).update(view); act('draw' | 'next') returns a promise. */
globalThis.Press = function Press(root, act) {
  root.classList.add('press');
  root.innerHTML = `<header><img alt="" hidden><p class="event"></p></header>
    <p class="for"></p>
    <button class="big" type="button"><span></span></button>
    <div class="after"><p class="note" role="status"></p><button class="again" type="button" hidden>Next draw</button></div>`;
  const $ = (s) => root.querySelector(s);
  const big = $('.big'), again = $('.again');
  let view = null, timer = 0;

  async function go(type, button) {
    button.disabled = true;
    try { await act(type); } catch (e) { if (view) update(view); $('.note').textContent = e.message; }
  }
  big.onclick = () => { navigator.vibrate?.(60); go('draw', big); };
  again.onclick = () => go('next', again);

  function update(v) {
    view = v;
    clearInterval(timer);
    root.style.setProperty('--bg', v.event.bg); root.style.setProperty('--accent', v.event.accent);
    root.style.setProperty('--ink', inkOn(v.event.bg));
    root.style.setProperty('--on-accent', inkOn(v.event.accent));
    const img = $('img'); img.hidden = !v.event.logo; if (v.event.logo && img.getAttribute('src') !== v.event.logo) img.src = v.event.logo;
    $('.event').textContent = v.event.name;
    const over = v.phase === 'ready' && v.finished;
    $('.for').textContent = over ? 'All prizes have been drawn' : v.prize || 'Lucky draw';
    big.disabled = v.phase !== 'ready' || v.finished;
    again.disabled = false;
    again.hidden = v.phase !== 'result' || v.finished;
    root.dataset.phase = over ? 'over' : v.phase;
    const label = big.firstChild, note = $('.note');
    note.textContent = '';
    if (v.phase === 'spinning') {
      const end = performance.now() + v.msLeft;
      const show = () => { label.textContent = Math.max(1, Math.ceil((end - performance.now()) / 1000)); };
      show(); timer = setInterval(show, 200);
      note.textContent = 'Watch the big screen';
    } else if (v.phase === 'result') {
      label.textContent = v.current.n;
      note.textContent = v.current.name || 'Congratulations to the winner!';
    } else label.textContent = over ? 'Thank you' : 'Draw';
  }
  return { update };
};
