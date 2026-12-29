{
const $ = i => document.getElementById(i);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
// Team colors: main, trim.
const C={ARI:['#97233f','#ffb612'],ATL:['#a71930','#a5acaf'],BAL:['#29126f','#c9a227'],BUF:['#00338d','#e0263c'],CAR:['#0076b3','#bfc0bf'],CHI:['#13294b','#e64100'],CIN:['#c93a06','#0a0a0a'],CLE:['#4a2a0c','#ff3c00'],DAL:['#002a5c','#b0b7bc'],DEN:['#0a2343','#fc4c02'],DET:['#0070ad','#b0b7bc'],GB:['#204e32','#ffb612'],HOU:['#03202f','#eb0028'],IND:['#003b75','#ffffff'],JAX:['#006778','#d7a22a'],KC:['#c8102e','#ffb612'],LAC:['#0072b1','#ffc20e'],LAR:['#003594','#ffd100'],LV:['#2a2d30','#c4c9cc'],MIA:['#007a82','#fc4c02'],MIN:['#4f2683','#ffc62f'],NE:['#0c2a55','#c8102e'],NO:['#5e4f2c','#d3bc8d'],NYG:['#0b2265','#c9243f'],NYJ:['#115740','#ffffff'],PHI:['#06424d','#a5acaf'],PIT:['#26282a','#ffb612'],SEA:['#002a5c','#69be28'],SF:['#aa0000','#c9a96a'],TB:['#a31a30','#ff7900'],TEN:['#2f6fa8','#c8102e'],WSH:['#5a1414','#ffb612']};
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const pct = v => v > 0 && v < .01 ? '<1%' : v > .99 && v < 1 ? '>99%' : Math.round(v * 100) + '%';
// One side's chance in a game. The favorite is rounded and the other side gets the rest, so the two always add up to 100%.
const chance = p => p >= .5 || p < .01 ? pct(p) : 100 - Math.round(+((1 - p) * 100).toFixed(6)) + '%';
const an = v => (/^(8|11|18)/.test(pct(v)) ? 'an ' : 'a ') + pct(v);
const pt = v => (v > 0 ? '+' : v < 0 ? '\u2212' : '') + Math.abs(v * 100).toFixed(1);
const nth = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
const day = s => new Date(s.slice(0, 10) + 'T12:00');
const short = s => day(s).toLocaleDateString('en-US', {month: 'short', day: 'numeric'});
const paint = t => `background:${C[t][0]};border-color:${C[t][1]}`;
const link = t => '#' + t.toLowerCase();
// Every logo is in logos.webp, eight to a row, in the same order as C.
const LOGOS = Object.keys(C);
const logo = t => { const n = LOGOS.indexOf(t); return n < 0 ? '' : `<span class="logo" style="--x:${n % 8};--y:${n >> 3}" aria-hidden="true"></span>`; };
const cup = `<button class="cup" id="cup" aria-label="Trophy, press to animate"><svg viewBox="0 0 60 120" aria-hidden="true"><defs><clipPath id="egg"><ellipse cx="30" cy="28" rx="15" ry="27"/></clipPath></defs>${[...Array(10).keys()].map(n => `<circle class="spark" cx="30" cy="28" r="1.8" fill="${n % 2 ? '#fff' : '#f7b718'}" style="--a:${n * 36}deg;--n:${n}"/>`).join('')}<path d="M22 52h16l9 62H13z" fill="#c9ccd1"/><path d="M30 52h8l9 62H30z" fill="#8d9299"/><path d="M8 114h44v6H8z" fill="#f7b718"/><g class="ball"><g transform="rotate(24 30 28)"><ellipse cx="30" cy="28" rx="15" ry="27" fill="#e9ebee"/><path d="M30 1a15 27 0 0 1 0 54z" fill="#a9aeb5"/><path d="M30 15v26M26 19h8M26 25h8M26 31h8M26 37h8" stroke="#555a61" stroke-width="2"/><g clip-path="url(#egg)"><path class="shine" d="M22-4h9L22 60h-9z" fill="#fff" opacity=".75"/></g></g></g></svg></button>`;

const swap2 = (away, home, p) => `<div class="odd" aria-hidden="true"><i style="flex:${1 - p};--team:${C[away][0]}"></i><i style="flex:${p};--team:${C[home][0]}"></i></div>`;
const isOut = t => { const x = D.teams[t]; return x.clinch === 'e' || !x.playoffs || (D.seasonOver && !x.title); };
let D, P, shown = '';
// Sections that start closed. The label says what's inside. Opened ones stay open until the page is reloaded,
// also when a live score or the Back link redraws them.
const opened = new Set();
const fold = (key, label, note, body, h = 2) => `<details class="fold" data-fold="${esc(key)}"${opened.has(key) ? ' open' : ''}><summary><h${h}>${esc(label)}</h${h}>${note ? `<small>${esc(note)}</small>` : ''}</summary>${body}</details>`;
document.addEventListener('toggle', e => { const k = e.target.dataset?.fold; if (k) opened[e.target.open ? 'add' : 'delete'](k); }, true);
// Bars grow when they come into view.
const eye = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('wait'); eye.unobserve(e.target); } }));
// Whatever is below the screen dissolves in the first time it's scrolled to. Only this script hides anything, so a page without it still shows it all.
const faded = new WeakSet();
const arrive = new IntersectionObserver(es => es.filter(e => e.isIntersecting).forEach(({target: e}, i) => {
  arrive.unobserve(e); e.classList.remove('below');
  e.animate([{opacity: 0, filter: 'blur(6px)', transform: 'translateY(24px)'}, {opacity: 1, filter: 'none', transform: 'none'}], {duration: 1000, delay: Math.min(i, 6) * 60, easing: 'ease', fill: 'backwards'});
}));
const reveal = root => {
  root.querySelectorAll('.bar, .track, .field, .chance, .score, #chart').forEach(e => { e.classList.add('wait'); eye.observe(e); });
  if (calm.matches) return;
  const late = [...root.querySelectorAll('section > :not(table, .cards, #livecards), tbody tr, .card')].filter(e => !faded.has(e) && !e.parentElement.closest('.fold') && e.getBoundingClientRect().top >= innerHeight);
  root.querySelectorAll('section > *, tbody tr, .card').forEach(e => faded.add(e));
  late.forEach(e => { e.classList.add('below'); arrive.observe(e); });
};

const home = () => {
  const d = D, T = d.teams, B = d.bracket, S = B.super, seed = t => T[t].seed;
  const lose = S.pick === S.home ? S.away : S.home, done = S.final;
  const best = Object.keys(T).sort((a, b) => T[b].title - T[a].title || T[b].conf_odds - T[a].conf_odds || T[b].playoffs - T[a].playoffs || T[b].rating - T[a].rating);
  $('date').textContent = (done ? 'Final result, ' : '') + day(d.updated).toLocaleDateString('en-US', {weekday: 'long', month: 'long', day: 'numeric'});
  $('pick').textContent = `${T[S.pick].name} ${done ? 'beat' : 'over'} the ${T[lose].name} in the Super Bowl`;
  // How long this has been the pick. History dates are updates, not every day.
  const past = d.history.map(e => e.pick), other = past.findLastIndex(t => t !== S.pick), since = other < 0 ? '' : short(d.history[other + 1]?.date || d.updated);
  const held = other < 0 ? '' : other >= past.length - 2 ? ` That's a new pick: it was the ${T[past[other]].name} before.` : ` They've been the pick since ${since}. Before that it was the ${T[past[other]].name}.`;
  $('why').textContent = done ? '' : `They win it all in ${pct(T[S.pick].title)} of simulated seasons.${best[0] !== S.pick ? ` The ${T[best[0]].name} have better odds (${pct(T[best[0]].title)}) but lose in this bracket.` : ''}${held}`;
  if (Date.now() - new Date(d.updated) > 30 * 36e5 && !done) { $('stale').hidden = false; $('stale').firstChild.textContent = `This was last updated ${short(d.updated)}, so newer results may be missing.`; }
  if (d.seasonOver) $('bh').textContent = 'The playoff bracket';
  if (done) $('rows').closest('section').querySelector('h2').textContent = 'The champion';
  $('bnote').textContent = 'Gold marks the predicted winner. Open a round or team for more.';

  const tile = (g, t) => { const won = g.pick === t, odds = won ? g.prob : 1 - g.prob;
    return `<a href="${link(t)}" data-t="${esc(t)}" class="tile${won ? ' won' : ''}" style="--team:${C[t][0]}" aria-label="${esc(T[t].city + ' ' + T[t].name)}, seed ${seed(t)}${won ? ', picked to win' : ''}"><small>${seed(t)}</small><b>${logo(t)}${esc(t)}</b><small>${g.final ? (won ? 'won' : 'lost') : chance(odds)}</small></a>`; };
  const game = g => `<div class="game">${tile(g, g.away)}${tile(g, g.home)}</div>`;
  const low = g => Math.min(seed(g.home), seed(g.away));
  const side = c => [[...B[c].wild].reverse(), [...B[c].div].sort((a, b) => low(a) - low(b)), [B[c].final]].map((gs, r) => `<div class="round" style="--r:${r}">${gs.map(game).join('')}</div>`);
  $('bracket').innerHTML = '<a class="conf afc" href="#afc">AFC<small>Standings</small></a><div class="conf mid"></div><a class="conf nfc" href="#nfc">NFC<small>Standings</small></a>'
    + [['AFC', 'wild'], ['AFC', 'div'], ['AFC', 'final'], ['super'], ['NFC', 'final'], ['NFC', 'div'], ['NFC', 'wild']].map(([c, k]) => { const key = k ? `${c}-${k}` : c, R = roundOf(key.toUpperCase()); return `<a class="cols" href="${R.games.length > 1 ? '#playoff-' + key.toLowerCase() : gameLink(R, 0)}" aria-label="${esc(R.name)}, see the tale of the tape">${k === 'wild' ? 'Wild card' : k === 'div' ? 'Division' : k ? c + ' title' : 'Super Bowl'}</a>`; }).join('')
    + side('AFC').join('') + `<div class="round super" style="--r:3">${cup}<div class="game">${tile(S, S.home)}${tile(S, S.away)}</div></div>` + side('NFC').reverse().join('');

  const inIt = best.filter(t => !isOut(t)), max = T[best[0]].title || 1;
  $('rows').innerHTML = inIt.map((t, i) => { const x = T[t]; return `<tr data-t="${esc(t)}"><td><div>${logo(t)}<span><a href="${link(t)}">${esc(x.name)}</a><small>${esc(x.record)}, ${x.conf} #${x.seed}</small></span></div></td><td>${pct(x.playoffs)}</td><td>${pct(x.conf_odds)}</td><td class="bar"><b>${pct(x.title)}</b><i style="--w:${(x.title / max).toFixed(3)};--i:${i}"></i></td><td>${x.week == null ? 'n/a' : pt(x.week)}</td></tr>`; }).join('');
  const byName = (a, b) => T[a].name < T[b].name ? -1 : 1;
  const out = best.filter(t => !inIt.includes(t)).sort(byName);
  $('gone').innerHTML = out.length ? 'Out of the running: ' + out.map(t => `<a href="${link(t)}">${esc(T[t].name)}</a>`).join(' ') : '';
  $('jump').innerHTML = '<option value="">Go to a team</option>' + [...best].sort(byName).map(t => `<option value="${esc(t)}">${esc(T[t].name)}</option>`).join('');

  const mv = best.filter(t => T[t].day != null).sort((a, b) => T[b].day - T[a].day), up = mv[0], dn = mv[mv.length - 1];
  // Smaller moves than a point can come from luck in the simulation, so they aren't called news.
  const rose = mv.length && T[up].day >= .01, fell = mv.length && T[dn].day <= -.01;
  $('moved').textContent = !mv.length ? '' : `Since ${short(d.prev)}, ` + (rose || fell ? [rose && `the ${T[up].name} gained the most (${pt(T[up].day)} points)`, fell && `the ${T[dn].name} lost the most (${pt(T[dn].day)}${rose ? '' : ' points'})`].filter(Boolean).join(' and ') + '.' : "no title odds have moved by a full point.");
  if (d.weekAgo && Math.round((day(d.updated) - day(d.weekAgo)) / 864e5) !== 7) document.querySelector('[data-sort=week]').firstChild.data = 'Since ' + short(d.weekAgo);
  const first = d.history.findIndex(e => !e.backfilled);
  $('cnote').textContent = first > 0 ? `Points before ${short(d.history[first].date)} were worked out afterward, using only the games played by then.` : '';
  $('how').textContent = `The season is played out ${d.runs.toLocaleString('en-US')} times, and seeding follows the NFL's tiebreakers. A quarterback change moves the rating by the gap between the two, based on three seasons of play. Predicted scores combine the expected margin with how many points each team's games usually have, and missed by about seven points a team in testing. Who to root for compares the simulated seasons where a game went one way with those where it went the other, and leaves out differences under two points. The 2,100 test games are from Week 6 on, use only what had happened before each game plus who started at quarterback, and were not used to tune the model. On 2022 to 2025, the seasons it was tuned on, it picked 68%. Data comes from ESPN and nflverse.`;
  const more = open => { $('odds').classList.toggle('short', !open); $('all').setAttribute('aria-expanded', open); $('all').textContent = open ? 'Show fewer teams' : `Show all ${inIt.length} teams`; };
  $('all').hidden = inIt.length <= 8;
  more(inIt.length <= 8);
  $('all').addEventListener('click', () => more($('odds').classList.contains('short')));
  picker(best, inIt);
  const ro = new ResizeObserver(chart);
  ro.observe($('chart'));
};

