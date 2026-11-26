(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // ---- настройки: сюда подставить адрес приёма заявок, когда он будет ----
  var PHONE = '+375333919191';

  // год в подвале
  $('#year').textContent = new Date().getFullYear();

  // мобильное меню
  var burger = $('#burger'), nav = $('#nav');
  burger.addEventListener('click', function () {
    var o = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', o);
  });
  $$('#nav a').forEach(function (a) {
    a.addEventListener('click', function () { nav.classList.remove('open'); burger.setAttribute('aria-expanded', false); });
  });

  // появление блоков при прокрутке
  var items = $$('.reveal');
  items.forEach(function (el, i) { el.style.setProperty('--d', (i % 3) * 0.08 + 's'); });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else { items.forEach(function (el) { el.classList.add('in'); }); }

  // фильтр работ
  $$('.chip').forEach(function (c) {
    c.addEventListener('click', function () {
      $$('.chip').forEach(function (x) { x.classList.remove('is-on'); });
      c.classList.add('is-on');
      var f = c.dataset.f;
      $$('.work').forEach(function (w) { w.classList.toggle('is-hide', f !== 'all' && w.dataset.t !== f); });
    });
  });

  // калькулятор материала (без цен: только количество)
  var TYPES = {
    shtaket:    { name: 'Штакетник',    sheet: 'Штакетин', width: 0.12, unit: 'шт', gap: 0.02 },
    profnastil: { name: 'Профнастил',   sheet: 'Листов профнастила', width: 1.15, unit: 'шт' },
    zhalyuzi:   { name: 'Жалюзи',       sheet: 'Планок жалюзи', pitch: 0.1, unit: 'м.п.' },
    rabitsa:    { name: 'Сетка-рабица', sheet: 'Сетки', unit: 'м.п.' },
    '3d':       { name: '3D-забор',     sheet: 'Секций 3D-сетки', width: 2.5, unit: 'шт' }
  };
  var cType = $('#cType'), cLen = $('#cLen'), cH = $('#cH'), cGate = $('#cGate'), cWicket = $('#cWicket');
  var list = $('#calcList'), res = $('#calcRes');

  function row(t, v) { return '<li><span>' + t + '</span><b>' + v + '</b></li>'; }
  function num(el, d) { var v = parseFloat(String(el.value).replace(',', '.')); return isFinite(v) && v >= 0 ? v : d; }

  function calc() {
    var key = cType.value, t = TYPES[key];
    var L = Math.min(num(cLen, 0), 1000), H = parseFloat(cH.value);
    var gates = Math.round(num(cGate, 0)), wickets = Math.round(num(cWicket, 0));
    if (!L) { list.innerHTML = row('Введите длину', '—'); return; }
    var span = key === '3d' ? 2.5 : 2.5;                    // шаг столбов
    var posts = Math.ceil(L / span) + 1 + gates * 2 + wickets * 2;
    var rails = key === 'rabitsa' ? 0 : (H > 2 ? 3 : 2);     // рядов лаг
    var html = row('Вид', t.name) + row('Столбов', posts + ' шт');
    if (rails) html += row('Лаг (рядов × длина)', rails + ' × ' + L + ' м');
    if (key === 'shtaket') html += row(t.sheet, Math.ceil(L / (t.width + t.gap)) + ' шт');
    else if (key === 'profnastil') html += row(t.sheet, Math.ceil(L / t.width) + ' шт');
    else if (key === 'zhalyuzi') html += row(t.sheet, Math.ceil(H / t.pitch) + ' рядов × ' + L + ' м');
    else if (key === 'rabitsa') html += row('Сетки (высота ' + H + ' м)', L + ' м.п.');
    else html += row(t.sheet, Math.ceil(L / t.width) + ' шт');
    html += row('Площадь забора', (L * H).toFixed(1) + ' м²');
    if (gates) html += row('Калитки', gates + ' шт');
    if (wickets) html += row('Ворота', wickets + ' шт');
    list.innerHTML = html;
    window.__calcSummary = t.name + ', ' + L + ' м, высота ' + H + ' м' + (gates ? ', калитки ' + gates : '') + (wickets ? ', ворота ' + wickets : '');
    res.classList.remove('pulse'); void res.offsetWidth; res.classList.add('pulse');
  }
  [cType, cLen, cH, cGate, cWicket].forEach(function (el) { el.addEventListener('input', calc); el.addEventListener('change', calc); });
  calc();

  // клик по карточке вида → выбор в расчёте
  $$('[data-pick]').forEach(function (c) {
    c.addEventListener('click', function () {
      cType.value = c.dataset.pick; calc();
      $('#calc').scrollIntoView({ behavior: 'smooth' });
    });
  });


  // фото: если файл лежит в img/, подставляем вместо заглушки
  $$('.ph[data-img]').forEach(function (ph) {
    var im = new Image();
    im.onload = function () { ph.style.backgroundImage = 'url(' + ph.dataset.img + ')'; ph.classList.add('has-img'); };
    im.src = ph.dataset.img;
  });
})();
