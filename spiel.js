/* FlowLogic – Probelevel auf der Webseite
   Level 1 „Posteingang“ aus der App (www/index.html) zum Ausprobieren im Browser.
   Spiellogik (Ausführung, Prüfung, Sterne) und Texte sind aus der App übernommen.
   Ohne Werbung, Käufe, Ton und Speichern: keine Cookies, kein localStorage,
   keine Anfragen an andere Server. Nach dem Neuladen beginnt das Level von vorn. */
(() => {
  'use strict';
  const root = document.getElementById('probelevel');
  if (!root) return;
  if (!Element.prototype.animate) { document.documentElement.classList.add('ohne-spiel'); return; } // sehr alte Browser: Bereich und Knöpfe dorthin ausblenden (style.css)

  // ================= Level (Welt 1 der App) =================
  const R = 'rot', G = 'grün', B = 'blau';
  const I = (type, color, value, stamped) => ({ type, color, value, stamped: !!stamped });
  const m = (c, v) => I('mail', c, v);
  const C = (prop, op, val, yes = [], no = []) => ({ t: 'cond', prop, op, val: String(val), yes, no });
  const F = v => ({ t: 'file', val: v });
  const LEVEL = {
    nr: 1, title: 'Posteingang',
    text: 'Rote Mails gehören in „Dringend“, alle anderen ins „Archiv“.',
    folders: ['Dringend', 'Archiv'], blocks: ['cond', 'file'], par: 3,
    input: [m(R, 3), m(B, 1), m(R, 7), m(G, 2)],
    hidden: [m(G, 9), m(R, 0), m(B, 5)],
    expect: o => ({ folder: o.color === R ? 'Dringend' : 'Archiv' }),
    sol: [C('color', '=', R, [F('Dringend')]), F('Archiv')],
    hint: 'Eine Bedingung „Farbe = rot“ reicht. Nach der Bedingung laufen beide Spuren wieder zusammen: Was im Ja-Zweig schon abgelegt wurde, kommt dahinter nicht mehr an.'
  };

  // ================= Bausteine, Symbole, Texte (wie in der App) =================
  const COLORS = { rot: '#ef4444', 'grün': '#16a34a', blau: '#3b82f6' };
  const TYPES = { mail: 'Mail', rechnung: 'Rechnung', paket: 'Paket', stapel: 'Stapel' };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sv = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${p}</svg>`;
  const STK = '<path d="m12 3 9 4.5-9 4.5-9-4.5z"/><path d="m3 12 9 4.5 9-4.5"/><path d="m3 16.5 9 4.5 9-4.5"/>';
  const ICON = {
    mail: sv('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'),
    rechnung: sv('<path d="M6 3h9l3 3v15H6z"/><path d="M9 10h6M9 14h6M9 18h3"/>'),
    paket: sv('<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="m3 7.5 9 4.5 9-4.5M12 12v9"/>'),
    stapel: sv(STK)
  };
  const IC = {
    trig: sv('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'),
    cond: sv('<path d="M12 3v6M12 9l-6 6v6M12 9l6 6v6"/>'),
    color: sv('<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>'),
    inc: sv('<path d="M12 5v14M5 12h14"/>'), dec: sv('<path d="M5 12h14"/>'),
    stamp: sv('<path d="M20 6 9 17l-5-5"/>'),
    file: sv('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'),
    x: sv('<path d="M6 6l12 12M18 6 6 18"/>'),
    loop: sv('<path d="M17 2l3 3-3 3"/><path d="M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3"/><path d="M20 13v2a4 4 0 0 1-4 4H4"/>'),
    ctr: sv('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M8 12h4M10 10v4M15 10v4"/>'),
    ctr0: sv('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>'),
    sum: sv('<path d="M18 5H6l6 7-6 7h12"/>'),
    sum0: sv('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>'),
    mem: sv('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M8 15V9l4 4 4-4v6"/>'),
    copy: sv('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'),
    each: sv(STK),
    defer: sv('<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-4"/>'),
    runde: sv('<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>'),
    hash: sv('<path d="M5 9h14M5 15h14M10 3 8 21M16 3l-2 18"/>'),
    pattern: sv('<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M3 13 13 3M3 21 21 3M11 21l10-10"/>'),
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M7 4v16l13-8z"/></svg>',
    bulb: sv('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>'),
    undo: sv('<path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>'),
    trash: sv('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>')
  };
  const BL = {
    cond: { name: 'Bedingung', c: '--cond', desc: 'Teilt den Flow in Ja und Nein' },
    loop: { name: 'Schleife', c: '--loop', desc: 'Wiederholt, solange etwas gilt' },
    color: { name: 'Farbe setzen', c: '--act', desc: 'Färbt das Item um' },
    inc: { name: 'Wert +1', c: '--act', desc: 'Erhöht den Wert (max. 9)' },
    dec: { name: 'Wert −1', c: '--act', desc: 'Senkt den Wert (min. 0)' },
    stamp: { name: 'Stempeln', c: '--act', desc: 'Stempel „genehmigt“' },
    ctr: { name: 'Zähler +1', c: '--ctr', desc: 'Zählt einen weiter (max. 9)' },
    ctr0: { name: 'Zähler auf 0', c: '--ctr', desc: 'Setzt den Zähler zurück' },
    sum: { name: 'Summe + Wert', c: '--ctr', desc: 'Addiert den Wert zur Summe' },
    sum0: { name: 'Summe auf 0', c: '--ctr', desc: 'Setzt die Summe zurück' },
    mem: { name: 'Wert merken', c: '--ctr', desc: 'Speichert den Wert in M' },
    copy: { name: 'Kopieren', c: '--copy', desc: 'Schickt eine Kopie in die Kopie-Spur' },
    each: { name: 'Für jedes Teil', c: '--each', desc: 'Packt Stapel aus, Teile laufen einzeln weiter' },
    defer: { name: 'Zurückstellen', c: '--defer', desc: 'Hinten im Korb anstellen, Runde +1' },
    file: { name: 'Ablegen', c: '--file', desc: 'In einen Ordner legen, fertig' }
  };
  const N10 = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
  const N21 = Array.from({ length: 21 }, (_, i) => String(i));
  const PROPS = {
    color: { label: 'Farbe', hint: 'rot, grün oder blau', ico: IC.color, ops: ['=', '≠'], vals: ['rot', 'grün', 'blau'] },
    type: { label: 'Typ', hint: 'Mail, Rechnung, Paket …', ico: ICON.mail, ops: ['=', '≠'], vals: ['mail', 'rechnung', 'paket', 'stapel'] },
    value: { label: 'Wert', hint: 'Zahl auf dem Item', ico: IC.hash, ops: ['<', '>', '=', '≠'], vals: N10 },
    stamp: { label: 'Stempel', hint: 'Schon gestempelt?', ico: IC.stamp, ops: ['=', '≠'], vals: ['ja', 'nein'] },
    ctr: { label: 'Zähler', hint: 'Wie weit gezählt wurde', ico: IC.ctr, ops: ['=', '<', '>', '≠'], vals: N10 },
    sum: { label: 'Summe', hint: 'Aufaddierte Werte', ico: IC.sum, ops: ['>', '<', '=', '≠'], vals: N21 },
    runde: { label: 'Runde', hint: 'Wie oft zurückgestellt', ico: IC.runde, ops: ['=', '<', '>', '≠'], vals: N10 }
  };
  const OPN = { '=': 'gleich', '≠': 'ungleich', '>': 'größer als', '<': 'kleiner als' };
  const SAY = {
    win: ['Sauber abgelegt!', 'Das Büro dankt!', 'Wie aus dem Lehrbuch.', 'Feierabend verdient!'],
    perfect: ['Perfekt! Weniger geht nicht.', 'Drei Sterne, ich bin gerührt!', 'Effizienter geht es nicht.']
  };
  const say = k => SAY[k][Math.floor(Math.random() * SAY[k].length)];
  const PLAY_URL = 'https://play.google.com/store/apps/details?id=de.projectpoppygames.flowlogic';

  // ================= Zustand (nur im Arbeitsspeicher) =================
  const RMQ = matchMedia('(prefers-reduced-motion: reduce)');
  let RM = RMQ.matches;
  if (RMQ.addEventListener) RMQ.addEventListener('change', e => { RM = e.matches; });
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const wait = ms => sleep(ms);
  const nid = () => 's' + Math.random().toString(36).slice(2, 9);
  let flow = [], hist = [], SPD = 1, running = false, pending = null, picking = null;
  let tut = null, best = 0, PREVIEW = null, vertical = false, cbMode = false, visible = true;

  // ================= Helfer für den Flow =================
  const clone = o => ({ ...o, parts: o.parts ? o.parts.map(clone) : undefined });
  const kids = s => s.t === 'cond' ? [s.yes, s.no] : s.t === 'loop' || s.t === 'each' ? [s.body] : s.t === 'copy' ? [s.lane] : [];
  const count = a => a.reduce((n, s) => n + 1 + kids(s).reduce((x, k) => x + count(k), 0), 0);
  function findStep(id, a = flow) { for (const s of a) { if (s.id === id) return s; for (const k of kids(s)) { const r = findStep(id, k); if (r) return r; } } return null; }
  function findHome(id, a = flow, key = 'root') {
    const i = a.findIndex(s => s.id === id);
    if (i > -1) return { list: a, i, key };
    for (const s of a) {
      const br = s.t === 'cond' ? ['yes', 'no'] : s.t === 'loop' || s.t === 'each' ? ['body'] : s.t === 'copy' ? ['lane'] : [];
      for (const b of br) { const r = findHome(id, s[b], s.id + '.' + b); if (r) return r; }
    }
    return null;
  }
  function listFor(k) { if (k === 'root') return flow; const [id, br] = k.split('.'); const s = findStep(id); return s ? s[br] : null; }
  const withIds = a => a.map(s => { const o = { ...s, id: nid() }; for (const k of ['yes', 'no', 'body', 'lane']) if (o[k]) o[k] = withIds(o[k]); return o; });
  function lvProps() {
    const b = LEVEL.blocks, ps = ['color', 'type', 'value'];
    if (b.includes('stamp')) ps.push('stamp');
    if (b.includes('ctr') || b.includes('ctr0')) ps.push('ctr');
    if (b.includes('sum') || b.includes('sum0')) ps.push('sum');
    if (b.includes('defer')) ps.push('runde');
    return ps;
  }
  const hasStacks = () => [...LEVEL.input, ...LEVEL.hidden].some(o => o.type === 'stapel');
  function mk(t) {
    const s = { id: nid(), t };
    if (t === 'cond') { const pr = lvProps()[0]; Object.assign(s, { prop: pr, op: PROPS[pr].ops[0], val: PROPS[pr].vals[0], yes: [], no: [] }); }
    if (t === 'loop') Object.assign(s, { prop: 'value', op: '<', val: '5', body: [] });
    if (t === 'copy') s.lane = [];
    if (t === 'each') s.body = [];
    if (t === 'color') s.val = 'blau';
    if (t === 'file') s.val = LEVEL.folders[0];
    return s;
  }
  function snap() { hist.push(JSON.stringify(flow)); if (hist.length > 60) hist.shift(); }

  // ================= Ausführung und Prüfung (aus der App) =================
  function test(it, s, ctx) {
    if (s.prop === 'stamp') { const a = it.stamped ? 'ja' : 'nein'; return s.op === '=' ? a === s.val : a !== s.val; }
    const a = s.prop === 'value' ? it.value : s.prop === 'ctr' ? ctx.ctr : s.prop === 'sum' ? ctx.sum : s.prop === 'runde' ? (it.runde || 0) : it[s.prop];
    const b = ['value', 'ctr', 'sum', 'runde'].includes(s.prop) ? (s.val === 'M' ? ctx.mem : Number(s.val)) : s.val;
    return s.op === '=' ? a === b : s.op === '≠' ? a !== b : s.op === '>' ? a > b : a < b;
  }
  const stepOf = (tk, s, it, ctx, x = {}) => { if (++ctx.n > 4000 && !ctx.err) ctx.err = { id: s.id, item: it, kind: 'big' }; tk.steps.push({ id: s.id, snap: clone(it), ctr: ctx.ctr, sum: ctx.sum, mem: ctx.mem, ...x }); };
  function exec(a, it, tk, ctx, k) {
    for (let i = 0; i < a.length; i++) {
      if (ctx.err) return;
      const s = a[i];
      const rest = (it2, tk2) => exec(a.slice(i + 1), it2, tk2, ctx, k);
      switch (s.t) {
        case 'cond': { const r = test(it, s, ctx); stepOf(tk, s, it, ctx, { br: r }); return exec(r ? s.yes : s.no, it, tk, ctx, rest); }
        case 'loop': {
          const go = (it2, tk2, n) => {
            if (ctx.err) return;
            const r = test(it2, s, ctx); stepOf(tk2, s, it2, ctx, { br: r });
            if (!r) return rest(it2, tk2);
            if (n >= 20) { ctx.err = { id: s.id, item: it2, kind: 'loop' }; return; }
            return exec(s.body, it2, tk2, ctx, (i3, t3) => go(i3, t3, n + 1));
          };
          return go(it, tk, 0);
        }
        case 'copy': {
          stepOf(tk, s, it, ctx); const c = clone(it); rest(it, tk); if (ctx.err) return;
          const t2 = { from: s.id, item: clone(c), steps: [] }; ctx.tracks.push(t2);
          return exec(s.lane, c, t2, ctx, (i3, t3) => { t3.end = { kind: 'end' }; ctx.out.push({ it: i3, folder: null, copy: true }); });
        }
        case 'each': {
          if (it.type !== 'stapel') { stepOf(tk, s, it, ctx, { pass: true }); continue; }
          stepOf(tk, s, it, ctx); tk.end = { kind: 'gone' };
          for (const p0 of it.parts) { if (ctx.err) return; const pt = { ...clone(p0), _part: 1 }, t2 = { from: s.id, item: clone(pt), steps: [] }; ctx.tracks.push(t2); exec(s.body, pt, t2, ctx, rest); }
          return;
        }
        case 'defer': {
          stepOf(tk, s, it, ctx); it.runde = (it.runde || 0) + 1;
          if (it.runde > 12) { ctx.err = { id: s.id, item: it, kind: 'defer' }; return; }
          tk.end = { kind: 'defer', di: ctx.deferred.length }; ctx.deferred.push(clone(it)); return;
        }
        case 'file': { stepOf(tk, s, it, ctx); tk.end = { kind: 'file', folder: s.val }; ctx.out.push({ it: clone(it), folder: s.val }); return; }
        default: {
          if (s.t === 'color') it.color = s.val;
          else if (s.t === 'inc') it.value = Math.min(9, it.value + 1);
          else if (s.t === 'dec') it.value = Math.max(0, it.value - 1);
          else if (s.t === 'stamp') it.stamped = true;
          else if (s.t === 'ctr') ctx.ctr = Math.min(9, ctx.ctr + 1);
          else if (s.t === 'ctr0') ctx.ctr = 0;
          else if (s.t === 'sum') ctx.sum = Math.min(99, ctx.sum + it.value);
          else if (s.t === 'sum0') ctx.sum = 0;
          else if (s.t === 'mem') ctx.mem = it.value;
          stepOf(tk, s, it, ctx);
        }
      }
    }
    return k(it, tk);
  }
  function simulate(fl, o, ctx) {
    const it = clone(o), tk = { from: 'start', item: clone(o), steps: [] };
    ctx.tracks = [tk]; ctx.out = []; ctx.deferred = []; ctx.n = 0; ctx.err = null;
    exec(fl, it, tk, ctx, (i2, t2) => { t2.end = { kind: 'end' }; ctx.out.push({ it: i2, folder: null }); });
    return { tracks: ctx.tracks, out: ctx.out, deferred: ctx.deferred, err: ctx.err };
  }
  const nm = o => o.type === 'stapel' ? `Stapel (${o.color}, ${o.value} Teile)` : `${TYPES[o.type]} (${o.color}, ${o.value})`;
  const fits = (e, x) => e.folder === x.folder && (e.color === undefined || e.color === x.it.color) && (e.stamped === undefined || e.stamped === x.it.stamped) && (e.value === undefined || e.value === x.it.value) && (e.type === undefined || e.type === x.it.type);
  function dsc(list, keys) {
    const g = {};
    for (const e of list) { const s = `„${e.folder}“${keys.stamped && e.stamped ? ' gestempelt' : ''}${keys.value ? ` Wert ${e.value}` : ''}${keys.color ? ` ${e.color}` : ''}`; g[s] = (g[s] || 0) + 1; }
    return Object.entries(g).map(([s, n]) => (n > 1 ? n + '× ' : '') + s).join(' + ');
  }
  function check(o, k, res, lv, all) {
    if (res.err) {
      const it = res.err.item;
      return res.err.kind === 'loop' ? `Endlosschleife bei ${nm(it)}: Die Schleife hört nie auf. Ändert sich in ihr etwas an ihrer Bedingung?`
        : res.err.kind === 'defer' ? `${nm(it)} wurde endlos zurückgestellt. Frag die Runde ab, bevor du zurückstellst.`
          : `Zu viele Schritte bei ${nm(o)}. Läuft irgendwo eine Schleife zu oft?`;
    }
    const lost = res.out.find(x => !x.folder);
    if (lost) return `${lost.copy ? 'Eine Kopie von ' : ''}${nm(lost.it)} kam am Ende ${lost.copy ? 'der Kopie-Spur ' : ''}an, ohne abgelegt zu werden.`;
    if (lv.draft) return null;
    const exp = [].concat(lv.expect(o, k, all));
    if (exp.length === 1 && res.out.length === 1) {
      const e = exp[0], x = res.out[0];
      if (e.type && x.it.type !== e.type) return x.it.type === 'stapel' ? `${nm(o)} wurde ungeöffnet abgelegt, sollte aber ausgepackt werden.` : `${nm(o)}: falscher Typ im Ordner.`;
      if (x.folder !== e.folder) return `${nm(o)} (Item ${k + 1}) landete in „${x.folder}“, gehört aber in „${e.folder}“.`;
      if (e.color && x.it.color !== e.color) return `${nm(o)} ist am Ende ${x.it.color}, sollte aber ${e.color} sein.`;
      if (e.stamped !== undefined && x.it.stamped !== e.stamped) return e.stamped ? `${nm(o)} braucht den Stempel.` : `${nm(o)} darf keinen Stempel bekommen.`;
      if (e.value !== undefined && x.it.value !== e.value) return `${nm(o)} hat am Ende Wert ${x.it.value}, erwartet war ${e.value}.`;
      return null;
    }
    const pool = [...exp]; let ok = true;
    for (const x of res.out) { const i = pool.findIndex(e => fits(e, x)); if (i < 0) { ok = false; break; } pool.splice(i, 1); }
    if (ok && !pool.length) return null;
    const keys = { stamped: exp.some(e => e.stamped !== undefined), value: exp.some(e => e.value !== undefined), color: exp.some(e => e.color !== undefined) };
    if (exp.some(e => e.type) && res.out.some(x => x.it.type === 'stapel') && !exp.some(e => e.type === 'stapel')) return `${nm(o)} wurde ungeöffnet abgelegt, sollte aber ausgepackt werden.`;
    return `${nm(o)}: erwartet ${dsc(exp, keys)}, bekommen ${dsc(res.out.map(x => ({ ...x.it, folder: x.folder })), keys)}.`;
  }
  // Der Korb ist eine Warteschlange: zurückgestellte Items kommen hinten wieder an.
  function runQueue(fl, items, lv, noCheck = false) {
    const ctx = { ctr: 0, sum: 0, mem: 0 };
    const queue = items.map((o, k) => ({ eid: k, k, it: clone(o) }));
    let nextId = items.length, guard = 0;
    const outs = items.map(() => []), pend = items.map(() => 1), seq = [], entries = [];
    while (queue.length) {
      const e = queue.shift(); const res = simulate(fl, e.it, ctx); e.res = res; entries.push(e);
      for (const x of res.out) { outs[e.k].push(x); seq.push({ folder: x.folder, it: x.it, k: e.k }); }
      e.defers = [];
      for (const t of res.tracks) if (t.end && t.end.kind === 'defer') { const ne = { eid: nextId++, k: e.k, it: res.deferred[t.end.di] }; t.end.eid = ne.eid; e.defers.push(ne); queue.push(ne); }
      pend[e.k] += res.deferred.length - 1;
      if (++guard > 500 && !res.err) res.err = { kind: 'big', item: e.it };
      if (res.err) { e.err = noCheck ? 'err' : check(items[e.k], e.k, { out: outs[e.k], err: res.err }, lv, items); return { entries, err: e.err, outs, seq }; }
      if (!noCheck && pend[e.k] === 0) { const msg = check(items[e.k], e.k, { out: outs[e.k], err: null }, lv, items); if (msg) { e.err = msg; return { entries, err: msg, outs, seq }; } }
    }
    return { entries, err: null, outs, seq };
  }
  function computePreview() {
    try { const r = runQueue(withIds(LEVEL.sol), LEVEL.input, { draft: true }, true); PREVIEW = r.err ? null : r.seq; } catch (e) { PREVIEW = null; }
  }

  // ================= Darstellung =================
  const tile = (c, ico) => `<span class="fl-tile" style="background:var(${c})">${ico}</span>`;
  const itemLabel = it => `${TYPES[it.type]}, ${it.color}, Wert ${it.value}${it.stamped ? ', gestempelt' : ''}`;
  const chip = (it, cls = '', deco = false) => `<span class="fl-pc ${it.type === 'stapel' ? 'fl-stk ' : ''}${cls}" data-c="${it.color}" style="--c:${COLORS[it.color]}" ${deco ? 'aria-hidden="true"' : `role="img" aria-label="${cls.includes('fl-ghost') ? 'Zusatz-Test: ' : ''}${itemLabel(it)}"`}>${ICON[it.type]}<b>${it.value}</b>${it.stamped ? `<i>${IC.stamp}</i>` : ''}${it.runde ? `<u>↻${it.runde}</u>` : ''}</span>`;
  const star = (on, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z" fill="${on ? '#f5b301' : 'none'}" stroke="${on ? '#f5b301' : '#93a3ba'}" stroke-width="1.6" stroke-linejoin="round" opacity="${on ? 1 : 0.5}"/></svg>`;
  const starsLabel = s => s ? `${s} von 3 Sternen` : 'Noch keine Sterne';
  function bo(mood = 'happy', w = 60) {
    const K = { b: '#e8eef7', e: '#c3cede', a: '#ff6b4a', l: '#22a06b' };
    const eye = mood === 'happy' ? '<path d="M21 28q4-5 8 0M35 28q4-5 8 0" stroke="#5eead4" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M28 33q4 3 8 0" stroke="#5eead4" stroke-width="2" fill="none" stroke-linecap="round"/>'
      : '<circle cx="25" cy="27" r="3.4" fill="#5eead4"/><circle cx="39" cy="27" r="3.4" fill="#5eead4"/><circle cx="32" cy="34" r="2" fill="#5eead4"/>';
    return `<svg class="fl-bo" viewBox="0 0 64 74" width="${w}" height="${Math.round(w * 74 / 64)}" aria-hidden="true" focusable="false"><path d="M32 11V4" stroke="${K.e}" stroke-width="2.5"/><circle cx="32" cy="4" r="3.4" fill="${K.a}"/><rect x="10" y="10" width="44" height="34" rx="12" fill="${K.b}" stroke="${K.e}" stroke-width="2"/><rect x="15.5" y="15.5" width="33" height="23" rx="7" fill="#16233b"/>${eye}<path d="M18 51q-8 2-9 10" stroke="${K.e}" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M46 51q9-3 10-12" stroke="${K.e}" stroke-width="4" stroke-linecap="round" fill="none"/><rect x="18" y="46" width="28" height="19" rx="7" fill="${K.b}" stroke="${K.e}" stroke-width="2"/><circle cx="32" cy="55.5" r="3.2" fill="${K.l}"/><rect x="21" y="64" width="8" height="6" rx="2.5" fill="${K.e}"/><rect x="35" y="64" width="8" height="6" rx="2.5" fill="${K.e}"/></svg>`;
  }
  const LOGO = '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><rect x="2" y="4" width="11" height="9" rx="3" fill="#7b61ff"/><rect x="19" y="4" width="11" height="9" rx="3" fill="#10a5a3"/><rect x="10.5" y="19" width="11" height="9" rx="3" fill="#ff6b4a"/><path d="M13 8.5h6M24.5 13v3.5H16v2.5" fill="none" stroke="#e9eef6" stroke-width="2"/></svg>';

  // Gerüst des Spiels
  root.innerHTML = `
<div class="fl-game">
  <div class="fl-bar">
    <span class="fl-logo">${LOGO}</span>
    <h2 class="fl-lv" id="spiel-titel"><span class="fl-vh">Zum Ausprobieren: </span><span class="fl-lvn">Level ${LEVEL.nr} · </span>${LEVEL.title}</h2>
    <span class="fl-mini" data-stars role="img" aria-label="${starsLabel(0)}">${[1, 2, 3].map(() => star(false)).join('')}</span>
    <span class="fl-sp"></span>
    <div class="fl-tools">
      <button type="button" class="fl-ib" data-act="hint" aria-label="Tipp" title="Tipp">${IC.bulb}</button>
      <button type="button" class="fl-ib" data-act="undo" aria-label="Rückgängig" title="Rückgängig" disabled>${IC.undo}</button>
      <button type="button" class="fl-ib fl-hidesm" data-act="reset" aria-label="Flow leeren" title="Flow leeren" disabled>${IC.trash}</button>
      <button type="button" class="fl-run" data-act="run">${IC.play}Testlauf</button>
    </div>
  </div>
  <p class="fl-task"><b>Auftrag:</b> ${LEVEL.text}</p>
  <div class="fl-main">
    <div class="fl-side fl-l">
      <div class="fl-h"><span id="fl-korb">Korb</span><span data-incount></span></div>
      <ul class="fl-tray" aria-labelledby="fl-korb"></ul>
    </div>
    <div class="fl-bw">
      <div class="fl-board"><div class="fl-flow" role="group" aria-label="Dein Workflow"></div></div>
      <div class="fl-hud"></div>
      <div class="fl-toast" aria-hidden="true"></div>
    </div>
    <div class="fl-side fl-r">
      <div class="fl-h"><span>Ordner</span></div>
      <div class="fl-folders"></div>
    </div>
  </div>
</div>
<div class="fl-start">
  <div class="fl-letter">
    ${bo('happy', 64)}
    <span class="fl-kick">Neuer Auftrag von Flo</span>
    <p class="fl-lt">Level ${LEVEL.nr} · ${LEVEL.title}</p>
    <p class="fl-lx">${LEVEL.text}</p>
    <p class="fl-fine">Bau einen kleinen Workflow und starte den Testlauf. Gespielt wird direkt hier, ohne Download.</p>
    <div class="fl-btns"><button type="button" class="fl-btn fl-go" data-act="start">${IC.play}Los geht’s</button><button type="button" class="fl-btn" data-act="free">Ohne Anleitung</button></div>
  </div>
</div>
<div class="fl-fx" aria-hidden="true"></div>
<div class="fl-spot" aria-hidden="true"></div>
<div class="fl-bub"></div>
<div class="fl-menu" role="menu"></div>
<div class="fl-vh" role="status" aria-live="polite" data-sr="toast"></div>
<div class="fl-vh" role="status" aria-live="polite" data-sr="tut"></div>
<dialog class="fl-dlg" aria-labelledby="fl-dlg-t"></dialog>`;
  root.classList.add('fl-on');
  root.removeAttribute('aria-label'); root.setAttribute('aria-labelledby', 'spiel-titel');

  const $ = s => root.querySelector(s);
  const game = $('.fl-game'), board = $('.fl-board'), flowEl = $('.fl-flow'), hud = $('.fl-hud'), toastEl = $('.fl-toast');
  const trayEl = $('.fl-tray'), foldersEl = $('.fl-folders'), fx = $('.fl-fx'), menu = $('.fl-menu');
  const spot = $('.fl-spot'), bub = $('.fl-bub'), dlg = $('.fl-dlg'), start = $('.fl-start');
  const btn = a => $(`[data-act="${a}"]`);
  const setInert = (el, on) => { if (on) el.setAttribute('inert', ''); else el.removeAttribute('inert'); };
  const tools = $('.fl-tools'), mainEl = $('.fl-main'), rightEl = $('.fl-r'), barEl = $('.fl-bar'), bwEl = $('.fl-bw');
  const srToast = $('[data-sr="toast"]'), srTut = $('[data-sr="tut"]');
  // Ansagen für Screenreader: eigene, immer vorhandene Bereiche, damit nichts verloren geht
  function announce(el, t) {
    const n = el._n = (el._n || 0) + 1;
    el.textContent = '';
    if (t) setTimeout(() => { if (el._n === n) el.textContent = t; }, 60);
  }
  // Bis zum Start liegt der Auftrag über dem Spiel: Knöpfe dahinter sind gesperrt, die Überschrift bleibt lesbar
  setInert(tools, true); setInert(mainEl, true);

  const vkind = s => s.t === 'file' ? 'folder' : s.t === 'color' ? 'color' : s.prop;
  function disp(s, f) {
    if (f === 'prop') return `${PROPS[s.prop].ico}<span class="fl-pt">${PROPS[s.prop].label}</span>`;
    if (f === 'op') return `<span class="fl-big">${s.op}</span>`;
    const k = vkind(s), v = s.val;
    if (k === 'folder') return `${IC.file}<span class="fl-pt">${esc(v)}</span>`;
    if (k === 'color') return `<span class="fl-sw" data-c="${v}" style="background:${COLORS[v]}"></span><span class="fl-pt">${v}</span>`;
    if (k === 'type') return `${ICON[v]}<span class="fl-pt">${TYPES[v]}</span>`;
    if (k === 'stamp') return `<span class="fl-pt">${v === 'ja' ? 'gestempelt' : 'ohne'}</span>`;
    return `<span class="fl-big">${esc(v)}</span>`;
  }
  function pillLabel(s, f) {
    if (f === 'prop') return `Geprüft wird: ${PROPS[s.prop].label}. Ändern`;
    if (f === 'op') return `Vergleich: ${OPN[s.op]}. Ändern`;
    const k = vkind(s), v = s.val;
    if (k === 'folder') return `Ordner: ${v}. Ändern`;
    if (k === 'color') return `Farbe: ${v}. Ändern`;
    if (k === 'type') return `Typ: ${TYPES[v]}. Ändern`;
    if (k === 'stamp') return `Stempel: ${v === 'ja' ? 'gestempelt' : 'ohne'}. Ändern`;
    return `Wert: ${v}. Ändern`;
  }
  const pill = (s, f) => `<button type="button" class="fl-pill fl-p-${f}" data-pk="${s.id}" data-f="${f}" aria-haspopup="menu" aria-expanded="false" aria-label="${esc(pillLabel(s, f))}">${disp(s, f)}</button>`;
  function card(s) {
    const b = BL[s.t]; let ctl;
    if (s.t === 'cond' || s.t === 'loop') ctl = `<div class="fl-cs">${s.t === 'loop' ? '<span class="fl-kw">solange</span>' : ''}${pill(s, 'prop')}${pill(s, 'op')}${pill(s, 'val')}</div>`;
    else if (s.t === 'color' || s.t === 'file') ctl = `<div class="fl-cs">${pill(s, 'val')}</div>`;
    else ctl = '';
    return `<div class="fl-card${s.t === 'cond' || s.t === 'loop' ? ' fl-wide' : ''}${ctl ? '' : ' fl-slim'}" data-card="${s.id}" role="group" aria-labelledby="t-${s.id}"><div class="fl-top">${tile(b.c, IC[s.t])}<span class="fl-t" id="t-${s.id}">${b.name}</span><button type="button" class="fl-x" data-del="${s.id}" aria-label="${b.name} löschen" title="Löschen">${IC.x}</button></div>${ctl}</div>`;
  }
  const where = k => k === 'root' ? '' : k.endsWith('.yes') ? ' in der Ja-Spur' : k.endsWith('.no') ? ' in der Nein-Spur' : k.endsWith('.lane') ? ' in der Kopie-Spur' : ' in der Schleife';
  const joint = (k, i, n) => `<div class="fl-j"><button type="button" class="fl-add" data-add="${k}" data-i="${i}" aria-haspopup="menu" aria-expanded="false" aria-label="Schritt einfügen${where(k)}, Position ${i + 1} von ${n + 1}">+</button></div>`;
  const lane = (s, y) => `<div class="fl-lane ${y ? 'fl-y' : 'fl-n'}" data-lane="${s.id}.${y ? 'y' : 'n'}" role="group" aria-label="${y ? 'Ja-Spur' : 'Nein-Spur'}"><span class="fl-tag" aria-hidden="true">${y ? 'Ja' : 'Nein'}</span><i class="fl-wl"></i><i class="fl-wr"></i>${seq(y ? s.yes : s.no, s.id + (y ? '.yes' : '.no'))}</div>`;
  function node(s) {
    if (s.t === 'cond') return `<div class="fl-seq fl-node">${card(s)}<div class="fl-j fl-stub"></div><div class="fl-fork">${lane(s, true)}${lane(s, false)}</div></div>`;
    if (s.t === 'loop') return `<div class="fl-seq fl-node">${card(s)}<div class="fl-j fl-stub"></div><div class="fl-single fl-lpb"><div class="fl-lane fl-lp" data-lane="${s.id}.y" role="group" aria-label="Wiederholen"><span class="fl-tag" aria-hidden="true">Wiederholen</span><i class="fl-wl"></i><i class="fl-wr"></i>${seq(s.body, s.id + '.body')}<span class="fl-ret"></span></div></div></div>`;
    if (s.t === 'each') return `<div class="fl-seq fl-node">${card(s)}<div class="fl-j fl-stub"></div><div class="fl-single"><div class="fl-lane fl-ep" data-lane="${s.id}.y" role="group" aria-label="Für jedes Teil"><span class="fl-tag" aria-hidden="true">Für jedes Teil</span><i class="fl-wl"></i><i class="fl-wr"></i>${seq(s.body, s.id + '.body')}</div></div></div>`;
    if (s.t === 'copy') return `<div class="fl-seq fl-node">${card(s)}<div class="fl-j fl-stub"></div><div class="fl-cfork"><div class="fl-lane fl-cp" data-lane="${s.id}.y" role="group" aria-label="Kopie"><span class="fl-tag" aria-hidden="true">Kopie</span><i class="fl-wl"></i>${seq(s.lane, s.id + '.lane')}<span class="fl-cap"></span></div><div class="fl-og"><span>Original</span></div><div></div></div></div>`;
    return card(s);
  }
  const seq = (a, k) => `<div class="fl-seq">${joint(k, 0, a.length)}${a.map((s, i) => node(s) + joint(k, i + 1, a.length)).join('')}</div>`;

  function render() {
    const n = count(flow);
    flowEl.innerHTML = `<div class="fl-seq fl-root"><div class="fl-card fl-trig fl-slim" data-trig><div class="fl-top">${tile('--trig', IC.trig)}<span class="fl-t">Wenn ein Item eintrifft</span></div></div>${seq(flow, 'root')}<div class="fl-endn" data-endn>nicht<br>abgelegt</div></div>`;
    hud.innerHTML = `<span>Bausteine <b>${n}</b></span><span>3 Sterne bei <b>≤ ${LEVEL.par}</b></span><button type="button" class="fl-hb fl-cbb" data-act="cb" aria-pressed="${cbMode}" aria-label="Farbmuster: Jede Farbe bekommt ein eigenes Muster" title="Farbmuster">${IC.pattern}</button><button type="button" class="fl-hb fl-spd" data-act="spd" aria-label="Tempo ${SPD}×" title="Tempo des Testlaufs">${SPD}×</button>`;
    btn('undo').disabled = !hist.length;
    btn('reset').disabled = !flow.length;
    fit();
  }
  function header() {
    const s = $('[data-stars]');
    s.innerHTML = [1, 2, 3].map(i => star(best >= i)).join('');
    s.setAttribute('aria-label', starsLabel(best));
  }
  const slotHTML = (it, eid, ghost) => it.type === 'stapel'
    ? `<li class="fl-slot fl-stk${ghost ? ' fl-gh' : ''}" data-eid="${eid}">${chip(it, ghost ? 'fl-ghost' : '')}<span class="fl-parts">${it.parts.map(x => chip(x, 'fl-xs')).join('')}</span></li>`
    : `<li class="fl-slot${ghost ? ' fl-gh' : ''}" data-eid="${eid}">${chip(it, ghost ? 'fl-ghost' : '')}</li>`;
  function trayRender(items = LEVEL.input, ghost = false) { trayEl.innerHTML = items.map((it, k) => slotHTML(it, k, ghost)).join(''); trayCount(); }
  const trayCount = () => { $('[data-incount]').textContent = trayEl.children.length; };
  function foldersRender() {
    const pv = PREVIEW;
    foldersEl.innerHTML = LEVEL.folders.map((f, fi) => {
      const soll = pv ? pv.filter(e => e.folder === f) : [];
      return `<div class="fl-folder" data-fi="${fi}" role="group" aria-label="Ordner ${esc(f)}"><div class="fl-fh">${tile('--file', IC.file)}<span aria-hidden="true">${esc(f)}</span><em class="fl-fc">${fcHTML(0, soll.length)}</em></div>${soll.length ? `<div class="fl-soll" role="group" aria-label="So soll es am Ende aussehen">${soll.map(e => chip(e.it, 'fl-xs')).join('')}</div>` : ''}<div class="fl-drop" role="group" aria-label="Abgelegt"></div></div>`;
    }).join('');
  }
  const fcHTML = (n, tot) => tot ? `<span aria-hidden="true">${n}/${tot}</span><span class="fl-vh">${n} von ${tot} abgelegt</span>` : '';
  const folderEl = name => $(`.fl-folder[data-fi="${LEVEL.folders.indexOf(name)}"]`);
  function toast(t, kind = '', silent = false) {
    toastEl.innerHTML = t ? `<span>${esc(t)}</span>` : '';
    toastEl.className = 'fl-toast' + (t ? ' fl-show' : '') + (kind ? ' fl-' + kind : '');
    if (!silent) announce(srToast, t);
  }

  // Brett einpassen (breite Ansicht) oder senkrecht stapeln (schmale Ansicht)
  const ZMIN = matchMedia('(pointer: coarse)').matches ? 0.7 : 0.55; // auf Touch-Geräten lieber scrollen als winzig
  function fit() {
    const rootSeq = flowEl.firstElementChild;
    if (vertical || !rootSeq) { flowEl.style.removeProperty('--z'); return; }
    flowEl.style.setProperty('--z', 1);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const k of rootSeq.children) { const b = k.getBoundingClientRect(); x0 = Math.min(x0, b.left); x1 = Math.max(x1, b.right); y0 = Math.min(y0, b.top); y1 = Math.max(y1, b.bottom); }
    const cs = getComputedStyle(rootSeq), px = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + 4, py = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + 4;
    const f = Math.min(board.clientWidth / (x1 - x0 + px), board.clientHeight / (y1 - y0 + py), 1);
    const z = Math.max(ZMIN, Math.floor(f * 100) / 100);
    flowEl.style.setProperty('--z', z);
    if (z >= 1) board.scrollLeft = 0;
  }
  function setMode() {
    const v = root.clientWidth < 880, flip = v !== vertical;
    if (flip) {
      vertical = v; root.classList.toggle('fl-v', v);
      // Meldung: breit unten im Brett, schmal am Ende des Spiels (klebt dann unten am Bildschirm)
      if (v) game.append(toastEl); else bwEl.append(toastEl);
    }
    if (menuOpen()) {
      const o = (pending && pending.opener) || (picking && picking.opener);
      if (!flip && o && o.isConnected) place(o, false); else closeMenu(true);
    }
    if (running && vertical) root.style.setProperty('--fh', rightEl.offsetHeight + 'px');
    if (start.isConnected) start.style.top = barEl.offsetHeight + 'px';
    if (tut) tut.reveal = true;
    fit();
  }

  // ================= Menüs =================
  const menuOpen = () => menu.classList.contains('fl-show');
  function place(opener, focus = true) {
    menu.classList.add('fl-show');
    const rr = root.getBoundingClientRect(), r = opener.getBoundingClientRect();
    const mw = menu.offsetWidth, mh = menu.offsetHeight;
    let x = r.left + r.width / 2 - mw / 2 - rr.left;
    x = Math.max(8, Math.min(x, rr.width - mw - 8));
    // Erst im Spielrahmen entscheiden (unter oder über dem Knopf), dann im Bildschirm
    const bTop = r.bottom - rr.top + 8, aTop = r.top - rr.top - mh - 8;
    const fitsB = bTop + mh <= rr.height - 8, fitsA = aTop >= 8;
    const viewB = r.bottom + 8 + mh <= innerHeight - 8, viewA = r.top - mh - 8 >= 70;
    let y = fitsB && (viewB || !fitsA || !viewA) ? bTop : fitsA ? aTop : bTop;
    y = Math.max(8, Math.min(y, rr.height - mh - 8));
    menu.style.left = x + 'px'; menu.style.top = y + 'px';
    opener.setAttribute('aria-expanded', 'true');
    if (!focus) return;
    const mr = menu.getBoundingClientRect();
    if (mr.bottom > innerHeight || mr.top < 70) menu.scrollIntoView({ block: 'nearest', behavior: RM ? 'auto' : 'smooth' });
    // In der Anleitung den Eintrag fokussieren, auf den sie zeigt
    let f = null;
    if (tut) { const st = coachStep(), tg = st && st.t && st.t(); if (tg && menu.contains(tg)) f = tg; }
    f = f || menu.querySelector('.fl-cur') || menu.querySelector('button:not(:disabled)');
    if (f) f.focus({ preventScroll: true });
  }
  function openMenu(opener, k, i) {
    closeMenu(); pending = { k, i, opener }; opener.classList.add('fl-act');
    menu.className = 'fl-menu'; menu.setAttribute('aria-label', 'Baustein wählen');
    menu.innerHTML = LEVEL.blocks.map(t => `<button type="button" class="fl-pick" role="menuitem" data-pick="${t}">${tile(BL[t].c, IC[t])}<span><b>${BL[t].name}</b><small>${BL[t].desc}</small></span></button>`).join('');
    place(opener);
  }
  function openPicker(opener, id, f) {
    closeMenu(); const s = findStep(id); if (!s) return;
    picking = { id, f, opener }; opener.classList.add('fl-act');
    menu.className = 'fl-menu fl-pkm';
    let title, cls, opts; const k = f === 'val' ? vkind(s) : f;
    if (f === 'prop') { title = 'Was soll geprüft werden?'; cls = 'list'; opts = lvProps().map(pr => ({ v: pr, l: PROPS[pr].label, h: `<span class="fl-pi">${PROPS[pr].ico}</span><span><b>${PROPS[pr].label}</b><small>${PROPS[pr].hint}</small></span>` })); }
    else if (f === 'op') { title = 'Vergleich'; cls = 'ops'; opts = PROPS[s.prop].ops.map(o => ({ v: o, l: OPN[o], h: `<span class="fl-big">${o}</span><small>${OPN[o]}</small>` })); }
    else if (k === 'color') { title = s.t === 'color' ? 'Neue Farbe' : 'Farbe'; cls = 'sw3'; opts = Object.keys(COLORS).map(c => ({ v: c, l: c, h: `<span class="fl-swb" data-c="${c}" style="background:${COLORS[c]}"></span><small>${c}</small>` })); }
    else if (k === 'type') { title = 'Typ'; cls = 'sw3'; opts = PROPS.type.vals.filter(t => t !== 'stapel' || hasStacks()).map(t => ({ v: t, l: TYPES[t], h: `<span class="fl-pi">${ICON[t]}</span><small>${TYPES[t]}</small>` })); }
    else if (k === 'stamp') { title = 'Stempel'; cls = 'sw2'; opts = [{ v: 'ja', l: 'gestempelt', h: `<span class="fl-pi">${IC.stamp}</span><small>gestempelt</small>` }, { v: 'nein', l: 'ohne Stempel', h: `<span class="fl-pi">${IC.x}</span><small>ohne Stempel</small>` }]; }
    else if (k === 'folder') { title = 'Ordner'; cls = 'list'; opts = LEVEL.folders.map(fo => ({ v: fo, l: fo, h: `<span class="fl-pi fl-g">${IC.file}</span><b>${esc(fo)}</b>` })); }
    else if (k === 'sum') { title = 'Summe'; cls = 'num7'; opts = N21.map(v => ({ v, l: v, h: `<span class="fl-big">${v}</span>` })); }
    else { title = k === 'ctr' ? 'Zählerstand' : k === 'runde' ? 'Runde' : 'Wert'; cls = 'num'; opts = N10.map(v => ({ v, l: v, h: `<span class="fl-big">${v}</span>` })); }
    menu.setAttribute('aria-label', title);
    menu.innerHTML = `<div class="fl-pkh" aria-hidden="true">${title}</div><div class="fl-pk fl-${cls}">${opts.map(o => { const cur = String(o.v) === String(s[f]); return `<button type="button" class="fl-po${cur ? ' fl-cur' : ''}" role="menuitemradio" aria-checked="${cur}" aria-label="${esc(o.l)}" data-pv="${esc(o.v)}">${o.h}</button>`; }).join('')}</div>`;
    place(opener);
  }
  function closeMenu(refocus) {
    const o = (pending && pending.opener) || (picking && picking.opener);
    menu.classList.remove('fl-show');
    root.querySelectorAll('.fl-add.fl-act,.fl-pill.fl-act').forEach(b => { b.classList.remove('fl-act'); b.setAttribute('aria-expanded', 'false'); });
    pending = null; picking = null;
    if (refocus && o && o.isConnected) o.focus({ preventScroll: true });
  }
  menu.addEventListener('keydown', e => {
    const items = [...menu.querySelectorAll('button:not(:disabled)')];
    const i = items.indexOf(document.activeElement);
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeMenu(true); return; }
    if (e.key === 'Tab') { closeMenu(true); return; } // Tab geht vom Knopf aus weiter
    let n = -1;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = (i + 1) % items.length;
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = (i - 1 + items.length) % items.length;
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = items.length - 1;
    if (n > -1) { e.preventDefault(); items[n].focus(); }
  });
  document.addEventListener('pointerdown', e => {
    if (!menuOpen()) return;
    if (menu.contains(e.target) || e.target.closest('.fl-act')) return;
    closeMenu();
  });

  // ================= Bearbeiten =================
  let ver = 0; // zählt Änderungen am Flow (für die Anleitung)
  function changed() { ver++; clearRun(); toast(''); if (tut) tut.failed = false; }
  // Ziel der Anleitung fokussieren: ein Knopf selbst oder der erste Knopf darin (z. B. in einer Karte)
  const focusable = el => el ? (el.matches('button, a[href]') ? el : el.querySelector('button')) : null;
  function focusAfter(sel) { const el = $(sel); if (el) el.focus({ preventScroll: true }); }
  function fresh(id) { const c = $(`[data-card="${id}"]`); if (c) { c.classList.add('fl-fresh'); see(c); } }

  root.addEventListener('click', e => {
    const t = e.target.closest('button,a[data-act]');
    if (!t || !root.contains(t) || t.disabled || (running && t.getAttribute('aria-disabled') === 'true')) return;
    const d = t.dataset;
    if (d.add !== undefined) {
      if (running) return;
      if (pending && pending.opener === t) closeMenu(true); else openMenu(t, d.add, +d.i);
      return;
    }
    if (d.pick) {
      const p = pending; closeMenu();
      if (p) { const lst = listFor(p.k); if (lst) { snap(); const s = mk(d.pick); lst.splice(p.i, 0, s); changed(); render(); fresh(s.id); const c = cardEl(s.id); const f = c && (c.querySelector('.fl-pill') || c.querySelector('.fl-x')); if (f) f.focus({ preventScroll: true }); } }
      return;
    }
    if (d.pk) {
      if (running) return;
      if (picking && picking.opener === t) closeMenu(true); else openPicker(t, d.pk, d.f);
      return;
    }
    if (d.pv !== undefined) {
      const p = picking, s = p && findStep(p.id); closeMenu();
      if (s && String(s[p.f]) !== d.pv) {
        snap(); s[p.f] = d.pv;
        if (p.f === 'prop') { const P = PROPS[s.prop]; s.op = P.ops[0]; s.val = P.vals[0]; }
        changed(); render();
      }
      if (p) focusAfter(`[data-pk="${p.id}"][data-f="${p.f}"]`);
      return;
    }
    if (d.del) {
      if (running) return;
      const h = findHome(d.del); if (!h) return;
      snap(); h.list.splice(h.i, 1); changed(); render();
      focusAfter(`.fl-add[data-add="${h.key}"][data-i="${h.i}"]`);
      return;
    }
    switch (d.act) {
      case 'start': begin(true); break;
      case 'free': begin(false); break;
      case 'run': run(); break;
      case 'undo': if (hist.length && !running) { flow = JSON.parse(hist.pop()); changed(); render(); if (!hist.length) btn('run').focus(); } break;
      case 'reset': if (flow.length && !running) { snap(); flow = []; changed(); render(); toast('Flow geleert. Rückgängig holt ihn zurück.'); btn('undo').focus(); } break;
      case 'hint': hintDialog(); break;
      case 'solution': snap(); flow = withIds(LEVEL.sol); changed(); render(); if (tut) tut.ack = true; dlg.close(); toast('Lösung eingesetzt. Starte den Testlauf, um zu sehen, wie sie funktioniert.', 'good'); btn('run').focus(); break;
      case 'close': viaLink = t.tagName === 'A'; dlg.close(); break;
      case 'spd': SPD = SPD === 1 ? 2 : SPD === 2 ? 4 : 1; t.textContent = SPD + '×'; t.setAttribute('aria-label', `Tempo ${SPD}×`); break;
      case 'cb': cbMode = !cbMode; root.classList.toggle('fl-cb', cbMode); t.setAttribute('aria-pressed', cbMode); break;
      case 'tutnext': if (tut) {
        tut.ack = true; coachNow();
        const st = coachStep(), tg = focusable(st && st.t && st.t());
        (tg && !menu.contains(tg) ? tg : btn('run')).focus({ preventScroll: true });
      } break;
      case 'tutend': {
        const st = tut && coachStep(), tg = focusable(st && st.t && st.t());
        endTut();
        const f = tg && tg.isConnected && !menu.contains(tg) ? tg : $('.fl-add');
        if (f) f.focus({ preventScroll: true });
      } break;
    }
  });

  // ================= Start =================
  function begin(withTut) {
    start.classList.add('fl-gone'); setInert(tools, false); setInert(mainEl, false);
    setTimeout(() => start.remove(), RM ? 0 : 320);
    if (withTut) startTut();
    const first = $('.fl-add');
    if (first) first.focus({ preventScroll: true });
  }

  // ================= Animation des Testlaufs =================
  const P = el => { const r = el.getBoundingClientRect(), o = root.getBoundingClientRect(); return { x: r.left + r.width / 2 - o.left, y: r.top + r.height / 2 - o.top }; };
  async function hop(tok, el, d) {
    const a = tok._el && tok._el.isConnected ? P(tok._el) : tok._p, b = P(el);
    tok._el = el; tok._p = b;
    if (tok._a) tok._a.cancel();
    const mid = { x: (a.x + b.x) / 2, y: Math.min(a.y, b.y) - 22 };
    tok._a = tok.animate([
      { transform: `translate(${a.x}px,${a.y}px)` },
      { transform: `translate(${mid.x}px,${mid.y}px) scale(1.12)`, offset: 0.5 },
      { transform: `translate(${b.x}px,${b.y}px)` }
    ], { duration: RM ? 0 : d / SPD, easing: 'ease-in-out', fill: 'forwards' });
    try { await tok._a.finished; } catch (e) { /* abgebrochen */ }
  }
  // Sichtbarer Bereich der Seite: oben die Kopfzeile der Webseite, unten Meldung und (beim Testlauf) die Ordner
  function band() {
    let bot = innerHeight - 12;
    for (const e of [vertical && running ? rightEl : null, toastEl]) {
      if (!e || !e.getClientRects().length) continue;
      const r = e.getBoundingClientRect();
      if (r.height && r.bottom > bot - 40 && r.top < bot) bot = Math.min(bot, r.top - 8);
    }
    return { top: 76, bot };
  }
  // Ziel sichtbar halten: in der breiten Ansicht nur das Brett verschieben, in der schmalen sanft die Seite
  function see(el, center) {
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (!vertical && board.contains(el)) {
      const br = board.getBoundingClientRect(), mg = 24;
      if (r.left < br.left + mg) board.scrollLeft -= br.left + mg - r.left; else if (r.right > br.right - mg) board.scrollLeft += r.right - (br.right - mg);
      if (r.top < br.top + mg) board.scrollTop -= br.top + mg - r.top; else if (r.bottom > br.bottom - mg) board.scrollTop += r.bottom - (br.bottom - mg);
      return;
    }
    if (vertical && running && rightEl.contains(el)) return; // die Ordner kleben beim Testlauf unten am Bildschirm
    const b = band();
    if (r.top >= b.top && r.bottom <= b.bot) return;
    if (vertical && (center || running)) {
      // mittig ausrichten: so muss beim nächsten Schritt seltener gescrollt werden
      const y = scrollY + r.top + r.height / 2 - (b.top + b.bot) / 2;
      scrollTo({ top: Math.max(0, y), behavior: RM ? 'auto' : 'smooth' });
    } else el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: RM ? 'auto' : 'smooth' });
  }
  const cardEl = id => $(`[data-card="${id}"]`);
  // Ziel für den fliegenden Stein: das Symbol der Karte, in schmalen Spuren (Symbol ausgeblendet) der Titel
  const anchor = c => { const t = c.querySelector('.fl-tile'); return t && t.getClientRects().length ? t : (c.querySelector('.fl-t') || c); };
  function clearRun() {
    root.querySelectorAll('.fl-card.fl-on,.fl-card.fl-bad,.fl-endn.fl-bad,.fl-folder.fl-bad,.fl-folder.fl-hit,.fl-folder.fl-win').forEach(e => e.classList.remove('fl-on', 'fl-bad', 'fl-hit', 'fl-win'));
    root.querySelectorAll('.fl-drop').forEach(d => { d.innerHTML = ''; });
    root.querySelectorAll('.fl-fc').forEach((c, i) => { const n = PREVIEW ? PREVIEW.filter(e => e.folder === LEVEL.folders[i]).length : 0; c.innerHTML = fcHTML(0, n); });
    fx.innerHTML = '';
    if (!running) trayRender();
  }
  // Während des Testlaufs: Knöpfe nur als gesperrt markieren (aria-disabled), damit der Fokus nicht verloren geht
  function busy(b) {
    running = b; root.classList.toggle('fl-running', b);
    ['run', 'hint', 'reset', 'undo'].forEach(a => { if (b) btn(a).setAttribute('aria-disabled', 'true'); else btn(a).removeAttribute('aria-disabled'); });
    setInert(board, b);
    if (b && vertical) root.style.setProperty('--fh', rightEl.offsetHeight + 'px');
    if (!b) { btn('undo').disabled = !hist.length; btn('reset').disabled = !flow.length; fit(); }
  }
  function countFolder(f) {
    const fc = f.querySelector('.fl-fc'); if (!fc || !PREVIEW) return;
    const n = f.querySelector('.fl-drop').children.length, tot = PREVIEW.filter(e => e.folder === LEVEL.folders[+f.dataset.fi]).length;
    fc.innerHTML = fcHTML(n, tot);
  }
  async function animateRun(items, ghost) {
    const Rq = runQueue(flow, items, LEVEL); let hops = 0; const used = new Set();
    trayRender(items, ghost);
    for (const e of Rq.entries) {
      const res = e.res; const slot = trayEl.querySelector(`[data-eid="${e.eid}"]`); let startP = null;
      if (slot) {
        const sr = slot.getBoundingClientRect(), b = band();
        if (sr.bottom > b.top && sr.top < b.bot) startP = P(slot.querySelector('.fl-pc')); // nur aus dem Korb starten, wenn er zu sehen ist
        slot.classList.add('fl-out'); setTimeout(() => { slot.remove(); trayCount(); }, RM ? 0 : 260);
      }
      for (let ti = 0; ti < res.tracks.length; ti++) {
        const tk = res.tracks[ti], fast = ghost;
        const tok = document.createElement('div'); tok.className = 'fl-tok'; tok.innerHTML = chip(tk.item, ghost ? 'fl-ghost' : '', true); fx.append(tok);
        if (ti === 0) {
          const trig = $('[data-trig]'), tt = trig.querySelector('.fl-tile'); see(trig);
          if (startP) {
            tok._p = startP; tok._el = null; tok.style.transform = `translate(${tok._p.x}px,${tok._p.y}px)`;
            await hop(tok, tt, fast ? 200 : 440);
          } else {
            tok._el = tt; tok._p = P(tt);
            tok.animate([{ transform: `translate(${tok._p.x}px,${tok._p.y}px) scale(.3)` }, { transform: `translate(${tok._p.x}px,${tok._p.y}px) scale(1)` }], { duration: RM ? 0 : 220 / SPD, fill: 'forwards' });
            await wait(RM ? 0 : 200 / SPD);
          }
        } else {
          const c = cardEl(tk.from); see(c); tok._el = anchor(c); tok._p = P(tok._el);
          tok.animate([{ transform: `translate(${tok._p.x}px,${tok._p.y}px) scale(.3)` }, { transform: `translate(${tok._p.x}px,${tok._p.y}px) scale(1)` }], { duration: RM ? 0 : 220 / SPD, fill: 'forwards' });
          await wait(RM ? 0 : 200 / SPD);
        }
        for (const t of tk.steps) {
          hops++;
          const D2 = fast ? 170 : hops > 16 ? 150 : 420, W = fast ? 35 : hops > 16 ? 40 : 160;
          const c = cardEl(t.id); see(c); await hop(tok, anchor(c), D2);
          c.classList.add('fl-on'); tok.innerHTML = chip(t.snap, ghost ? 'fl-ghost' : '', true);
          let lane = null;
          if (t.br !== undefined) { lane = $(`[data-lane="${t.id}.${t.br ? 'y' : 'n'}"]`); if (lane) { lane.classList.add('fl-flash'); setTimeout(() => lane.classList.remove('fl-flash'), (W + D2) / SPD); } }
          await wait(RM ? 0 : W / SPD); c.classList.remove('fl-on');
          // Bleibt die gewählte Spur leer, läuft das Item sichtbar durch sie hindurch (nicht quer über die andere Spur)
          const stp = lane && findStep(t.id);
          if (stp && stp.t === 'cond') {
            const k = tk.steps.indexOf(t), nx = tk.steps[k + 1], nxEl = nx ? cardEl(nx.id) : null;
            if (!(nxEl && lane.contains(nxEl))) { const a = lane.querySelector(':scope > .fl-seq > .fl-j > .fl-add'); if (a) { see(a); await hop(tok, a, D2 * 0.6); } }
          }
        }
        if (!tk.end) { tok.remove(); break; }
        if (tk.end.kind === 'gone') {
          tok.animate([{ opacity: 1 }, { opacity: 0, transform: `translate(${tok._p.x}px,${tok._p.y}px) scale(1.6)` }], { duration: RM ? 0 : 300 / SPD, fill: 'forwards' });
          await wait(RM ? 0 : 260 / SPD); tok.remove(); continue;
        }
        if (tk.end.kind === 'file') {
          const f = folderEl(tk.end.folder); see(f);
          await hop(tok, f.querySelector('.fl-drop'), fast ? 200 : 440); tok.remove();
          const last = tk.steps[tk.steps.length - 1].snap;
          f.querySelector('.fl-drop').insertAdjacentHTML('beforeend', chip(last, 'fl-xs fl-pop' + (ghost ? ' fl-ghost' : '')));
          if (!ghost) countFolder(f); used.add(f); continue;
        }
        if (tk.end.kind === 'defer') {
          const ne = e.defers.find(x => x.eid === tk.end.eid);
          trayEl.insertAdjacentHTML('beforeend', slotHTML(ne.it, ne.eid, ghost));
          const ns = trayEl.querySelector(`[data-eid="${ne.eid}"]`); ns.classList.add('fl-wait'); trayCount(); see(trayEl);
          await hop(tok, ns.querySelector('.fl-pc'), fast ? 220 : 480); tok.remove(); ns.classList.remove('fl-wait'); ns.classList.add('fl-back'); continue;
        }
        const en = $('[data-endn]'); see(en); await hop(tok, en, fast ? 200 : 440); tok.remove(); en.classList.add('fl-bad');
      }
      if (res.err) { const c = cardEl(res.err.id); if (c) c.classList.add('fl-bad'); }
      if (e.err) {
        // rot markieren, wo das fehlerhafte Item gelandet ist
        res.tracks.forEach(x => { if (x.end && x.end.kind === 'file') { const f = folderEl(x.end.folder); if (f) { f.classList.remove('fl-hit'); f.classList.add('fl-bad'); } } });
        return { err: e.err, R: Rq };
      }
      used.forEach(f => { f.classList.remove('fl-hit'); void f.offsetWidth; f.classList.add('fl-hit'); });
    }
    if (Rq.err) { root.querySelectorAll('.fl-folder').forEach(f => f.classList.add('fl-bad')); return { err: Rq.err, R: Rq }; }
    return { err: null, R: Rq };
  }
  async function run() {
    if (running) return;
    closeMenu(); busy(true); clearRun(); fit();
    toast(tut ? 'Schau zu, wie sich der Korb leert und die Ordner füllen. Danach prüft ein Zusatz-Test neue Items.' : '');
    const vis = await animateRun(LEVEL.input, false);
    if (vis.err) { toast(vis.err, 'bad'); failed(); return; }
    if (LEVEL.hidden.length) {
      toast('Alle Items richtig. Zusatz-Test mit unbekannten Items läuft …', 'good');
      await wait(RM ? 200 : 700 / SPD);
      const hid = await animateRun(LEVEL.hidden, true);
      if (hid.err) { toast(`Zusatz-Test fehlgeschlagen: ${hid.err} Deine Regel passt nur auf die sichtbaren Items.`, 'bad'); failed(); return; }
    }
    busy(false); win();
  }
  function failed() {
    busy(false); if (tut) tut.failed = true;
    btn('run').focus({ preventScroll: true });
    if (!vertical) { see(toastEl); return; }
    // schmal: Ende des Spiels zeigen (Ordner mit dem Fehler und darunter die Meldung), außer die Anleitung zeigt gleich auf den Fehler
    if (!tut) { const g = game.getBoundingClientRect(); if (g.bottom + 12 > innerHeight) scrollBy({ top: g.bottom + 12 - innerHeight, behavior: RM ? 'auto' : 'smooth' }); }
  }

  // ================= Erfolg =================
  function confetti(n) {
    if (RM) return;
    const cols = ['#ff6b4a', '#f5b301', '#22a06b', '#3b82f6', '#ef4444', '#10a5a3', '#ffffff'];
    const rr = root.getBoundingClientRect();
    const vTop = Math.max(0, -rr.top), vBot = Math.min(rr.height, innerHeight - rr.top);
    const cy = vTop + (vBot - vTop) * 0.35, W = rr.width, H = Math.max(200, vBot - vTop);
    for (let i = 0; i < n; i++) {
      const d = document.createElement('i'); d.className = 'fl-conf'; d.style.background = cols[i % cols.length];
      d.style.left = W * (0.2 + Math.random() * 0.6) + 'px'; d.style.top = cy + 'px'; fx.append(d);
      const dx = (Math.random() - 0.5) * W * 0.9, dy = H * (0.4 + Math.random() * 0.6), rot = Math.random() * 720;
      d.animate([
        { transform: 'translate(0,0) rotate(0)', opacity: 1 },
        { transform: `translate(${dx * 0.6}px,${-120 - Math.random() * 160}px) rotate(${rot / 2}deg)`, opacity: 1, offset: 0.3 },
        { transform: `translate(${dx}px,${dy}px) rotate(${rot}deg)`, opacity: 0 }
      ], { duration: 1600 + Math.random() * 900, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'forwards' }).finished.then(() => d.remove(), () => d.remove());
    }
  }
  function celebrate(s) {
    root.querySelectorAll('.fl-folder').forEach((f, i) => setTimeout(() => f.classList.add('fl-win'), i * 90));
    confetti(s === 3 ? 90 : 45);
  }
  const starsRow = s => `<div class="fl-stars" role="img" aria-label="${starsLabel(s)}">${[1, 2, 3].map(i => star(s >= i, 'fl-pop')).join('')}</div>`;
  function dialog(h) {
    dlg.innerHTML = `<div class="fl-dlgb">${h}</div>`;
    try { if (!dlg.open) dlg.showModal(); } catch (e) { dlg.setAttribute('open', ''); }
    // den sichtbaren Hauptknopf fokussieren (der Phasen-Schalter der Seite blendet einen davon aus)
    const b = [...dlg.querySelectorAll('.fl-go')].find(x => x.getClientRects().length) || dlg.querySelector('button');
    if (b) b.focus();
  }
  function win() {
    const n = count(flow), s = n <= LEVEL.par ? 3 : n <= LEVEL.par + 2 ? 2 : 1;
    best = Math.max(best, s); header(); celebrate(s); toast('Level geschafft!', 'good', true); // der Dialog sagt es schon
    if (tut) endTut();
    dialog(`${bo(s === 3 ? 'wow' : 'happy', 64)}<h3 id="fl-dlg-t">Level ${LEVEL.nr} geschafft!</h3>${starsRow(s)}<p class="fl-bosay">„${say(s === 3 ? 'perfect' : 'win')}“</p><p>${n}&nbsp;Bausteine · 3&nbsp;Sterne bei höchstens&nbsp;${LEVEL.par}.${s < 3 ? ' Geht es kürzer?' : ''}</p><p class="fl-more">In der App warten 131 Rätsel in 11 Welten, mit Schleifen, Zählern, Kopien und mehr.<span class="if-test"> Bald bei Google Play.</span></p><div class="fl-btns"><button type="button" class="fl-btn" data-act="close">Weiter tüfteln</button><a class="fl-btn fl-go if-test" href="#features" data-act="close">Mehr vom Spiel</a><a class="fl-btn fl-go if-live" href="${PLAY_URL}" data-act="close">Bei Google Play laden</a></div>`);
  }
  function hintDialog() {
    if (running) return; closeMenu();
    dialog(`${bo('happy', 56)}<h3 id="fl-dlg-t">Tipp</h3><p>${LEVEL.hint}</p><div class="fl-btns"><button type="button" class="fl-btn" data-act="solution">Lösung einsetzen</button><button type="button" class="fl-btn fl-go" data-act="close">Selbst probieren</button></div>`);
  }
  // Klick auf den Hintergrund schließt (nur wenn er dort auch begonnen hat, nicht beim Markieren von Text)
  let downOnDlg = false, viaLink = false;
  dlg.addEventListener('pointerdown', e => { downOnDlg = e.target === dlg; });
  dlg.addEventListener('click', e => { if (e.target === dlg && downOnDlg) dlg.close(); });
  // Nach dem Schließen im Spiel weitermachen, außer ein Link führt woandershin
  dlg.addEventListener('close', () => {
    const a = document.activeElement;
    if (!viaLink && (!a || a === document.body || !root.contains(a))) btn('run').focus({ preventScroll: true });
    else if (!viaLink && vertical && a) a.scrollIntoView({ block: 'nearest', behavior: RM ? 'auto' : 'smooth' });
    viaLink = false;
  });

  // ================= Anleitung (nach dem Tutorial der App) =================
  const q = s => root.querySelector(s);
  const condRoot = () => flow.find(s => s.t === 'cond');
  const fileAfter = () => { const i = flow.findIndex(s => s.t === 'cond'); return i < 0 ? null : flow.slice(i + 1).find(s => s.t === 'file'); };
  const TOTAL = 9;
  const EXP = { prop: 'color', op: '=', val: R };
  // Die Spiellogik entscheidet, ob der Flow schon passt. Wenn nicht: Ist ein Baustein zu viel?
  const solves = fl => !runQueue(fl, LEVEL.input, LEVEL).err && !runQueue(fl, LEVEL.hidden, LEVEL).err;
  let ana = { v: -1 };
  function analyse() {
    if (ana.v === ver) return ana;
    ana = { v: ver, solved: solves(flow), stray: null };
    if (!ana.solved) {
      const ids = [], walk = a => a.forEach(s => { ids.push(s.id); kids(s).forEach(walk); });
      walk(flow);
      for (const id of ids) {
        const fl = JSON.parse(JSON.stringify(flow)), h = findHome(id, fl);
        h.list.splice(h.i, 1);
        if (solves(fl)) { ana.stray = id; break; }
      }
    }
    return ana;
  }
  // Der nächste Bauschritt ergibt sich aus dem aktuellen Flow. So findet die Anleitung auch nach Umwegen zurück.
  function buildStep() {
    const c = condRoot();
    if (!c) {
      if (pending && pending.k === 'root') return { n: 2, key: 'pickcond', t: () => q('.fl-menu.fl-show [data-pick="cond"]'), txt: 'Wähle „Bedingung“. Sie prüft jedes Item und schickt es in die Ja- oder die Nein-Spur.' };
      return { n: 1, key: 'addcond', t: () => q('.fl-add[data-add="root"][data-i="0"]'), txt: 'Tippe auf das + auf der Leitung, um einen Schritt einzufügen.' };
    }
    const pickOn = id => picking && picking.id === id && menuOpen();
    if (!(c.prop === EXP.prop && c.op === EXP.op && c.val === EXP.val)) {
      return { n: 3, key: 'fixcond', t: () => pickOn(c.id) ? q(`.fl-menu [data-pv="${EXP[picking.f]}"]`) : q(`[data-card="${c.id}"] .fl-cs`), txt: 'Die Bedingung soll „Farbe = rot“ prüfen. Tippe auf die Felder und stell sie wieder so ein.' };
    }
    if (!tut.ack) return { n: 3, key: 'explain', t: () => q(`[data-card="${c.id}"] .fl-cs`), btn: 'Verstanden', txt: 'Die Bedingung prüft schon „Farbe = rot“. Jedes Feld lässt sich antippen und ändern, hier passt es aber schon.' };
    const yf = c.yes.filter(s => s.t === 'file'), nf = c.no.filter(s => s.t === 'file');
    if (!yf.length) {
      if (pending && pending.k === c.id + '.yes') return { n: 5, key: 'pickyes', t: () => q('.fl-menu.fl-show [data-pick="file"]'), txt: 'Wähle „Ablegen“. Der Ordner steht schon auf „Dringend“.' };
      return { n: 4, key: 'addyes', t: () => q(`[data-lane="${c.id}.y"] .fl-add`), txt: 'Tippe auf das + in der grünen Ja-Spur.' };
    }
    if (yf[0].val !== 'Dringend') return { n: 5, key: 'fixyes', t: () => pickOn(yf[0].id) ? q('.fl-menu [data-pv="Dringend"]') : q(`[data-card="${yf[0].id}"] .fl-pill`), txt: 'In der Ja-Spur sollen die roten Mails nach „Dringend“. Tippe auf den Ordner und wähle „Dringend“.' };
    const bad = nf.find(s => s.val !== 'Archiv');
    if (bad) return { n: 8, key: 'fixno', t: () => pickOn(bad.id) ? q('.fl-menu [data-pv="Archiv"]') : q(`[data-card="${bad.id}"] .fl-pill`), txt: 'In der Nein-Spur landen alle Mails, die nicht rot sind. Sie gehören ins „Archiv“: Tippe auf den Ordner und wähle „Archiv“.' };
    const f = fileAfter(), ci = flow.indexOf(c);
    if (nf.length) return null;
    if (!f) {
      if (pending && pending.k === c.id + '.no') return { n: 7, key: 'pickno', t: () => q('.fl-menu.fl-show [data-pick="file"]'), txt: 'Das geht auch: Wähle „Ablegen“. In der Nein-Spur landen alle Mails, die nicht rot sind.' };
      if (pending && pending.k === 'root' && pending.i > ci) return { n: 7, key: 'pickafter', t: () => q('.fl-menu.fl-show [data-pick="file"]'), txt: 'Wähle wieder „Ablegen“.' };
      return { n: 6, key: 'addafter', t: () => q(`.fl-add[data-add="root"][data-i="${ci + 1}"]`), txt: 'Jetzt noch alle anderen Mails. Hinter der Gabelung laufen beide Spuren wieder zusammen: Tippe dort auf das +.' };
    }
    if (f.val !== 'Archiv') return { n: 8, key: 'archiv', t: () => pickOn(f.id) ? q('.fl-menu [data-pv="Archiv"]') : q(`[data-card="${f.id}"] .fl-pill`), txt: 'Tippe auf den Ordner und wähle „Archiv“.' };
    return null;
  }
  function coachStep() {
    if (running) return null; // Während des Testlaufs steht der Hinweis in der Meldung
    const A = analyse();
    if (A.solved) return { n: TOTAL, key: 'run', t: () => btn('run'), txt: 'Fertig gebaut! Starte jetzt den Testlauf.' };
    if (A.stray) return { n: 8, key: 'stray' + A.stray, t: () => cardEl(A.stray), txt: 'Fast! Dieser Baustein ist zu viel. Lösch ihn mit dem ×, dann passt alles.' };
    const s = buildStep();
    if (s) { if (tut.failed) { s.key += '!'; s.txt = 'Noch nicht fertig: ' + s.txt; } return s; }
    return { n: 8, key: 'check' + (tut.failed ? '!' : ''), t: () => btn('run'), txt: tut.failed ? 'Die Meldung sagt dir, welches Item falsch gelandet ist. Pass den Flow an und starte den Testlauf noch einmal.' : 'Hier passt noch etwas nicht. Starte den Testlauf: Die Meldung zeigt dir, welches Item falsch landet.' };
  }
  let raf = 0, last = '', lastTxt = '';
  function startTut() { tut = { ack: false, failed: false, key: '', reveal: false, said: new Set() }; root.classList.add('fl-tut'); loop(); }
  function endTut() {
    tut = null; cancelAnimationFrame(raf); raf = 0; root.classList.remove('fl-tut');
    spot.style.display = 'none'; bub.style.display = 'none'; bub.innerHTML = ''; last = ''; lastTxt = ''; announce(srTut, '');
    root.querySelectorAll('.fl-pulse').forEach(b => b.classList.remove('fl-pulse'));
  }
  function loop() { cancelAnimationFrame(raf); if (!tut || !visible) { raf = 0; return; } coachNow(); raf = requestAnimationFrame(loop); }
  function coachNow() {
    if (!tut) return;
    const s = coachStep();
    if (!s) {
      if (last !== 'off') { last = 'off'; tut.key = ''; spot.style.cssText = 'display:none'; bub.style.cssText = 'display:none'; root.querySelectorAll('.fl-pulse').forEach(b => b.classList.remove('fl-pulse')); }
      return;
    }
    const el = s.t ? s.t() : null, inMenu = !!(el && menu.contains(el));
    let focusNext = false;
    if (tut.key !== s.key) {
      tut.key = s.key; tut.reveal = false;
      bub.innerHTML = `<div class="fl-bs">Anleitung · Schritt ${s.n} von ${TOTAL}</div><p>${s.txt}</p><div class="fl-bb"><button type="button" class="fl-skip" data-act="tutend">Anleitung beenden</button>${s.btn ? `<button type="button" class="fl-nx" data-act="tutnext">${s.btn}</button>` : ''}</div>`;
      // jeden Schritt nur einmal ansagen (nicht bei jedem Öffnen und Schließen eines Menüs)
      if (s.txt !== lastTxt && !tut.said.has(s.key)) { lastTxt = s.txt; tut.said.add(s.key); announce(srTut, `Anleitung, Schritt ${s.n} von ${TOTAL}: ${s.txt}`); }
      if (el && !inMenu) see(el, true);
      // „Verstanden“ gleich erreichbar machen, wenn gerade im Spiel gearbeitet wird
      focusNext = !!s.btn && !menuOpen() && root.contains(document.activeElement);
    } else if (tut.reveal) { tut.reveal = false; if (el && !inMenu) see(el, true); }
    // Das Ziel-Plus pulsiert (auch nachdem der Flow neu gezeichnet wurde)
    const pulse = el && el.classList.contains('fl-add') ? el : null;
    root.querySelectorAll('.fl-pulse').forEach(b => { if (b !== pulse) b.classList.remove('fl-pulse'); });
    if (pulse && !pulse.classList.contains('fl-pulse')) pulse.classList.add('fl-pulse');
    // Offene Menüs bleiben frei bedienbar, solange die Anleitung nicht auf einen ihrer Einträge zeigt
    const hide = dlg.open || (menuOpen() && !inMenu);
    const rr = root.getBoundingClientRect();
    let st, bs;
    if (el && !hide && el.getClientRects().length) {
      const r = el.getBoundingClientRect(), pad = 6;
      st = `display:block;left:${r.left - rr.left - pad}px;top:${r.top - rr.top - pad}px;width:${r.width + pad * 2}px;height:${r.height + pad * 2}px`;
      const A = inMenu ? menu.getBoundingClientRect() : r; // bei Menüeinträgen steht die Blase neben dem Menü
      const bw = bub.offsetWidth, bh = bub.offsetHeight;
      let x = Math.min(Math.max(8, A.left - rr.left + A.width / 2 - bw / 2), rr.width - bw - 8), y = A.bottom - rr.top + 14;
      if (y + bh > rr.height - 8 || (A.bottom + 14 + bh > innerHeight - 8 && A.top - bh - 14 > 70)) {
        y = A.top - rr.top - bh - 14;
        if (y < 8 || A.top - bh - 14 < 70) {
          const sx = A.right - rr.left + 14 + bw < rr.width ? A.right - rr.left + 14 : A.left - rr.left - bw - 14;
          if (sx >= 8) { x = sx; y = Math.max(8, Math.min(rr.height - bh - 8, A.top - rr.top + A.height / 2 - bh / 2)); }
          else if (y < 8) y = A.bottom - rr.top + 14;
        }
      }
      bs = `left:${x}px;top:${y}px`;
    } else {
      st = 'display:none';
      const top = Math.max(8, -rr.top + 80);
      bs = `left:${Math.max(8, rr.width / 2 - bub.offsetWidth / 2)}px;top:${Math.min(top, rr.height - bub.offsetHeight - 8)}px`;
    }
    const sig = st + '|' + bs + '|' + hide;
    if (sig !== last) { last = sig; spot.style.cssText = st; bub.style.cssText = bs + (hide ? ';display:none' : ';display:block'); }
    if (focusNext && !hide) { const nx = bub.querySelector('.fl-nx'); if (nx) nx.focus({ preventScroll: true }); }
  }

  // ================= Sichtbarkeit und Größe =================
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(es => {
      visible = es[es.length - 1].isIntersecting; root.classList.toggle('fl-off', !visible);
      if (visible && tut && !raf) loop();
    }).observe(root);
  }
  // Nur auf Breitenänderungen reagieren und erst im nächsten Bild umschalten (sonst meldet der Browser eine Schleife)
  let lastW = -1;
  if ('ResizeObserver' in window) new ResizeObserver(es => { const w = Math.round(es[0].contentRect.width); if (w !== lastW) { lastW = w; requestAnimationFrame(setMode); } }).observe(root);
  else addEventListener('resize', setMode);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!running) fit(); });

  // ================= Los =================
  computePreview();
  setMode();
  header(); trayRender(); foldersRender(); render();
})();
