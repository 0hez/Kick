(() => {
const css = document.createElement('style');
css.textContent = `
body{background:radial-gradient(900px 500px at 0% 0%,var(--t1),transparent 60%),radial-gradient(700px 500px at 100% 100%,var(--t2),transparent 60%),var(--bg)}
header,footer{background:var(--bg2)}#chat{background:var(--bg)}
#side{position:relative;background:linear-gradient(180deg,var(--panel),var(--bg))}
#sidesnow{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2}
header{position:relative}
body.xmas header::after{content:"";position:absolute;left:0;right:0;bottom:-4px;height:7px;pointer-events:none;
 background:radial-gradient(circle,#ff3b4e 2.5px,transparent 3.5px) 0 0/48px 7px,radial-gradient(circle,#ffd45a 2.5px,transparent 3.5px) 16px 0/48px 7px,radial-gradient(circle,#2ee879 2.5px,transparent 3.5px) 32px 0/48px 7px;
 animation:twinkle 1.2s steps(2) infinite}
@keyframes twinkle{50%{filter:hue-rotate(110deg) brightness(1.3)}}
header b{display:block!important;position:relative;justify-self:start;font-size:21px;line-height:1.3;
 background:repeating-linear-gradient(45deg,#ff1f3d 0 5px,#fff 5px 10px);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;
 animation:candy 1s linear infinite;filter:drop-shadow(0 1px 0 #7a0014) drop-shadow(0 0 5px #ff4d5e77)}
@keyframes candy{to{background-position:14.142px 0}}
header b::before{content:"";position:absolute;left:0;right:0;top:0;height:8px;pointer-events:none;
 background:radial-gradient(ellipse at 50% 30%,#fff 55%,transparent 72%) 0 0/13px 7px repeat-x,radial-gradient(circle,#fff 55%,transparent 75%) 5px 1px/19px 7px repeat-x}
header b::after{content:"";position:absolute;inset:-3px -4px;pointer-events:none;
 background:radial-gradient(circle,#fff 1.4px,transparent 2px) 0 0/23px 17px,radial-gradient(circle,#fffc 1px,transparent 1.6px) 11px 8px/31px 17px;
 animation:fall 1.8s linear infinite}
@keyframes fall{from{background-position:0 0,11px 8px}to{background-position:0 17px,11px 25px}}
@media(max-width:520px){
 header{grid-template-columns:auto 1fr auto auto;row-gap:6px}
 #tog{grid-area:1/1}header b{grid-area:1/2}#login{grid-area:1/3}#cfg{grid-area:1/4}#now{grid-area:2/1/3/5}
}
#accts .row{margin:8px 0}#accts .row button:first-child{flex:1;overflow:hidden;text-overflow:ellipsis}
`;
document.head.append(css);

// Account switcher: tap the name at the top
const dlg = document.createElement('dialog');
dlg.id = 'accts';
document.body.append(dlg);
const btn = (text, fn, cls) => {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = text; b.className = cls || ''; b.onclick = fn;
  return b;
};
const post = async url => { await fetch(url, { method: 'POST' }); location.reload(); };
const addAccount = () => {
  const title = document.createElement('h3');
  title.textContent = 'Add another account';
  const tip = document.createElement('p');
  tip.textContent = 'Kick reuses whoever is signed in on kick.com. Open Kick, log out there, then come back and continue. Your saved accounts stay here.';
  const open = document.createElement('a');
  open.href = 'https://kick.com'; open.target = '_blank'; open.rel = 'noopener';
  open.textContent = '1. Open kick.com and log out'; open.style.color = 'var(--g)';
  const row = document.createElement('div');
  row.className = 'row';
  row.append(btn('2. Log in to new account', () => location.href = '/auth/login', 'pri'), btn('Cancel', () => dlg.close()));
  dlg.replaceChildren(title, tip, open, row);
};
const note = { same: 'Kick signed you into an account that is already saved. Log out on kick.com, then add the account again.', full: 'You can save up to 5 accounts. Remove one first.', failed: 'Login failed. Try again.' }[new URLSearchParams(location.search).get('login')];
if (note) { history.replaceState(null, '', '/'); setTimeout(() => alert(note), 300); }

document.querySelector('#login').onclick = async () => {
  const list = await fetch('/api/accounts').then(r => r.json()).catch(() => []);
  if (!list.length) { location.href = '/auth/login'; return; }
  const title = document.createElement('h3');
  title.textContent = 'Switch account';
  const rows = list.map(a => {
    const row = document.createElement('div');
    row.className = 'row';
    row.append(
      btn((a.current ? '✓ ' : '') + a.name, () => a.current ? dlg.close() : post('/auth/switch?id=' + a.id), a.current ? 'pri' : ''),
      btn('Remove', () => { if (confirm('Remove ' + a.name + '?')) post('/auth/remove?id=' + a.id); })
    );
    return row;
  });
  const end = document.createElement('div');
  end.className = 'row';
  end.append(btn('Add account', () => addAccount()), btn('Close', () => dlg.close()));
  dlg.replaceChildren(title, ...rows, end);
  dlg.showModal();
};

// Themes, accent color and sidebar snow (in Settings)
const THEMES = {
  xmas: ['Christmas', '#070a16', '#0d0f1f', '#171428', '#211b35', '#33294a', '#4a0d1c', '#06391f', '#53fc18'],
  midnight: ['Midnight', '#07060e', '#0d0b18', '#141126', '#1b1733', '#2a2447', '#1d1245', '#06303a', '#53fc18'],
  ocean: ['Ocean', '#04101a', '#071827', '#0c2236', '#123049', '#1e4563', '#073b5c', '#04403c', '#22d3ee'],
  sunset: ['Sunset', '#130810', '#1d0c18', '#2a1222', '#38182d', '#552541', '#5c1a3a', '#4a2408', '#ff9f43'],
  black: ['Pure black', '#000000', '#050505', '#0f0f0f', '#181818', '#2a2a2a', '#000000', '#000000', '#53fc18']
};
let look = { theme: 'xmas', accent: '', snow: true };
try { Object.assign(look, JSON.parse(localStorage.getItem('kdt') || '{}')); } catch {}
const root = document.documentElement.style;
const paint = () => {
  const t = THEMES[look.theme] || THEMES.xmas;
  ['--bg', '--bg2', '--panel', '--panel2', '--line', '--t1', '--t2'].forEach((v, i) => root.setProperty(v, t[i + 1]));
  const a = look.accent || t[8];
  root.setProperty('--g', a);
  root.setProperty('--c', a);
  root.setProperty('--grad', `linear-gradient(120deg,${a},color-mix(in srgb,${a} 55%,white))`);
  document.body.classList.toggle('xmas', t === THEMES.xmas);
  try { localStorage.setItem('kdt', JSON.stringify(look)); } catch {}
};
const field = (text, el) => {
  const l = document.createElement('label');
  l.append(text, el);
  return l;
};
const theme = document.createElement('select');
Object.entries(THEMES).forEach(([k, t]) => theme.add(new Option(t[0], k)));
const accent = document.createElement('input');
accent.type = 'color';
const snow = document.createElement('select');
snow.add(new Option('On', '1')); snow.add(new Option('Off', '0'));
const sync = () => {
  theme.value = look.theme;
  accent.value = look.accent || (THEMES[look.theme] || THEMES.xmas)[8];
  snow.value = look.snow ? '1' : '0';
};
theme.onchange = () => { look.theme = theme.value; look.accent = ''; paint(); sync(); };
accent.oninput = () => { look.accent = accent.value; paint(); };
snow.onchange = () => { look.snow = snow.value === '1'; paint(); };
document.querySelector('#dlg > .row:last-child').before(
  field('Theme', theme), field('Site color', accent), field('Sidebar snow', snow),
  btn('Reset color', () => { look.accent = ''; paint(); sync(); })
);
paint(); sync();

const side = document.querySelector('#side');
const cv = document.createElement('canvas');
cv.id = 'sidesnow';
cv.setAttribute('aria-hidden', 'true');
side.append(cv);
const g = cv.getContext('2d');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const flakes = Array.from({ length: 35 }, () => ({ x: Math.random(), y: Math.random(), z: Math.random() ** 2, p: Math.random() * 6.28 }));
let last = 0;
const draw = t => {
  const dt = Math.min((t - last) / 1000, .05);
  last = t;
  const w = side.clientWidth, h = side.clientHeight;
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  g.clearRect(0, 0, w, h);
  if (look.snow && !still.matches && h) for (const f of flakes) {
    f.y += dt * (14 + f.z * 45) / h;
    if (f.y > 1.02) { f.y = -.02; f.x = Math.random(); }
    g.fillStyle = `rgba(255,255,255,${.35 + f.z * .5})`;
    g.beginPath();
    g.arc(f.x * w + Math.sin(t / 1400 + f.p) * (3 + f.z * 7), f.y * h, .8 + f.z * 2.4, 0, 6.29);
    g.fill();
  }
  requestAnimationFrame(draw);
};
requestAnimationFrame(draw);
})();
