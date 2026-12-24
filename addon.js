(() => {
const css = document.createElement('style');
css.textContent = `
body{background:radial-gradient(900px 500px at 0% 0%,#4a0d1c,transparent 60%),radial-gradient(700px 500px at 100% 100%,#06391f,transparent 60%),#070a16}
header{position:relative;background:linear-gradient(180deg,#1a0b18ee,#0a0d1cee)}
header::after{content:"";position:absolute;left:0;right:0;bottom:-4px;height:7px;pointer-events:none;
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

})();
