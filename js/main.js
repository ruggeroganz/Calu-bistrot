(function () {
  'use strict';

  var WA_NUMBER = '393392800091'; // cellulare indicato sul sito attuale: da confermare con Calù
  var EMAIL = 'calubistrot@gmail.com';
  var MAX = 4;
  var MENU = window.CALU_MENU || [];
  var IMG = 'assets/img/';
  var $ = function (id) { return document.getElementById(id); };
  var euro = function (n) { return '€ ' + n.toFixed(2).replace('.', ','); };
  var wa = function (text) { return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(text); };

  /* ---------- Nav ---------- */
  var nav = $('nav'), burger = $('burger'), links = $('navLinks');
  var onScroll = function () {
    nav.classList.toggle('is-scrolled', window.scrollY > 10);
    var c = $('componi').getBoundingClientRect();
    var inComposer = c.top < window.innerHeight * 0.6 && c.bottom > 120;
    $('fab').classList.toggle('is-on', window.scrollY > 500 && !inComposer);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  var closeMenu = function () { links.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); };
  burger.addEventListener('click', function () {
    var open = links.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', String(open));
  });
  links.addEventListener('click', function (e) { if (e.target.tagName === 'A') closeMenu(); });

  /* ---------- Aperto / chiuso (ora di Milano) ---------- */
  (function () {
    var parts;
    try {
      parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Rome', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    } catch (e) { return; }
    var get = function (t) { return parts.filter(function (p) { return p.type === t; })[0].value; };
    var day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
    var mins = parseInt(get('hour'), 10) % 24 * 60 + parseInt(get('minute'), 10);
    var OPEN = 11 * 60, CLOSE = 15 * 60;
    var isOpen = day !== 0 && mins >= OPEN && mins < CLOSE;
    var text;
    if (isOpen) text = 'Aperto ora · fino alle 15:00';
    else if (day !== 0 && mins < OPEN) text = 'Apre oggi alle 11:00';
    else if (day === 6 || (day === 0)) text = 'Chiuso · riapre lunedì alle 11:00';
    else text = 'Chiuso · riapre domani alle 11:00';
    ['status', 'status2'].forEach(function (id) {
      var el = $(id);
      el.hidden = false;
      el.classList.toggle('is-open', isOpen);
      el.querySelector('b').textContent = text;
    });
  })();

  /* ---------- Componi il piatto ---------- */
  var COMPOSER_CATS = ['Primi', 'Risi', 'Carne', 'Pesce', 'Verdure'];
  var picked = [];
  var activeCat = COMPOSER_CATS[0];
  var tabs = $('composerTabs'), flavors = $('flavors');

  var chip = function (label, selected) {
    var b = document.createElement('button');
    b.className = 'chip'; b.type = 'button'; b.textContent = label;
    b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(selected));
    return b;
  };

  COMPOSER_CATS.forEach(function (c) {
    var b = chip(c, c === activeCat);
    b.addEventListener('click', function () { activeCat = c; renderTabs(); renderFlavors(); });
    tabs.appendChild(b);
  });
  function renderTabs() {
    Array.prototype.forEach.call(tabs.children, function (b) { b.setAttribute('aria-selected', String(b.textContent === activeCat)); });
  }

  function renderFlavors() {
    flavors.innerHTML = '';
    MENU.filter(function (d) { return d.c === activeCat && d.i; }).forEach(function (d) {
      var on = picked.indexOf(d) > -1;
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'flavor' + (!on && picked.length >= MAX ? ' is-locked' : '');
      b.setAttribute('aria-pressed', String(on));
      b.innerHTML = '<span class="flavor__img"><img loading="lazy" alt="" src="' + IMG + d.i + '"></span>' +
        '<span class="flavor__name"></span><span class="flavor__price">' + euro(d.p) + '</span>';
      b.querySelector('.flavor__name').textContent = d.n;
      b.addEventListener('click', function () { toggle(d); });
      flavors.appendChild(b);
    });
  }

  function toggle(d) {
    var i = picked.indexOf(d);
    if (i > -1) picked.splice(i, 1);
    else if (picked.length < MAX) picked.push(d);
    else return;
    renderFlavors(); renderPlate();
  }

  // Spicchio di piatto come poligono (in percentuale) tra due angoli
  function wedge(from, to) {
    var pts = ['50% 50%'];
    for (var s = 0; s <= 24; s++) {
      var a = (from + (to - from) * s / 24 - 90) * Math.PI / 180;
      pts.push((50 + 75 * Math.cos(a)).toFixed(2) + '% ' + (50 + 75 * Math.sin(a)).toFixed(2) + '%');
    }
    return 'polygon(' + pts.join(',') + ')';
  }

  function renderPlate() {
    var inner = $('plateInner'), n = picked.length;
    var existing = {};
    Array.prototype.forEach.call(inner.children, function (el) { existing[el.dataset.id] = el; });
    picked.forEach(function (d, i) {
      var el = existing[d.id];
      if (!el) {
        el = document.createElement('div');
        el.dataset.id = d.id;
        el.style.backgroundImage = 'url("' + IMG + d.i + '")';
        inner.appendChild(el);
      }
      delete existing[d.id];
      el.style.clipPath = n === 1 ? 'circle(75% at 50% 50%)' : wedge(360 / n * i, 360 / n * (i + 1));
    });
    Object.keys(existing).forEach(function (k) { existing[k].remove(); });
    $('plate').classList.toggle('has-items', n > 0);

    var list = $('picked'); list.innerHTML = '';
    var total = 0;
    picked.forEach(function (d) {
      total += d.p;
      var li = document.createElement('li');
      li.innerHTML = '<span></span><em>' + euro(d.p) + '</em><button type="button" aria-label="Togli">×</button>';
      li.querySelector('span').textContent = d.n;
      li.querySelector('button').setAttribute('aria-label', 'Togli ' + d.n);
      li.querySelector('button').addEventListener('click', function () { toggle(d); });
      list.appendChild(li);
    });
    $('count').textContent = n + (n === 1 ? ' gusto' : ' gusti') + ' su ' + MAX;
    $('total').textContent = euro(total);
    $('clearBtn').hidden = n === 0;
    var btn = $('waBtn');
    btn.classList.toggle('is-disabled', n === 0);
    btn.setAttribute('aria-disabled', String(n === 0));
    btn.href = n === 0 ? '#' : wa('Ciao Calù! Vorrei ordinare questo piatto:\n' +
      picked.map(function (d) { return '• ' + d.n + ' (' + euro(d.p) + ')'; }).join('\n') +
      '\nTotale: ' + euro(total) + '\n\nRitiro / consegna: ');
  }
  $('clearBtn').addEventListener('click', function () { picked = []; renderFlavors(); renderPlate(); });
  renderFlavors(); renderPlate();

  /* ---------- Il banco ---------- */
  var FIRST = 10;
  var cats = ['Tutti'];
  MENU.forEach(function (d) { if (cats.indexOf(d.c) < 0) cats.push(d.c); });
  var filter = 'Tutti', expanded = false;
  var filters = $('filters'), cards = $('cards'), moreBtn = $('moreBtn');
  // In "Tutti" mostra prima un assaggio di ogni categoria
  var featured = ['primi-penne-asparagi-e-pomodorino-fresco', 'secondi-di-carne-pollo-in-crosta-di-pistacchio', 'risi-riso-venere-con-verdure', 'secondi-di-pesce-gamberi-pomodorino-e-timo', 'contorni-caponata', 'primi-lasagna-radicchio-rosso-taleggio-e-zucca', 'secondi-di-carne-polpette-di-manzo', 'secondi-di-pesce-salmone-alla-piastra', 'quiche-quiche-lorraine', 'dolci-tiramisu'];

  cats.forEach(function (c) {
    var b = chip(c, c === filter);
    b.addEventListener('click', function () {
      filter = c; expanded = false;
      Array.prototype.forEach.call(filters.children, function (x) { x.setAttribute('aria-selected', String(x === b)); });
      renderCards();
    });
    filters.appendChild(b);
  });

  function renderCards() {
    var list = MENU.filter(function (d) { return d.i && (filter === 'Tutti' || d.c === filter); });
    if (filter === 'Tutti') {
      list.sort(function (a, b) {
        var ia = featured.indexOf(a.id), ib = featured.indexOf(b.id);
        return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
      });
    }
    cards.innerHTML = '';
    list.forEach(function (d, i) {
      var el = document.createElement('article');
      el.className = 'card' + (!expanded && i >= FIRST ? ' is-hidden' : '');
      el.innerHTML = '<div class="card__img"><img loading="lazy" width="560" height="560" src="' + IMG + d.i + '"></div>' +
        '<div class="card__top"><h3></h3><span class="card__price">' + euro(d.p) + '</span></div><p></p>';
      el.querySelector('img').alt = d.n;
      el.querySelector('h3').textContent = d.n;
      var p = el.querySelector('p');
      if (d.g) p.textContent = d.g; else p.remove();
      cards.appendChild(el);
    });
    moreBtn.parentNode.hidden = expanded || list.length <= FIRST;
    moreBtn.textContent = filter === 'Tutti' ? 'Mostra tutti i ' + list.length + ' piatti' : 'Mostra tutti (' + list.length + ')';
  }
  moreBtn.addEventListener('click', function () { expanded = true; renderCards(); });
  renderCards();

  /* ---------- Link WhatsApp precompilati ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('[data-wa]'), function (a) {
    a.href = wa(a.getAttribute('data-wa'));
    a.target = '_blank'; a.rel = 'noopener';
  });

  /* ---------- Preventivo eventi ---------- */
  var form = $('quoteForm');
  var dateInput = form.elements.data;
  dateInput.min = new Date().toISOString().slice(0, 10);
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements;
    var when = f.data.value ? f.data.value.split('-').reverse().join('/') : '';
    var msg = 'Ciao Calù! Vorrei un preventivo per un evento.\n' +
      '• Tipo: ' + f.tipo.value + '\n• Persone: ' + f.persone.value + '\n• Data: ' + when +
      (f.note.value.trim() ? '\n• Note: ' + f.note.value.trim() : '');
    var via = e.submitter && e.submitter.getAttribute('data-via');
    if (via === 'mail') {
      window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Richiesta preventivo: ' + f.tipo.value) + '&body=' + encodeURIComponent(msg);
    } else {
      window.open(wa(msg), '_blank', 'noopener');
    }
  });

  /* ---------- Reveal ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { threshold: 0.15 });
    Array.prototype.forEach.call(reveals, function (el) { io.observe(el); });
  } else {
    Array.prototype.forEach.call(reveals, function (el) { el.classList.add('is-in'); });
  }

  $('year').textContent = new Date().getFullYear();
  onScroll();
})();
