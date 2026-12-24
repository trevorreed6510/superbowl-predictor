{
const $ = i => document.getElementById(i);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
// Team colors: main, trim.
const C={ARI:['#97233f','#ffb612'],ATL:['#a71930','#a5acaf'],BAL:['#29126f','#c9a227'],BUF:['#00338d','#e0263c'],CAR:['#0076b3','#bfc0bf'],CHI:['#13294b','#e64100'],CIN:['#c93a06','#0a0a0a'],CLE:['#4a2a0c','#ff3c00'],DAL:['#002a5c','#b0b7bc'],DEN:['#0a2343','#fc4c02'],DET:['#0070ad','#b0b7bc'],GB:['#204e32','#ffb612'],HOU:['#03202f','#eb0028'],IND:['#003b75','#ffffff'],JAX:['#006778','#d7a22a'],KC:['#c8102e','#ffb612'],LAC:['#0072b1','#ffc20e'],LAR:['#003594','#ffd100'],LV:['#2a2d30','#c4c9cc'],MIA:['#007a82','#fc4c02'],MIN:['#4f2683','#ffc62f'],NE:['#0c2a55','#c8102e'],NO:['#5e4f2c','#d3bc8d'],NYG:['#0b2265','#c9243f'],NYJ:['#115740','#ffffff'],PHI:['#06424d','#a5acaf'],PIT:['#26282a','#ffb612'],SEA:['#002a5c','#69be28'],SF:['#aa0000','#c9a96a'],TB:['#a31a30','#ff7900'],TEN:['#2f6fa8','#c8102e'],WSH:['#5a1414','#ffb612']};
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const pct = v => v > 0 && v < .01 ? '<1%' : v > .99 && v < 1 ? '>99%' : Math.round(v * 100) + '%';
const pt = v => (v > 0 ? '+' : v < 0 ? '\u2212' : '') + Math.abs(v * 100).toFixed(1);
const nth = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
const day = s => new Date(s.slice(0, 10) + 'T12:00');
const short = s => day(s).toLocaleDateString('en-US', {month: 'short', day: 'numeric'});
const paint = t => `background:${C[t][0]};border-color:${C[t][1]}`;
const link = t => '#' + t.toLowerCase();
const cup = `<button class="cup" id="cup" aria-label="Trophy, press to animate"><svg viewBox="0 0 60 120" aria-hidden="true"><defs><clipPath id="egg"><ellipse cx="30" cy="28" rx="15" ry="27"/></clipPath></defs>${[...Array(10).keys()].map(n => `<circle class="spark" cx="30" cy="28" r="1.8" fill="${n % 2 ? '#fff' : '#f7b718'}" style="--a:${n * 36}deg;--n:${n}"/>`).join('')}<path d="M22 52h16l9 62H13z" fill="#c9ccd1"/><path d="M30 52h8l9 62H30z" fill="#8d9299"/><path d="M8 114h44v6H8z" fill="#f7b718"/><g class="ball"><g transform="rotate(24 30 28)"><ellipse cx="30" cy="28" rx="15" ry="27" fill="#e9ebee"/><path d="M30 1a15 27 0 0 1 0 54z" fill="#a9aeb5"/><path d="M30 15v26M26 19h8M26 25h8M26 31h8M26 37h8" stroke="#555a61" stroke-width="2"/><g clip-path="url(#egg)"><path class="shine" d="M22-4h9L22 60h-9z" fill="#fff" opacity=".75"/></g></g></g></svg></button>`;

const isOut = t => { const x = D.teams[t]; return x.clinch === 'e' || !x.playoffs || (D.seasonOver && !x.title); };
let D, P, shown = '', opener;
// Bars grow when they come into view.
const eye = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('wait'); eye.unobserve(e.target); } }));
const reveal = root => root.querySelectorAll('.bar, .track, .field, .chance, .score, #chart').forEach(e => { e.classList.add('wait'); eye.observe(e); });

