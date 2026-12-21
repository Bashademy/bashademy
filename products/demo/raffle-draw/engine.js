/* Raffle rules. No screen or network code here, so the server, the demo and the tests share it. */
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make();
  else root.Raffle = make();
})(globalThis, function () {
  const MAX_TICKETS = 1000000;

  const DEFAULTS = {
    name: 'My event', subtitle: '', logo: '',
    bg: '#0a5039', accent: '#05cc75',
    from: 1, to: 800, exclude: '',
    seconds: 10, noRepeat: true, onlyGuests: false,
    prizes: [], guestsText: '',
  };

  class RaffleError extends Error {}
  const fail = (message) => { throw new RaffleError(message); };
  const text = (v, max) => String(v ?? '').trim().slice(0, max);

  /* Uniform random integer from 0 to n-1. Rejection sampling, so no number is favoured. */
  function randomBelow(n) {
    const limit = Math.floor(4294967296 / n) * n;
    const buf = new Uint32Array(1);
    do globalThis.crypto.getRandomValues(buf); while (buf[0] >= limit);
    return buf[0] % n;
  }

  /* "12, 40-45" -> Set{12,40,...,45} */
  function parseNumbers(value) {
    const out = new Set();
    for (const part of String(value ?? '').split(/[\s,;]+(?!-)/).filter(Boolean)) {
      const m = /^(\d{1,7})(?:-(\d{1,7}))?$/.exec(part);
      if (!m) fail(`"${part}" is not a ticket number. Use numbers and ranges, such as 12, 40-45.`);
      const a = +m[1], b = +(m[2] ?? m[1]);
      if (b < a || b > MAX_TICKETS) fail(`"${part}" is not a valid range.`);
      for (let n = a; n <= b; n++) out.add(n);
    }
    return out;
  }

  /* One guest per line: number, name. Also reads tabs (pasted from Excel) and semicolons. */
  function parseGuests(value) {
    const guests = new Map(), problems = [];
    String(value ?? '').replace(/^\uFEFF/, '').split(/\r?\n/).forEach((line, i) => {
      if (!line.trim()) return;
      const m = /^\s*"?(\d{1,7})"?\s*[,;\t]\s*(.*)$/.exec(line);
      const name = m && m[2].trim().replace(/^"(.*)"$/, '$1').replace(/""/g, '"').replace(/[,;\s]+$/, '');
      if (!name) { if (i > 0) problems.push(`Line ${i + 1} has no number and name`); return; }
      const n = +m[1];
      if (guests.has(n)) problems.push(`Number ${n} is listed twice`);
      else guests.set(n, name.slice(0, 80));
    });
    return { guests, problems };
  }

  function cleanConfig(input, old = DEFAULTS) {
    const c = { ...DEFAULTS, ...old, ...input };
    const colour = (v, d) => (/^#[0-9a-f]{6}$/i.test(v) ? v : d);
    const whole = (v, label) => {
      const n = Number(v);
      if (v === '' || !Number.isInteger(n) || n < 0 || n > MAX_TICKETS) fail(`${label} must be a whole number up to ${MAX_TICKETS}.`);
      return n;
    };
    const out = {
      name: text(c.name, 80) || fail('Give the event a name.'),
      subtitle: text(c.subtitle, 120),
      logo: /^data:image\/(png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(c.logo) ? c.logo : '',
      bg: colour(c.bg, DEFAULTS.bg), accent: colour(c.accent, DEFAULTS.accent),
      from: whole(c.from, 'First number'), to: whole(c.to, 'Last number'),
      exclude: text(c.exclude, 20000),
      seconds: Math.min(60, Math.max(3, Math.round(Number(c.seconds)) || 10)),
      noRepeat: !!c.noRepeat, onlyGuests: !!c.onlyGuests,
      guestsText: String(c.guestsText ?? '').slice(0, 3000000),
      prizes: (Array.isArray(c.prizes) ? c.prizes : []).slice(0, 200).map((p, i) => ({
        id: text(p.id, 24) || `p${Date.now().toString(36)}${i}`,
        name: text(p.name, 80),
        qty: Math.min(1000, Math.max(1, Math.round(Number(p.qty)) || 1)),
      })).filter((p) => p.name),
    };
    if (out.to < out.from) fail('The last number must not be smaller than the first number.');
    parseNumbers(out.exclude);
    if (out.onlyGuests && !parseGuests(out.guestsText).guests.size) fail('Add the guest list first, or turn off "Only draw numbers on the guest list".');
    return out;
  }

  const newState = () => ({ phase: 'ready', draws: [], endsAt: 0, nextId: 1 });
  const current = (s) => (s.phase === 'ready' ? null : s.draws[s.draws.length - 1]);

  /* The next prize in the list with some left. null = no prize list. false = all given out. */
  function nextPrize(config, state) {
    if (!config.prizes.length) return null;
    for (const p of config.prizes) {
      const given = state.draws.filter((d) => d.prizeId === p.id && !d.void).length;
      if (given < p.qty) return { ...p, number: given + 1 };
    }
    return false;
  }

  function pool(config, state) {
    const out = parseNumbers(config.exclude);
    // A number marked absent never comes back, even when repeat winners are allowed.
    for (const d of state.draws) if (config.noRepeat || d.void) out.add(d.n);
    const list = [];
    if (config.onlyGuests) {
      for (const n of parseGuests(config.guestsText).guests.keys())
        if (n >= config.from && n <= config.to && !out.has(n)) list.push(n);
    } else {
      for (let n = config.from; n <= config.to; n++) if (!out.has(n)) list.push(n);
    }
    return list;
  }

  /* Picks the winner at the moment of the press. The screen then takes `seconds` to reveal it. */
  function draw(config, state, now = Date.now(), random = randomBelow) {
    if (state.phase !== 'ready') fail('A draw is already on the screen.');
    const prize = nextPrize(config, state);
    if (prize === false) fail('All prizes have been drawn.');
    const left = pool(config, state);
    if (!left.length) fail('There are no numbers left to draw.');
    const n = left[random(left.length)];
    state.draws.push({
      id: state.nextId++, n, name: parseGuests(config.guestsText).guests.get(n) || '',
      prizeId: prize ? prize.id : '', prize: prize ? prize.name : '',
      at: now, entries: left.length, void: false,
    });
    state.phase = 'spinning';
    state.endsAt = now + config.seconds * 1000;
  }

  function reveal(state) { if (state.phase === 'spinning') state.phase = 'result'; }
  function next(state) {
    if (state.phase === 'spinning') fail('Wait for the draw to finish.');
    state.phase = 'ready';
  }
  /* Winner absent: keep it in the record, give the prize back, and get ready to draw again. */
  function markVoid(state, id) {
    if (state.phase === 'spinning') fail('Wait for the draw to finish.');
    const d = state.draws.find((x) => x.id === id) || fail('That draw was not found.');
    d.void = true;
    if (d === current(state)) state.phase = 'ready';
  }

  /* What one page is allowed to know. Only the big screen gets the number while it spins. */
  function view(config, state, role, now = Date.now()) {
    const cur = current(state);
    const spinning = state.phase === 'spinning';
    const shown = state.draws.filter((d) => !(spinning && d === cur));
    const brief = (d) => ({ id: d.id, n: d.n, name: d.name, prize: d.prize });
    const prize = nextPrize(config, state);
    const v = {
      role, phase: state.phase,
      event: { name: config.name, subtitle: config.subtitle, logo: config.logo, bg: config.bg, accent: config.accent },
      digits: String(config.to).length, seconds: config.seconds,
      msLeft: spinning ? Math.max(0, state.endsAt - now) : 0,
      prize: cur ? cur.prize : prize ? prize.name : '',
      finished: prize === false,
      winners: shown.filter((d) => !d.void && d !== cur).slice(-6).map(brief),
      current: cur && (!spinning || role === 'screen') ? brief(cur) : null,
      drawId: cur ? cur.id : 0,
    };
    if (role === 'operator') {
      v.config = config;
      v.draws = shown;
      v.left = pool(config, state).length;
    }
    return v;
  }

  function toCsv(config, state) {
    const cell = (v) => {
      let s = String(v ?? '');
      if (/^[=+\-@\t]/.test(s)) s = "'" + s; // stops Excel running a name as a formula
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const rows = [['Draw', 'Number', 'Name', 'Prize', 'Time', 'Numbers in the draw', 'Status']];
    state.draws.forEach((d, i) => rows.push([i + 1, d.n, d.name, d.prize, new Date(d.at).toLocaleString('en-GB'), d.entries, d.void ? 'Absent, drawn again' : 'Winner']));
    return '\uFEFF' + rows.map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n';
  }

  return { DEFAULTS, RaffleError, randomBelow, parseNumbers, parseGuests, cleanConfig, newState, nextPrize, pool, draw, reveal, next, markVoid, view, toCsv };
});
