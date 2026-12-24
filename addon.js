(() => {
const css = document.createElement('style');
css.textContent = `
body{background:radial-gradient(900px 500px at 0% 0%,#4a0d1c,transparent 60%),radial-gradient(700px 500px at 100% 100%,#06391f,transparent 60%),#070a16}
header{position:relative;background:linear-gradient(180deg,#1a0b18ee,#0a0d1cee)}
header::after{content:"";position:absolute;left:0;right:0;bottom:-4px;height:7px;pointer-events:none;
 background:radial-gradient(circle,#ff3b4e 2.5px,transparent 3.5px) 0 0/48px 7px,radial-gradient(circle,#ffd45a 2.5px,transparent 3.5px) 16px 0/48px 7px,radial-gradient(circle,#2ee879 2.5px,transparent 3.5px) 32px 0/48px 7px;
 animation:twinkle 1.2s steps(2) infinite}
@keyframes twinkle{50%{filter:hue-rotate(110deg) brightness(1.3)}}
header b{display:block!important;font-size:19px;background:linear-gradient(90deg,#ff2d44,#fff 17%,#22d66b 33%,#ffd45a 50%,#ff2d44 66%,#fff 83%,#22d66b);
 background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:xmas 4s linear infinite;filter:drop-shadow(0 0 6px #ff4d5e88)}
@keyframes xmas{from{background-position:100% 0}to{background-position:0 0}}
@media(max-width:520px){
 header{grid-template-columns:auto 1fr auto auto;row-gap:6px}
 #tog{grid-area:1/1}header b{grid-area:1/2}#login{grid-area:1/3}#cfg{grid-area:1/4}#now{grid-area:2/1/3/5}
}
#snow{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:25}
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
  end.append(btn('Add account', () => location.href = '/auth/login'), btn('Close', () => dlg.close()));
  dlg.replaceChildren(title, ...rows, end);
  dlg.showModal();
};

// Snow with depth: near flakes are bigger, faster and brighter
if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
const cv = document.createElement('canvas');
cv.id = 'snow';
cv.setAttribute('aria-hidden', 'true');
document.body.append(cv);
const g = cv.getContext('2d');
let w, h, last = 0;
const size = () => {
  const r = devicePixelRatio || 1;
  w = innerWidth; h = innerHeight;
  cv.width = w * r; cv.height = h * r;
  g.setTransform(r, 0, 0, r, 0, 0);
};
size();
addEventListener('resize', size);
const flakes = Array.from({ length: innerWidth < 860 ? 70 : 150 }, () => ({
  x: Math.random(), y: Math.random(), z: Math.random() ** 2, p: Math.random() * 6.28
}));
const stage = document.querySelector('#stage');
const draw = t => {
  const dt = Math.min((t - last) / 1000, .05);
  last = t;
  g.clearRect(0, 0, w, h);
  for (const f of flakes) {
    f.y += dt * (18 + f.z * 65) / h;
    if (f.y > 1.02) { f.y = -.02; f.x = Math.random(); }
    const x = f.x * w + Math.sin(t / 1400 + f.p) * (8 + f.z * 22), y = f.y * h, r = 1 + f.z * 3.5;
    const glow = g.createRadialGradient(x, y, 0, x, y, r);
    glow.addColorStop(0, `rgba(255,255,255,${.35 + f.z * .45})`);
    glow.addColorStop(1, 'rgba(200,225,255,0)');
    g.fillStyle = glow;
    g.beginPath(); g.arc(x, y, r, 0, 6.29); g.fill();
  }
  const s = stage.getBoundingClientRect(); // keep the video clear
  g.clearRect(s.left, s.top, s.width, s.height);
  requestAnimationFrame(draw);
};
requestAnimationFrame(draw);
})();