const home = () => {
  const d = D, T = d.teams, B = d.bracket, S = B.super, seed = t => T[t].seed;
  const lose = S.pick === S.home ? S.away : S.home, done = S.final;
  const best = Object.keys(T).sort((a, b) => T[b].title - T[a].title);
  $('date').textContent = (done ? 'Final result, ' : '') + day(d.updated).toLocaleDateString('en-US', {weekday: 'long', month: 'long', day: 'numeric'});
  $('pick').textContent = `${T[S.pick].name} ${done ? 'beat' : 'over'} the ${T[lose].name} in the Super Bowl`;
  $('why').textContent = done ? '' : `The ${T[S.pick].name} win the whole thing in ${pct(T[S.pick].title)} of simulated seasons.` + (best[0] !== S.pick ? ` The ${T[best[0]].name} have the best overall odds at ${pct(T[best[0]].title)}, but lose in this bracket.` : '');
  if (Date.now() - new Date(d.updated) > 30 * 36e5 && !done) { $('stale').hidden = false; $('stale').firstChild.textContent = `This was last updated ${short(d.updated)}, so newer results may be missing.`; }
  if (d.seasonOver) $('bh').textContent = 'The playoff bracket';
$('bnote').textContent = 'The gold box marks the predicted winner. Click any team for its full screen.';

  const tile = (g, t) => { const won = g.pick === t, odds = won ? g.prob : 1 - g.prob;
    return `<a href="${link(t)}" data-t="${esc(t)}" class="tile${won ? ' won' : ''}" style="--team:${C[t][0]}" aria-label="${esc(T[t].city + ' ' + T[t].name)}, seed ${seed(t)}${won ? ', picked to win' : ''}"><small>${seed(t)}</small><b>${esc(t)}</b><small>${g.final ? (won ? 'won' : 'lost') : pct(odds)}</small></a>`; };
  const game = g => `<div class="game">${tile(g, g.away)}${tile(g, g.home)}</div>`;
  const low = g => Math.min(seed(g.home), seed(g.away));
  const side = c => [[...B[c].wild].reverse(), [...B[c].div].sort((a, b) => low(a) - low(b)), [B[c].final]].map((gs, r) => `<div class="round" style="--r:${r}">${gs.map(game).join('')}</div>`);
  $('bracket').innerHTML = '<div class="conf">AFC</div><div class="conf mid"></div><div class="conf">NFC</div>'
    + ['Wild card', 'Division', 'AFC title', 'Super Bowl', 'NFC title', 'Division', 'Wild card'].map(h => `<div class="cols">${h}</div>`).join('')
    + side('AFC').join('') + `<div class="round super" style="--r:3">${cup}<div class="game">${tile(S, S.home)}${tile(S, S.away)}</div></div>` + side('NFC').reverse().join('');

  const inIt = best.filter(t => !isOut(t)), max = T[best[0]].title || 1;
  $('rows').innerHTML = inIt.map((t, i) => { const x = T[t]; return `<tr data-t="${esc(t)}"><td><a href="${link(t)}">${esc(x.name)}</a><small>${esc(x.record)}, ${x.conf} #${x.seed}</small></td><td>${pct(x.playoffs)}</td><td>${pct(x.conf_odds)}</td><td class="bar"><b>${pct(x.title)}</b><i style="--w:${(x.title / max).toFixed(3)};--i:${i}"></i></td><td>${x.week == null ? 'n/a' : pt(x.week)}</td></tr>`; }).join('');
  const byName = (a, b) => T[a].name < T[b].name ? -1 : 1;
  const out = best.filter(t => !inIt.includes(t)).sort(byName);
  $('gone').innerHTML = out.length ? 'Out of the running: ' + out.map(t => `<a href="${link(t)}">${esc(T[t].name)}</a>`).join(' ') : '';
  $('jump').innerHTML = '<option value="">Go to a team</option>' + [...best].sort(byName).map(t => `<option value="${esc(t)}">${esc(T[t].name)}</option>`).join('');

  const mv = best.filter(t => T[t].day != null).sort((a, b) => T[b].day - T[a].day), up = mv[0], dn = mv[mv.length - 1];
  $('moved').textContent = !mv.length ? '' : T[up].day < .005 && T[dn].day > -.005 ? `Title odds haven't moved since ${short(d.prev)}.` : `Since ${short(d.prev)}, the ${T[up].name} gained the most (${pt(T[up].day)} points) and the ${T[dn].name} lost the most (${pt(T[dn].day)}).`;
  const first = d.history.findIndex(e => !e.backfilled);
  $('cnote').textContent = 'Chance of winning the Super Bowl. Pick up to eight teams to compare.' + (first > 0 ? ` Points before ${short(d.history[first].date)} were worked out afterward, using only the games played by then.` : '');
  $('how').textContent = `Each team gets a rating from its point margins this season, adjusted for opponents and home field. The model then plays the remaining games and the playoffs ${d.runs.toLocaleString('en-US')} times, using the NFL's seeding tiebreakers, and counts how often each team wins. When a team's quarterback changes, its rating moves by the gap between the two, based on their play over the last three seasons and ESPN's expected return dates. Other injuries, trades and resting starters aren't included. Tested on games from 2022 to 2025, it picked about two out of three winners. Data comes from ESPN and nflverse and refreshes each morning.`;
  picker(best, inIt);
  const ro = new ResizeObserver(chart);
  ro.observe($('chart'));
};