// Teams on the chart. Each keeps its color while it stays on; the choice is remembered in this browser.
const INK = [...Array(8).keys()].map(n => `var(--c${n})`), KEY = 'chart-teams';
let slots = [], fresh = new Set();
const shown8 = () => slots.filter(Boolean);
const toggle = t => {
  const i = slots.indexOf(t);
  if (i >= 0) slots[i] = null;
  else { const free = INK.findIndex((_, n) => !slots[n]); if (free < 0) return; slots[free] = t; fresh.add(t); }
};
const picker = (best, alive) => {
  const top = best.slice(0, 5), name = t => D.teams[t].name;
  const save = v => { try { v ? localStorage.setItem(KEY, JSON.stringify(v)) : localStorage.removeItem(KEY); } catch {} };
  const start = list => { slots = []; list.forEach(toggle); };
  let saved; try { saved = JSON.parse(localStorage.getItem(KEY)); } catch {}
  start(Array.isArray(saved) && saved.some(t => D.teams[t]) ? saved.filter(t => D.teams[t]) : top);
  const gone = best.filter(t => !alive.includes(t)).sort((a, b) => name(a) < name(b) ? -1 : 1);
  $('chips').innerHTML = [...alive, ...gone].map(t => `<button type="button" data-t="${esc(t)}">${esc(name(t))}</button>`).join('');
  $('addgone').innerHTML = '<option value="">Add an eliminated team</option>' + gone.map(t => `<option value="${esc(t)}">${esc(name(t))}</option>`).join('');
  $('addgone').hidden = !gone.length;
  const paintChips = () => {
    const full = shown8().length >= INK.length;
    $('chips').querySelectorAll('button').forEach(c => {
      const i = slots.indexOf(c.dataset.t), on = i >= 0;
      c.setAttribute('aria-pressed', on); c.style.setProperty('--c', on ? INK[i] : ''); c.disabled = full && !on;
      c.hidden = !on && gone.includes(c.dataset.t);
    });
    $('addgone').disabled = full;
    $('limit').textContent = full ? 'That\u2019s the most that fit. Remove one to add another.' : '';
  };
  const change = (t, list) => { list ? start(list) : toggle(t); save(list ? null : shown8()); paintChips(); chart(); };
  $('chips').addEventListener('click', e => { const c = e.target.closest('button'); if (c) change(c.dataset.t); });
  $('addgone').addEventListener('change', e => { const t = e.target.value; e.target.value = ''; if (t && !slots.includes(t)) change(t); });
  $('reset').addEventListener('click', () => change(null, top));
  const lift = t => $('chart').querySelectorAll('[data-l]').forEach(p => p.classList.toggle('dim', Boolean(t) && p.dataset.l !== t));
  const over = e => { const t = e.target.closest?.('button')?.dataset.t; lift(slots.includes(t) ? t : ''); };
  $('chips').addEventListener('pointerover', e => e.pointerType === 'mouse' && over(e));
  $('chips').addEventListener('pointerleave', () => lift());
  paintChips();
};

const chart = () => {
  const s = $('chart'), T = D.teams, H = D.history, W = s.clientWidth, h = 290, L = 36, R = 86, lead = shown8();
  if (!W) return;
  s.setAttribute('aria-label', lead.length ? 'Title odds over time for the ' + lead.map(t => T[t].name).join(', ') : 'No teams picked');
  if (!lead.length) { s.innerHTML = `<text x="${W / 2}" y="${h / 2}" text-anchor="middle" style="fill:var(--soft)" font-size="16">Pick a team above to see its line.</text>`; return; }
  const t0 = +day(H[0].date), end = H[H.length - 1], t1 = +day(end.date), hi = Math.max(.02, ...H.flatMap(e => lead.map(t => e.title[t]))) * 1.08;
  const X = e => L + (W - L - R) * (t1 > t0 ? (day(e.date) - t0) / (t1 - t0) : 1), Y = v => h - 28 - (h - 44) * v / hi, step = [.005, .01, .02, .05, .1, .2].find(n => hi / n <= 6);
  const shade = t => INK[slots.indexOf(t)];
  let o = '';
  for (let v = 0; v <= hi; v += step) o += `<path d="M${L} ${Y(v)}H${W - R}" style="stroke:var(--dim)"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end" style="fill:var(--soft)">${+(v * 100).toFixed(1)}%</text>`;
  let last = -99;
  const ys = lead.map(t => [t, Y(end.title[t])]).sort((a, b) => a[1] - b[1]).map(([t, y]) => [t, last = Math.max(y, last + 16)]);
  for (let i = ys.length - 1, lim = h - 28; i >= 0; i--, lim -= 16) ys[i][1] = Math.min(ys[i][1], lim);
  lead.forEach(t => { o += `<path data-l="${esc(t)}"${fresh.has(t) ? ' class="l"' : ''} pathLength="1" d="M${H.map(e => X(e) + ' ' + Y(e.title[t])).join('L')}" fill="none" style="stroke:${shade(t)}" stroke-width="3" stroke-linejoin="round"/>`; });
  ys.forEach(([t, y]) => { o += `<text data-l="${esc(t)}" x="${W - R + 8}" y="${y + 4}" style="fill:${shade(t)}" font-weight="600">${esc(T[t].name)}</text>`; });
  o += `<text x="${L}" y="${h - 6}" style="fill:var(--soft)">${short(H[0].date)}</text>` + (H.length > 1 ? `<text x="${W - R}" y="${h - 6}" text-anchor="end" style="fill:var(--soft)">${short(end.date)}</text>` : '');
  s.innerHTML = o;
  if (!s.classList.contains('wait')) fresh = new Set();
};

const fmt = (v, f) => { if (f === '%') return (v * 100).toFixed(1) + '%'; const n = +v.toFixed(+f.slice(-1)); return (f[0] === '+' && n > 0 ? '+' : n < 0 ? '\u2212' : '') + Math.abs(n).toFixed(+f.slice(-1)); };
// Where each position lines up: full name, left %, row. Both sides share one grid of seven even
// columns and three rows. Drawn from behind the offense, so the defense's right side is on the left.
const COL = [6.5, 21, 35.5, 50, 64.5, 79, 93.5];
const OFF = {WR: [['Receiver', COL[0], 0], ['Receiver', COL[6], 1], ['Receiver', COL[0], 1]], LT: [['Left tackle', COL[1], 0]], LG: [['Left guard', COL[2], 0]], C: [['Center', COL[3], 0]], RG: [['Right guard', COL[4], 0]], RT: [['Right tackle', COL[5], 0]], TE: [['Tight end', COL[6], 0]], QB: [['Quarterback', COL[3], 1]], RB: [['Running back', COL[3], 2]]};
const BACKS = {RCB: [['Cornerback', COL[0], 1]], LCB: [['Cornerback', COL[6], 1]], FS: [['Free safety', 28.25, 0]], SS: [['Strong safety', 71.75, 0]]};
const DEF43 = {...BACKS, RDE: [['Defensive end', 28.25, 2]], RDT: [['Defensive tackle', 42.75, 2]], LDT: [['Defensive tackle', 57.25, 2]], LDE: [['Defensive end', 71.75, 2]], WLB: [['Outside linebacker', 28.25, 1]], MLB: [['Middle linebacker', COL[3], 1]], SLB: [['Outside linebacker', 71.75, 1]]};
const DEF34 = {...BACKS, WLB: [['Outside linebacker', COL[1], 2]], RDE: [['Defensive end', COL[2], 2]], NT: [['Nose tackle', COL[3], 2]], LDE: [['Defensive end', COL[4], 2]], SLB: [['Outside linebacker', COL[5], 2]], RILB: [['Inside linebacker', COL[2], 1]], LILB: [['Inside linebacker', COL[4], 1]]};
const SHORT = {RCB: 'CB', LCB: 'CB', FS: 'S', SS: 'S', RDE: 'DE', LDE: 'DE', RDT: 'DT', LDT: 'DT', WLB: 'LB', MLB: 'LB', SLB: 'LB', RILB: 'LB', LILB: 'LB'};
// Position groups: color variable, name in the key, positions. The first four are offense.
const GROUPS = [['qb', 'Quarterback', 'QB'], ['backs', 'Running back', 'RB'], ['wide', 'Receivers and tight end', 'WR TE'], ['ink', 'Offensive line', 'LT LG C RG RT'], ['ink', 'Defensive line', 'DE DT NT'], ['backs', 'Linebackers', 'LB'], ['wide', 'Corners and safeties', 'CB S']];
const groupColor = pos => GROUPS.find(g => g[2].split(' ').includes(SHORT[pos] || pos))[0];
const groupKey = GROUPS.map(([color, name], i) => `<span><b style="color:var(--${color})">${i < 4 ? 'O' : 'X'}</b> ${name}</span>`).join('');
const formation = (rows, spots) => {
  const used = {}, extra = [], mark = spots === OFF ? 'O' : 'X';
  const men = rows.map((r, i) => {
    const s = spots[r.pos]?.[used[r.pos] = (used[r.pos] ?? -1) + 1];
    if (!s) { extra.push(`${r.pos === 'NB' ? 'Extra corner on passing downs' : r.pos}: ${r.name}`); return ''; }
    if (r.next) extra.push(`In for ${r.name}: ${r.next}`);
    const cut = r.name.indexOf(' '), first = r.name.slice(0, cut), last = r.name.slice(cut + 1).replace(/ (Jr\.|Sr\.|I{2,3}|IV|V)$/, '');
    const full = `${r.name}, ${s[0].toLowerCase()}${r.status ? ', ' + r.status.toLowerCase() : ''}`;
    return `<div class="man${r.status ? ' hurt' : ''}" style="left:${s[1]}%;top:${s[2] * 114}px;--i:${i};--group:var(--${groupColor(r.pos)})" title="${esc(full)}"><b aria-hidden="true">${mark}</b><span${last.length > 13 ? ' class="long"' : ""} aria-label="${esc(full)}">${esc(first)}<br>${esc(last)}<small>${SHORT[r.pos] || r.pos}</small></span></div>`;
  }).join('');
  return `<div class="field ${mark === 'O' ? 'off' : 'def'}">${men}</div><p class="soft extra">${extra.map(e => esc(e)).join('<br>')}</p>`;
};
// My team. The choice is remembered in this browser only.
const MINE = 'my-team', GOAL = {playoffs: 'make the playoffs', bye: 'get the top seed', title: 'win it all'};
const myTeam = () => { try { const t = localStorage.getItem(MINE); return D.teams[t] ? t : ''; } catch { return ''; } };
const follow = t => { try { t ? localStorage.setItem(MINE, t) : localStorage.removeItem(MINE); } catch {} mine(); };
const causes = t => {
  const T = D.teams, w = T[t].why;
  if (!w || (isOut(t) && !w.from)) return null;
  const own = w.games.map(([o, a, b], i) => `${i ? a > b ? 'beat' : a < b ? 'lost to' : 'tied' : a > b ? 'Beat' : a < b ? 'Lost to' : 'Tied'} the ${T[o].name} ${a}\u2013${b}`).join(', ');
  const label = {own, others: "Other teams' results", results: 'Results since then', rating: 'New rating from recent scores', quarterbacks: 'Quarterback news'};
  const parts = w.parts.filter(p => Math.abs(p[1]) >= .01), old = w.from > .9995 ? .9995 : w.from;
  return {key: 'why', label: 'Why their odds moved', note: `${pct(old)} to ${pct(T[t][w.goal])}`, body: `<p class="soft">Chance to ${GOAL[w.goal]}: ${pct(old)} on ${short(w.since)}, ${pct(T[t][w.goal])} now.</p>${parts.map(([k, v]) => `<div class="row pair"><span>${esc(label[k])}</span><b${v > 0 ? ' class="up"' : ''}>${pt(v)} points</b></div>`).join('') || '<p>Nothing has moved it by a full point.</p>'}`};
};
const rooting = (t, own = true) => {
  const T = D.teams, r = T[t].root;
  if (isOut(t) || D.seasonOver || r === undefined) return null;
  const games = (r?.games || []).filter(g => own || g[1] !== t);
  const row = ([id, a, b, yes, no]) => {
    const m = P && findGame(id), end = m && finalOf(m.g), won = end && (m.home === a ? end[0] - end[1] : end[1] - end[0]);
    const note = !m ? '\u00a0' : end ? `Final, ${won > 0 ? 'went' : won < 0 ? "didn't go" : 'tied, so it only half went'} their way` : liveOf(m.g) ? 'On now' : m.g.tbd ? 'Time not set' : new Date(m.g.date).toLocaleString('en-US', {weekday: 'short', hour: 'numeric', minute: '2-digit'}) + (m.g.tv ? ', ' + m.g.tv : '');
    return `<a class="row pair" href="#game-${esc(id)}"><span>${esc(T[a].name)} over ${esc(T[b].name)}<small>${esc(note)}</small></span><b class="up">${pct(yes)}<small>${pct(no)} if not</small></b></a>`;
  };
  const [first] = games, n = Math.min(games.length, 5);
  return {key: 'root', label: 'Who to root for', note: first ? `${T[first[1]].name} over ${T[first[2]].name}${n > 1 ? ` and ${n - 1} more` : ''}` : 'Nothing big left this week', body: first ? `<p class="soft">Week ${r.week}. Their chance to ${GOAL[r.goal]} after each result.</p>${games.slice(0, 5).map(row).join('')}` : `<p class="soft">No ${own ? '' : 'other '}game left this week changes their odds by much.</p>`};
};
const mine = () => {
  const T = D.teams, t = myTeam(), names = Object.keys(T).sort((a, b) => T[a].name < T[b].name ? -1 : 1);
  const pick = `<select id="follow" aria-label="${t ? 'Change your team' : 'Pick your team'}"><option value="">${t ? 'Change team' : 'Pick your team'}</option>${t ? '<option value="-">Stop following</option>' : ''}${names.filter(n => n !== t).map(n => `<option value="${esc(n)}">${esc(T[n].name)}</option>`).join('')}</select>`;
  if (!t) $('mine').innerHTML = `<div class="ask"><div><h2>My team</h2><p class="soft">See your team's odds, why they moved and who to root for.</p></div>${pick}</div>`;
  else {
    const x = T[t], g = P?.teams[t].schedule.find(g => !finalOf(g)), out = isOut(t), blocks = [rooting(t), causes(t)].filter(Boolean);
    const next = !P ? '&nbsp;' : !g ? 'No games left on the schedule.' : `<a href="#game-${esc(g.id)}">${liveOf(g) ? 'On now' : 'Next'}: ${g.where} the ${esc(T[g.opp].name)}</a>, ${esc(when(g))}${liveOf(g) ? `. ${chance(g.prob)} to win before kickoff.` : `. ${chance(g.prob)} to win.`}`;
    $('mine').innerHTML = `<div class="ask"><h2>My team</h2>${pick}</div><a class="fan" href="${link(t)}" style="${paint(t)}"><span class="who">${logo(t)}<span><b>${esc(x.city)} ${esc(x.name)}</b><small>${esc(x.record)}, ${out ? 'out of the playoffs' : `${x.conf} #${x.seed} seed`}</small></span></span>${out ? '' : `<span class="odds">${[['Make the playoffs', x.playoffs], ['Reach the Super Bowl', x.conf_odds], ['Win it all', x.title]].map(([l, v]) => `<span><span class="big">${pct(v)}</span><span>${l}</span></span>`).join('')}</span>`}</a><p class="next">${next}</p>${blocks.length ? `<div class="two">${blocks.map(b => `<div>${fold('mine-' + b.key, b.label, b.note, b.body, 3)}</div>`).join('')}</div>` : ''}`;
  }
  $('rows').querySelectorAll('tr').forEach(r => r.classList.toggle('me', r.dataset.t === t));
  $('follow').addEventListener('change', e => { const v = e.target.value; if (v) { follow(v === '-' ? '' : v); $('follow').focus(); } });
};

