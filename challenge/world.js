/* Around the World at /challenge/world. The whole gym travels one lap west along
   latitude 33.1507 N from Frisco. On land, run, bike and walk meters count. On water,
   only rowing counts. Members log their own meters. Coaches can also log for a member,
   remove any entry and set the bike rate.
   Everything on screen comes from one atw_home() call. The server decides what counts:
   the buttons here only mirror it. */
(function () {
  'use strict';
  var B = window.BIA, A = window.ATW, sb = B.sb, esc = B.esc;
  var $app = document.getElementById('app');
  var MODES = [['run', 'Run'], ['bike', 'Bike'], ['walk', 'Walk'], ['row', 'Row']];
  var S = { d: null, mode: null, unit: null, source: 'class', date: null, who: '', filter: 'all',
            members: null, busy: false, armed: 0, centered: false };

  function counts(mode) { return S.d.state.is_land ? mode !== 'row' : mode === 'row'; }
  function pre() { return S.d.state.today < S.d.state.starts_on; }
  function modeName(m) { return MODES.filter(function (x) { return x[0] === m; })[0][1]; }

  function shell(inner) {
    return '<header class="ch-top"><span class="ch-mark">Around the <span class="outline">World</span></span>' +
      '<a class="ch-chip" href="/challenge">Rally Point</a></header><main class="ch-main no-nav">' + inner + '</main>';
  }
  function gate(title, body, link) {
    $app.innerHTML = shell('<section class="card"><h1 class="ch-h2">' + title + '</h1><p class="fine">' + body + '</p>' +
      (link ? '<a class="btn btn-y w100" href="/challenge">' + link + '</a>' : '') + '</section>');
  }

  // ---- Sections ----------------------------------------------------------
  function hero() {
    var st = S.d.state, pct = st.lap_m / st.lap_total * 100, left = st.lap_total - st.lap_m, proj = '';
    if (st.started_on) {
      var days = B.daysBetween(st.started_on, st.today);
      if (days >= 3 && st.total_m > 0) {
        proj = B.fmtDay(B.addDays(st.today, Math.ceil(left / (st.total_m / days))), { month: 'short', day: 'numeric', year: 'numeric' });
      }
    }
    return '<section class="ch-hero"><span class="eyebrow eyebrow-y">One lap. 33,585,847 meters.</span>' +
      '<div class="atw-total">' + A.num(st.total_m) + '<small>M</small></div>' +
      '<p class="fine" style="margin-top:10px">' + A.miles(st.total_m) + ' miles by the whole gym' +
      (st.laps > 0 ? '. ' + st.laps + (st.laps === 1 ? ' lap' : ' laps') + ' done, ' + A.num(st.lap_m) + ' m into the next one.' : '.') + '</p></section>' +
      '<div class="atw-stats">' +
      '<div><span class="kicker">Of the lap</span><b>' + (pct < 10 ? pct.toFixed(2) : pct.toFixed(1)) + '%</b></div>' +
      '<div><span class="kicker">To go</span><b>' + A.km(left) + ' km</b></div>' +
      '<div><span class="kicker">Athletes</span><b>' + st.athletes + '</b></div></div>' +
      (proj ? '<p class="fine">At this pace we are home on <b style="color:var(--white)">' + proj + '</b>.</p>' : '') +
      A.legBar(S.d.legs, st.lap_m) +
      '<div class="atw-key"><span><i class="l"></i>Land</span><span><i class="w"></i>Water</span><span><i class="d"></i>Covered</span></div>';
  }
  function status() {
    var st = S.d.state, leg = A.legAt(S.d.legs, st.lap_m), nx = A.nextLeg(S.d.legs, leg), wp = A.around(st.lap_m);
    return '<section class="card' + (pre() ? '' : ' card-y') + '"><span class="kicker kicker-y">' + (st.is_land ? 'Land' : 'Water') + '</span>' +
      '<div class="mid">' + (st.is_land ? 'Run, bike and walk count' : 'Only rowing counts') + '</div>' +
      '<p class="fine">' + (st.is_land ? 'Rowing meters wait until we reach the water.' : 'Run, bike and walk meters wait until we reach land.') + '</p></section>' +
      '<section class="card"><span class="kicker">Leg ' + leg.no + ' of ' + S.d.legs.length + '</span><div class="mid">' + esc(leg.name) + '</div>' +
      '<p class="fine">' + A.km(leg.e - st.lap_m) + ' km (' + A.miles(leg.e - st.lap_m) + ' mi) to ' + esc(leg.to) + '. ' +
      (leg.no === S.d.legs.length ? 'Then we are home.' : 'Then ' + esc(nx.name) + ', ' + (nx.land ? 'on land.' : 'on the water.')) + '</p></section>' +
      '<section class="card"><div class="row"><div class="grow"><span class="kicker">Last passed</span><div class="item-t">' + esc(wp.last.label) + '</div></div></div>' +
      '<div class="row"><div class="grow"><span class="kicker">Next up</span><div class="item-t">' + esc(wp.next.label) + '</div>' +
      '<div class="item-s">' + A.km(wp.next.m - st.lap_m) + ' km (' + A.miles(wp.next.m - st.lap_m) + ' mi) away</div></div></div></section>';
  }
  function logForm() {
    var st = S.d.state, coach = S.d.me.coach;
    if (pre()) {
      return '<section class="card"><h2 class="ch-h2">We leave ' + esc(B.fmtDay(st.starts_on)) + '</h2>' +
        '<p class="fine">Logging opens that morning. Work from ' + esc(B.fmtDay(st.starts_on)) + ' on counts.</p></section>';
    }
    if (!S.mode || !counts(S.mode)) { S.mode = st.is_land ? 'run' : 'row'; S.unit = null; }
    if (!S.unit) S.unit = S.mode === 'row' ? 'm' : 'mi';
    if (!S.date) S.date = st.today;
    var who = '';
    if (coach) {
      who = '<div class="field"><label for="f-who">Who</label><select id="f-who"><option value="">Me</option>' +
        (S.members || []).filter(function (m) { return m.id !== S.d.me.id; }).map(function (m) {
          return '<option value="' + esc(m.id) + '"' + (S.who === m.id ? ' selected' : '') + '>' + esc(m.display_name) + '</option>';
        }).join('') + '</select></div>';
    }
    return '<section class="card" id="log"><h2 class="ch-h2">Log your meters</h2>' + who +
      '<div class="field"><span class="kicker">What did you do</span><div class="atw-modes" role="group" aria-label="Mode">' + MODES.map(function (m) {
        var ok = counts(m[0]);
        return '<button type="button" data-act="mode" data-v="' + m[0] + '" aria-pressed="' + (S.mode === m[0]) + '"' + (ok ? '' : ' disabled aria-label="' + m[1] + ', does not count right now"') + '>' + m[1] + '</button>';
      }).join('') + '</div></div>' +
      '<div class="field"><label for="f-dist">Distance</label><div class="atw-dist">' +
      '<input id="f-dist" type="number" inputmode="decimal" min="0" step="any" placeholder="0" autocomplete="off">' +
      '<div class="atw-seg" role="group" aria-label="Unit">' + [['m', 'M'], ['km', 'KM'], ['mi', 'MI']].map(function (u) {
        return '<button type="button" data-act="unit" data-v="' + u[0] + '" aria-pressed="' + (S.unit === u[0]) + '">' + u[1] + '</button>';
      }).join('') + '</div></div><span class="fine" id="f-conv"></span></div>' +
      '<div class="field"><span class="kicker">Where</span><div class="atw-seg" role="group" aria-label="Where">' +
      '<button type="button" data-act="source" data-v="class" aria-pressed="' + (S.source === 'class') + '">In class</button>' +
      '<button type="button" data-act="source" data-v="own" aria-pressed="' + (S.source === 'own') + '">On my own</button></div></div>' +
      '<div class="field"><label for="f-date">Date</label><input id="f-date" type="date" value="' + esc(S.date) + '" min="' + esc(st.starts_on) + '" max="' + esc(st.today) + '"></div>' +
      '<button class="btn btn-y w100" data-act="save"' + (S.busy ? ' disabled' : '') + '>' + (S.busy ? 'Saving…' : 'Log it') + '</button>' +
      (st.bike_multiplier < 1 ? '<p class="fine">Bike meters count at ' + st.bike_multiplier + ' right now.</p>' : '') + '</section>';
  }
  function board() {
    var f = S.filter, me = S.d.me.id;
    var rows = S.d.board.map(function (p) { return { p: p, v: f === 'all' ? p.total : p[f] }; })
      .filter(function (r) { return r.v > 0; }).sort(function (a, b) { return b.v - a.v || a.p.name.localeCompare(b.p.name); });
    return '<section class="card"><h2 class="ch-h2">Leaderboard</h2><div class="tchips" role="group" aria-label="Show">' +
      [['all', 'All']].concat(MODES.map(function (m) { return [m[0], m[1]]; })).sort(function (a, b) {
        var o = ['all', 'row', 'run', 'bike', 'walk']; return o.indexOf(a[0]) - o.indexOf(b[0]);
      }).map(function (c) {
        return '<button data-act="filter" data-v="' + c[0] + '" aria-pressed="' + (f === c[0]) + '">' + c[1] + '</button>';
      }).join('') + '</div>' +
      (rows.length ? '<div class="list">' + rows.map(function (r, i) {
        var p = r.p, split = f !== 'all' ? '' : '<div class="atw-split">' + MODES.filter(function (m) { return p[m[0]] > 0; }).map(function (m) {
          return m[1] + ' ' + A.num(p[m[0]]);
        }).join(' · ') + '</div>';
        return '<div class="item' + (p.id === me ? ' me' : '') + '"><span class="pos">' + (i + 1) + '</span>' + B.avatar(p.name, p.photo, 'av-sm') +
          '<div class="grow"><div class="item-t">' + esc(p.name) + '</div>' + split + '</div>' +
          '<div class="right"><div class="val">' + A.num(r.v) + ' m</div><div class="item-s">' + A.miles(r.v) + ' mi</div></div></div>';
      }).join('') + '</div>' : '<p class="fine">' + (f === 'all' ? 'Nobody is on the board yet. Be the first.' : 'No ' + modeName(f).toLowerCase() + ' meters yet.') + '</p>') + '</section>';
  }
  function legs() {
    var st = S.d.state;
    return '<section class="card"><h2 class="ch-h2">The 13 legs</h2><div>' + S.d.legs.map(function (g) {
      var cls = st.lap_m >= g.e ? 'done' : g.no === st.leg_no ? 'now' : '';
      return '<div class="atw-leg ' + cls + '"><span class="n">' + g.no + '</span><div class="grow"><div class="item-t">' + esc(g.name) + '</div>' +
        '<div class="item-s">' + esc(g.from) + ' to ' + esc(g.to) + ' · ' + A.km(g.e - g.s) + ' km · ' + (g.land ? 'Land' : 'Water') + '</div></div>' +
        '<span class="atw-tag' + (cls === 'now' ? ' y' : '') + '">' + (cls === 'done' ? 'Done' : cls === 'now' ? 'We are here' : 'Ahead') + '</span></div>';
    }).join('') + '</div></section>';
  }
  function feed() {
    var list = S.d.feed;
    return '<section class="card"><h2 class="ch-h2">Latest entries</h2>' + (list.length ? '<div class="list">' + list.map(function (e) {
      return '<div class="item"><div class="grow"><div class="item-t">' + esc(e.name) + ' · ' + modeName(e.mode) + ' ' + A.num(e.meters) + ' m</div>' +
        '<div class="item-s">' + esc(B.fmtDay(e.date, { month: 'short', day: 'numeric' })) + ' · ' + (e.source === 'class' ? 'In class' : 'On their own') +
        (e.by_coach ? ' · Logged by a coach' : '') + (e.counted !== e.meters ? ' · Counts as ' + A.num(e.counted) + ' m' : '') + '</div></div>' +
        (e.can_remove ? '<button class="linkbtn" data-act="remove" data-id="' + e.id + '">' + (S.armed === e.id ? 'Tap again' : 'Remove') + '</button>' : '') + '</div>';
    }).join('') + '</div>' : '<p class="fine">Nothing logged yet.</p>') + '</section>';
  }
  function coachCard() {
    if (!S.d.me.coach) return '';
    return '<section class="card"><h2 class="ch-h2">Coach settings</h2>' +
      '<div class="field"><label for="f-rate">Bike rate</label><input id="f-rate" type="number" inputmode="decimal" min="0.1" max="1" step="0.05" value="' + S.d.state.bike_multiplier + '"></div>' +
      '<p class="fine">1 means a bike meter counts as a full meter. 0.5 means it counts as half. A change applies to entries logged from now on. Saved entries keep the rate they were logged at.</p>' +
      '<button class="btn btn-ghost w100" data-act="rate">Save bike rate</button></section>';
  }

  function render() {
    var keep = document.getElementById('f-dist'), val = keep ? keep.value : '', sc = document.querySelector('.atw-scroll'), sl = sc ? sc.scrollLeft : null;
    $app.innerHTML = shell(hero() + '<div class="atw-scroll">' + A.map(S.d.legs, S.d.state.lap_m) + '</div>' +
      status() + logForm() + board() + legs() + feed() + coachCard());
    var d = document.getElementById('f-dist'); if (d && val) { d.value = val; conv(); }
    sc = document.querySelector('.atw-scroll');
    if (sl !== null && S.centered) sc.scrollLeft = sl;
    else { sc.scrollLeft = A.x(S.d.state.lap_m) / 1000 * sc.scrollWidth - sc.clientWidth / 2; S.centered = true; }
  }
  function conv() {
    var d = document.getElementById('f-dist'), el = document.getElementById('f-conv'); if (!d || !el) return;
    var v = parseFloat(d.value);
    el.textContent = v > 0 && S.unit !== 'm' ? 'That is ' + A.num(A.toMeters(v, S.unit)) + ' meters.' : '';
  }

  // ---- Data --------------------------------------------------------------
  function load() {
    return B.rpc('atw_home').then(function (d) {
      S.d = d;
      if (d.me.coach && !S.members) {
        sb.from('profiles').select('id,display_name').order('display_name').then(function (r) { if (r.data) { S.members = r.data; render(); } });
      }
      render();
    });
  }
  function save() {
    var d = document.getElementById('f-dist'), v = parseFloat(d.value);
    if (!(v > 0)) { B.toast('Enter a distance first.'); d.focus(); return; }
    var meters = A.toMeters(v, S.unit);
    if (meters < 1) { B.toast('That rounds to zero meters.'); return; }
    S.busy = true; render();
    B.rpc('atw_log', { p_mode: S.mode, p_meters: meters, p_source: S.source, p_date: S.date, p_user: S.who || null }).then(function (r) {
      S.busy = false;
      var crossed = r.state.leg_no !== r.from_leg, leg = A.legAt(S.d.legs, r.state.lap_m);
      document.getElementById('f-dist').value = '';
      B.toast(crossed ? 'Logged. That carried us into ' + leg.name + '.' : 'Logged. ' + A.num(r.counted) + ' meters closer.');
      return load();
    }).catch(function (e) { S.busy = false; B.toast(B.errMsg(e)); return load(); });
  }

  $app.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-act]'); if (!b || !S.d) return;
    var act = b.getAttribute('data-act'), v = b.getAttribute('data-v');
    if (act === 'mode') { S.mode = v; S.unit = v === 'row' ? 'm' : 'mi'; render(); }
    else if (act === 'unit') { S.unit = v; render(); }
    else if (act === 'source') { S.source = v; render(); }
    else if (act === 'filter') { S.filter = v; render(); }
    else if (act === 'save') { if (!S.busy) save(); }
    else if (act === 'remove') {
      var id = +b.getAttribute('data-id');
      if (S.armed !== id) { S.armed = id; render(); setTimeout(function () { if (S.armed === id) { S.armed = 0; render(); } }, 4000); return; }
      S.armed = 0;
      B.rpc('atw_remove', { p_id: id }).then(function () { B.toast('Removed.'); return load(); })
        .catch(function (e) { B.toast(B.errMsg(e)); return load(); });
    }
    else if (act === 'rate') {
      B.rpc('atw_set_bike_multiplier', { p_value: parseFloat(document.getElementById('f-rate').value) })
        .then(function () { B.toast('Bike rate saved.'); return load(); }).catch(function (e) { B.toast(B.errMsg(e)); });
    }
  });
  $app.addEventListener('input', function (ev) { if (ev.target.id === 'f-dist') conv(); });
  $app.addEventListener('change', function (ev) {
    if (ev.target.id === 'f-date') S.date = ev.target.value || S.d.state.today;
    if (ev.target.id === 'f-who') S.who = ev.target.value;
  });

  sb.auth.getSession().then(function (r) {
    if (!r.data || !r.data.session) {
      gate('Sign in first', 'Around the World uses your Rally Point sign-in. Sign in there, then come back to this page.', 'Sign in');
      return;
    }
    return load().catch(function (e) {
      if (/Members only/.test(B.errMsg(e))) gate('Finish signing up', 'This is for Black Iron members. Finish your Rally Point sign-up and a coach will confirm you.', 'Open Rally Point');
      else gate('That did not load', esc(B.errMsg(e)) + ' Pull down to try again.');
    });
  });
  // Other people are logging too, so keep the position fresh while the page is open.
  setInterval(function () { if (S.d && !S.busy && !document.hidden && document.activeElement.tagName !== 'INPUT') load().catch(function () {}); }, 60000);
})();
