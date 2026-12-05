/* Around the World gym screen at /challenge/world-tv. Public and read-only: no sign-in.
   Shows the map, the total, the current leg and the top 10. Names and photos appear
   only for members who said yes to the gym screen. Refreshes itself every minute. */
(function () {
  'use strict';
  var B = window.BIA, A = window.ATW, esc = B.esc;
  var $stage = document.getElementById('stage');
  var D = null, REFRESH_MS = 60000;

  function fit() {
    var s = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    $stage.style.transform = 'scale(' + s + ')';
    $stage.style.left = (window.innerWidth - 1920 * s) / 2 + 'px';
    $stage.style.top = (window.innerHeight - 1080 * s) / 2 + 'px';
  }
  window.addEventListener('resize', fit); fit();

  function av(name, path) {
    var src = path ? (path.charAt(0) === '/' ? path : B.avatarUrl(path)) : null;
    return src ? '<img class="tv-av sm" src="' + esc(src) + '" alt="">' : '<span class="tv-av sm">' + esc(B.initials(name)) + '</span>';
  }
  function draw() {
    if (!D) { $stage.innerHTML = '<div class="ch-load">Around the World</div>'; return; }
    var st = D.state, leg = A.legAt(D.legs, st.lap_m), pct = st.lap_m / st.lap_total * 100;
    var pre = st.today < st.starts_on;
    $stage.innerHTML = '<div class="wtv">' +
      '<div class="wtv-head"><div><div class="tv-k y">Black Iron Athletics</div>' +
      '<div class="wtv-title" style="margin-top:14px">Around the <span class="outline">World</span></div></div>' +
      '<div class="wtv-total"><div class="tv-k">' + (pre ? 'We leave ' + esc(B.fmtDay(st.starts_on)) : 'Meters by the whole gym') + '</div>' +
      '<b>' + A.num(st.total_m) + '</b></div></div>' +
      '<div class="wtv-map">' + A.map(D.legs, st.lap_m) + '</div>' +
      A.legBar(D.legs, st.lap_m) +
      '<div class="wtv-low"><div class="wtv-leg">' +
      '<div class="tv-k y">' + (st.is_land ? 'On land. Run, bike and walk count.' : 'On water. Only rowing counts.') + '</div>' +
      '<div class="tv-big">' + esc(leg.name) + '</div>' +
      '<div class="tv-sub">' + A.km(leg.e - st.lap_m) + ' km to ' + esc(leg.to) + '</div>' +
      '<div class="tv-sub">' + (pct < 10 ? pct.toFixed(2) : pct.toFixed(1)) + '% of the lap · ' + st.athletes + ' athletes' +
      (st.laps > 0 ? ' · ' + st.laps + (st.laps === 1 ? ' lap done' : ' laps done') : '') + '</div></div>' +
      '<div><div class="tv-k" style="margin-bottom:18px">Top 10</div><div class="wtv-top">' + (D.top.length ? D.top.map(function (p, i) {
        return '<div class="tv-row' + (i === 0 ? ' first' : '') + '"><span class="tv-pos">' + (i + 1) + '</span>' + av(p.name, p.photo) +
          '<span class="tv-name">' + esc(p.name) + '</span><span class="tv-pts">' + A.num(p.total) + '<small>M</small></span></div>';
      }).join('') : '<div class="tv-sub">Log your meters to get on the board.</div>') + '</div></div></div></div>' +
      '<div class="tv-foot"><span>Log your meters at blackironathletics.com/challenge/world</span>' +
      '<span class="tv-tick">Land: run, bike, walk. Water: row.</span></div>';
  }
  function refresh() {
    return B.rpc('atw_tv').then(function (d) { D = d; draw(); }).catch(function () { if (!D) draw(); });
  }
  refresh();
  setInterval(refresh, REFRESH_MS);
})();
