var out = [];
function sl(n) { return new Promise(function (r) { setTimeout(r, n); }); }
function q(s) { return document.querySelector(s); }
var CY = /[Ѐ-ӿ]/;
function ru() {
  var res = {}, w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), n, i, all;
  while ((n = w.nextNode())) { var p = n.parentNode; if (p && /^(SCRIPT|STYLE|NOSCRIPT)$/.test(p.nodeName)) continue; if (CY.test(n.nodeValue)) res[n.nodeValue.trim()] = 1; }
  all = document.querySelectorAll('[title],[aria-label]');
  for (i = 0; i < all.length; i++) ['title', 'aria-label'].forEach(function (a) { var v = all[i].getAttribute(a); if (v && CY.test(v)) res[a + ':' + v] = 1; });
  return Object.keys(res);
}
window.__marker = 'same-page';
out.push('RU start: title=' + document.title + ' | nav=' + q('header nav a[href="accesories.html"]').textContent + ' | h2=' + q('#acc-title').textContent);
q('.shop-card:nth-child(3)').click(); await sl(150);
q('.lang-btn[data-lang="en"]').click(); await sl(500);
out.push('marker kept=' + (window.__marker === 'same-page') + ' lang=' + document.documentElement.lang);
out.push('EN: title=' + document.title + ' | nav=' + q('header nav a[href="accesories.html"]').textContent + ' | h2=' + q('#acc-title').textContent + ' | tabs=' + Array.prototype.map.call(document.querySelectorAll('#shop-tabs button'), function (b) { return b.textContent; }).join('/') + ' | count=' + q('#shop-count').textContent);
out.push('EN insp title=' + q('.insp-title').textContent + ' | h4=' + q('.insp-block h4').textContent + ' | selected=' + q('.shop-card.is-sel').getAttribute('data-id'));
out.push('EN leftover RU: ' + JSON.stringify(ru()));
// кнопки после переключения
var tabs = document.querySelectorAll('#shop-tabs button'); tabs[1].click(); await sl(150);
out.push('tab click after switch -> cards=' + document.querySelectorAll('.shop-card').length + ' count=' + q('#shop-count').textContent);
q('.shop-card').click(); await sl(150);
out.push('card click -> ' + q('.insp-title').textContent);
out.push('EN leftover RU after clicks: ' + JSON.stringify(ru()));
q('.lang-btn[data-lang="ru"]').click(); await sl(500);
out.push('marker kept=' + (window.__marker === 'same-page') + ' lang=' + document.documentElement.lang);
out.push('RU back: title=' + document.title + ' | nav=' + q('header nav a[href="accesories.html"]').textContent + ' | h2=' + q('#acc-title').textContent + ' | tabs=' + Array.prototype.map.call(document.querySelectorAll('#shop-tabs button'), function (b) { return b.textContent; }).join('/') + ' | count=' + q('#shop-count').textContent);
out.push('RU insp title=' + q('.insp-title').textContent + ' | h4=' + q('.insp-block h4').textContent);
out.push('RU buttons active=' + q('.lang-btn.active').getAttribute('data-lang') + ' subtitle=' + q('.acc-intro p').textContent.slice(0, 40));
tabs = document.querySelectorAll('#shop-tabs button'); tabs[0].click(); await sl(150);
out.push('tab all after RU -> cards=' + document.querySelectorAll('.shop-card').length + ' count=' + q('#shop-count').textContent);
// выезжающая панель + переключение при открытой панели
if (innerWidth < 1400) {
  q('.shop-card').click(); await sl(500);
  out.push('drawer open=' + q('.acc-drawer').classList.contains('is-open') + ' title=' + q('#dr-title').textContent);
  q('.lang-btn[data-lang="en"]').click(); await sl(500);
  out.push('drawer EN: ' + q('#dr-title').textContent + ' | ' + q('.acc-use b').textContent + ' | ' + q('.acc-verdict b').textContent + ' | leftover=' + JSON.stringify(ru().filter(function (x) { return x.indexOf('Gamepad') < 0; })));
  q('.dr-close').click(); await sl(400);
  out.push('drawer closed=' + !q('.acc-drawer').classList.contains('is-open'));
}
return out.join('\n');