// Teams on the chart. Each keeps its color while it stays on; the choice is remembered in this browser.
const INK = ['#f7b718', '#f6f4ee', '#5ea3ff', '#ff7a66', '#35c2a5', '#b78bff', '#ff8fc7', '#a6d854'], KEY = 'chart-teams';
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
  if (!lead.length) { s.innerHTML = `<text x="${W / 2}" y="${h / 2}" text-anchor="middle" fill="#b3b0a7" font-size="16">Pick a team above to see its line.</text>`; return; }
  const t0 = +day(H[0].date), end = H[H.length - 1], t1 = +day(end.date), hi = Math.max(.02, ...H.flatMap(e => lead.map(t => e.title[t]))) * 1.08;
  const X = e => L + (W - L - R) * (t1 > t0 ? (day(e.date) - t0) / (t1 - t0) : 1), Y = v => h - 28 - (h - 44) * v / hi, step = [.005, .01, .02, .05, .1, .2].find(n => hi / n <= 6);
  const shade = t => INK[slots.indexOf(t)];
  let o = '';
  for (let v = 0; v <= hi; v += step) o += `<path d="M${L} ${Y(v)}H${W - R}" stroke="#232328"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end" fill="#b3b0a7">${+(v * 100).toFixed(1)}%</text>`;
  let last = -99;
  const ys = lead.map(t => [t, Y(end.title[t])]).sort((a, b) => a[1] - b[1]).map(([t, y]) => [t, last = Math.max(y, last + 16)]);
  for (let i = ys.length - 1, lim = h - 28; i >= 0; i--, lim -= 16) ys[i][1] = Math.min(ys[i][1], lim);
  lead.forEach(t => { o += `<path data-l="${esc(t)}"${fresh.has(t) ? ' class="l"' : ''} pathLength="1" d="M${H.map(e => X(e) + ' ' + Y(e.title[t])).join('L')}" fill="none" stroke="${shade(t)}" stroke-width="3" stroke-linejoin="round"/>`; });
  ys.forEach(([t, y]) => { o += `<text data-l="${esc(t)}" x="${W - R + 8}" y="${y + 4}" fill="${shade(t)}" font-weight="600">${esc(T[t].name)}</text>`; });
  o += `<text x="${L}" y="${h - 6}" fill="#b3b0a7">${short(H[0].date)}</text>` + (H.length > 1 ? `<text x="${W - R}" y="${h - 6}" text-anchor="end" fill="#b3b0a7">${short(end.date)}</text>` : '');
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
const formation = (rows, spots) => {
  const used = {}, extra = [], mark = spots === OFF ? 'O' : 'X';
  const men = rows.map((r, i) => {
    const s = spots[r.pos]?.[used[r.pos] = (used[r.pos] ?? -1) + 1];
    if (!s) { extra.push(`${r.pos === 'NB' ? 'Extra corner on passing downs' : r.pos}: ${r.name}`); return ''; }
    if (r.next) extra.push(`In for ${r.name}: ${r.next}`);
    const cut = r.name.indexOf(' '), first = r.name.slice(0, cut), last = r.name.slice(cut + 1).replace(/ (Jr\.|Sr\.|I{2,3}|IV|V)$/, '');
    const full = `${r.name}, ${s[0].toLowerCase()}${r.status ? ', ' + r.status.toLowerCase() : ''}`;
    return `<div class="man${r.status ? ' hurt' : ''}" style="left:${s[1]}%;top:${s[2] * 114}px;--i:${i}" title="${esc(full)}"><b aria-hidden="true">${mark}</b><span${last.length > 13 ? ' class="long"' : ""} aria-label="${esc(full)}">${esc(first)}<br>${esc(last)}<small>${SHORT[r.pos] || r.pos}</small></span></div>`;
  }).join('');
  return `<div class="field ${mark === 'O' ? 'off' : 'def'}">${men}</div><p class="soft extra">${extra.map(e => esc(e)).join('<br>')}</p>`;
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
  const games = p.schedule.map((g, i) => `<a href="#game-${esc(g.id)}" class="${g.score && g.score[0] > g.score[1] ? 'w' : ''}" style="--i:${i / 3}"><span class="soft">${g.type === 3 ? 'Playoffs' : 'Week ' + g.week}</span><b>${g.where} ${esc(g.opp)}</b>${g.score ? `${g.score[0] > g.score[1] ? 'Won' : g.score[0] < g.score[1] ? 'Lost' : 'Tied'} ${g.score.join('\u2013')}` : `${pct(g.prob)} to win`}</a>`).join('');
  $('team').innerHTML = `<div class="in top"><a class="back" href="#bracket"><span aria-hidden="true">\u2190</span>Bracket</a></div>
<header class="hero" id="hero" style="${paint(t)}"><div class="in"><p>${esc(x.record)}, ${beaten ? 'knocked out in the playoffs' : out ? 'eliminated' : `${x.conf} #${x.seed} seed`}</p><h1 tabindex="-1" id="tname">${esc(x.city)} ${esc(x.name)}</h1>
<div class="odds">${[['Make the playoffs', x.playoffs], ['Get the top seed', p.bye], ['Reach the Super Bowl', x.conf_odds], ['Win it all', x.title]].map(([l, v]) => `<div><span class="big">${pct(v)}</span><span>${l}</span></div>`).join('')}</div></div></header>
${n && !beaten ? `<section class="in"><h2>${out ? 'What has to change' : 'Their best path to the title'}</h2><p class="soft">Written ${short(n.date)}</p><p class="blurb">${esc(n.blurb)}</p><ul class="needs">${n.needs.map(need).join('')}</ul><div class="two"><div><h3>Biggest strength</h3><p>${esc(n.strength)}</p></div><div><h3>Biggest risk</h3><p>${esc(n.risk)}</p></div></div>${swap}${swing}</section>` : swing ? `<section class="in">${swing}</section>` : ''}
<section class="in"><h2>Stats</h2><p class="soft">Each bar shows the league rank. Gold means top eight.</p><div class="two"><div><h3>Basics</h3>${P.basic.map(stat).join('')}<h3>Team leaders</h3>${p.leaders.map(l => `<div class="row pair"><span>${esc(l.name)}<small>${esc(l.cat)}${l.gone ? ', no longer on the team' : ''}</small></span><b>${esc(l.line)}</b></div>`).join('')}</div><div><h3>Advanced</h3>${P.advanced.map(stat).join('')}</div></div></section>
<section class="in"><h2>Lineup</h2><p class="key"><span><b class="o">O</b> Offense</span><span><b class="x">X</b> Defense</span><span><b class="y">Name</b> Yellow = injured</span></p><div class="sides"><div><h3>Offense</h3>${o}</div><div><h3>Defense</h3>${d}</div></div>
${hurt.length ? `<h3>Who is hurt</h3><div class="two">${hurt.map(i => `<div class="row pair"><span>${esc(i.name)}<small>${esc(i.pos)}${i.what ? ', ' + esc(i.what.toLowerCase()) : ''}</small></span><b>${esc(i.status)}</b></div>`).join('')}</div>` : ''}</section>
<section class="in"><h2>Season</h2><p class="soft">Click a finished game for its recap, or an upcoming one for the tale of the tape.</p><div class="games">${games}</div></section>
<section class="in soft src"><p>Stats updated ${short(P.updated)}.${n && !beaten ? ' The write-up is based on:' : ''}</p>${n && !beaten ? n.sources.filter(s => /^https:\/\//.test(s.url)).map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a>`).join('') : ''}</section>`;
};

// Game screens. Pairs are always [away, home].
let G;
const vs = (label, a, b, av, bv, better, note = '') => {
  // Bars share one scale; the better side is gold.
  const top = Math.max(Math.abs(av), Math.abs(bv)) || 1, win = av === bv ? '' : (better === 'low' ? av < bv : av > bv) ? 'a' : 'b';
  return `<div class="duel ${win && 'win-' + win}"><b>${esc(a)}</b><span>${esc(label)}${note ? `<small>${esc(note)}</small>` : ''}</span><b>${esc(b)}</b><div class="track"><i style="width:${Math.abs(av) / top * 100}%"></i></div><div class="track"><i style="width:${Math.abs(bv) / top * 100}%"></i></div></div>`;
};
const when = g => { const d = new Date(g.date); return g.tbd ? day(g.date).toLocaleDateString('en-US', {month: 'long', day: 'numeric'}) + ', time not set' : d.toLocaleDateString('en-US', {weekday: 'long', month: 'long', day: 'numeric'}) + ', ' + d.toLocaleTimeString('en-US', {hour: 'numeric', minute: '2-digit', timeZoneName: 'short'}); };
const roundName = g => g.type === 3 ? {1: 'Wild card', 2: 'Division round', 3: 'Conference title', 5: 'Super Bowl'}[g.week] || 'Playoffs' : 'Week ' + g.week;
const findGame = id => {
  for (const [t, p] of Object.entries(P.teams)) { const g = p.schedule.find(g => g.id === id && g.home); if (g) return {g, home: t, away: g.opp}; }
  // Neutral-site games still have a listed home team, so this only catches gaps in the data.
  return null;
};
const top = (away, home, g, mid, side) => {
  const T = D.teams, club = (t, i) => `<a href="${link(t)}" style="--team:${C[t][0]}"><span>${esc(T[t].city)}</span><b>${esc(T[t].name)}</b><small>${esc(T[t].record)} this season</small><strong>${side[i]}</strong></a>`;
  return `<header class="match" id="hero"><h1 class="hide" tabindex="-1" id="tname">${esc(T[away].name)} at ${esc(T[home].name)}</h1>${club(away, 0)}${club(home, 1)}</header><p class="in soft where">${esc([roundName(g), when(g), g.venue, !g.score && g.tv].filter(Boolean).join(' \u00b7 '))}</p>${mid}`;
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
  const story = w < 0 ? `The ${names[0]} and ${names[1]} tied ${as}\u2013${hs}.` : `The ${names[w]} beat the ${names[l]} ${Math.max(as, hs)}\u2013${Math.min(as, hs)}${ot ? ' in overtime' : ''}. ${said ? `They ${said}.` : `The ${names[l]} had the edge in most of the stats, but not on the scoreboard.`}${low < .25 ? ` At one point they had only ${low < .01 ? 'a 1% or lower' : `a ${pct(low)}`} chance to win.` : ''}`;
  const qs = Math.max(...r.lines.map(x => x.length)), quarter = q => q > 4 ? 'OT' : 'Q' + q;
  const line = i => `<tr${w === i ? ' class="lead"' : ''}><td>${esc(names[i])}</td>${Array.from({length: qs}, (_, q) => `<td>${r.lines[i][q] ?? 0}</td>`).join('')}<td><b>${r.score[i]}</b></td></tr>`;
  $('team').innerHTML = top(away, home, g, '', r.score)
    + `<section class="in"><h2>What happened</h2><p class="blurb">${esc(story)}</p>
<table class="line"><thead><tr><th>Team</th>${Array.from({length: qs}, (_, q) => `<th>${quarter(q + 1)}</th>`).join('')}<th>Final</th></tr></thead><tbody>${line(0)}${line(1)}</tbody></table>
${r.chance.length > 5 ? `<h3>Who was winning</h3><p class="soft">Each team's chance to win as the game went on.</p>${chanceChart(r.chance, names)}` : ''}</section>
<section class="in"><h2>Team stats</h2><div class="sidehead"><b>${esc(names[0])}</b><b>${esc(names[1])}</b></div>${rows.map(([label, k, f, better]) => vs(label, text(k, S[k][0]), text(k, S[k][1]), f(S[k][0]), f(S[k][1]), better)).join('')}</section>
<section class="in"><h2>Top players</h2><div class="two">${r.stars.map((s, i) => `<div><h3>${esc(names[i])}</h3>${s.map(([cat, who, what]) => `<div class="row pair"><span>${esc(who)}<small>${esc(cat)}</small></span><b>${esc(what)}</b></div>`).join('')}</div>`).join('')}</div></section>
<section class="in"><h2>Every score</h2>${r.scoring.map(([t, q, c, what, a, h], i) => `<div class="score" style="--i:${Math.min(i, 12)};--team:${C[t]?.[0]}"><b>${esc(t)}</b><span>${esc(what)}<small>${quarter(q)}, ${esc(c)} left</small></span><b>${a}\u2013${h}</b></div>`).join('')}</section>
<section class="in soft"><p>Box score from ESPN.</p></section>`;
};
const chanceChart = (c, names) => {
  // Home chance to win, 0 to 1; the middle line is an even game.
  const pts = c.map((v, i) => `${(i / (c.length - 1) * 100).toFixed(2)} ${(v * 60).toFixed(2)}`).join('L');
  return `<div class="chance"><span>${esc(names[0])}</span><svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30H100" stroke="#45454c" stroke-dasharray="1.5 1.5" vector-effect="non-scaling-stroke"/><path d="M${pts}" fill="none" stroke="#f7b718" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg><span>${esc(names[1])}</span></div>`;
};

const tapeView = ({g, home, away}) => {
  const T = D.teams, two = [away, home], A = P.teams[away], H = P.teams[home], names = two.map(t => T[t].name);
  const p = [1 - g.prob, g.prob], w = g.prob >= .5 ? 1 : 0, by = Math.abs(g.by);
  const meta = [...P.basic, ...P.advanced];
  const rows = ['ppg', 'papg', 'ypg', 'yapg', 'off_epa', 'def_epa', 'third', 'red_zone', 'to_margin', 'sacks'].map(k => {
    const m = meta.find(m => m[0] === k), [av, ar] = A.stats[k], [hv, hr] = H.stats[k];
    return vs(m[1], fmt(av, m[4]), fmt(hv, m[4]), 33 - ar, 33 - hr, 'high', `${nth(ar)} vs ${nth(hr)}`);
  }).join('');
  const best = two.map((t, i) => [A, H][i].stats).map((s, i) => { const o = [H, A][i].stats;
    return [['off_epa', 'def_epa', 'offense', 'defense'], ['def_epa', 'off_epa', 'defense', 'offense']].map(([k, j, mine, theirs]) => ({gap: o[j][1] - s[k][1], team: names[i], opp: names[1 - i], mine, theirs, a: s[k][1], b: o[j][1]})); }).flat().sort((a, b) => b.gap - a.gap)[0];
  const key = best.gap > 4 ? `The biggest mismatch is the ${best.team}' ${best.mine}, ranked ${nth(best.a)}, against the ${best.opp}' ${best.theirs}, ranked ${nth(best.b)}.`.replace(/([^s])' /g, "$1's ") : 'These teams are closely matched on both sides of the ball.';
  const form = t => P.teams[t].schedule.filter(x => x.score).slice(-5).map(x => { const [a, b] = x.score, l = a > b ? 'W' : a < b ? 'L' : 'T'; return `<a href="#game-${esc(x.id)}" class="${l}" title="${esc(`${x.where} ${T[x.opp].name}, ${a}\u2013${b}`)}">${l}</a>`; }).join('');
  const qb = t => P.teams[t].lineup.offense.find(r => r.pos === 'QB'), arm = t => P.teams[t].qb;
  const stake = t => { const n = P.teams[t].next, first = P.teams[t].schedule.find(x => !x.score); if (!n?.win || !n?.lose || first?.id !== g.id || isOut(t)) return isOut(t) ? `<p>Already out of the playoffs, so this game can only affect the ${esc(T[t === home ? away : home].name)}.</p>` : `<p>It depends on the games before this one.</p>`;
    const sure = n.win.playoffs > .995 && n.lose.playoffs > .995; return `<div class="row pair"><span>Win</span><b>${sure ? `${pct(n.win.bye)} for the top seed` : `${pct(n.win.playoffs)} to make the playoffs`}</b></div><div class="row pair"><span>Lose</span><b>${sure ? `${pct(n.lose.bye)} for the top seed` : `${pct(n.lose.playoffs)} to make the playoffs`}</b></div>`; };
  const met = P.teams[home].schedule.filter(x => x.opp === away && x.score).pop();
  const started = !g.tbd && Date.now() > new Date(g.date);
  $('team').innerHTML = top(away, home, g, '', p.map(pct))
    + `<section class="in"><h2>Tale of the tape</h2>${started ? '<p class="soft">This game has kicked off. The recap will be here after the next morning update.</p>' : ''}
<p class="blurb">${by < 1 ? 'The model sees this as a toss-up.' : `The model expects the ${esc(names[w])} to win by about ${Math.round(by)}.`} ${esc(key)}</p>
<div class="odd" role="img" aria-label="${esc(names[0])} ${pct(p[0])}, ${esc(names[1])} ${pct(p[1])} to win"><i style="flex:${p[0]};--team:${C[away][0]}"></i><i style="flex:${p[1]};--team:${C[home][0]}"></i></div>
<div class="sidehead"><b>${esc(names[0])}</b><b>${esc(names[1])}</b></div>${rows}<p class="soft note">Bars show league rank, so longer is better. Gold marks the better team.</p></section>
<section class="in"><h2>Quarterbacks</h2><div class="two">${two.map(t => { const q = qb(t), a = arm(t), l = P.teams[t].leaders.find(l => l.cat === 'Passing'); return `<div><h3>${esc(T[t].name)}</h3><div class="row pair"><span>${esc(q?.name || 'Not listed')}<small>${esc(q?.status ? q.status : 'Listed starter')}</small></span><b>${l && l.name === q?.name ? esc(l.line) : ''}</b></div>${a?.missing && a.name === q?.name ? `<p class="soft">In for ${esc(a.missing.name)}.</p>` : ''}</div>`; }).join('')}</div></section>
<section class="in"><h2>What's at stake</h2><div class="two">${two.map(t => `<div><h3>${esc(T[t].name)}</h3>${stake(t)}</div>`).join('')}</div></section>
<section class="in"><h2>Coming in</h2><div class="two">${two.map(t => `<div><h3>${esc(T[t].name)}, last five games</h3><div class="form">${form(t)}</div>${P.teams[t].injuries.slice(0, 5).map(i => `<div class="row pair"><span>${esc(i.name)}<small>${esc(i.pos)}</small></span><b>${esc(i.status)}</b></div>`).join('') || '<p class="soft">No regulars listed as hurt.</p>'}</div>`).join('')}</div>
${met ? `<p style="margin-top:20px">They met earlier this season, and ${met.score[0] === met.score[1] ? 'tied' : `the ${esc(T[met.score[0] > met.score[1] ? home : away].name)} won`} ${Math.max(...met.score)}\u2013${Math.min(...met.score)}. <a href="#game-${esc(met.id)}">See the recap</a></p>` : ''}</section>`;
};

const gameView = (m, from) => {
  const back = `<div class="in top"><a class="back" href="${from ? link(from) : '#bracket'}"><span aria-hidden="true">\u2190</span>${from ? esc(D.teams[from].name) : 'Bracket'}</a></div>`;
  if (!m.g.score) tapeView(m);
  else if (G?.[m.g.id]) recapView(m, G[m.g.id]);
  else $('team').innerHTML = `<section class="in"><h1 tabindex="-1" id="tname">${esc(D.teams[m.away].name)} at ${esc(D.teams[m.home].name)}</h1><p class="blurb">The final score was ${m.g.score[1]}\u2013${m.g.score[0]}. The full recap couldn't load. Try reloading the page.</p></section>`;
  $('team').insertAdjacentHTML('afterbegin', back);
};

const scrolls = {}, depth = k => !k ? 0 : k.startsWith('GAME-') ? 2 : 1;
let lastTeam = '';
const show = async () => {
  const h = location.hash.slice(1).toUpperCase(), ready = D && P;
  const match = ready && h.startsWith('GAME-') ? findGame(h.slice(5)) : null;
  const t = match || (ready && D.teams[h] && P.teams[h]) ? h : '';
  if (t === shown) return;
  const was = shown;
  scrolls[was] = scrollY;
  if (!was) opener = document.activeElement?.closest('#home a, #home select');
  shown = t;
  if (match?.g.score && !G) { try { G = await get('games.json'); } catch (e) { console.error(e); } if (t !== shown) return; }
  if (t && !match) lastTeam = t; else if (!t) lastTeam = '';
  const from = document.querySelector('[data-go="1"]'), up = depth(t) < depth(was);
  const swap = () => {
    if (from) from.style.viewTransitionName = '';
    if (t !== shown) return; // the viewer has already moved on
    if (match) gameView(match, lastTeam); else if (t) teamView(t);
    $('team').dataset.t = t;
    $('team').hidden = !t; $('home').hidden = Boolean(t);
    document.title = (match ? `${D.teams[match.away].name} at ${D.teams[match.home].name}, ` : t ? D.teams[t].name + ', ' : '') + 'Super Bowl prediction';
    scrollTo(0, up ? scrolls[t] || 0 : 0);
    if (t) { if ($('hero')) $('hero').style.viewTransitionName = from ? 'team' : ''; $('tname')?.focus({preventScroll: true}); }
    if (from) delete from.dataset.go;
    if (t) reveal($('team')); else opener?.focus({preventScroll: true});
  };
  if (!document.startViewTransition || calm.matches) return swap();
  if (from) from.style.viewTransitionName = 'team';
  const v = document.startViewTransition(swap);
  [v.ready, v.finished].forEach(p => p.catch(() => {})); // skipped when another click comes first
};

const wire = () => {
  const b = $('bracket'), focus = t => { b.classList.toggle('focus', Boolean(t)); b.querySelectorAll('.tile').forEach(e => e.classList.toggle('me', e.dataset.t === t)); };
  b.addEventListener('pointerover', e => e.pointerType === 'mouse' && focus(e.target.closest('.tile')?.dataset.t));
  b.addEventListener('pointerleave', () => focus());
  b.addEventListener('focusin', e => focus(e.target.matches(':focus-visible') && e.target.closest('.tile')?.dataset.t));
  b.addEventListener('focusout', () => focus());
  b.addEventListener('click', e => { const a = e.target.closest('.tile'); if (a) a.dataset.go = 1; });
  $('team').addEventListener('click', e => { const a = e.target.closest('.games a'); if (a) a.dataset.go = 1; });
  $('rows').addEventListener('click', e => { const r = e.target.closest('tr'); if (r && !e.target.closest('a')) location.hash = link(r.dataset.t); });
  $('jump').addEventListener('change', e => { if (e.target.value) location.hash = link(e.target.value); e.target.value = ''; });
  const play = e => { const c = e.currentTarget; c.classList.remove('go'); void c.offsetWidth; c.classList.add('go'); };
  $('cup').addEventListener('click', play);
  $('cup').addEventListener('pointerenter', e => e.pointerType === 'mouse' && play(e));
  reveal($('home'));
  addEventListener('hashchange', show);
};

const get = f => fetch(f).then(r => { if (!r.ok) throw Error(f + ' ' + r.status); return r.json(); });
get('data.json').then(async d => {
  D = d; home(); wire();
  try { P = await get('teams.json'); } catch (e) { console.error(e); $('bnote').textContent = 'Team screens could not load. Try reloading the page.'; }
  show();
}).catch(e => { console.error(e); if (!D) $('date').textContent = "Today's prediction couldn't load. Try reloading the page."; });
}
