/* RapKhronic site search — shared by the header overlay and /search/. */
(function () {
  var INDEX_URL = '/search-index.json';
  var cache = null;
  var pending = null;
  var SUGGESTIONS = ['Loe Shimmy', 'GR8NESS', 'Beat Breakdowns', 'Zombieland', 'Studio Vlogs'];

  function loadIndex() {
    if (cache) return Promise.resolve(cache);
    if (!pending) {
      pending = fetch(INDEX_URL)
        .then(function (r) { if (!r.ok) throw new Error('index ' + r.status); return r.json(); })
        .then(function (data) {
          cache = data.map(function (it) {
            it._t = norm(it.title);
            it._e = norm((it.excerpt || '') + ' ' + (it.meta || ''));
            it._k = norm(it.keywords || '');
            return it;
          });
          return cache;
        })
        .catch(function (err) { pending = null; throw err; });
    }
    return pending;
  }

  function norm(s) {
    return String(s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[\u2018\u2019']s\b/g, '').replace(/[\u2018\u2019']/g, '')
      .replace(/&/g, ' and ')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  }

  function hasWord(hay, tok, prefix) {
    if (!hay) return false;
    var i = hay.indexOf(tok);
    while (i !== -1) {
      var startOk = i === 0 || hay.charCodeAt(i - 1) === 32;
      if (startOk) {
        if (prefix) return true;
        var end = i + tok.length;
        if (end === hay.length || hay.charCodeAt(end) === 32) return true;
      }
      i = hay.indexOf(tok, i + 1);
    }
    return false;
  }

  function phrase(hay, q) {
    return (' ' + hay + ' ').indexOf(' ' + q + ' ') !== -1;
  }

  function score(it, q, tokens) {
    var s = 0;
    if (it._t === q) s += 1000;
    else if (phrase(it._t, q)) s += 900;
    else if (it._t.indexOf(q) !== -1) s += 300;
    if (phrase(it._e, q)) s += 220;
    if (phrase(it._k, q)) s += 140;
    for (var n = 0; n < tokens.length; n++) {
      var tok = tokens[n];
      var last = n === tokens.length - 1;
      var hit = false;
      if (hasWord(it._t, tok, false)) { s += 90; hit = true; }
      else if (last && hasWord(it._t, tok, true)) { s += 60; hit = true; }
      if (hasWord(it._e, tok, false)) { s += 35; hit = true; }
      else if (last && hasWord(it._e, tok, true)) { s += 22; hit = true; }
      if (!hit || true) {
        if (hasWord(it._k, tok, false)) { s += 14; hit = true; }
        else if (last && hasWord(it._k, tok, true)) { s += 8; hit = true; }
      }
      if (!hit) return 0; // every word must match somewhere
    }
    // A query whose every word is in the title beats matches that only live in the description.
    var allInTitle = tokens.every(function (tok, n) {
      return hasWord(it._t, tok, false) || (n === tokens.length - 1 && hasWord(it._t, tok, true));
    });
    if (allInTitle) s += 160;
    // Editorial pieces lead when relevance is otherwise comparable; full videos lead their short cutdowns.
    if (it.badge === 'COVER STORY') s += 30;
    else if (it.group === 'stories' || it.group === 'photos') s += 24;
    else if (it.group === 'news') s += 4;
    else if (it.badge === 'VIDEO') s += 2;
    return s;
  }

  // Match tier: 2 = every query word is in the title, 1 = every word is in the title or excerpt, 0 = body/caption match only.
  function tier(it, q, tokens) {
    var inTitle = tokens.every(function (tok, n) {
      return hasWord(it._t, tok, false) || (n === tokens.length - 1 && hasWord(it._t, tok, true));
    });
    if (inTitle || phrase(it._t, q)) return 2;
    var inHead = tokens.every(function (tok, n) {
      var pre = n === tokens.length - 1;
      return hasWord(it._t, tok, pre) || hasWord(it._e, tok, pre);
    });
    return inHead ? 1 : 0;
  }

  // Within the same match tier, magazine pieces (Cover Story, Features, Photo Essays, News) lead videos, and videos lead Shorts.
  function rank(it) {
    if (it.badge === 'COVER STORY') return 5;
    if (it.group === 'stories' || it.group === 'photos') return 4;
    if (it.group === 'news') return 3;
    if (it.badge === 'VIDEO') return 2;
    return 1;
  }

  function search(items, query, group) {
    var q = norm(query);
    if (!q) return [];
    var tokens = q.split(' ');
    var out = [];
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (group && group !== 'all' && it.group !== group) continue;
      var sc = score(it, q, tokens);
      if (sc > 0) out.push({ it: it, sc: sc, tier: tier(it, q, tokens) });
    }
    out.sort(function (a, b) {
      return b.tier - a.tier || rank(b.it) - rank(a.it) || b.sc - a.sc || (a.it.date < b.it.date ? 1 : a.it.date > b.it.date ? -1 : 0);
    });
    // Collapse repeated uploads of the same clip (same type + same title), keeping the best-ranked one.
    var seen = {};
    return out.map(function (r) { return r.it; }).filter(function (it) {
      var key = it.badge + '|' + it._t;
      if (seen[key]) return false;
      seen[key] = true;
      return true;
    });
  }

  function highlights(items) {
    // Lead with the magazine (Cover Story, Features, Photo Essays), then the latest News, then two videos.
    var magazine = items.filter(function (i) { return i.group === 'stories' || i.group === 'photos'; })
      .sort(function (a, b) { return (b.badge === 'COVER STORY') - (a.badge === 'COVER STORY'); });
    var news = items.filter(function (i) { return i.group === 'news'; }).slice(0, 3);
    var media = items.filter(function (i) { return i.badge === 'VIDEO'; }).slice(0, 2);
    return magazine.slice(0, 4).concat(news, media);
  }

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function shortExcerpt(s, n) {
    s = String(s || '').replace(/\s+/g, ' ').trim();
    if (s.length <= n) return s;
    return s.slice(0, n).replace(/\s+\S*$/, '') + '…';
  }

  function rowHTML(it) {
    var img = it.image
      ? '<img src="' + esc(it.image) + '" alt="" loading="eager" decoding="async" />'
      : '';
    var metaBits = [it.dateLabel, it.meta].filter(Boolean).map(esc).join(' <span aria-hidden="true">·</span> ');
    return (
      '<a class="rks-row" href="' + esc(it.url) + '">' +
        '<span class="rks-thumb' + (it.badge === 'SHORT' ? ' is-short' : '') + '">' + img + '</span>' +
        '<span class="rks-body">' +
          '<span class="rks-badge" >' + esc(it.badge) + '</span>' +
          '<span class="rks-title">' + esc(it.title).replace(/,(?=\S)/g, ',<wbr>') + '</span>' +
          (it.excerpt ? '<span class="rks-excerpt">' + esc(shortExcerpt(it.excerpt, 130)) + '</span>' : '') +
          '<span class="rks-meta">' + metaBits + '</span>' +
        '</span>' +
      '</a>'
    );
  }

  function chipsHTML(label) {
    return (
      '<div class="rks-suggest"><span class="rks-label">' + esc(label) + '</span><div class="rks-chips">' +
      SUGGESTIONS.map(function (s) {
        return '<button type="button" class="rks-chip" data-suggest="' + esc(s) + '">' + esc(s) + '</button>';
      }).join('') +
      '</div></div>'
    );
  }

  /** Wire one search UI. root contains [data-rks-input], [data-rks-clear], [data-rks-filters], [data-rks-results], [data-rks-status]. */
  function mount(root, opts) {
    opts = opts || {};
    var input = root.querySelector('[data-rks-input]');
    var clear = root.querySelector('[data-rks-clear]');
    var results = root.querySelector('[data-rks-results]');
    var status = root.querySelector('[data-rks-status]');
    var filterBtns = Array.prototype.slice.call(root.querySelectorAll('[data-rks-filter]'));
    var group = 'all';
    var limit = opts.limit || 30;
    var seq = 0;

    function setGroup(g) {
      group = g;
      filterBtns.forEach(function (b) {
        var on = b.getAttribute('data-rks-filter') === g;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }

    function render() {
      var q = input.value.trim();
      if (clear) clear.hidden = !input.value;
      var my = ++seq;
      loadIndex().then(function (items) {
        if (my !== seq) return;
        if (!q) {
          status.textContent = 'Latest on RapKhronic';
          results.innerHTML = chipsHTML('Try searching') + highlights(items).filter(function (it) {
            return group === 'all' || it.group === group;
          }).map(rowHTML).join('');
          if (opts.onChange) opts.onChange(q, group);
          return;
        }
        var found = search(items, q, group);
        if (!found.length) {
          status.textContent = '';
          results.innerHTML =
            '<div class="rks-empty"><p class="rks-empty-title">No results for “' + esc(q) + '”</p>' +
            '<p>Check the spelling, or try an artist, venue, or series name.</p></div>' +
            chipsHTML('Popular searches');
        } else {
          status.textContent = found.length + (found.length === 1 ? ' result' : ' results') + ' for “' + q + '”';
          results.innerHTML = found.slice(0, limit).map(rowHTML).join('');
        }
        if (opts.onChange) opts.onChange(q, group);
      }).catch(function () {
        if (my !== seq) return;
        status.textContent = '';
        results.innerHTML = '<div class="rks-empty"><p class="rks-empty-title">Search is unavailable right now</p><p>Please try again in a moment.</p></div>';
      });
    }

    input.addEventListener('input', render);
    if (clear) clear.addEventListener('click', function () { input.value = ''; input.focus(); render(); });
    filterBtns.forEach(function (b) {
      b.addEventListener('click', function () { setGroup(b.getAttribute('data-rks-filter')); render(); input.focus(); });
    });
    results.addEventListener('click', function (e) {
      var chip = e.target.closest('[data-suggest]');
      if (!chip) return;
      input.value = chip.getAttribute('data-suggest');
      render();
      input.focus();
    });
    // Keyboard: arrow keys move through results.
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') {
        var first = results.querySelector('.rks-row');
        if (first) { e.preventDefault(); first.focus(); }
      } else if (e.key === 'Enter') {
        var top = results.querySelector('.rks-row');
        if (top && input.value.trim()) { e.preventDefault(); top.click(); }
      }
    });
    results.addEventListener('keydown', function (e) {
      var rows = Array.prototype.slice.call(results.querySelectorAll('.rks-row'));
      var i = rows.indexOf(document.activeElement);
      if (i === -1) return;
      if (e.key === 'ArrowDown' && rows[i + 1]) { e.preventDefault(); rows[i + 1].focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); (rows[i - 1] || input).focus(); }
    });

    return {
      render: render,
      setQuery: function (q) { input.value = q || ''; render(); },
      focus: function () { input.focus(); input.select(); },
      preload: loadIndex,
    };
  }

  window.RKSearch = { mount: mount, loadIndex: loadIndex };
})();