const teamView = t => {
  const T = D.teams, x = T[t], p = P.teams[t], n = p.notes, out = isOut(t), beaten = out && x.playoffs > 0;
  const meta = Object.fromEntries([...P.basic, ...P.advanced].map(m => [m[0], m]));
  const stat = ([k, label, about, , f], i) => { const [v, r] = p.stats[k]; return `<div class="row${r <= 8 ? ' good' : ''}"><span>${esc(label)}${about ? `<small>${esc(about)}</small>` : ''}</span><b>${fmt(v, f)}</b><span class="soft">${nth(r)}</span><div class="track"><i style="width:${(33 - r) / 32 * 100}%;--i:${i}"></i></div></div>`; };
  const need = (q, i) => { const m = q.stat && meta[q.stat]; return `<li style="--i:${i}"><b>${esc(q.do)}</b>${esc(q.why)}${m ? `<em>${esc(m[1])}: ${fmt(p.stats[q.stat][0], m[4])}, ${nth(p.stats[q.stat][1])} in the NFL</em>` : ''}</li>`; };
  const o = formation(p.lineup.offense, OFF), d = formation(p.lineup.defense, p.lineup.defense.some(r => r.pos === 'NT') ? DEF34 : DEF43);
  const starters = [...p.lineup.offense, ...p.lineup.defense].filter(r => r.status && !p.injuries.some(i => i.name === r.name));
  const hurt = [...p.injuries, ...starters.map(r => ({name: r.name, pos: SHORT[r.pos] || r.pos, status: r.status}))];
  const q = p.qb, swap = q && !out ? `<h3>Quarterback</h3><p>${q.missing ? `${esc(q.name)} is in for ${esc(q.missing.name)}, who is ${q.missing.back && q.missing.back < D.season + 1 + '-02-14' ? 'expected back around ' + short(q.missing.back) : q.missing.back ? 'out for the season' : 'out with no return date'}.` : `${esc(q.name)} is the starter, but others have filled in for part of the season.`} ${Math.abs(q.points) < .5 ? 'That barely changes their rating.' : `The model rates the ${esc(x.name)} ${Math.abs(q.points).toFixed(1)} points a game ${q.points < 0 ? 'worse' : 'better'} than their results so far.`}</p>` : '';
  const nx = p.schedule.find(g => !g.score), sw = p.next;
  const swing = nx && sw && sw.win && sw.lose && !out ? `<h3>What the next game is worth</h3>${[['Win', sw.win], ['Lose', sw.lose]].map(([w, s], i) => `<div class="row${i ? '' : ' good'}"><span>${w} ${nx.where === 'at' ? 'at' : 'against'} the ${esc(T[nx.opp].name)}<small>${pct(s.playoffs)} to make the playoffs, ${pct(s.bye)} for the top seed</small></span><b>${pct(s.title)}</b><span class="soft">title</span><div class="track"><i style="width:${s.title / Math.max(sw.win.title, sw.lose.title, .001) * 100}%"></i></div></div>`).join('')}` : '';
  const games = p.schedule.map((g, i) => tile(t, g, i)).join(''), fan = [rooting(t, !swing), causes(t)].filter(Boolean);
  $('team').innerHTML = `<div class="in top"><a class="back" href="#playoffs"><span aria-hidden="true">\u2190</span>Playoffs</a><button type="button" class="star" aria-pressed="${myTeam() === t}">${myTeam() === t ? 'Your team' : 'Make this my team'}</button></div>
<header class="hero" id="hero" style="${paint(t)}"><div class="in">${logo(t)}<p>${esc(x.record)}, ${beaten ? 'knocked out in the playoffs' : out ? 'eliminated' : `${x.conf} #${x.seed} seed`}</p><h1 tabindex="-1" id="tname">${esc(x.city)} ${esc(x.name)}</h1>
<div class="odds">${[['Make the playoffs', x.playoffs], ['Get the top seed', p.bye], ['Reach the Super Bowl', x.conf_odds], ['Win it all', x.title]].map(([l, v]) => `<div><span class="big">${pct(v)}</span><span>${l}</span></div>`).join('')}</div></div></header>
${n && !beaten ? `<section class="in"><h2>${out ? 'What has to change' : D.seasonOver && x.title === 1 ? 'What they needed to win it' : 'Their best path to the title'}</h2><p class="soft">Written ${short(n.date)} with that day's numbers.${n.needs.some(q => q.stat) ? ' Gold lines are current.' : ''}</p><p class="blurb">${esc(n.blurb)}</p><ul class="needs">${n.needs.map(need).join('')}</ul>${swap}${fold(t + '-edge', 'Biggest strength and risk', '', `<div class="two"><div><h4>Strength</h4><p>${esc(n.strength)}</p></div><div><h4>Risk</h4><p>${esc(n.risk)}</p></div></div>`, 3)}</section>` : ''}
${swing || fan.length ? `<section class="in"><h2>This week</h2>${swing}<div class="two">${fan.map(b => `<div>${fold(t + '-' + b.key, b.label, b.note, b.body, 3)}</div>`).join('')}</div></section>` : ''}
<section class="in">${fold(t + '-stats', 'Stats', `${nth(p.stats.ppg[1])} in scoring, ${nth(p.stats.papg[1])} in points allowed`, `<p class="soft">Bars show league rank. Gold is top eight.</p><div class="two"><div><h3>Basics</h3>${P.basic.map(stat).join('')}<h3>Team leaders</h3>${p.leaders.map(l => `<div class="row pair"><span>${esc(l.name)}<small>${esc(l.cat)}${l.gone ? ', no longer on the team' : ''}</small></span><b>${esc(l.line)}</b></div>`).join('')}</div><div><h3>Advanced</h3>${P.advanced.map(stat).join('')}</div></div>`)}</section>
<section class="in"><h2>Lineup</h2><p class="key">${groupKey}<span><b class="y">Name</b> Yellow = injured</span></p><div class="sides"><div><h3>Offense</h3>${o}</div><div><h3>Defense</h3>${d}</div></div>
${hurt.length ? fold(t + '-hurt', 'Who is hurt', hurt.length + (hurt.length > 1 ? ' players' : ' player'), `<div class="two">${hurt.map(i => `<div class="row pair"><span>${esc(i.name)}<small>${esc(i.pos)}${i.what ? ', ' + esc(i.what.toLowerCase()) : ''}</small></span><b>${esc(i.status)}</b></div>`).join('')}</div>`, 3) : ''}</section>
<section class="in">${fold(t + '-season', 'Season', `${x.record}, every game`, `<p class="soft">Open a game for its recap or preview.</p><div class="games">${games}</div>`)}</section>
<section class="in soft src"><p>Stats updated ${short(P.updated)}.</p>${n && !beaten ? fold(t + '-src', 'Write-up sources', String(n.sources.length), n.sources.filter(s => /^https:\/\//.test(s.url)).map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a>`).join(''), 3) : ''}</section>`;
};

// Game screens. Pairs are always [away, home].
let G, Q;
const vs = (label, a, b, av, bv, better, note = '') => {
  // Bars share one scale; the better side is gold.
  const top = Math.max(Math.abs(av), Math.abs(bv)) || 1, win = av === bv ? '' : (better === 'low' ? av < bv : av > bv) ? 'a' : 'b';
  return `<div class="duel ${win && 'win-' + win}"><b>${esc(a)}</b><span>${esc(label)}${note ? `<small>${esc(note)}</small>` : ''}</span><b>${esc(b)}</b><div class="track"><i style="width:${Math.abs(av) / top * 100}%"></i></div><div class="track"><i style="width:${Math.abs(bv) / top * 100}%"></i></div></div>`;
};
const when = g => { const d = new Date(g.date); return g.tbd ? day(g.date).toLocaleDateString('en-US', {month: 'long', day: 'numeric'}) + ', time not set' : d.toLocaleDateString('en-US', {weekday: 'long', month: 'long', day: 'numeric'}) + ', ' + d.toLocaleTimeString('en-US', {hour: 'numeric', minute: '2-digit', timeZoneName: 'short'}); };
const roundName = g => g.type === 3 ? {1: 'Wild card', 2: 'Division round', 3: 'Conference title', 5: 'Super Bowl'}[g.week] || 'Playoffs' : 'Week ' + g.week;
const findGame = id => {
  for (const [t, p] of Object.entries(P.teams)) { const g = p.schedule.find(g => g.id === id && g.home); if (g) return {g, home: t, away: g.opp}; }
  return null;
};
// The home page: today's pick, and the games on now, today or this week.
const front = () => {
  const T = D.teams, S = D.bracket.super, lose = S.pick === S.home ? S.away : S.home, done = S.final;
  $('updated').textContent = `Updated ${day(D.updated).toLocaleDateString('en-US', {weekday: 'long', month: 'long', day: 'numeric'})}.`;
  const box = (href, top, head, text, more) => `<a class="card" href="${href}"><small class="soft">${top}</small><b>${head}</b><span class="soft">${text} <u>${more}</u></span></a>`;
  const pick = box('#playoffs', done ? 'Super Bowl champion' : 'Title pick', `${logo(S.pick)}${esc(T[S.pick].name)} ${done ? 'beat' : 'over'} the ${esc(T[lose].name)}`, done ? 'The season is over.' : `They win it all ${pct(T[S.pick].title)} of the time.`, 'See the bracket');
  let games = '';
  if (P) {
    const left = allGames().filter(m => !finalOf(m.g)), on = left.filter(m => liveOf(m.g)?.state === 'in' || (kicked(m.g) && Date.now() - new Date(m.g.date) < 4 * HOUR)), wait = left.filter(m => !on.includes(m) && !kicked(m.g));
    const date = new Date().toDateString(), today = wait.filter(m => !m.g.tbd && new Date(m.g.date).toDateString() === date), week = wait.filter(m => weekKey(m.g) === weekKey(wait[0].g)), list = today.length ? today : week;
    const count = n => `${n} game${n === 1 ? '' : 's'}`, close = [...list].sort((a, b) => Math.abs(a.g.prob - .5) - Math.abs(b.g.prob - .5))[0];
    games = on.length ? box('#games', `${dot}Live`, `${count(on.length)} on now`, today.length ? `${today.length} more later today.` : 'Scores update every 20 seconds.', 'See the scores')
      : list.length ? box('#games', today.length ? new Date().toLocaleDateString('en-US', {weekday: 'long', month: 'long', day: 'numeric'}) : esc(roundName(list[0].g)), `${count(list.length)} ${today.length ? 'today' : 'to come'}`, list.length > 1 ? `The closest is ${esc(title(close))}.` : `${esc(title(close))}.`, list.length > 1 ? 'See them all' : 'See the pick')
      : box('#report', 'Report card', 'How the picks did', 'No games are on the schedule right now.', 'See the results');
    const all = allGames().map(grade).filter(Boolean), n = all.filter(x => !x.tie).length, right = all.filter(x => x.right).length;
    $('sofar').textContent = n ? `This season it has ${right} of ${n} right since it started saving picks on ${day(Object.values(Q).map(s => s.made).sort()[0]).toLocaleDateString('en-US', {month: 'long', day: 'numeric'})}.` : '';
  }
  const html = pick + games;
  if ($('now').innerHTML !== html) $('now').innerHTML = html;
};
// Playoff rounds in the bracket: AFC-WILD, NFC-DIV, AFC-FINAL, SUPER and so on.
const roundOf = key => {
  const [c, k] = key.split('-'), B = D.bracket;
  if (key === 'SUPER') return {key, name: 'Super Bowl', games: [B.super]};
  const list = B[c]?.[k?.toLowerCase()], name = {WILD: 'wild card round', DIV: 'division round', FINAL: 'title game'}[k];
  return list && name ? {key, conf: c, name: `${c} ${name}`, games: [list].flat()} : null;
};
const title = ({g, home, away}) => `${D.teams[away].name} ${g.neutral ? 'vs.' : 'at'} ${D.teams[home].name}`;
const real = b => b.id && P ? findGame(b.id) : null;
const gameLink = (R, i) => R.games[i].id ? '#game-' + esc(R.games[i].id) : `#playoff-${R.key.toLowerCase()}${R.games.length > 1 ? '-' + (i + 1) : ''}`;
// A bracket game in the same shape as a schedule game, so both use one tale of the tape.
const projected = (R, i) => {
  const b = R.games[i], at = R.key === 'SUPER' ? 'Neutral field' : P.teams[b.home].schedule.filter(g => g.home && !g.neutral).map(g => g.venue)[0];
  return {home: b.home, away: b.away, g: {type: 3, projected: true, neutral: R.key === 'SUPER', name: R.name, venue: at, prob: b.pick === b.home ? b.prob : 1 - b.prob, by: b.by, pred: b.pred, why: b.why, qbs: b.qbs, chance: b.chance}};
};
const points = v => { const n = Math.abs(v).toFixed(1).replace('.0', ''); return `${n} point${n === '1' ? '' : 's'}`; };
// One line on what decides the pick. `why` is [team rating, quarterback changes, home field] for the home team.
const reason = ({g, home, away}) => {
  const T = D.teams, w = g.by >= 0 ? home : away, l = w === home ? away : home, s = w === home ? 1 : -1;
  const parts = g.why.map((v, i) => ({i, v: v * s})), plus = parts.filter(p => p.v >= .5).sort((a, b) => b.v - a.v), minus = parts.filter(p => p.v <= -.5).sort((a, b) => a.v - b.v)[0];
  if (!plus.length) return `Almost nothing separates these teams, so this pick is close to a coin flip.`;
  const good = [`they've been the better team this season, worth ${points(plus[0].v)}`, `quarterback changes help them by ${points(plus[0].v)}`, `they're at home, worth ${points(plus[0].v)}`][plus[0].i];
  const bad = minus && [`The ${T[l].name} have been the better team this season, which takes back ${points(minus.v)}`, `Quarterback changes give back ${points(minus.v)}`, `Home field gives the ${T[l].name} ${points(minus.v)} back`][minus.i];
  return `The ${T[w].name} get the pick mostly because ${good}.${bad ? ` ${bad}.` : ''}`;
};
const upset = ({g, home, away}) => {
  const dog = g.prob >= .5 ? away : home, p = Math.min(g.prob, 1 - g.prob), word = p >= .45 ? 'Toss-up' : p >= .35 ? 'Upset watch' : p >= .2 ? 'Upset possible' : 'Upset unlikely';
  return {word, html: `<div class="upset"><div><b>${word}</b><span>${esc(D.teams[dog].name)} win ${chance(p)} of the time</span></div>${swap2(away, home, g.prob)}</div>`};
};
const top = (away, home, g, side, sub, open, guess) => {
  const T = D.teams, club = (t, i) => `<a href="${link(t)}"${!open && side[i] > side[1 - i] ? ' class="won"' : ''} style="--team:${C[t][0]}">${logo(t)}<span>${esc(T[t].city)}</span><b>${esc(T[t].name)}</b><small>${esc(T[t].record)} this season</small><strong data-k${guess ? ' class="guess"' : ''}>${side[i]}</strong>${sub ? `<small>${sub[i]}</small>` : ''}</a>`;
  return `<header class="match" id="hero"><h1 class="hide" tabindex="-1" id="tname">${esc(title({g, home, away}))}</h1>${club(away, 0)}${club(home, 1)}</header><p class="in soft where">${esc((g.projected ? [g.name, 'projected matchup', g.venue] : [roundName(g), when(g), g.venue, !g.score && g.tv]).filter(Boolean).join(' \u00b7 '))}</p>`;
};

// Only games with a prediction saved before kickoff have this.
const versus = (away, home, g, [as, hs]) => {
  const s = Q?.[g.id], T = D.teams; if (!s) return '';
  const w = s.prob >= .5 ? home : away, right = as !== hs && (hs > as) === (w === home);
  return `<section class="in"><h2>Predicted vs. actual</h2><p class="blurb">The model said ${esc(T[away].name)} ${s.pred[1]}, ${esc(T[home].name)} ${s.pred[0]}. It gave the ${esc(T[w].name)} ${an(Math.max(s.prob, 1 - s.prob))} chance, and ${as === hs ? 'the game ended in a tie' : right ? 'got it right' : `the ${esc(T[w === home ? away : home].name)} won instead`}.</p><p class="soft note">Predicted ${short(s.made)}, before kickoff. <a href="#report">See the full report card</a></p></section>`;
};

const recapView = ({g, home, away}, r) => {
  const T = D.teams, [as, hs] = r.score, w = as > hs ? 0 : hs > as ? 1 : -1, names = [T[away].name, T[home].name], S = r.stats;
  const n = v => parseFloat(v) || 0, rate = v => { const [m, a] = String(v).split('-').map(Number); return a ? m / a : 0; }, secs = v => { const [m, s] = String(v).split(':').map(Number); return m * 60 + s; };
  const rows = [['Total yards', 'yards', n], ['Passing yards', 'pass', n], ['Rushing yards', 'rush', n], ['Yards per play', 'ypp', n], ['First downs', 'first', n], ['Third downs made', 'third', rate], ['Red zone touchdowns', 'red', rate], ['Turnovers', 'to', n, 'low'], ['Times sacked', 'sacked', n, 'low'], ['Penalty yards', 'pen', v => n(String(v).split('-')[1]), 'low'], ['Time with the ball', 'top', secs]]
    .filter(([, k]) => S[k] && S[k].every(v => v != null));
  const text = (k, v) => k === 'sacked' ? v.split('-')[0] : k === 'pen' ? v.split('-')[1] : k === 'third' || k === 'red' ? v.replace('-', ' of ') : v;
  // The story: where the winner had the clearest edge.
  const l = 1 - w, edge = [];
  if (w >= 0) {
    const d = k => n(S[k]?.[w]) - n(S[k]?.[l]);
    if (d('to') < 0) edge.push(`won the turnover battle ${n(S.to[l])} to ${n(S.to[w])}`);
    if (d('yards') >= 50) edge.push(`gained ${d('yards')} more yards`);
    if (d('rush') >= 50) edge.push(`ran for ${S.rush[w]} yards to ${S.rush[l]}`);
    if (d('sacked') <= -2) edge.push(`had ${n(S.sacked[l])} sacks to ${n(S.sacked[w])}`);
    if (rate(S.third?.[w]) - rate(S.third?.[l]) >= .15) edge.push(`converted ${text('third', S.third[w])} third downs`);
  }
  const list = edge.slice(0, 3), said = list.length > 1 ? list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1] : list[0];
  const low = !r.range || w < 0 ? 1 : w ? r.range[0] : 1 - r.range[1];
  const ot = Math.max(...r.lines.map(x => x.length)) > 4;
  const story = w < 0 ? `The ${names[0]} and ${names[1]} tied ${as}\u2013${hs}.` : `The ${names[w]} beat the ${names[l]} ${Math.max(as, hs)}\u2013${Math.min(as, hs)}${ot ? ' in overtime' : ''}. ${said ? `They ${said}.` : `The ${names[l]} had the edge in most of the stats, but not on the scoreboard.`}${low < .25 ? ` At one point they had only ${low < .01 ? 'a 1% or lower' : an(low)} chance to win.` : ''}`;
  const qs = Math.max(...r.lines.map(x => x.length)), quarter = q => q > 4 ? 'OT' : 'Q' + q;
  const line = i => `<tr${w === i ? ' class="lead"' : ''}><td>${esc(names[i])}</td>${Array.from({length: qs}, (_, q) => `<td>${r.lines[i][q] ?? 0}</td>`).join('')}<td><b>${r.score[i]}</b></td></tr>`;
  $('team').innerHTML = top(away, home, g, r.score)
    + `<section class="in"><h2>What happened</h2><p class="blurb">${esc(story)}</p>
<table class="line"><thead><tr><th>Team</th>${Array.from({length: qs}, (_, q) => `<th>${quarter(q + 1)}</th>`).join('')}<th>Final</th></tr></thead><tbody>${line(0)}${line(1)}</tbody></table>
${r.chance.length > 5 ? `<h3>Chance to win as the game went on</h3>${chanceChart(r.chance, names)}` : ''}</section>
${versus(away, home, g, r.score)}<section class="in">${fold(g.id + '-stats', 'Team stats', S.yards ? `Yards: ${S.yards.join('\u2013')}` : '', `<div class="sidehead"><b>${logo(away)}${esc(names[0])}</b><b>${logo(home)}${esc(names[1])}</b></div>${rows.map(([label, k, f, better]) => vs(label, text(k, S[k][0]), text(k, S[k][1]), f(S[k][0]), f(S[k][1]), better)).join('')}`)}</section>
<section class="in">${fold(g.id + '-stars', 'Top players', r.stars.map(s => s[0]?.[1].split(' ').slice(1).join(' ')).filter(Boolean).join(', '), `<div class="two">${r.stars.map((s, i) => `<div><h3>${esc(names[i])}</h3>${s.map(([cat, who, what]) => `<div class="row pair"><span>${esc(who)}<small>${esc(cat)}</small></span><b>${esc(what)}</b></div>`).join('')}</div>`).join('')}</div>`)}</section>
<section class="in">${fold(g.id + '-scores', 'Every score', `${r.scoring.length} in all`, r.scoring.map(([t, q, c, what, a, h], i) => `<div class="score" style="--i:${Math.min(i, 12)};--team:${C[t]?.[0]}"><b title="${esc(t)}">${logo(t) || esc(t)}</b><span>${esc(what)}<small>${quarter(q)}, ${esc(c)} left</small></span><b>${a}\u2013${h}</b></div>`).join(''))}</section>
<section class="in soft"><p>Box score from ESPN.</p></section>`;
};
const chanceChart = (c, names) => {
  // Home chance to win, 0 to 1; the middle line is an even game.
  const pts = c.map((v, i) => `${(i / (c.length - 1) * 100).toFixed(2)} ${(v * 60).toFixed(2)}`).join('L');
  return `<div class="chance"><span>${esc(names[0])}</span><svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30H100" style="stroke:var(--edge)" stroke-dasharray="1.5 1.5" vector-effect="non-scaling-stroke"/><path d="M${pts}" fill="none" style="stroke:var(--gold)" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg><span>${esc(names[1])}</span></div>`;
};

const duels = (away, home, keys) => keys.map(k => {
  const m = [...P.basic, ...P.advanced].find(m => m[0] === k), [av, ar] = P.teams[away].stats[k], [hv, hr] = P.teams[home].stats[k];
  return vs(m[1], fmt(av, m[4]), fmt(hv, m[4]), 33 - ar, 33 - hr, 'high', `${nth(ar)} vs ${nth(hr)}`);
}).join('');
// What each offense does against the other defense. For reading only: none of this is in the odds.
const schemes = (away, home) => {
  const epa = v => fmt(v, '+2');
  const col = (o, d) => {
    const A = P.teams[o], B = P.teams[d], on = esc(D.teams[o].name), dn = esc(D.teams[d].name);
    const clash = [['Passing game', 'pass_epa', 'def_pass_epa'], ['Running game', 'rush_epa', 'def_rush_epa']].map(([n, a, b]) => { const x = A.stats[a][1], y = B.stats[b][1]; return `<div class="row pair"><span>${n}<small>${on} offense ${nth(x)}, ${dn} defense ${nth(y)}</small></span><b>${Math.abs(x - y) < 5 ? 'Even' : `Edge ${x < y ? on : dn}`}</b></div>`; }).join('');
    const S = A.schemes || {}, R = B.schemes || {}, odd = (user, other) => Math.abs(user.use[1] - 16.5) + Math.abs(other.vs[1] - 16.5); // how far from average
    const own = [['play_action', 'Play-action', 'passes'], ['motion', 'Motion before the snap', 'plays'], ['deep', 'Throws of 15+ yards', 'passes']].filter(([k]) => S[k] && R[k]?.vs).map(([k, n, of]) => [odd(S[k], R[k]), n, `${on} use ${k === 'deep' ? 'them' : 'it'} on ${pct(S[k].use[0])} of ${of}, ${nth(S[k].use[1])} most. ${dn} allow ${epa(R[k].vs[0])} EPA a play against ${k === 'deep' ? 'them' : 'it'}, ${nth(R[k].vs[1])} best.`]);
    const faced = [['blitz', 'Blitzes', 'passes'], ['box', 'Loaded boxes against the run', 'runs']].filter(([k]) => S[k]?.vs && R[k]).map(([k, n, of]) => [odd(R[k], S[k]), n, `${dn} use them on ${pct(R[k].use[0])} of ${of}, ${nth(R[k].use[1])} most. ${on} average ${epa(S[k].vs[0])} EPA a play against them, ${nth(S[k].vs[1])} best.`]);
    return `<div><h3>When the ${on} have the ball</h3>${clash}${[...own, ...faced].sort((a, b) => b[0] - a[0]).slice(0, 3).map(([, n, s]) => `<div class="row pair"><span>${n}<small>${s.replace(/\b1st (most|best)/g, 'the $1')}</small></span></div>`).join('')}</div>`;
  };
  return `<section class="in">${fold(away + home + '-schemes', 'Scheme matchups', "For reading only, not in the odds", `<p class="soft">The schemes that stand out most so far this season. In testing they didn't improve the picks, so they don't change the odds. EPA is expected points added: how much each play helps the offense score.</p><div class="two">${col(away, home)}${col(home, away)}</div>`)}</section>`;
};

// Every game in one playoff round, each with a short tale of the tape.
const roundView = R => {
  const T = D.teams, bye = /WILD/.test(R.key) ? Object.keys(T).find(t => T[t].conf === R.conf && T[t].seed === 1) : '';
  $('team').innerHTML = `<header class="in"><h1 tabindex="-1" id="tname">${esc(R.name)}</h1><p class="soft">${R.games.every(b => b.final) ? 'Final scores.' : D.seasonOver ? 'Predicted scores for games still to be played.' : 'If the playoffs started today. Matchups can change each morning.'}${bye ? ` The ${esc(T[bye].name)} have the top seed and skip this round.` : ''}</p></header>`
    + R.games.map((b, i) => {
      const m = projected(R, i), {home, away, g} = m, done = real(b)?.g.score, w = b.pick === home ? 1 : 0, pts = done ? [done[1], done[0]] : [b.pred[1], b.pred[0]];
      const club = (t, k) => `<span class="club${w === k ? ' won' : ''}" style="--team:${C[t][0]}">${logo(t)}<small>#${T[t].seed} seed</small><b>${esc(T[t].name)}</b><strong${done ? '' : ' class="guess"'}>${pts[k]}</strong><small>${done ? 'final' : 'predicted, ' + chance(k ? g.prob : 1 - g.prob) + ' to win'}</small></span>`;
      return `<section class="in"><a class="clash" href="${gameLink(R, i)}" style="--i:${i}" aria-label="${esc(title(m))}, ${done ? 'recap' : 'full tale of the tape'}">${club(away, 0)}${club(home, 1)}</a>${done ? '' : `<p class="why">${esc(reason(m))}</p>${upset(m).html}${fold(away + home + '-round', 'Compare the teams', 'Points and efficiency', duels(away, home, ['ppg', 'papg', 'off_epa', 'def_epa']), 3)}`}<a class="more" href="${gameLink(R, i)}">${done ? 'See the recap' : 'Full tale of the tape'} <span aria-hidden="true">${'\u2192'}</span></a></section>`;
    }).join('');
};

const tapeView = ({g, home, away}) => {
  const T = D.teams, two = [away, home], A = P.teams[away], H = P.teams[home], names = two.map(t => T[t].name);
  const p = [1 - g.prob, g.prob], w = g.prob >= .5 ? 1 : 0;
  const rows = duels(away, home, ['ppg', 'papg', 'off_epa', 'def_epa']) + fold(away + home + '-more', '6 more stats', 'Yards, turnovers, sacks', duels(away, home, ['ypg', 'yapg', 'third', 'red_zone', 'to_margin', 'sacks']), 3);
  const best = two.map((t, i) => [A, H][i].stats).map((s, i) => { const o = [H, A][i].stats;
    return [['off_epa', 'def_epa', 'offense', 'defense'], ['def_epa', 'off_epa', 'defense', 'offense']].map(([k, j, mine, theirs]) => ({gap: o[j][1] - s[k][1], team: names[i], opp: names[1 - i], mine, theirs, a: s[k][1], b: o[j][1]})); }).flat().sort((a, b) => b.gap - a.gap)[0];
  const key = best.gap > 4 ? `The biggest mismatch is the ${best.team}' ${best.mine}, ranked ${nth(best.a)}, against the ${best.opp}' ${best.theirs}, ranked ${nth(best.b)}.`.replace(/([^s])' /g, "$1's ") : 'These teams are closely matched on both sides of the ball.';
  const form = t => P.teams[t].schedule.filter(x => x.score).slice(-5).map(x => { const [a, b] = x.score, l = a > b ? 'W' : a < b ? 'L' : 'T'; return `<a href="#game-${esc(x.id)}" class="${l}" title="${esc(`${x.where} ${T[x.opp].name}, ${a}\u2013${b}`)}">${l}</a>`; }).join('');
  const others = Object.keys(T).filter(t => t !== home && t !== away && T[t].root?.games.some(r => r[0] === g.id)).map(t => T[t].name);
  const won5 = t => { const f = P.teams[t].schedule.filter(x => x.score).slice(-5).map(x => Math.sign(x.score[0] - x.score[1])), n = v => f.filter(x => x === v).length; return `${n(1)}\u2013${n(-1)}${n(0) ? '\u2013' + n(0) : ''}`; };
  const stake = t => { const n = P.teams[t].next, first = P.teams[t].schedule.find(x => !x.score); if (!n?.win || !n?.lose || first?.id !== g.id || isOut(t)) return isOut(t) ? `<p>Already out of the playoffs${others.length ? `, but this game matters to the ${esc(others.length > 1 ? others.slice(0, -1).join(', ') + ' and ' + others.at(-1) : others[0])}` : ''}.</p>` : `<p>It depends on the games before this one.</p>`;
    const sure = n.win.playoffs > .995 && n.lose.playoffs > .995; return `<div class="row pair"><span>Win</span><b>${sure ? `${pct(n.win.bye)} for the top seed` : `${pct(n.win.playoffs)} to make the playoffs`}</b></div><div class="row pair"><span>Lose</span><b>${sure ? `${pct(n.lose.bye)} for the top seed` : `${pct(n.lose.playoffs)} to make the playoffs`}</b></div>`; };
  const met = P.teams[home].schedule.filter(x => x.opp === away && x.score).pop();
  $('team').innerHTML = tapeTop({g, home, away}) + (g.id ? liveBox({g, home, away}) : '')
    + `<section class="in"><h2>Tale of the tape</h2>
<p class="blurb">${liveOf(g) ? `The predicted score was ${esc(names[w])} ${Math.max(...g.pred)}, ${esc(names[1 - w])} ${Math.min(...g.pred)}. ` : ''}${esc(reason({g, home, away}))}</p>
${g.projected ? `<p class="soft">${D.seasonOver ? 'This matchup depends on the games before it.' : "This matchup is a projection from today's standings and can change each morning."} It comes up in ${pct(g.chance)} of simulated ${D.seasonOver ? 'playoffs' : 'seasons'}.</p>` : ''}
${upset({g, home, away}).html}</section>
<section class="in"><h2>Head to head</h2><p>${esc(key)}</p>
<div class="sidehead"><b>${logo(away)}${esc(names[0])}</b><b>${logo(home)}${esc(names[1])}</b></div><p class="soft">Bars show league rank. Gold is better.</p>${rows}</section>
${schemes(away, home)}<section class="in"><h2>Quarterbacks</h2><div class="two">${two.map((t, i) => { const name = g.qbs[1 - i], l = P.teams[t].leaders.find(l => l.cat === 'Passing' && l.name === name), now = P.teams[t].lineup.offense.find(r => r.pos === 'QB'), out = P.teams[t].qb?.missing; return `<div><h3>${esc(T[t].name)}</h3><div class="row pair"><span>${esc(name)}<small>${now?.name === name ? esc(now.status || 'Listed starter') : 'Expected back by then'}</small></span><b>${l ? esc(l.line) : ''}</b></div>${out && out.name !== name && now?.name === name ? `<p class="soft">In for ${esc(out.name)}.</p>` : ''}</div>`; }).join('')}</div></section>
${g.type === 3 ? '' : `<section class="in"><h2>What's at stake</h2><div class="two">${two.map(t => `<div><h3>${esc(T[t].name)}</h3>${stake(t)}</div>`).join('')}</div></section>
`}<section class="in">${fold(away + home + '-form', 'Form and injuries', `Last five: ${two.map(t => `${T[t].name} ${won5(t)}`).join(', ')}`, `<div class="two">${two.map(t => `<div><h3>${esc(T[t].name)}, last five games</h3><div class="form">${form(t)}</div>${P.teams[t].injuries.slice(0, 5).map(i => `<div class="row pair"><span>${esc(i.name)}<small>${esc(i.pos)}</small></span><b>${esc(i.status)}</b></div>`).join('') || '<p class="soft">No regulars listed as hurt.</p>'}</div>`).join('')}</div>`)}
${met ? `<p style="margin-top:20px">They met earlier this season, and ${met.score[0] === met.score[1] ? 'tied' : `the ${esc(T[met.score[0] > met.score[1] ? home : away].name)} won`} ${Math.max(...met.score)}\u2013${Math.min(...met.score)}. <a href="#game-${esc(met.id)}">See the recap</a></p>` : ''}</section>`;
};

// Every scheduled game once, in kickoff order.
let slate;
const allGames = () => slate ??= Object.entries(P.teams).flatMap(([home, p]) => p.schedule.filter(g => g.home).map(g => ({g, home, away: g.opp}))).sort((a, b) => a.g.date < b.g.date ? -1 : a.g.date > b.g.date ? 1 : 0);
const weekKey = g => (g.type === 3 ? 'P' : '') + g.week;
const kicked = g => !g.score && !g.tbd && Date.now() > new Date(g.date);
// Live scores, straight from ESPN to the viewer's browser: {game id: {state, score: [home, away], ...}}.
// Finished games stay here until the morning update brings the full recap.
const live = {};
const liveOf = g => g.score ? null : live[g.id];
const finalOf = g => g.score || (live[g.id]?.state === 'post' ? live[g.id].score : null);
const readLive = e => {
  const c = e.competitions[0], s = e.status, side = Object.fromEntries(c.competitors.map(x => [x.homeAway, x])), sit = c.situation || {}, abbr = id => c.competitors.find(x => x.team.id === id)?.team.abbreviation;
  const pair = f => [f(side.home), f(side.away)], q = s.period > 4 ? 'OT' : 'Q' + s.period;
  return {state: s.type.state, score: pair(x => Number(x.score) || 0), lines: pair(x => (x.linescores || []).map(l => l.displayValue)),
    clock: s.type.name === 'STATUS_IN_PROGRESS' ? `${q} ${s.displayClock}` : s.type.shortDetail, ball: abbr(sit.possession), down: sit.downDistanceText, last: sit.lastPlay?.text, chance: sit.lastPlay?.probability?.homeWinPercentage,
    leaders: (c.leaders || []).map(l => l.leaders?.[0] && {cat: {passingYards: 'Passing', rushingYards: 'Rushing', receivingYards: 'Receiving'}[l.name], name: l.leaders[0].athlete.displayName, team: abbr(l.leaders[0].team.id), line: l.leaders[0].displayValue}).filter(l => l?.cat)};
};
const EVERY = 20000, HOUR = 36e5;
let timer;
const poll = async () => {
  clearTimeout(timer);
  const open = allGames().filter(m => !m.g.score && !m.g.tbd && live[m.g.id]?.state !== 'post'), now = Date.now();
  const due = open.filter(m => { const d = now - new Date(m.g.date); return d > -5 * 6e4 && d < 18 * HOUR; });
  if (due.length && !document.hidden) {
    try {
      const weeks = [...new Set(due.map(m => `dates=${D.season}&seasontype=${m.g.type}&week=${m.g.week}`))];
      const got = await Promise.all(weeks.map(w => get('https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard?' + w)));
      const was = Object.keys(live).map(id => id + live[id].state).join();
      got.flatMap(d => d.events).forEach(e => { if (e.status.type.state !== 'pre' && !/CANCELED|POSTPONED/.test(e.status.type.name)) live[e.id] = readLive(e); });
      refresh(was !== Object.keys(live).map(id => id + live[id].state).join());
    } catch (e) { // keep the last scores and try again
      console.error(e);
      const on = due.filter(m => kicked(m.g) && now - new Date(m.g.date) < 4 * HOUR);
      if (on.length && !Object.keys(live).length) { $('live').hidden = false; $('livecards').innerHTML = `<p class="soft">Live scores for ${esc(on.map(title).join(' and '))} couldn't load. Trying again every 20 seconds.</p>`; }
    }
  }
  const next = Math.min(...open.map(m => new Date(m.g.date) - 5 * 6e4 - now).filter(d => d > 0));
  timer = due.length ? setTimeout(poll, EVERY) : next < Infinity ? setTimeout(poll, Math.min(next + 1000, HOUR)) : 0;
};
document.addEventListener('visibilitychange', () => { if (!document.hidden && P) poll(); });

// Redraw only what changed, so nothing jumps while someone is reading.
const refresh = changed => {
  front();
  const on = allGames().filter(m => liveOf(m.g)?.state === 'in');
  $('live').hidden = !on.length;
  $('tolive').hidden = !on.length;
  $('tolive').innerHTML = `${dot}${on.length} on now`;
  if (changed || !$('livecards').querySelector('.card')) {
    const t = myTeam(), rank = m => t === m.home || t === m.away ? 0 : D.teams[t]?.root?.games.some(r => r[0] === m.g.id) ? 1 : 2;
    const cards = on.sort((a, b) => rank(a) - rank(b)).map(gameCard), rest = cards.slice(3), row = c => `<div class="cards">${c.join('')}</div>`;
    $('livecards').innerHTML = row(cards.slice(0, 3)) + (rest.length ? fold('live', `${rest.length} more live game${rest.length > 1 ? 's' : ''}`, '', row(rest), 3) : '');
  }
  if (changed) mine();
  if (changed && shown === 'REPORT') { reportView(); $('team').classList.add('still'); }
  document.querySelectorAll('[data-live]').forEach(el => {
    const m = findGame(el.dataset.live), box = document.createElement('template');
    box.innerHTML = {card: () => gameCard(m, 0), top: () => tapeTop(m), box: () => liveBox(m), tile: () => tile(el.dataset.team, P.teams[el.dataset.team].schedule.find(g => g.id === m.g.id), 0)}[el.dataset.view]();
    const next = box.content.firstElementChild, a = el.querySelectorAll('[data-k]'), b = next.querySelectorAll('[data-k]');
    if (el.dataset.state !== next.dataset.state || a.length !== b.length) { next.classList.add('still'); el.replaceWith(next); return; }
    a.forEach((n, i) => { if (n.innerHTML === b[i].innerHTML) return; n.innerHTML = b[i].innerHTML; if (n.matches('strong')) { n.classList.remove('bump'); void n.offsetWidth; n.classList.add('bump'); } });
  });
};
const mark = (g, view) => `data-live="${esc(g.id)}" data-view="${view}" data-state="${liveOf(g)?.state || (kicked(g) ? 'late' : 'none')}"`;
const dot = '<i class="dot" aria-hidden="true"></i>';
const saidScore = g => { const [h, a] = Q?.[g.id]?.pred || g.pred; return `${a}\u2013${h}`; };

// The live part of a game's screen. Always one element, so it can be swapped in place.
const liveBox = ({g, home, away}) => {
  const L = liveOf(g), T = D.teams, names = [T[away].name, T[home].name];
  if (!L) return `<div ${mark(g, 'box')}>${kicked(g) ? '<section class="in"><p class="soft">This game has kicked off. The recap will be here after the next morning update.</p></section>' : ''}</div>`;
  const n = Math.max(4, ...L.lines.map(l => l.length)), cols = [...Array(n).keys()], [h, a] = L.score;
  const table = `<table class="line"><thead><tr><th>Team</th>${cols.map(q => `<th>${q > 3 ? 'OT' : 'Q' + (q + 1)}</th>`).join('')}<th>Total</th></tr></thead><tbody>${[1, 0].map((s, i) => `<tr><td>${esc(names[i])}</td>${cols.map(q => `<td data-k>${esc(L.lines[s][q] ?? '')}</td>`).join('')}<td><b data-k>${L.score[s]}</b></td></tr>`).join('')}</tbody></table>`;
  if (L.state === 'post') {
    const r = grade({g});
    return `<div ${mark(g, 'box')}><section class="in"><h2>Final</h2><p class="blurb">${h === a ? `The ${esc(names[0])} and ${esc(names[1])} tied` : `The ${esc(names[a > h ? 0 : 1])} beat the ${esc(names[a > h ? 1 : 0])}`} ${Math.max(a, h)}\u2013${Math.min(a, h)}.${r ? ` The model predicted ${saidScore(g)}${r.tie ? '' : r.right ? ' and picked the winner' : ' and missed this one'}.` : ''}</p>${table}<p class="soft note">The full recap will be here after the next morning update.</p></section></div>`;
  }
  const c = L.chance, odds = c == null ? '' : `<div class="upset"><div><b data-k>${esc(names[0])} ${chance(1 - c)}</b><b data-k>${esc(names[1])} ${chance(c)}</b></div><div data-k>${swap2(away, home, c)}</div></div><p class="soft note">Live chance to win, from ESPN.</p>`;
  return `<div ${mark(g, 'box')}><section class="in"><h2>${dot}Live, <span data-k>${esc(L.clock)}</span></h2><p class="blurb" data-k>${L.ball ? `${esc(T[L.ball]?.name || L.ball)} ball${L.down ? `, ${esc(L.down)}` : ''}.` : ''}</p><p data-k>${L.last ? `<span class="soft">Last play:</span> ${esc(L.last)}` : ''}</p>${odds}${table}
<div data-k>${L.leaders.map(l => `<div class="row pair"><span>${esc(l.name)}<small>${esc(l.cat)}, ${esc(D.teams[l.team]?.name || '')}</small></span><b>${esc(l.line.replace(/ (YDS|CAR|REC)/g, (_, u) => ({YDS: ' yds', CAR: ' carries', REC: ' catches'})[u]))}</b></div>`).join('')}</div>
<p class="soft note">Updates every 20 seconds. The tale of the tape below is from before the game.</p></section></div>`;
};
// The two-team header, with the live score once there is one.
const tapeTop = ({g, home, away}) => {
  const L = liveOf(g), p = Q?.[g.id]?.pred || g.pred;
  const html = L ? top(away, home, g, [L.score[1], L.score[0]], [`predicted ${p[1]}`, `predicted ${p[0]}`], L.state === 'in') : top(away, home, g, [g.pred[1], g.pred[0]], [1 - g.prob, g.prob].map(v => 'predicted, ' + chance(v) + ' to win'), false, true);
  return `<div ${g.id ? mark(g, 'top') : ''}>${html}</div>`;
};
const tile = (t, g, i) => {
  const L = liveOf(g), home = g.home, s = L && (home ? L.score : [L.score[1], L.score[0]]), done = g.score || (L?.state === 'post' && s);
  return `<a href="#game-${esc(g.id)}" ${mark(g, 'tile')} data-team="${esc(t)}" class="${done ? done[0] > done[1] ? 'w' : done[0] < done[1] ? 'l' : 't' : ''}" style="--i:${i / 3}"><span class="soft">${g.type === 3 ? 'Playoffs' : 'Week ' + g.week}</span><b>${logo(g.opp)}${g.where} ${esc(g.opp)}</b>${done ? `${done[0] > done[1] ? '<span class="res" role="img" aria-label="Won">W</span>' : done[0] < done[1] ? '<span class="res" role="img" aria-label="Lost">L</span>' : '<span class="res" role="img" aria-label="Tied">T</span>'} ${done.join('\u2013')}` : L ? `${dot}<span data-k>${s.join('\u2013')}</span>` : `${chance(g.prob)} to win`}</a>`;
};

// How a saved prediction did. Ties count as neither right nor wrong. Scores are [home, away].
// Points: 100 for sure and right, 75 for a coin flip, 0 for sure and wrong. Same sum as points() in predictor/baselines.py.
const grade = ({g}) => {
  const s = Q?.[g.id], end = finalOf(g); if (!s || !end) return null;
  const [h, a] = end, fav = Math.max(s.prob, 1 - s.prob);
  return {s, fav, tie: h === a, right: h !== a && (h > a) === (s.prob >= .5), points: 100 * (1 - ((h > a) - s.prob) ** 2), miss: (Math.abs(s.pred[0] - h) + Math.abs(s.pred[1] - a)) / 2};
};

// A finished pick's result, as a green or red box.
const TICK = {yes: 'M2.5 8.5l3.5 3.5 7.5-8', no: 'M3.5 3.5l9 9M12.5 3.5l-9 9'};
const verdict = right => `<span class="verdict ${right ? 'yes' : 'no'}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="${TICK[right ? 'yes' : 'no']}"/></svg>${right ? 'Got it right' : 'Missed'}</span>`;
const gameCard = (m, i) => {
  const {g, home, away} = m, T = D.teams, end = finalOf(g), L = end ? null : liveOf(g), r = grade(m), pts = end || L?.score || g.pred, homeWon = end ? end[0] > end[1] : g.prob >= .5, tie = end && end[0] === end[1];
  const tag = end ? r ? r.tie ? 'Tie' : verdict(r.right) : 'Final' : L ? dot + 'Live' : kicked(g) ? 'Kicked off' : upset(m).word;
  const line = (t, k, won) => `<span class="line2${won && !tie && !L ? ' won' : ''}"><i style="--team:${C[t][0]}">${logo(t)}</i><b>${esc(T[t].name)}</b><small data-k>${end ? '' : L ? L.chance == null ? '' : chance(k ? 1 - L.chance : L.chance) : chance(k ? 1 - g.prob : g.prob)}</small><strong data-k${end || L ? '' : ' class="guess"'}>${pts[k]}</strong></span>`;
  const time = end ? (r ? `Predicted ${r.s.pred[1]}\u2013${r.s.pred[0]}` : 'No saved prediction') : L ? esc(L.clock) : g.tbd ? 'Time not set' : esc(new Date(g.date).toLocaleTimeString('en-US', {hour: 'numeric', minute: '2-digit'}) + (g.tv ? ', ' + g.tv : ''));
  return `<a class="card${end ? ' over' : ''}" href="#game-${esc(g.id)}" ${mark(g, 'card')} style="--i:${Math.min(i, 16)}"><span class="cardtop"><small data-k>${time}</small><small class="${/Toss|watch|Live/.test(tag) ? 'hot' : ''}">${tag}</small></span>${line(away, 1, !homeWon)}${line(home, 0, homeWon)}${L ? `<small class="soft">Predicted ${saidScore(g)}. Live odds from ESPN.</small>` : end ? '' : `<small class="soft${kicked(g) ? '' : ' hide'}">${kicked(g) ? 'Predicted score. The real score hasn\'t loaded.' : 'Predicted score'}</small>`}</a>`;
};

const weekView = key => {
  const T = D.teams, all = allGames(), open = all.filter(m => !m.g.score), now = open.length ? weekKey(open[0].g) : '';
  const head = (h, p, more = '') => `<header class="in"><h1 tabindex="-1" id="tname">${h}</h1><p class="soft">${p}</p>${more}</header>`;
  if (!now) { $('team').innerHTML = head('Upcoming games', D.bracket.super.final ? 'The season is over.' : 'The next playoff games aren\'t on the schedule yet. The bracket shows who the model expects.'); return; }
  const weeks = [...new Set(open.map(m => weekKey(m.g)))], at = weeks.includes(key) ? key : now, list = all.filter(m => weekKey(m.g) === at), left = list.filter(m => !finalOf(m.g) && !kicked(m.g));
  const edge = m => Math.abs(m.g.prob - .5), by = [...left].sort((a, b) => edge(a) - edge(b)), close = by[0], sure = by[by.length - 1], fav = m => m.g.prob >= .5 ? m.home : m.away;
  const said = left.length > 1 ? `The closest call is ${esc(title(close))}. The safest pick is the ${esc(T[fav(sure)].name)}, at ${pct(Math.max(sure.g.prob, 1 - sure.g.prob))}.` : '';
  const groups = Map.groupBy ? Map.groupBy(list, dayOf) : list.reduce((o, m) => o.set(dayOf(m), [...(o.get(dayOf(m)) || []), m]), new Map());
  let i = 0;
  $('team').innerHTML = head(at === now ? 'This week\'s games' : esc(roundName(list[0].g)) + ' games', `${at === now ? esc(roundName(list[0].g)) + '. ' : ''}Outlined scores are predictions. ${said}`,
    weeks.length > 1 ? `<nav class="weeks" aria-label="Weeks">${weeks.map(w => `<a href="#games${w === now ? '' : '-' + w.toLowerCase()}"${w === at ? ' aria-current="page"' : ''}>${esc(roundName(open.find(m => weekKey(m.g) === w).g))}</a>`).join('')}</nav>` : '')
    + [...groups].map(([d, ms]) => `<section class="in"><h2>${esc(d)}</h2><div class="cards">${ms.map(m => gameCard(m, i++)).join('')}</div></section>`).join('');
};
const dayOf = ({g}) => g.tbd ? 'Day and time not set' : new Date(g.date).toLocaleDateString('en-US', {weekday: 'long', month: 'long', day: 'numeric'});

// The report card's letter, from average points a pick. A coin flipper gets 75, and betting lines averaged 79.2 on past seasons.
const GRADES = [['A', 81, '81 or more'], ['B', 79, '79 to 80.9'], ['C', 77, '77 to 78.9'], ['D', 75, '75 to 76.9'], ['F', -Infinity, 'Under 75']];
const letterOf = pts => GRADES.find(([, from]) => pts >= from)[0];

const reportView = () => {
  const T = D.teams, done = allGames().map(m => ({...m, r: grade(m)})).filter(m => m.r).reverse(), rec = ms => { const n = ms.filter(m => m.r.right).length, t = ms.filter(m => m.r.tie).length; return `${n}\u2013${ms.length - n - t}${t ? '\u2013' + t : ''}`; };
  const avg = (ms, f) => ms.reduce((s, m) => s + f(m), 0) / ms.length, told = 'Every pick is saved before kickoff and never changed after.', past = 'In testing on past seasons, the model picked about two out of three winners and missed scores by about 7 points a team.';
  const judged = done.filter(m => !m.r.tie), pts = judged.length ? Math.round(avg(judged, m => m.r.points) * 10) / 10 : null, letter = pts === null ? '' : letterOf(pts);
  const head = p => `<header class="in"><div class="graded"><h1 tabindex="-1" id="tname">Model report card</h1>${letter && `<span class="grade g${letter}" role="img" aria-label="Grade: ${letter}">${letter}</span>`}</div><p class="soft">${p}</p></header>`;
  if (!done.length) {
    const wait = allGames().filter(m => !finalOf(m.g) && Q?.[m.g.id]), first = wait[0] && dayOf(wait[0]), next = wait.filter(m => dayOf(m) === first);
    $('team').innerHTML = head(`${told} ${past}`) + `<section class="in"><h2>No results yet</h2><p>${next.length ? 'Grades appear once these games end.' : Q ? 'Grades appear once each game ends.' : 'The saved picks couldn\'t load. Try reloading the page.'}</p><div class="cards">${next.map(gameCard).join('')}</div></section>`;
    return;
  }
  const hit = judged.length ? judged.filter(m => m.r.right).length / judged.length : 0, best = [...done].sort((a, b) => a.r.miss - b.r.miss)[0], shock = done.filter(m => !m.r.right && !m.r.tie).sort((a, b) => b.r.fav - a.r.fav)[0];
  const weeks = [...new Set(done.map(m => weekKey(m.g)))].map(k => done.filter(m => weekKey(m.g) === k));
  // Newest day first, each with its own record. A round played on one day doesn't need one.
  const byDay = ms => {
    const days = [...new Set(ms.map(dayOf))], cards = list => `<div class="cards">${list.map(gameCard).join('')}</div>`;
    return days.length < 2 ? cards(ms) : days.map(d => { const list = ms.filter(m => dayOf(m) === d); return `<h3 class="day">${esc(d)}</h3><p class="soft">${rec(list)}, off by ${avg(list, m => m.r.miss).toFixed(1)} points a team.</p>${cards(list)}`; }).join('');
  };
  const end = m => finalOf(m.g), loser = m => m.r.s.prob >= .5 ? m.home : m.away, final = m => `${T[m.away].name} ${end(m)[1]}, ${T[m.home].name} ${end(m)[0]}`;
  $('team').innerHTML = head(`${told}${done.length < 30 ? ` With only ${done.length} game${done.length > 1 ? 's' : ''} so far, this can swing a lot.` : ''}`)
    + `<section class="in"><div class="odds">${[[rec(done), 'Picks, right and wrong'], [judged.length ? pct(hit) : 'n/a', 'Winners picked'], [avg(done, m => m.r.miss).toFixed(1), 'Points off per team'], [done.length, `Game${done.length > 1 ? 's' : ''} graded`]].map(([v, l]) => `<div><span class="big">${v}</span><span>${l}</span></div>`).join('')}</div><p class="soft note">${past}</p>${letter && fold('grade', 'How the grade works', `${pts.toFixed(1)} points a pick`, `<ul class="scale">${GRADES.map(([l, , range]) => `<li${l === letter ? ' class="mine" aria-current="true"' : ''}><span class="grade g${l}">${l}</span><small>${range}</small></li>`).join('')}</ul><p class="soft">Each pick earns up to 100 points for being right and for how sure it was. A 70% pick earns 91 if it wins and 51 if it loses. Guessing 50% every time earns 75, so anything lower is an F. Betting lines averaged 79 on past seasons, which is a B. The grade changes as each game ends. Ties don't count.</p>`, 3)}</section>
${done.length < 5 ? '' : `<section class="in"><h2>Best and worst</h2><div class="two"><div><h3>Closest score</h3><p>${esc(final(best))}. The model said ${best.r.s.pred[1]}\u2013${best.r.s.pred[0]}. <a href="#game-${esc(best.g.id)}">See the recap</a></p></div><div><h3>Biggest upset</h3><p>${shock ? `${esc(final(shock))}. The model gave the ${esc(T[loser(shock)].name)} ${an(shock.r.fav)} chance. <a href="#game-${esc(shock.g.id)}">See the recap</a>` : 'None yet. Every pick has been right.'}</p></div></div></section>`}`
    + weeks.map(ms => `<section class="in"><h2>${esc(roundName(ms[0].g))}</h2><p class="soft">${rec(ms)}, off by ${avg(ms, m => m.r.miss).toFixed(1)} points a team.</p>${byDay(ms)}</section>`).join('');
};

const gameView = m => {
  if (!m.g.score) tapeView(m);
  else if (G?.[m.g.id]) recapView(m, G[m.g.id]);
  else $('team').innerHTML = `<section class="in"><h1 tabindex="-1" id="tname">${esc(title(m))}</h1><p class="blurb">The final score was ${m.g.score[1]}\u2013${m.g.score[0]}. The full recap couldn't load. Try reloading the page.</p></section>`;
};
// Standings: one conference in the NFL's seeding order with its divisions tucked under it, or all 32 teams by record.
const DIVS = {East: 'BUF MIA NE NYJ DAL NYG PHI WSH', North: 'BAL CIN CLE PIT CHI DET GB MIN', South: 'HOU IND JAX TEN ATL CAR NO TB', West: 'DEN KC LAC LV ARI LAR SEA SF'};
const divOf = t => Object.keys(DIVS).find(d => DIVS[d].split(' ').includes(t));
const isTable = k => ['AFC', 'NFC', 'STANDINGS'].includes(k), tableName = k => k === 'STANDINGS' ? 'NFL standings' : k + ' standings';
const tally = gs => { const n = [0, 0, 0]; gs.forEach(({score: [a, b]}) => n[a > b ? 0 : a < b ? 1 : 2]++); return n.slice(0, n[2] ? 3 : 2).join('-'); };
const standingsView = c => {
  const T = D.teams, whole = c === 'STANDINGS', key = t => whole ? T[t].place : T[t].seed, went = t => T[t].moved?.[whole ? 0 : 1] || 0;
  const arrow = n => `<span class="move">${n ? `<span class="${n > 0 ? 'rise' : 'fall'}" role="img" aria-label="${n > 0 ? 'Up' : 'Down'} ${Math.abs(n)}"><svg viewBox="0 0 12 14" aria-hidden="true"><path d="${n > 0 ? 'M6 13V2M1.5 6.5L6 2l4.5 4.5' : 'M6 1v11M1.5 7.5L6 12l4.5-4.5'}"/></svg>${Math.abs(n)}</span>` : ''}</span>`;
  const list = Object.keys(T).filter(t => whole || T[t].conf === c).sort((a, b) => key(a) - key(b)), since = D.prev && list.some(t => T[t].moved) && day(D.prev).toLocaleDateString('en-US', {weekday: 'long', month: 'long', day: 'numeric'});
  const played = t => P.teams[t].schedule.filter(g => g.type === 2 && g.score);
  const streak = t => { const all = played(t).map(({score: [a, b]}) => a > b ? 'W' : a < b ? 'L' : 'T').reverse(), n = all.findIndex(r => r !== all[0]); return all.length ? all[0] + (n < 0 ? all.length : n) : 'n/a'; };
  const out = t => T[t].clinch === 'e' || !T[t].playoffs;
  const place = t => { const x = T[t], d = divOf(t); return x.seed <= 4 ? `${/[z*]/.test(x.clinch || '') || D.seasonOver ? 'Won' : 'Leads'} the ${d}` : x.seed <= 7 ? d + ', wild card' : d + (out(t) ? ', eliminated' : ''); };
  const table = (teams, inDiv) => `<table class="stand"><thead><tr><th scope="col">Team</th><th scope="col">Record</th><th scope="col">${whole ? 'Seed' : inDiv ? 'Division' : 'Conf.'}</th><th scope="col">Point diff.</th><th scope="col">Streak</th><th scope="col">Make playoffs</th></tr></thead><tbody>${teams.map((t, i) => {
    const x = T[t], rec = whole ? x.seed : tally(played(t).filter(g => T[g.opp].conf === c && (!inDiv || divOf(g.opp) === divOf(t))));
    return `${!inDiv && !whole && i === 7 ? '<tr class="cut"><td colspan="6">Outside the playoffs</td></tr>' : ''}<tr data-t="${esc(t)}"${t === myTeam() ? ' class="me"' : ''}><td><div><i><b>${key(t)}</b>${arrow(went(t))}</i>${logo(t)}<span><a href="${link(t)}">${esc(x.name)}</a><small>${inDiv ? `#${x.seed} in the ${c}` : whole ? `${x.conf} ${divOf(t)}${out(t) ? ', eliminated' : ''}` : place(t)}</small></span></div></td><td>${esc(x.record)}</td><td>${rec}</td><td>${x.diff > 0 ? '+' : x.diff < 0 ? '\u2212' : ''}${Math.abs(x.diff)}</td><td>${streak(t)}</td><td>${pct(x.playoffs)}</td></tr>`; }).join('')}</tbody></table>`;
  $('team').innerHTML = `<header class="in"><h1 tabindex="-1" id="tname">${tableName(c)}</h1><p class="soft">${whole ? 'All 32 teams by record, then point difference.' : 'In playoff order. The top seven get in, and the top seed skips the first round.'} Updated each morning.${since ? list.some(went) ? ` Arrows show places moved since ${since}.` : ` No team has moved since ${since}.` : ''}</p><nav class="weeks" aria-label="Standings">${['STANDINGS', 'AFC', 'NFC'].map(k => `<a href="${link(k)}"${k === c ? ' aria-current="page"' : ''}>${k === 'STANDINGS' ? 'All teams' : k}</a>`).join('')}</nav></header>
<section class="in">${table(list)}</section>${whole ? '' : `<section class="in">${fold(c + '-divisions', 'By division', 'East, North, South, West', `<div class="two">${Object.keys(DIVS).map(d => `<div><h3>${c} ${d}</h3>${table(list.filter(t => divOf(t) === d), true)}</div>`).join('')}</div>`)}</section>`}`;
};

// Goes back to the team or round this screen was opened from.
const addBack = from => $('team').insertAdjacentHTML('afterbegin', `<div class="in top"><a class="back" href="${link(from)}"><span aria-hidden="true">\u2190</span>${from ? esc(find(from).name) : 'Home'}</a></div>`);
// What a hash points at: a team, a playoff round, or a game.
const find = h => {
  if (h === 'PLAYOFFS' || h === 'BRACKET') return {name: 'Playoffs', still: true}; // #bracket is the old address
  if (h === 'GAMES' || h.startsWith('GAMES-')) return {name: 'Upcoming games', view: () => weekView(h.slice(6))};
  if (isTable(h)) return {name: tableName(h), view: () => standingsView(h)};
  if (h === 'REPORT') return {name: 'Report card', view: reportView};
  if (h.startsWith('GAME-')) { const game = findGame(h.slice(5)); return game && {game}; }
  if (h.startsWith('PLAYOFF-')) {
    const [, key, n] = h.slice(8).match(/^(.*?)(?:-(\d))?$/), R = roundOf(key), i = (n || 1) - 1;
    if (!R?.games[i]) return null;
    return n || R.games.length === 1 ? {game: real(R.games[i]) || projected(R, i), round: R.games.length > 1 ? 'PLAYOFF-' + key : ''} : {name: R.name, view: () => roundView(R)};
  }
  return D.teams[h] && P.teams[h] ? {team: h, name: D.teams[h].name, view: () => teamView(h)} : null;
};

// Which menu item a screen belongs to.
const menuOf = k => /^(PLAYOFF|BRACKET)/.test(k) ? '#playoffs' : /^GAME/.test(k) ? '#games' : isTable(k) ? '#standings' : k === 'REPORT' ? '#report' : '';
const inMenu = k => isTable(k) || k === 'REPORT' || /^GAMES/.test(k);
// The home page and Playoffs stay in the page. Every other screen is drawn into #team.
const stage = k => $(!k ? 'front' : find(k)?.still ? 'home' : 'team');
const place = t => { ['front', 'home', 'team'].forEach(i => { $(i).hidden = $(i) !== stage(t); }); $('menu').querySelectorAll('a').forEach(a => { const on = a.getAttribute('href') === menuOf(t); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); }); };
const scrolls = {}, openers = {}, met = new Set(), depth = k => !k ? 0 : find(k)?.still ? .25 : inMenu(k) ? .5 : !find(k)?.game ? 1 : 2;
const meet = el => { if (el === $('team') || !met.has(el)) reveal(el); met.add(el); }; // the two kept screens animate in once
let via = '', table = ''; // where a game, and a team, were opened from
const show = async () => {
  const h = location.hash.slice(1).toUpperCase();
  const at = D && h && (P || /^(PLAYOFFS|BRACKET)$/.test(h)) ? find(h) : null, match = at?.game, t = at ? h : '';
  if (t === shown) { if (stage(t).hidden) place(t); if (!t) meet($('front')); return; }
  const was = shown;
  scrolls[was] = scrollY;
  openers[was] = document.activeElement?.closest('#front a, #home a, #home select');
  shown = t;
  if (match?.g.score) { G = await (G || get('games.json').catch(e => console.error(e))); if (t !== shown) return; }
  if (!match) via = t; else if (at.round) via = at.round;
  if (at?.team) table = isTable(was) ? was : find(was)?.game ? table : '';
  const from = document.querySelector('[data-go="1"]'), up = depth(t) < depth(was), kept = !t || at.still;
  const swap = () => {
    if (from) from.style.viewTransitionName = '';
    if (t !== shown) return; // the viewer has already moved on
    $('team').classList.remove('still');
    if (match) gameView(match); else if (!kept) at.view();
    if (!kept && !at.team && !inMenu(t)) addBack(match ? via : 'PLAYOFFS');
    else if (at?.team && table) { const b = $('team').querySelector('.back'); b.href = link(table); b.lastChild.data = tableName(table); }
    $('team').dataset.t = t;
    place(t);
    document.title = (match ? title(match) + ', ' : t ? at.name + ', ' : '') + (t ? 'Fourth & February' : 'Fourth & February: a daily Super Bowl prediction');
    scrollTo(0, up ? scrolls[t] || 0 : 0);
    if (!kept) { if ($('hero')) $('hero').style.viewTransitionName = from ? 'team' : ''; $('tname')?.focus({preventScroll: true}); }
    if (from) delete from.dataset.go;
    if (kept) (up && openers[t]?.isConnected ? openers[t] : $(t ? 'pick' : 'fronthead')).focus({preventScroll: true});
    meet(stage(t));
  };
  if (!document.startViewTransition || calm.matches) return swap();
  if (from) from.style.viewTransitionName = 'team';
  const v = document.startViewTransition(swap);
  [v.ready, v.finished].forEach(p => p.catch(() => {})); // skipped when another click comes first
};

// Sort the odds table. A column starts with its biggest numbers (names start at A); clicking again flips it.
const sortBy = th => {
  const key = th.firstElementChild.dataset.sort, now = th.getAttribute('aria-sort'), up = now ? now === 'descending' : key === 'name';
  document.querySelectorAll('#odds [aria-sort]').forEach(e => e.removeAttribute('aria-sort'));
  th.setAttribute('aria-sort', up ? 'ascending' : 'descending');
  const rows = [...$('rows').children], seen = r => r.offsetParent, from = new Map(rows.filter(seen).map(r => [r, r.getBoundingClientRect().top])), val = r => D.teams[r.dataset.t][key];
  rows.sort((r, s) => {
    const a = val(r), b = val(s);
    if (a == null || b == null) return (a == null) - (b == null); // no number goes last either way
    return (a < b ? -1 : a > b ? 1 : 0) * (up ? 1 : -1) || D.teams[s.dataset.t].title - D.teams[r.dataset.t].title;
  });
  $('rows').append(...rows);
  if (!calm.matches) rows.filter(seen).forEach(r => { const d = from.get(r) - r.getBoundingClientRect().top; if (d) r.animate([{transform: `translateY(${d}px)`}, {transform: 'none'}], {duration: 400, easing: 'cubic-bezier(.2,.8,.2,1)'}); });
};

const wire = () => {
  $('odds').tHead.addEventListener('click', e => { const th = e.target.closest('button')?.parentElement; if (th) sortBy(th); });
  const b = $('bracket'), focus = t => { b.classList.toggle('focus', Boolean(t)); b.querySelectorAll('.tile').forEach(e => e.classList.toggle('me', e.dataset.t === t)); };
  b.addEventListener('pointerover', e => e.pointerType === 'mouse' && focus(e.target.closest('.tile')?.dataset.t));
  b.addEventListener('pointerleave', () => focus());
  b.addEventListener('focusin', e => focus(e.target.matches(':focus-visible') && e.target.closest('.tile')?.dataset.t));
  b.addEventListener('focusout', () => focus());
  b.addEventListener('click', e => { const a = e.target.closest('.tile'); if (a) a.dataset.go = 1; });
  $('team').addEventListener('click', e => {
    const s = e.target.closest('.star'); if (!s) return;
    const on = s.getAttribute('aria-pressed') !== 'true';
    follow(on ? shown : ''); s.setAttribute('aria-pressed', on); s.textContent = on ? 'Your team' : 'Make this my team';
  });
  $('team').addEventListener('click', e => { const a = e.target.closest('.games a'); if (a) a.dataset.go = 1; });
  $('team').addEventListener('click', e => { const r = e.target.closest('.stand tr[data-t]'); if (r && !e.target.closest('a')) location.hash = link(r.dataset.t); });
  $('rows').addEventListener('click', e => { const r = e.target.closest('tr'); if (r && !e.target.closest('a')) location.hash = link(r.dataset.t); });
  $('jump').addEventListener('change', e => { if (e.target.value) location.hash = link(e.target.value); e.target.value = ''; });
  const play = e => { const c = e.currentTarget; c.classList.remove('go'); void c.offsetWidth; c.classList.add('go'); };
  $('cup').addEventListener('click', play);
  $('tolive').addEventListener('click', () => { $('live').scrollIntoView({behavior: calm.matches ? 'auto' : 'smooth'}); $('livehead').focus({preventScroll: true}); });
  $('cup').addEventListener('pointerenter', e => e.pointerType === 'mouse' && play(e));
  addEventListener('hashchange', show);
};

// Dark or light. Dark is the default, and the choice is remembered in this browser. The page's head applies it before anything shows.
const page = document.documentElement, mode = $('mode');
const label = () => { mode.title = `Switch to ${page.classList.contains('light') ? 'dark' : 'light'} mode`; mode.setAttribute('aria-label', mode.title); };
mode.addEventListener('click', () => {
  const flip = () => { const on = page.classList.toggle('light'); label(); try { on ? localStorage.setItem('mode', 'light') : localStorage.removeItem('mode'); } catch {} };
  if (!document.startViewTransition || calm.matches) return flip();
  const v = document.startViewTransition(flip);
  [v.ready, v.finished].forEach(p => p.catch(() => {}));
});
label();

// Always checks for a newer file, so the page never mixes yesterday's odds with today's.
const get = f => fetch(f, {cache: 'no-cache'}).then(r => { if (!r.ok) throw Error(f + ' ' + r.status); return r.json(); });
// A tab left open: when someone comes back to it, look for a newer prediction and offer it.
let looked = Date.now();
const renew = async () => {
  if (document.hidden || !D || !$('fresh').hidden || Date.now() - looked < 15 * 6e4) return;
  looked = Date.now();
  try { if ((await get('data.json')).updated !== D.updated) $('fresh').hidden = false; } catch (e) { console.error(e); }
};
document.addEventListener('visibilitychange', renew);
setInterval(renew, HOUR);
$('fresh').addEventListener('click', () => location.reload());

if (location.hash.length > 1) { $('front').hidden = true; $('team').hidden = false; $('team').innerHTML = '<p class="in soft" style="padding-top:28px">Loading</p>'; }
const saved = get('predictions.json').catch(e => console.error(e)), pages = get('teams.json');
pages.catch(() => {}); // reported below
if (/^#game-/i.test(location.hash)) G = get('games.json').catch(e => console.error(e));
get('data.json').then(async d => {
  D = d; $('rest').hidden = false; home(); mine(); front(); wire();
  try { P = await pages; mine(); } catch (e) { console.error(e); $('bnote').textContent = 'Team screens could not load. Try reloading the page.'; }
  Q = await saved;
  if (P) front();
  show();
  if (P) poll();
}).catch(e => { console.error(e); if (!D) $('front').hidden = !($('team').hidden = true), $('updated').textContent = "Today's prediction couldn't load. Try reloading the page."; });
}
