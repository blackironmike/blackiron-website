/* Member app at /challenge. One page, rendered from the bootstrap() call. */
(function () {
  'use strict';
  var B = window.BIA, CFG = B.CFG, sb = B.sb, esc = B.esc, avatar = B.avatar;
  var $app = document.getElementById('app'), $sheet = document.getElementById('sheet');
  // Small per-device notes. Storage can be blocked or empty, so every use is wrapped.
  function note(k, v) { try { if (v === undefined) return localStorage.getItem('bia-' + k); if (v === null) localStorage.removeItem('bia-' + k); else localStorage.setItem('bia-' + k, v); } catch (e) {} return null; }
  // If the phone reloads this page while someone is in their mail app getting the code,
  // bring them back to the code screen instead of the start. Good for 20 minutes.
  function recallOtp() {
    try { var o = JSON.parse(note('otp') || 'null'); return o && Date.now() - o.t < 20 * 60 * 1000 ? o.e : null; } catch (e) { return null; }
  }
  var S = { session: null, d: null, board: null, tab: 'missions', boardMode: 'teams', otpEmail: recallOtp(), log: null, signErr: null, wod: [], wodDay: 0, sched: null, schedDay: null, schedAt: 0, schedBusy: false, mine: null, mineBusy: false, resBusy: 0 };

  var IC = {
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>',
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></svg>',
    missions: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v14H4z"/><path d="M8 10l2 2 4-4M8 15h8"/></svg>',
    schedule: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5"/></svg>',
    team: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M2 20c0-3 3-5 6-5s6 2 6 5M14 15c3 0 8 1 8 5"/></svg>',
    board: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20V10M12 20V4M19 20v-7"/></svg>',
    me: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg>',
    cam: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h4l2-3h4l2 3h4v13H4z"/><circle cx="12" cy="13" r="4"/></svg>'
  };

  // ---------- helpers ----------
  function me() { return S.d.me; }
  function myTeam() { var m = S.d.membership; return m ? S.d.teams.filter(function (t) { return t.id === m.team_id; })[0] : null; }
  function cat(key) { return S.d.categories.filter(function (c) { return c.key === key; })[0]; }
  // One-week missions that are switched off once their week ends. They leave the
  // category list, so a member's log needs their names from here.
  var RETIRED = { names: 'Learn two names', team_class: 'Train with your team', new_door: 'Photo at the new gym', january: 'One line for January', toy: 'Toy drop', mobility: 'Mobility minute', new_time: 'New class time' };
  function weekChip() {
    var n = S.d.weeks.length;
    return '<span class="ch-chip">Week ' + Math.max(1, S.d.week_no) + ' of ' + n + '</span>';
  }
  function top() {
    return '<header class="ch-top"><span class="ch-mark">Rally <span class="outline">Point</span></span>' + (S.d ? weekChip() : '') + '</header>';
  }
  function weeksStrip() {
    return '<div class="weeks" aria-label="Week ' + S.d.week_no + ' of ' + S.d.weeks.length + '">' + S.d.weeks.map(function (w) {
      return '<i class="' + (w.week_no === S.d.week_no ? 'now' : w.week_no < S.d.week_no ? 'past' : '') + '">' + w.week_no + '</i>';
    }).join('') + '</div>';
  }
  function setupDone() { var m = me(); return m.adult_confirmed && m.show_on_tv !== null; }
  // A captain's picture is their team headshot from the site, whatever they uploaded.
  function myPhoto() {
    var m = me(), ms = S.d.membership, t = ms && ms.is_captain ? myTeam() : null;
    return (t && t.captain_photo) || m.photo_path;
  }
  function profileComplete() { var m = me(), cap = S.d.membership && S.d.membership.is_captain; return !!((m.photo_path || cap) && (m.why_i_train || '').trim()); }

  // ---------- sign in ----------
  function viewSignIn() {
    $app.innerHTML =
      '<main class="ch-main no-nav has-pt"><i class="rp-pt" aria-hidden="true"></i>' +
      '<header class="ch-hero"><span class="eyebrow eyebrow-y">Black Iron Athletics</span>' +
      '<h1 class="ch-h1">Rally <span class="outline">Point</span></h1>' +
      '<p class="ch-lead">Eight weeks. Six teams. Show up, bring your people, and carry your team through the holidays.</p></header>' +
      '<section class="card"><h2 class="ch-h2">Sign in</h2>' +
      (S.signErr ? '<p class="err" role="alert">' + esc(S.signErr) + '</p>' : '') +
      '<div id="gbtn" class="gbtn"></div><p id="gnote" class="note" hidden></p>' +
      '<div class="or"><span>or</span></div>' +
      '<form class="stack" data-form="email"><div class="field"><label for="em">Email</label>' +
      '<input id="em" type="email" autocomplete="email" inputmode="email" required placeholder="you@email.com"></div>' +
      '<button class="btn btn-ghost w100" type="submit">Email me a code</button></form>' +
      '<p class="fine">Use the email your membership is under if you can. It’s how we find you. Rally Point is for members 18 and older. ' +
      'By signing in you agree to our <a href="/terms">Terms</a> and <a href="/privacy-policy">Privacy Policy</a>.</p></section>' +
      '<p class="fine">Prizes along the way.</p></main>';
    initGoogle();
  }

  function viewOtp() {
    $app.innerHTML =
      '<main class="ch-main no-nav"><header class="ch-hero"><span class="eyebrow">Check your email</span>' +
      '<h1 class="ch-h1" style="font-size:2.6rem">Enter your <span class="outline">code</span></h1>' +
      '<p class="ch-lead">We sent a code to ' + esc(S.otpEmail) + '. It can take a minute. Check spam if it’s not there.</p></header>' +
      '<section class="card">' + (S.signErr ? '<p class="err" role="alert">' + esc(S.signErr) + '</p>' : '') +
      '<form class="stack" data-form="otp"><div class="field"><label for="code">Code</label>' +
      '<input id="code" type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6,8}" maxlength="8" required placeholder="123456"></div>' +
      '<button class="btn btn-y w100" type="submit">Sign in</button></form>' +
      '<button class="linkbtn" data-act="otp-back">Use a different email</button></section></main>';
    var c = document.getElementById('code'); if (c) c.focus();
  }

  function sha256hex(s) {
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then(function (buf) {
      return Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
    });
  }
  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = src; s.async = true; s.onload = res; s.onerror = rej; document.head.appendChild(s);
    });
  }
  function initGoogle() {
    var note = document.getElementById('gnote'), slot = document.getElementById('gbtn');
    function say(t) { slot.hidden = true; note.hidden = false; note.textContent = t; }
    if (B.inAppBrowser()) return say('Google sign-in doesn’t work inside Instagram or Facebook. Use the email code below, or open this page in Safari or Chrome.');
    if (CFG.googleHosts.indexOf(location.hostname) < 0) return say('Google sign-in only runs on blackironathletics.com. On this preview link, use the email code.');
    var raw = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random())) + Date.now();
    Promise.all([loadScript('https://accounts.google.com/gsi/client'), sha256hex(raw)]).then(function (r) {
      google.accounts.id.initialize({
        client_id: CFG.googleClientId, nonce: r[1], use_fedcm_for_prompt: true,
        callback: function (resp) {
          sb.auth.signInWithIdToken({ provider: 'google', token: resp.credential, nonce: raw }).then(function (out) {
            if (out.error) { S.signErr = B.errMsg(out.error); viewSignIn(); }
          });
        }
      });
      if (!document.getElementById('gbtn')) return;
      google.accounts.id.renderButton(slot, { theme: 'filled_black', size: 'large', shape: 'rectangular', text: 'continue_with', width: Math.min(360, slot.offsetWidth || 320) });
    }).catch(function () { say('Google sign-in didn’t load. Use the email code below.'); });
  }

  // ---------- profile setup ----------
  function profileForm(first) {
    var m = me();
    return '<form class="stack" data-form="profile" novalidate>' +
      '<div class="photo-pick">' + avatar(m.display_name, myPhoto(), 'av-lg av-color') +
      (S.d.membership && S.d.membership.is_captain
        ? '<span class="fine">Your team headshot from the website.</span></div>'
        : '<label class="btn btn-ghost btn-sm" for="pf">' + (m.photo_path ? 'Change photo' : 'Add your photo') +
          '<input id="pf" type="file" accept="image/*"></label></div>' +
          '<p class="fine" id="pfn">A clear photo of your face. Your team sees it.</p>') +
      '<div class="field"><label for="dn">Name on the board</label><input id="dn" type="text" maxlength="40" required value="' + esc(m.display_name) + '"></div>' +
      '<div class="field"><label for="why">Why I train</label><textarea id="why" maxlength="140" placeholder="One line. Your own words.">' + esc(m.why_i_train || '') + '</textarea></div>' +
      '<div class="field"><label for="uc">Usual class time</label><select id="uc"><option value="">Pick one</option>' +
      CFG.classTimes.map(function (t) { return '<option' + (m.usual_class === t ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select></div>' +
      '<fieldset class="field"><legend>Show my name and photo on the gym TV</legend><div class="choice">' +
      '<label><input type="radio" name="tv" value="yes"' + (m.show_on_tv === true ? ' checked' : '') + '><span>Yes</span></label>' +
      '<label><input type="radio" name="tv" value="no"' + (m.show_on_tv === false ? ' checked' : '') + '><span>No</span></label></div>' +
      '<p class="fine">The leaderboard runs on the screens at the gym. Say no and you still earn points for your team. You can change this anytime.</p></fieldset>' +
      (first ? '<label class="check"><input id="adult" type="checkbox"' + (m.adult_confirmed ? ' checked' : '') + '><span>I’m 18 or older.</span></label>' : '') +
      '<p class="err" id="perr" role="alert" hidden></p>' +
      '<button class="btn btn-y w100" type="submit">' + (first ? 'Find my team' : 'Save') + '</button></form>';
  }
  function viewSetup() {
    $app.innerHTML = top() + '<main class="ch-main no-nav"><header class="ch-hero"><span class="eyebrow">Step 1 of 1</span>' +
      '<h1 class="ch-h1" style="font-size:2.6rem">Set up your <span class="outline">profile</span></h1></header>' +
      '<section class="card">' + profileForm(true) + '</section>' +
      '<button class="linkbtn" data-act="signout">Sign out</button></main>';
  }
  function viewPending() {
    $app.innerHTML = top() + '<main class="ch-main no-nav"><header class="ch-hero"><span class="eyebrow">Almost there</span>' +
      '<h1 class="ch-h1" style="font-size:2.6rem">A coach will <span class="outline">confirm you</span></h1>' +
      '<p class="ch-lead">We couldn’t match ' + esc(me().email) + ' to a membership. That usually means your membership is under a different email. A coach will confirm you, or you can sign out and use that email.</p></header>' +
      '<button class="btn btn-ghost w100" data-act="reload">Check again</button>' +
      '<button class="linkbtn" data-act="signout">Sign out</button></main>';
  }
  // ---------- coach guide ----------
  // Shown to a captain once, before their team screen, and kept on the Me tab after that.
  function coachGuide() {
    var d = S.d, ch = d.challenge, n = (['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'][d.teams.length] || d.teams.length);
    return [
      { k: 'Welcome, Coach', t: ['Why', 'Rally Point'], p: [
        'Rally Point is eight weeks of training together through the holidays. No testing, no benchmarks. Just showing up, having fun and doing it as a team.',
        'The bigger reason is belonging. Being a member here means being part of something larger than your own workout. That’s what we want every person on your team to feel.',
        'It also carries us into the new gym in January, together.'] },
      { k: 'The short version', t: ['How it', 'works'], p: [
        n + ' teams, one per coach. Members land on a team when they sign up.',
        'They earn points for coming to class, bringing a guest, ' + (cat('toy') ? 'dropping off a toy, ' : '') + 'staying active on the road and the weekly challenges.',
        'Class check-ins count on their own from Wodify. Members log everything else themselves in the app.',
        (d.phase === 'pre' ? 'Sign-ups are open now. Scoring starts ' : 'Sign-ups are open. Scoring started ') + B.fmtDay(ch.scoring_starts_on) + ' and runs through ' + B.fmtDay(ch.ends_on) + '.'] },
      { k: 'Your part', t: ['What we need', 'from you'], p: [
        'You earn points for your team the same way your athletes do. Take class, log it, bring a guest. Train next to them when you can.',
        'Your points count for your team. You stay off the individual leaderboard, so that race belongs to the members.',
        'There is nothing to approve. What members log counts right away.',
        'Know who’s on your team. Say their name in class. Get them to sign up, show up and bring a friend.',
        'When they post, remind them to tag @blackiron_athletics and add #BlackIron2027.',
        'The coach view is there if you want it. You can add points for someone or take one back if it doesn’t check out. You never have to open it.',
        'Put the app on your home screen so it’s one tap away. The next screens show you how, and you can show your team.'] }
    ];
  }
  // The member's welcome: three short cards before they meet their team. The why is the
  // same wording Coach Mike approved for the /rallypoint page.
  function memberGuide() {
    var d = S.d, ch = d.challenge, n = (['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'][d.teams.length] || d.teams.length);
    var pt = function (k, f) { var c = cat(k); return c ? c.points : f; };
    return [
      { k: 'Welcome to', t: ['Rally', 'Point'], p: [
        'Eight weeks of training together through the holidays. No testing. No benchmarks. Just showing up, having fun and doing it as a team.',
        n + ' teams, each led by a coach. You’re about to land on one.',
        (d.phase === 'pre' ? 'Scoring starts ' : 'Scoring started ') + B.fmtDay(ch.scoring_starts_on, { weekday: 'long', month: 'long', day: 'numeric' }) + ' and runs through ' + B.fmtDay(ch.ends_on, { month: 'long', day: 'numeric' }) + '.'] },
      { k: 'The reason', t: ['Why we’re', 'doing it'], p: [
        'It’s about belonging. Being a member here means you’re part of something larger than your own workout.',
        'For the next eight weeks, your team is counting on you to walk through the door.',
        'It also carries us into the new gym in January, together.'] },
      { k: 'The short version', t: ['How you', 'earn points'], p: [
        'Come to class. Sign in like you always do and it counts on its own: ' + pt('class', 2) + ' points a class, ' + pt('open_gym', 1) + ' for Open Gym, plus ' + pt('mission_bonus', 3) + ' more when you show up three times in a week. Classes and Open Gym both count.',
        'Everything else, you log with the yellow Log points button: ' + ((cat('guest') || {}).logged_by === 'member' ? 'bring a guest (' + pt('guest', 5) + '), ' : '') + (cat('toy') ? 'drop off a toy (' + pt('toy', 10) + '), ' : '') + 'train at home or on the road (' + pt('active', 2) + '), and take on the weekly challenges.',
        'Every point counts for you and for your team. Prizes along the way.',
        'One more thing. Put Rally Point on your home screen so it’s one tap away. The first screen shows you how.'] }
    ];
  }
  function sheetMemberGuide() {
    openSheet('How Rally Point works', memberGuide().map(function (g) {
      return '<h3 class="ch-h2" style="margin-top:16px">' + esc(g.t.join(' ')) + '</h3>' + g.p.map(function (x) { return '<p class="fine">' + esc(x) + '</p>'; }).join('');
    }).join('') + '<button class="btn btn-ghost w100" data-act="how">Every way to earn points</button>' +
      (isInstalled() ? '' : '<button class="btn btn-ghost w100" data-act="install">Add to home screen</button>'));
  }
  function guideCard(g) {
    return '<span class="eyebrow eyebrow-y">' + esc(g.k) + '</span><h1 style="font-size:clamp(2.4rem,12vw,3.6rem)">' + esc(g.t[0]) + ' <span class="outline">' + esc(g.t[1]) + '</span></h1>' +
      g.p.map(function (x) { return '<p class="ch-lead">' + esc(x) + '</p>'; }).join('');
  }
  function sheetCoachGuide() {
    openSheet('Coach guide', coachGuide().map(function (g) {
      return '<h3 class="ch-h2" style="margin-top:16px">' + esc(g.t.join(' ')) + '</h3>' + g.p.map(function (x) { return '<p class="fine">' + esc(x) + '</p>'; }).join('');
    }).join(''));
  }

  function viewReveal() {
    var t = myTeam(), cap = S.d.membership.is_captain, guide = cap ? coachGuide() : memberGuide(), step = S.coachStep || 0;
    if (step < guide.length) {
      $app.innerHTML = '<main class="reveal has-pt"><i class="rp-pt" aria-hidden="true"></i>' + guideCard(guide[step]) +
        '<button class="btn btn-y w100" data-act="coach-next">' + (step < guide.length - 1 ? 'Next' : cap ? 'Meet your team' : 'See your team') + '</button>' +
        '<p class="fine">' + (step + 1) + ' of ' + guide.length + (cap ? '' : ' · <button class="linkbtn" data-act="guide-skip">Skip</button>') + '</p></main>';
      window.scrollTo(0, 0);
      return;
    }
    $app.innerHTML = '<main class="reveal has-pt"><i class="rp-pt" aria-hidden="true"></i><span class="eyebrow eyebrow-y">' + (cap ? 'Your team, Coach' : 'You’re on') + '</span>' +
      stripe(t.id, avatar(t.captain_name, t.captain_photo, 'av-xl'), 'lg') +
      '<h1>' + esc(t.name.split(' ')[0]) + ' <span class="outline">' + esc(t.name.split(' ').slice(1).join(' ')) + '</span></h1>' +
      '<p class="ch-lead">' + (cap
        ? 'Your headshot and profile are already set up. Members join your team as they sign up, and you earn points for it right alongside them.'
        : 'Captained by ' + esc(t.captain_name) + '. When you travel, your team carries you. When they travel, you carry them.') + '</p>' +
      '<button class="btn btn-y w100" data-act="revealed">Let’s go</button></main>';
  }

  // ---------- home ----------
  function viewHome() {
    var body = S.tab === 'schedule' ? tabSchedule() : S.tab === 'team' ? tabTeam() : S.tab === 'board' ? tabBoard() : S.tab === 'me' ? tabMe() : tabMissions();
    var canLog = S.tab === 'missions' && S.d.phase !== 'done';
    $app.innerHTML = top() + '<main class="ch-main">' + body + '</main>' +
      (canLog ? '<div class="cta-bar"><button class="btn btn-y w100" data-act="log">Log points</button></div>' : '') +
      '<div class="tabs" role="navigation" aria-label="Rally Point">' +
      [['missions', 'Missions'], ['schedule', 'Schedule'], ['team', 'Team'], ['board', 'Board'], ['me', 'Me']].map(function (t) {
        return '<button data-tab="' + t[0] + '"' + (S.tab === t[0] ? ' aria-current="page"' : '') + '>' + IC[t[0]] + t[1] + '</button>';
      }).join('') + '</div>';
  }

  // Head Start: personal training packs at $100 a session instead of $120,
  // December 7 through December 31, 2026. The card sits near the top of the
  // Missions tab and comes off on its own after the 31st.
  var HEAD_START = { from: '2026-12-07', to: '2026-12-31' };
  var GIFT_BOW = '<svg class="gbow" viewBox="0 0 240 170" aria-hidden="true"><polygon points="112,66 56,152 82,143 92,168 132,82" fill="#D21F25"/><polygon points="128,66 184,152 158,143 148,168 108,82" fill="#D21F25"/><path d="M120,62 C98,8 20,-6 12,44 C6,96 88,94 120,62 Z" fill="#F0282E"/><path d="M120,62 C142,8 220,-6 228,44 C234,96 152,94 120,62 Z" fill="#F0282E"/><path d="M108,60 C92,32 44,22 38,48 C36,72 84,74 108,60 Z" fill="#B4141A"/><path d="M132,60 C148,32 196,22 202,48 C204,72 156,74 132,60 Z" fill="#B4141A"/><rect x="100" y="42" width="40" height="42" rx="9" fill="#F0282E"/></svg>';
  function headStartCard() {
    var t = S.d.today;
    if (!t || t < HEAD_START.from || t > HEAD_START.to) return '';
    var n = B.daysBetween(t, HEAD_START.to);
    var left = n === 0 ? 'Ends today' : n === 1 ? 'Ends tomorrow' : n + ' days left';
    return '<section class="card card-gift">' + GIFT_BOW + '<span class="kicker">Head Start · ' + left + '</span>' +
      '<h2 class="ch-h2">Save up to <b>$240</b> on personal training</h2>' +
      '<p class="fine">$100 a session, not $120. Packs of 3, 6, or 12, for you or as a gift card. Personal training sessions count toward your points.</p>' +
      '<a class="btn btn-ghost w100" href="mailto:mike@blackironathletics.com?subject=Head%20Start">Email Coach Mike</a>' +
      '<a class="linkbtn" href="sms:+19727857036">Or text 972-785-7036</a></section>';
  }

  function pointsStrip() {
    var r = B.rankFor(S.d.ranks, S.d.points);
    var pct = r.next ? Math.round((S.d.points - r.cur.min) / Math.max(1, r.next.min - r.cur.min) * 100) : 100;
    return '<section class="card"><div class="row"><div class="grow"><span class="kicker">Your rank</span><div class="mid">' + esc(r.cur.name) + '</div></div>' +
      '<div class="right"><span class="kicker">Points</span><div class="mid">' + S.d.points + '</div></div></div>' +
      '<div class="bar mine" role="img" aria-label="' + pct + ' percent of the way to the next rank"><i style="width:' + Math.max(0, Math.min(100, pct)) + '%"></i></div>' +
      '<p class="fine">' + (r.next ? (r.next.min - S.d.points) + ' to ' + esc(r.next.name) + '.' : 'Top rank. Hold it.') +
      '</p><div class="links"><button class="linkbtn" data-act="see-points">Where your points came from</button><button class="linkbtn" data-act="how">How to earn points</button></div></section>';
  }

  // ---------- scorecard and streak ----------
  // An active day is a class, Open Gym or an Active Anywhere log. The streak counts weeks
  // with three active days, so a rest day never breaks it (Coach Mike, Nov 23).
  var STREAK_DAYS = 3, DAY_KIND = { class: 'Class', open_gym: 'Open Gym', active: 'Active' };
  function stats() { return S.d.stats || { days: [], by_cat: {}, by_week: {} }; }
  function weekOf(n) { return S.d.weeks.filter(function (w) { return w.week_no === n; })[0]; }
  function activeDays(n) {
    var w = weekOf(n); if (!w) return 0;
    var end = B.addDays(w.starts_on, 6);
    return stats().days.filter(function (x) { return x.d >= w.starts_on && x.d <= end; }).length;
  }
  function streak() {
    var cur = activeDays(S.d.week_no), n = 0, w = cur >= STREAK_DAYS ? S.d.week_no : S.d.week_no - 1;
    while (w >= 1 && activeDays(w) >= STREAK_DAYS) { n++; w--; }
    return { weeks: n, cur: cur, locked: cur >= STREAK_DAYS };
  }
  function weekCard() {
    var d = S.d, w = weekOf(d.week_no); if (!w) return '';
    var kinds = {}; stats().days.forEach(function (x) { kinds[x.d] = x.k; });
    var boxes = '';
    for (var i = 0; i < 7; i++) {
      var day = B.addDays(w.starts_on, i), k = kinds[day], name = B.fmtDay(day, { weekday: 'long' });
      boxes += '<div class="d7' + (k ? ' on' : '') + (day === d.today ? ' today' : '') + '" role="img" aria-label="' + esc(name + (k ? ': ' + DAY_KIND[k] : day > d.today ? '' : ': nothing yet')) + '">' +
        '<i>' + (k ? IC.check : esc(name.charAt(0))) + '</i>' + esc(B.fmtDay(day, { weekday: 'short' })) + (k ? '<br>' + DAY_KIND[k] : '') + '</div>';
    }
    return '<section class="card"><span class="kicker kicker-y">Week ' + d.week_no + ' · ' + esc(B.fmtDay(d.today, { weekday: 'long' })) + '</span>' +
      '<h2 class="ch-h2">Your week</h2><div class="d7s">' + boxes + '</div>' +
      '<div class="row"><div class="big">' + (stats().by_week[d.week_no] || 0) + '</div><div class="item-s grow">' + ((stats().by_week[d.week_no] || 0) === 1 ? 'point' : 'points') + ' this week.<br>' + d.points + ' in all.</div></div>' +
      '<p class="fine">Class check-ins come in from Wodify on their own, usually the same day.</p></section>';
  }
  function streakCard() {
    var s = streak(), left = STREAK_DAYS - s.cur;
    var head = s.weeks
      ? '<div class="big">' + s.weeks + '</div><div class="item-s grow"><span class="item-t">' + (s.weeks === 1 ? 'week locked in' : 'weeks in a row') + '</span><br>with three active days.</div>'
      : '<div class="big">' + s.cur + '</div><div class="item-s grow"><span class="item-t">of 3 active days</span><br>this week. Three starts your streak.</div>';
    var line = s.locked ? 'This week is locked in. ' : s.weeks ? left + ' more active ' + (left === 1 ? 'day' : 'days') + ' by Sunday keeps it going. ' : '';
    return '<section class="card card-y"><span class="kicker kicker-y">Your streak</span><div class="row">' + head + '</div>' +
      '<p class="fine">' + line + 'A class, Open Gym or Active Anywhere all count. A rest day never breaks it.</p>' +
      '<div class="ms" role="img" aria-label="Streak milestones: 2, 4, 6 and 8 weeks">' + [2, 4, 6, 8].map(function (m) {
        return '<i class="' + (s.weeks >= m ? 'on' : '') + '">' + m + '<small>' + (m === 8 ? 'all in' : 'weeks') + '</small></i>';
      }).join('') + '</div></section>';
  }
  // Where the points came from, and week by week. Lives on the Me tab above the log.
  var PT_GROUPS = [['Classes and Open Gym', ['class', 'open_gym']], ['Active anywhere', ['active']], ['Missions and bonuses', ['mission_bonus', 'clean_sweep', 'in_class', 'social', 'flash', 'names', 'team_class', 'steps', 'new_door', 'january', 'mobility', 'new_time']],
    ['Guests', ['guest']], ['Toy drop', ['toy']], ['Sign-up and profile', ['original', 'profile']]];
  function pointsCards() {
    var st = stats(), d = S.d, used = {}, rows = PT_GROUPS.map(function (g) {
      return [g[0], g[1].reduce(function (a, k) { used[k] = 1; return a + (st.by_cat[k] || 0); }, 0)];
    });
    var other = Object.keys(st.by_cat).reduce(function (a, k) { return a + (used[k] ? 0 : st.by_cat[k]); }, 0);
    if (other) rows.push(['Everything else', other]);
    var max = Math.max.apply(null, rows.map(function (r) { return r[1]; }).concat([1]));
    var wmax = Math.max.apply(null, d.weeks.map(function (w) { return st.by_week[w.week_no] || 0; }).concat([1]));
    return '<section class="card" id="pts"><h2 class="ch-h2">Where your points came from</h2><div class="brk">' + rows.map(function (r) {
        return '<div class="row"><span class="lab">' + esc(r[0]) + '</span><div class="bar"><i style="width:' + Math.round(r[1] / max * 100) + '%"></i></div><span class="val">' + r[1] + '</span></div>';
      }).join('') + '</div></section>' +
      '<section class="card"><h2 class="ch-h2">Week by week</h2><div class="wkcols">' + d.weeks.map(function (w) {
        var p = st.by_week[w.week_no] || 0, cls = w.week_no === d.week_no ? 'now' : w.week_no < d.week_no ? 'past' : '';
        return '<div class="' + cls + '" role="img" aria-label="Week ' + w.week_no + ': ' + p + ' points">' + (w.week_no <= d.week_no ? '<b>' + p + '</b>' : '') +
          '<i style="height:' + Math.round(p / wmax * 60) + 'px"></i>' + w.week_no + '</div>';
      }).join('') + '</div></section>';
  }

  // ---------- the day's workout ----------
  // The week ahead, one day at a time. Preview level on purpose: the main pieces as Coach Mike wrote them. No warm-up, no coach's notes.
  function wodLabel(w) {
    var n = B.daysBetween(S.d.today, w.date);
    return n === 0 ? 'Today’s workout' : n === 1 ? 'Tomorrow’s workout' : 'The workout';
  }
  function wodParts(w) {
    return '<div class="wod">' + w.parts.map(function (p) {
      return '<div class="wod-part"><span class="wod-name">' + esc(p.name) + '</span>' +
        (p.lines || []).map(function (l) { return '<span class="wod-line">' + esc(l) + '</span>'; }).join('') + '</div>';
    }).join('') + '</div>';
  }
  function wodCard() {
    var list = (S.wod || []).filter(function (w) { return w.parts && w.parts.length && w.date >= S.d.today; });
    if (!list.length) return '';
    var i = Math.min(S.wodDay, list.length - 1), w = list[i];
    return '<section class="card"><span class="kicker kicker-y">' + esc(B.fmtDay(w.date, { weekday: 'long', month: 'short', day: 'numeric' })) + '</span>' +
      '<h2 class="ch-h2">' + wodLabel(w) + '</h2>' +
      (list.length > 1 ? '<div class="days" role="group" aria-label="Day">' + list.map(function (x, k) {
        return '<button data-act="wod-day" data-i="' + k + '" aria-pressed="' + (k === i) + '" aria-label="' + esc(B.fmtDay(x.date, { weekday: 'long', month: 'long', day: 'numeric' })) + '">' +
          '<b>' + esc(B.fmtDay(x.date, { weekday: 'short' })) + '</b><span>' + B.parseDay(x.date).getDate() + '</span></button>';
      }).join('') + '</div>' : '') +
      wodParts(w) +
      '<p class="fine">Every class has three levels, and a coach scales it to you.</p>' +
      '<button class="btn btn-ghost w100" data-act="share-wod" data-i="' + i + '">Share it with a friend</button></section>';
  }
  function loadWod() {
    B.rpc('workout_preview').then(function (w) {
      S.wod = Array.isArray(w) ? w : [];
      // Only redraw the Missions tab. Never a screen someone is typing on.
      if (S.d && setupDone() && S.d.membership && S.d.membership.revealed && S.tab === 'missions' && S.wod.length) render();
    }).catch(function () { /* no workout posted, or the function is not there yet */ });
  }

  // ---------- class schedule ----------
  // The week ahead, live from Wodify through /api/challenge-classes. Read-only for now:
  // members still reserve in the Wodify app.
  function clock(hm) {
    var p = String(hm || '').split(':'), h = +p[0];
    return isNaN(h) ? '' : ((h + 11) % 12 + 1) + ':' + (p[1] || '00') + ' ' + (h < 12 ? 'AM' : 'PM');
  }
  // Reserving is switched on in the database: off, admin (Coach Mike testing), or all.
  function canReserve() {
    var mode = S.d && S.d.challenge && S.d.challenge.reservations;
    return mode === 'all' || (mode === 'admin' && S.d.me.role === 'admin');
  }
  function reserveApi(method, body) {
    return sb.auth.getSession().then(function (r) {
      var t = r.data && r.data.session && r.data.session.access_token;
      if (!t) throw new Error('Sign in again to reserve.');
      return fetch('/api/challenge-reserve', {
        method: method, headers: { Accept: 'application/json', Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined
      });
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) {
        if (!r.ok) throw new Error(d.error || 'That didn’t go through. Try again.');
        return d;
      });
    });
  }
  function loadMine() {
    if (S.mineBusy || !canReserve()) return;
    S.mineBusy = true;
    reserveApi('GET').then(function (d) { S.mine = d.mine || {}; }, function () { S.mine = S.mine || {}; })
      .then(function () { S.mineBusy = false; if (S.d && S.tab === 'schedule') render(); });
  }
  function classById(id) { return ((S.sched && S.sched.classes) || []).filter(function (c) { return String(c.id) === String(id); })[0]; }
  function classWhen(c) { return clock(c.start) + ' ' + B.fmtDay(c.date, { weekday: 'long' }); }
  function doReserve(id, action) {
    var c = classById(id);
    if (!c || S.resBusy) return;
    S.resBusy = c.id; closeSheet(); render();
    reserveApi('POST', { class_id: c.id, action: action }).then(function (d) {
      S.mine = S.mine || {};
      if (action === 'cancel') {
        var was = S.mine[c.id]; delete S.mine[c.id];
        if (was === 'reserved' && c.spots_left != null) { c.spots_left = Math.min(c.limit, c.spots_left + 1); c.full = false; }
        B.toast(d.late ? 'Cancelled. Wodify counted that as a late cancel.' : 'Cancelled. Your spot is open for someone else.');
      } else {
        S.mine[c.id] = d.status === 'waitlist' ? 'waitlist' : 'reserved';
        if (d.status !== 'waitlist' && c.spots_left != null) { c.spots_left = Math.max(0, c.spots_left - 1); c.full = c.spots_left === 0; }
        B.toast(d.status === 'waitlist' ? 'You’re on the waitlist for ' + classWhen(c) + '.' : 'You’re in for ' + classWhen(c) + '.');
      }
    }, function (e) { B.toast(B.errMsg(e)); })
      .then(function () { S.resBusy = 0; loadSched(true); if (S.d && S.tab === 'schedule') render(); });
  }
  function loadSched(fresh) {
    if (S.schedBusy) return;
    S.schedBusy = true;
    if (!S.mine || fresh) loadMine();
    // After a reservation, skip the one-minute cache so the spots count is current.
    fetch('/api/challenge-classes' + (fresh ? '?t=' + Date.now() : ''), { headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error('schedule ' + r.status); return r.json(); })
      .then(function (d) { S.sched = { from: d.from, classes: Array.isArray(d.classes) ? d.classes : [] }; }, function () { S.sched = { error: true }; })
      .then(function () {
        S.schedBusy = false; S.schedAt = Date.now();
        if (S.d && S.tab === 'schedule') render();
      });
  }
  function tabSchedule() {
    var sc = S.sched;
    if (!sc) { loadSched(); return '<section class="card"><h2 class="ch-h2">Class schedule</h2><p class="fine">Loading this week’s classes…</p></section>'; }
    if (sc.error) {
      return '<section class="card"><h2 class="ch-h2">Class schedule</h2><p class="fine">The schedule isn’t loading right now.</p>' +
        '<button class="btn btn-ghost w100" data-act="sched-reload">Try again</button>' +
        '<a class="linkbtn" href="/schedule">See the schedule on our site</a></section>';
    }
    // Seven days from today, classes or not, so a holiday still has a place to say so.
    var days = [], d0 = B.parseDay(sc.from || S.d.today);
    for (var k = 0; k < 7; k++) {
      var dt = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + k);
      days.push(dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0'));
    }
    var day = days.indexOf(S.schedDay) >= 0 ? S.schedDay : days[0];
    var isOG = function (c) { return c.kind ? c.kind === 'open_gym' : /open gym/i.test(c.program || ''); };
    // Classes only. Open Gym stays off the list.
    var list = sc.classes.filter(function (c) { return c.date === day && !isOG(c); });
    var og = sc.classes.filter(function (c) { return c.date === day && isOG(c); });
    var n = B.daysBetween(S.d.today, day), holiday = (CFG.holidays || {})[day];
    var h = '<section class="card' + (holiday ? ' card-y' : '') + '"><span class="kicker kicker-y">' + (n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : 'This week') + '</span>' +
      '<h2 class="ch-h2">' + esc(B.fmtDay(day, { weekday: 'long', month: 'short', day: 'numeric' })) + '</h2>' +
      '<div class="days days-y" role="group" aria-label="Day">' + days.map(function (x) {
        return '<button data-act="sched-day" data-d="' + esc(x) + '" aria-pressed="' + (x === day) + '" aria-label="' + esc(B.fmtDay(x, { weekday: 'long', month: 'long', day: 'numeric' })) + '">' +
          '<b>' + esc(B.fmtDay(x, { weekday: 'short' })) + '</b><span>' + B.parseDay(x).getDate() + '</span></button>';
      }).join('') + '</div>';
    if (list.length) {
      var res = canReserve(), mine = S.mine || {}, now = Date.now();
      h += '<div class="list">' + list.map(function (c) {
        var st = mine[c.id], full = c.full || c.spots_left === 0;
        var spots = !c.limit ? 'No reservation needed' : full ? 'Full' : c.spots_left + ' of ' + c.limit + ' spots left';
        var right = '';
        if (res && c.limit) {
          var started = c.start_at && now >= Date.parse(c.start_at), closed = c.closes_at && now >= Date.parse(c.closes_at);
          var early = c.opens_at && now < Date.parse(c.opens_at);
          if (S.resBusy === c.id) right = '<span class="val">…</span>';
          else if (st === 'in') right = '<span class="tag-y">Checked in</span>';
          else if (st === 'reserved' || st === 'waitlist') {
            right = '<span class="res-on"><span class="tag-y">' + (st === 'waitlist' ? 'Waitlist' : 'Reserved') + '</span>' +
              (started ? '' : '<button class="linkbtn res-x" data-act="res-cancel" data-id="' + c.id + '">Cancel</button>') + '</span>';
          } else if (started || closed) right = '';
          else if (early) spots = 'Opens ' + new Date(c.opens_at).toLocaleString('en-US', { weekday: 'short', hour: 'numeric', minute: '2-digit' });
          else if (full && !c.waitlist) right = '';
          else right = '<button class="btn btn-ghost btn-sm" data-act="res-go" data-id="' + c.id + '">' + (full ? 'Waitlist' : 'Reserve') + '</button>';
        }
        // Time leads. Nearly every row is the same program, so the name sits small under it.
        return '<div class="item cl-row' + (st ? ' item-on' : '') + '"><span class="grow"><span class="cl-time">' + esc(clock(c.start)) + '</span>' +
          '<span class="item-s">' + esc(c.program) + '</span><span class="item-s cl-spots">' + esc(spots) + '</span></span>' + right + '</div>';
      }).join('') + '</div>' +
        '<p class="fine">' + (res ? 'This is the same list as Wodify. Reserve or cancel in either place.' : 'Reserve your spot in the Wodify app, the same as always.') + '</p>' +
        // Coach Mike, Nov 22: people should know they can train any time, and that classes come first.
        '<div class="og-note"><span class="kicker kicker-y">Open Gym</span>' +
        '<p>Open Gym runs between classes and after hours, so you can train any time. No Open Gym during class times. Classes take priority.</p></div>';
    } else {
      // No classes: say so, and say when Open Gym is open if it is.
      // "All day" when the Open Gym blocks run from early morning to late evening, however Wodify splits them.
      var first = og.map(function (c) { return c.start; }).sort()[0], last = og.map(function (c) { return c.end; }).sort().pop();
      var allDay = og.length && first <= '06:00' && last >= '22:00';
      var ogLine = !og.length ? '' : allDay ? ' Open Gym is open all day.'
        : ' Open Gym is open ' + og.map(function (c) { return clock(c.start) + ' to ' + clock(c.end); }).join(' and ') + '.';
      var title = holiday || (allDay ? 'Open Gym all day' : '');
      h += '<div class="noclass">' + (title ? '<span class="noclass-t">' + esc(title) + '</span>' : '') +
        '<p>No classes ' + (n === 0 ? 'today' : n === 1 ? 'tomorrow' : 'on ' + esc(B.fmtDay(day, { weekday: 'long' }))) + '.' + esc(ogLine) + '</p></div>';
    }
    h += '</section>';
    var w = (S.wod || []).filter(function (x) { return x.date === day && x.parts && x.parts.length; })[0];
    if (w) h += '<section class="card"><span class="kicker kicker-y">What we’re training</span>' + wodParts(w) + '</section>';
    return h;
  }

  function tabMissions() {
    var d = S.d, t = myTeam(), cap = d.membership.is_captain, h = installCard();
    if (cap) {
      h += '<section class="card"><span class="kicker kicker-y">Captain</span><h2 class="ch-h2">' + esc(t.name) + '</h2>' +
        '<p class="fine">This is your athlete view. You earn points for your team like everyone on it. Your points stay off the individual leaderboard.</p>' +
        '<a class="btn btn-ghost w100" href="/challenge/coach">Switch to coach view</a></section>';
    }
    // Invite and post live on the Me tab too. They sit up top here so nobody has to go looking.
    if (d.phase !== 'done') {
      h += '<div class="quick" role="group" aria-label="Share Rally Point">' +
        '<button class="btn btn-ghost" data-act="invite">Invite a friend</button>' +
        '<button class="btn btn-ghost" data-act="frame">Make my post</button></div>';
    }
    h += headStartCard();
    if (d.phase === 'live') h += weekCard() + streakCard();
    h += wodCard();
    if (d.phase === 'pre') {
      var days = B.daysBetween(d.today, d.challenge.scoring_starts_on);
      h += '<section class="card"><span class="kicker">Scoring starts ' + esc(B.fmtDay(d.challenge.scoring_starts_on, { weekday: 'long', month: 'long', day: 'numeric' })) + '</span>' +
        '<div class="row"><div class="big">' + days + '</div><div class="item-s">' + (days === 1 ? 'day' : 'days') + ' to kickoff.<br>' + d.signups + ' signed up so far.</div></div>' +
        weeksStrip() + '</section>';
      {
        h += '<section class="card"><h2 class="ch-h2">Get ahead before kickoff</h2><div class="list">' +
          preItem(true, 'Rally Point Original', 'You signed up before kickoff. That’s 3 points and a badge you keep.', '+3') +
          preItem(profileComplete(), 'Finish your profile', 'Your photo and one line on why you train.', '+2', profileComplete() ? null : 'edit') +
          preItem(false, 'Bring a guest this week', 'Friends & Family Week. Guests train free. Your link lets them book a class.', '+5', 'invite') +
          preItem(false, 'Make your post', 'Drop your photo in the Black Iron frame, tag us and share it.', '', 'frame') +
          '</div><button class="linkbtn" data-act="how">How to earn points</button></section>';
      }
      h += '<section class="card"><h2 class="ch-h2">Sign-ups by team</h2>' + teamBars('members') +
        '<p class="fine">Every teammate who signs up before kickoff adds a point to your team.</p></section>';
    } else {
      h += pointsStrip();
      h += d.flash.map(function (f) {
        // A coach's flash mission only goes to their own team. Say so, so it reads as theirs.
        var ft = f.team_id ? S.d.teams.filter(function (t) { return t.id === f.team_id; })[0] : null;
        return '<section class="card card-y"><span class="kicker kicker-y">Flash mission' + (ft ? ' · ' + esc(ft.name) + ' only' : '') + ' · closes ' + esc(new Date(f.closes_at).toLocaleString('en-US', { weekday: 'short', hour: 'numeric', minute: '2-digit' })) + '</span>' +
          '<h2 class="ch-h2">' + esc(f.title) + '</h2>' + (f.detail ? '<p class="fine">' + esc(f.detail) + '</p>' : '') +
          (f.done ? '<p class="fine">Logged.</p>' : '<button class="btn btn-ghost w100" data-act="log" data-cat="flash" data-mission="' + f.id + '">Log it for +' + f.points + '</button>') + '</section>';
      }).join('');
      if (d.phase === 'done') {
        h += '<section class="card"><h2 class="ch-h2">That’s a wrap</h2><p class="fine">Rally Point is finished. Check the board for the final standings.</p></section>';
      } else if (d.missions.length) {
        var done = d.missions.filter(function (m) { return m.done >= m.target; }).length;
        h += '<section class="card"><div class="row"><h2 class="ch-h2 grow">Week ' + d.week_no + ' missions</h2><span class="val">' + done + ' of ' + d.missions.length + '</span></div>' +
          '<div class="segs">' + d.missions.map(function (m) { return '<i class="' + (m.done >= m.target ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
          '<div class="list">' + d.missions.map(missionRow).join('') + '</div></section>';
        var cs = cat('clean_sweep');
        if (cs) h += '<section class="card"><span class="kicker">Clean sweep</span><p class="fine">Finish every mission this week for a ' + cs.points + ' point bonus.</p></section>';
      } else {
        h += '<section class="card"><h2 class="ch-h2">Week ' + d.week_no + '</h2><p class="fine">This week’s missions are on the way. You can still log points below.</p></section>';
      }
      h += '<section class="card">' + weeksStrip() + '<p class="fine">' + esc((d.weeks.filter(function (w) { return w.week_no === d.week_no; })[0] || {}).focus || '') + '</p></section>';
    }
    return h + '<p class="fine">Prizes along the way.</p>';
  }
  function preItem(done, title, sub, pts, act) {
    var inner = '<span class="box' + (done ? ' on' : '') + '">' + (done ? IC.check : '') + '</span><span class="grow"><span class="item-t">' + esc(title) + '</span><br><span class="item-s">' + esc(sub) + '</span></span><span class="val">' + pts + '</span>';
    return act ? '<button class="item" data-act="' + act + '">' + inner + '</button>' : '<div class="item">' + inner + '</div>';
  }
  function missionRow(m) {
    var done = m.done >= m.target, wait = !done && m.pending > 0, c = cat(m.category_key);
    var sub = done ? 'Done' : wait ? 'Coach reviewing' : (m.detail || (c && c.logged_by === 'auto' ? 'Counts on its own' : c && c.logged_by === 'coach' ? 'A coach logs this one' : 'Tap to log'));
    if (m.target > 1 && !done) sub = Math.min(m.done, m.target) + ' of ' + m.target + '. ' + sub;
    var inner = '<span class="box' + (done ? ' on' : wait ? ' wait' : '') + '">' + (done ? IC.check : wait ? IC.clock : '') + '</span>' +
      '<span class="grow"><span class="item-t">' + esc(m.title) + '</span><br><span class="item-s">' + esc(sub) + '</span></span><span class="val">+' + m.points + '</span>';
    var tappable = !done && !wait && c && c.logged_by === 'member';
    return tappable ? '<button class="item" data-act="log" data-cat="' + esc(m.category_key) + '">' + inner + '</button>' : '<div class="item">' + inner + '</div>';
  }
  // Team colors: a stripe on the photo, the same color for a team everywhere it shows.
  function stripe(teamId, html, cls) { return '<span class="tstripe t' + B.teamNo(S.d.teams, teamId) + (cls ? ' ' + cls : '') + '">' + html + '</span>'; }
  // How many of a capped category the member has logged so far, from their points in it.
  function qtyLogged(key) {
    var c = cat(key), p = ((S.d.stats || {}).by_cat || {})[key] || 0;
    return c && c.points ? Math.round(p / c.points) : 0;
  }
  function teamBars(field) {
    var teams = B.placed(S.d.teams), mine = S.d.membership.team_id;
    if (field === 'members') teams = S.d.teams.slice().sort(function (a, b) { return b.members - a.members; });
    var max = Math.max.apply(null, teams.map(function (t) { return t[field]; }).concat([1]));
    return '<div>' + teams.map(function (t, i) {
      return '<div class="teamrow"><div class="row">' + (field === 'points' ? '<span class="pos">' + (i + 1) + '</span>' : '') +
        stripe(t.id, avatar(t.captain_name, t.captain_photo)) + '<span class="grow item-t">' + esc(t.name) + (t.id === mine ? ' <span class="kicker kicker-y" style="display:inline">You</span>' : '') + '</span>' +
        '<span class="val">' + t[field] + '</span></div><div class="bar' + (t.id === mine ? ' mine' : '') + '"><i style="width:' + Math.round(t[field] / max * 100) + '%"></i></div></div>';
    }).join('') + '</div>';
  }

  function needBoard() {
    if (S.board) return true;
    B.rpc('leaderboard').then(function (b) { S.board = b; S.d.teams = b.teams; render(); }).catch(function (e) { B.toast(B.errMsg(e)); });
    return false;
  }
  function personRow(p, i, onTeam) {
    var mine = p.id === S.session.user.id;
    var tm = S.d.teams.filter(function (t) { return t.id === p.team_id; })[0];
    return '<div class="item' + (mine ? ' me' : '') + '"><span class="pos">' + (i + 1) + '</span>' + stripe(p.team_id, avatar(p.name, p.photo)) +
      '<span class="grow"><span class="item-t">' + esc(p.name) + (mine ? ' (you)' : '') + '</span><br><span class="item-s">' + esc(B.rankFor(S.d.ranks, p.points).cur.name) + (tm && onTeam !== true ? ' · ' + esc(tm.name) : '') + '</span></span>' +
      '<span class="val">' + p.points + '</span></div>';
  }
  function tabTeam() {
    var t = myTeam(), order = B.placed(S.d.teams), place = order.map(function (x) { return x.id; }).indexOf(t.id) + 1;
    var lead = order[0], gap = lead.id === t.id ? (order[1] ? t.points - order[1].points : 0) : lead.points - t.points;
    var h = '<section class="card"><div class="row">' + stripe(t.id, avatar(t.captain_name, t.captain_photo, 'av-lg'), 'lg') +
      '<div class="grow"><span class="kicker">Captain: ' + esc(t.captain_name) + '</span><h2 class="mid" style="font-size:1.9rem">' + esc(t.name) + '</h2>' +
      '<p class="item-s">' + B.ordinal(place) + ' place · ' + t.points + ' pts' + (S.d.phase === 'pre' ? '' : lead.id === t.id ? ' · ' + gap + ' ahead' : ' · ' + gap + ' back') + '</p></div></div></section>';
    if (!needBoard()) return h + '<p class="fine">Loading your team…</p>';
    var mates = S.board.people.filter(function (p) { return p.team_id === t.id; });
    h += '<section class="card"><div class="row"><h2 class="ch-h2 grow">Roster</h2><span class="val">' + mates.length + '</span></div>' +
      (mates.length ? '<div class="list">' + mates.map(function (p, i) { return personRow(p, i, true); }).join('') + '</div>' : '<p class="fine">Nobody yet. Send your teammates the link.</p>') + '</section>';
    return h;
  }
  function tabBoard() {
    var h = '<div class="seg" role="group" aria-label="Leaderboard">' +
      '<button data-board="teams" aria-pressed="' + (S.boardMode === 'teams') + '">Teams</button>' +
      '<button data-board="people" aria-pressed="' + (S.boardMode === 'people') + '">Individuals</button></div>';
    if (S.boardMode === 'teams') {
      return h + '<section class="card">' + teamBars(S.d.phase === 'pre' ? 'members' : 'points') +
        (S.d.phase === 'pre' ? '<p class="fine">Showing sign-ups until scoring starts.</p>' : '') + '</section>';
    }
    if (!needBoard()) return h + '<p class="fine">Loading the board…</p>';
    var ppl = S.board.people;
    return h + '<section class="card">' + (ppl.length ? '<div class="list">' + ppl.map(function (p, i) { return personRow(p, i); }).join('') + '</div>' : '<p class="fine">Nobody on the board yet.</p>') + '</section>';
  }
  function tabMe() {
    var m = me(), d = S.d, r = B.rankFor(d.ranks, d.points), cap = d.membership.is_captain;
    var original = d.entries.some(function (e) { return e.category_key === 'original'; });
    var h = '<section class="card"><div class="row">' + avatar(m.display_name, myPhoto(), 'av-lg av-color') +
      '<div class="grow"><h2 class="mid">' + esc(m.display_name) + '</h2><p class="item-s">' + esc(myTeam().name) + (cap ? ' · Captain' : '') + ' · ' + esc(r.cur.name) + '</p>' +
      (original ? '<span class="ch-chip" style="display:inline-block;margin-top:8px;white-space:normal">Rally Point Original</span>' : '') + '</div></div>' +
      (m.why_i_train ? '<p class="fine">“' + esc(m.why_i_train) + '”</p>' : '') +
      '<button class="btn btn-ghost w100" data-act="edit">Edit profile</button></section>';
    h += '<section class="card"><div class="list">' +
      '<button class="item" data-act="member-guide"><span class="grow"><span class="item-t">How Rally Point works</span><br><span class="item-s">What it is, why we’re doing it and how to earn points.</span></span></button>' +
      (cap ? '<button class="item" data-act="coach-guide"><span class="grow"><span class="item-t">Coach guide</span><br><span class="item-s">Why we’re doing this and what we need from you.</span></span></button>' : '') +
      (cap || m.role !== 'member' ? '<a class="item" href="/challenge/coach"><span class="grow item-t">Coach view</span></a>' : '') +
      '<button class="item" data-act="invite"><span class="grow"><span class="item-t">Invite a friend</span><br><span class="item-s">Your own link to get them in the door.</span></span></button>' +
      '<button class="item" data-act="frame"><span class="grow"><span class="item-t">Make my post</span><br><span class="item-s">Your photo in the Black Iron frame.</span></span></button>' +
      '<button class="item" data-act="how"><span class="grow item-t">How to earn points</span></button>' +
      (isInstalled() ? '' : '<button class="item" data-act="install"><span class="grow"><span class="item-t">Add to home screen</span><br><span class="item-s">Open Rally Point like an app.</span></span></button>') +
      '</div></section>';
    if (d.phase !== 'pre') h += pointsCards();
    {
      h += '<section class="card"><h2 class="ch-h2">Your log</h2>' + (d.entries.length ? '<div class="list">' + d.entries.map(function (e) {
        var c = cat(e.category_key) || { label: RETIRED[e.category_key] || 'Mission' };
        var st = e.status === 'approved' ? '' : e.status === 'pending' ? 'Coach reviewing' : 'Not counted';
        return '<div class="item"><span class="grow"><span class="item-t">' + esc(c.label) + (e.quantity > 1 ? ' · ' + e.quantity + (e.category_key === 'toy' ? ' toys' : '') : '') + '</span><br><span class="item-s">' + esc(B.fmtDay(e.activity_date, { month: 'short', day: 'numeric' })) +
          (st ? ' · ' + st : '') + (e.team_only ? ' · Team only' : '') + '</span></span><span class="val">' + (e.status === 'declined' ? '0' : '+' + e.points + (e.team_only ? ' team' : '')) + '</span></div>';
      }).join('') + '</div>' : '<p class="fine">Nothing logged yet.</p>') +
        // Members add up their log and expect it to match their points. Say up front what doesn't count toward theirs.
        (d.entries.some(function (e) { return e.team_only; }) ? '<p class="fine">Your points are everything here except the ones marked team. Those count only for your team.</p>' : '') + '</section>';
    }
    return h + '<button class="linkbtn" data-act="signout">Sign out</button><button class="linkbtn" data-act="delete">Delete my account</button>';
  }

  // ---------- sheets ----------
  function openSheet(title, html) {
    $sheet.innerHTML = '<div class="sheet-in" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><div class="sheet-head"><h2 class="ch-h2">' + esc(title) + '</h2>' +
      '<button class="x" data-act="close" aria-label="Close">×</button></div>' + html + '</div>';
    $sheet.hidden = false;
    var f = $sheet.querySelector('button, input, select, textarea'); if (f) f.focus();
  }
  function closeSheet() { $sheet.hidden = true; $sheet.innerHTML = ''; S.log = null; }

  // Everything a member can log, in one place. A category that has not opened yet still
  // shows, greyed, with the day it opens. Live flash missions are in the list too.
  function sheetLog(preCat, mission) {
    var d = S.d, opens = 'Opens ' + B.fmtDay(d.challenge.scoring_starts_on, { weekday: 'long' });
    var opts = d.categories.filter(function (c) { return c.logged_by === 'member' && c.per !== 'mission'; }).map(function (c) {
      var open = d.phase === 'live' || c.allowed_pre;
      return { key: c.key, mission: null, label: c.label, hint: open ? (c.hint || '') : opens, points: c.points, open: open };
    });
    if (d.phase === 'live') (d.flash || []).filter(function (f) { return !f.done; }).forEach(function (f) {
      opts.push({ key: 'flash', mission: f.id, label: f.title, hint: 'Flash mission. ' + (f.detail || 'Add a photo.'), points: f.points, open: true });
    });
    if (preCat === 'flash') opts = opts.filter(function (o) { return o.key === 'flash' && o.mission === mission; });
    var pickable = opts.filter(function (o) { return o.open; });
    if (!pickable.length) return openSheet('Log points', '<p class="fine">Scoring starts ' + esc(B.fmtDay(d.challenge.scoring_starts_on)) + '. Until then, bring a guest.</p>');
    var first = pickable.filter(function (o) { return o.key === preCat && (preCat !== 'flash' || o.mission === mission); })[0] || pickable[0];
    S.log = { cat: first.key, mission: first.mission, opts: opts, date: d.today, photo: null };
    drawLog();
  }
  function drawLog() {
    var L = S.log, c = cat(L.cat), d = S.d;
    var dbl = (d.weeks.filter(function (w) { return w.week_no === d.week_no; })[0] || {}).double_category === c.key;
    var fl = L.mission ? d.flash.filter(function (f) { return f.id === L.mission; })[0] : null;
    var pts = (fl ? fl.points : c.points) * (dbl ? 2 : 1);
    // Toys can be logged several at a time: one photo, a quantity (Coach Mike, Dec 2).
    var multi = c.per === 'any' && !!c.max_total;
    var left = multi ? Math.max(0, c.max_total - qtyLogged(c.key)) : 0;
    openSheet('Log points',
      '<p class="fine">Class check-ins count on their own from Wodify, usually the same day. Everything else you can earn is here.</p>' +
      (L.opts.length > 1 ? '<div class="pick">' + L.opts.map(function (x, k) {
        return '<button type="button" data-pick="' + k + '" aria-pressed="' + (x.key === L.cat && x.mission === L.mission) + '"' + (x.open ? '' : ' aria-disabled="true"') + '><b>' + esc(x.label) + '</b><small>' + esc(x.hint || '') + '</small><span class="val">+' + x.points + '</span></button>';
      }).join('') + '</div>' : '<p class="item-t">' + esc(fl ? fl.title : c.label) + '</p>') +
      '<form class="stack" data-form="log">' +
      (multi && left > 1 ? '<div class="field"><label for="lq">How many ' + (c.key === 'toy' ? 'toys' : '') + '?</label><select id="lq">' +
        Array.apply(null, Array(Math.min(10, left))).map(function (_, k) { return '<option value="' + (k + 1) + '">' + (k + 1) + ' · +' + pts * (k + 1) + '</option>'; }).join('') +
        '</select><small class="fine">' + left + ' left of ' + c.max_total + '. One photo covers them all.</small></div>' : '') +
      (c.per === 'day' ? '<fieldset class="field"><legend>When</legend><div class="choice">' +
        '<label><input type="radio" name="day" value="' + d.today + '" checked><span>Today</span></label>' +
        '<label><input type="radio" name="day" value="' + B.addDays(d.today, -1) + '"><span>Yesterday</span></label></div></fieldset>' : '') +
      (c.proof !== 'none' ? '<div class="field"><label>Photo' + (c.proof === 'link_or_photo' ? ' (or paste a link below)' : '') + '</label>' +
        '<div class="drop" id="drop">' + IC.cam + '<span>Tap to add a photo</span><input id="lf" type="file" accept="image/*" aria-label="Add a photo"></div></div>' : '') +
      (c.proof === 'link_or_photo' ? '<div class="field"><label for="ll">Link to your post</label><input id="ll" type="url" inputmode="url" placeholder="https://instagram.com/p/…"></div>' : '') +
      '<div class="field"><label for="lc">' + (c.key === 'guest' ? 'Who did you bring?' : 'Caption (optional)') + '</label><input id="lc" type="text" maxlength="200"' + (c.key === 'guest' ? ' required' : '') + '></div>' +
      '<p class="err" id="lerr" role="alert" hidden></p>' +
      '<button class="btn btn-y w100" type="submit">Log it for +' + pts + '</button>' +
      '<p class="fine">It counts right away. Keep it honest. Coaches can take back anything that doesn’t check out.' + (c.proof !== 'none' ? ' Only coaches see this photo.' : '') + '</p></form>');
  }

  function namesOf(w) {
    var n = w.parts.map(function (p) { return p.name; });
    return n.length < 2 ? n.join('') : n.length === 2 ? n.join(', then ') : n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1];
  }
  function inviteText(link, w) {
    var gw = CFG.guestWeek, on = S.d.today <= gw.to;
    if (w) {
      var n = B.daysBetween(S.d.today, w.date), when = n === 0 ? 'today' : n === 1 ? 'tomorrow' : 'on ' + B.fmtDay(w.date, { weekday: 'long' });
      return 'Come train with me at Black Iron Athletics ' + when + '. Here’s the workout: ' + namesOf(w).replace(/[.!?]+$/, '') + '. Every class has three levels, so you’ll train at yours. ' +
        (on ? 'It’s Friends & Family Week, so your class is free. The full workout and the link to book your spot are here: ' : 'The full workout, class times and the waiver are here: ') + link;
    }
    return on
      ? 'Come train with me at Black Iron Athletics this week. It’s Friends & Family Week, so your classes are free. Book your spot here: ' + link
      : 'Come train with me at Black Iron Athletics. The waiver and details are here: ' + link;
  }
  function sheetInvite(w) {
    openSheet('Invite a friend', '<p class="fine">Getting your link…</p>');
    B.rpc('my_invite').then(function (code) {
      S.d.invite_code = code;
      var link = location.origin + '/challenge/invite?c=' + code, text = inviteText(link, w);
      openSheet('Invite a friend',
        '<p class="fine">This link opens a page with your name on it, ' + (w ? 'the workout, ' : '') + 'this week’s class times and ' + (S.d.today <= CFG.guestWeek.to ? 'a button to book their first free class' : 'the waiver') + '. Send it to anyone you’d train with.</p>' +
        '<div class="field"><label for="it">Your message</label><textarea id="it" rows="4">' + esc(text) + '</textarea></div>' +
        (navigator.share ? '<button class="btn btn-y w100" data-act="share-invite">Share</button>' : '') +
        '<div class="choice"><a class="btn btn-ghost" id="sms" href="sms:?&body=' + encodeURIComponent(text) + '">Text</a>' +
        '<a class="btn btn-ghost" id="mail" href="mailto:?subject=' + encodeURIComponent('Come train with me at Black Iron') + '&body=' + encodeURIComponent(text) + '">Email</a></div>' +
        '<button class="btn btn-ghost w100" data-act="copy-invite">Copy message</button>' +
        '<a class="linkbtn" href="' + esc(link) + '" target="_blank" rel="noopener">Preview your page</a>' +
        ((cat('guest') || {}).logged_by === 'member' ? '<p class="fine">When your guest shows up, log it under Log points or tell a coach. Each guest is ' + ((cat('guest') || {}).points || 5) + ' points.</p>' : ''));
    }).catch(function (e) { openSheet('Invite a friend', '<p class="err">' + esc(B.errMsg(e)) + '</p>'); });
  }

  // ---------- add to home screen ----------
  var UA = navigator.userAgent;
  function isIOS() { return /iPhone|iPad|iPod/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
  function isAndroid() { return /Android/.test(UA); }
  function isInstalled() {
    try { return navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches; } catch (e) { return false; }
  }
  // Simple drawings of where to tap. Grey lines, with the thing to tap in Forge.
  function pic(kind) {
    var g = 'fill="none" stroke="#C7C7C7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"', y = 'fill="none" stroke="#FFD202" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';
    var t = 'font-family="Montserrat,Arial" font-size="13" fill="#C7C7C7"', ty = 'font-family="Montserrat,Arial" font-size="13" font-weight="700" fill="#FFD202"';
    var body = '';
    if (kind === 'ios-confirm') body = '<rect x="40" y="10" width="240" height="80" rx="12" ' + g + '/><text x="56" y="36" ' + t + '>Cancel</text><text x="236" y="36" ' + ty + '>Add</text>' +
      '<rect x="224" y="19" width="46" height="26" rx="8" ' + y + '/><image href="/challenge/icons/icon-180.png" x="56" y="48" width="32" height="32"/><text x="98" y="69" ' + t + '>Rally Point</text>';
    if (kind === 'and-menu') body = '<rect x="20" y="28" width="280" height="44" rx="8" ' + g + '/><text x="36" y="55" ' + t + '>blackironathletics.com</text>' +
      '<circle cx="278" cy="50" r="17" ' + y + '/><g fill="#FFD202"><circle cx="278" cy="42" r="2.4"/><circle cx="278" cy="50" r="2.4"/><circle cx="278" cy="58" r="2.4"/></g>';
    if (kind === 'and-add') body = '<rect x="70" y="6" width="210" height="88" rx="8" ' + g + '/><text x="88" y="30" ' + t + '>New tab</text>' +
      '<rect x="76" y="40" width="198" height="34" rx="6" ' + y + '/><text x="88" y="62" ' + ty + '>Add to Home screen</text><text x="88" y="88" ' + t + '>Settings</text>';
    if (kind === 'home') body = '<image href="/challenge/icons/icon-180.png" x="132" y="8" width="56" height="56" clip-path="inset(0 round 13px)"/>' +
      '<text x="160" y="84" text-anchor="middle" font-family="Montserrat,Arial" font-size="13" fill="#FFFFFF">Rally Point</text>';
    return '<svg class="hs-pic" viewBox="0 0 320 100" role="img" aria-hidden="true">' + body + '</svg>';
  }
  function sheetInstall(which) {
    var os = which || (isAndroid() ? 'android' : 'ios');
    var seg = '<div class="seg" role="group" aria-label="Phone"><button data-install="ios" aria-pressed="' + (os === 'ios') + '">iPhone</button><button data-install="android" aria-pressed="' + (os === 'android') + '">Android</button></div>';
    function step(txt, p) { return '<li><span>' + txt + (p ? pic(p) : '') + '</span></li>'; }
    function shot(n, w, h, alt) { return '<img class="hs-shot" src="/challenge/guide/home-screen-iphone-' + n + '.jpg" width="' + w + '" height="' + h + '" alt="' + alt + '" loading="lazy">'; }
    function stepShot(txt, img) { return '<li><span>' + txt + img + '</span></li>'; }
    var steps = os === 'ios'
      ? step('Open this page in <b>Safari</b>. It has to be Safari, not Instagram or the Google app.') +
        stepShot('Tap the <b>menu button</b> at the left end of the address bar. On some iPhones it’s three dots instead.', shot(1, 880, 183, 'Safari’s address bar with the menu button on its left end circled.')) +
        stepShot('Tap <b>Share</b>.', shot(2, 760, 618, 'The menu that opens, with Share circled.')) +
        stepShot('Tap <b>View More</b>, the arrow at the end of the row.', shot(3, 880, 267, 'The share options, with View More circled at the right end.')) +
        stepShot('Tap <b>Add to Home Screen</b>.', shot(4, 880, 530, 'The longer list, with Add to Home Screen circled.')) +
        step('Tap <b>Add</b> in the top corner.', 'ios-confirm')
      : step('Open this page in <b>Chrome</b>.') +
        step('Tap the <b>three dots</b> at the top right.', 'and-menu') +
        step('Tap <b>Add to Home screen</b>. On some phones it says Install app.', 'and-add') +
        step('Tap <b>Add</b>.');
    openSheet('Add to home screen',
      '<p class="fine">Put Rally Point on your home screen and it opens like any other app. It takes about 20 seconds.</p>' + seg +
      (B.inAppBrowser() ? '<p class="err" role="alert">You’re inside another app’s browser right now. Tap its menu and choose Open in Safari or Open in Chrome first.</p>' : '') +
      '<ol class="howto">' + steps + '</ol>' + pic('home') +
      '<p class="fine">The first time you open it from your home screen, it will ask you to sign in one more time. After that it remembers you.</p>');
  }
  // One nudge on the Missions tab until they add it or wave it off.
  function installCard() {
    if (isInstalled() || note('hs') === 'no' || !(isIOS() || isAndroid())) return '';
    return '<section class="card"><div class="row"><img src="/challenge/icons/icon-180.png" alt="" width="52" height="52" style="border-radius:12px;flex:none">' +
      '<div class="grow"><h2 class="ch-h2" style="margin:0">Put this on your home screen</h2><p class="fine" style="margin:4px 0 0">It opens like an app. No app store.</p></div></div>' +
      '<div class="row" style="margin-top:14px"><button class="btn btn-y grow" data-act="install">Show me how</button><button class="btn btn-ghost" data-act="install-no">Not now</button></div></section>';
  }

  // Every way to earn, with what it's worth and how often it counts.
  function howLimit(c) {
    if (c.per === 'day') return 'Once a day';
    if (c.per === 'week') return 'Once a week';
    if (c.per === 'once') return 'One time';
    if (c.per === 'mission') return 'Each flash mission';
    return c.max_total ? 'Up to ' + c.max_total : 'Every time';
  }
  function sheetHow() {
    var d = S.d, dblWeek = d.weeks.filter(function (w) { return w.double_category; });
    function rows(list) {
      return '<div class="list">' + list.map(function (c) {
        var dbl = dblWeek.filter(function (w) { return w.double_category === c.key; })[0];
        return '<div class="item"><span class="grow"><span class="item-t">' + esc(c.label) + '</span>' +
          (c.hint ? '<br><span class="item-s">' + esc(c.hint) + '</span>' : '') +
          '<br><span class="item-s">' + howLimit(c) + (dbl ? ' · Double in Week ' + dbl.week_no : '') + '</span></span>' +
          '<span class="val">+' + c.points + '</span></div>';
      }).join('') + '</div>';
    }
    var mine = d.categories.filter(function (c) { return !c.team_only && c.logged_by === 'member'; });
    var auto = d.categories.filter(function (c) { return !c.team_only && c.logged_by !== 'member'; });
    openSheet('How to earn points',
      '<p class="fine">' + (['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'][d.teams.length] || d.teams.length) + ' teams, one per coach. Every point you earn counts for you and for your team. Scoring runs ' + esc(B.fmtDay(d.challenge.scoring_starts_on)) + ' through ' + esc(B.fmtDay(d.challenge.ends_on)) + '.</p>' +
      '<h3 class="ch-h2" style="margin-top:8px">You log these</h3>' +
      '<p class="fine">Tap Log points on the Missions tab. It counts right away.</p>' + rows(mine) +
      '<h3 class="ch-h2" style="margin-top:20px">These count on their own</h3>' +
      '<p class="fine">Sign in to class like you always do. Check-ins come from Wodify on their own, usually the same day. A personal training session counts the same as a class.</p>' + rows(auto) +
      '<p class="fine">Keep it honest. Coaches can take back anything that doesn’t check out.</p>' +
      '<p class="fine">Posting your workout? Tag @blackiron_athletics and add #BlackIron2027.</p>' +
      '<p class="fine">Your rank climbs with your points: ' + d.ranks.map(function (r) { return esc(r.name) + ' ' + r.min; }).join(', ') + '.</p>' +
      '<p class="fine">Prizes along the way.</p>');
  }

  // ---------- frame tool ----------
  // The frame is Black Iron first: WE ARE BLACK IRON stacked over a dark fade. It is about belonging to the gym. No challenge or team name on it.
  var FR = { img: null, fmt: 'story' };
  var FRAME_HANDLE = '@BLACKIRON_ATHLETICS';
  function sheetFrame() {
    FR.img = null;
    openSheet('Make my post',
      '<div class="seg" role="group" aria-label="Size"><button data-fmt="story" aria-pressed="true">Story</button><button data-fmt="post" aria-pressed="false">Post</button></div>' +
      '<canvas id="fc" class="frame-prev" aria-label="Preview of your framed photo"></canvas>' +
      '<label class="btn btn-ghost w100" for="ff">Choose a photo<input id="ff" type="file" accept="image/*" style="position:absolute;width:1px;height:1px;opacity:0"></label>' +
      '<button class="btn btn-y w100" data-act="frame-save">Save image</button>' +
      '<button class="linkbtn" data-act="frame-blank">Download the blank frame</button>' +
      '<p class="fine">Post it, tag @blackiron_athletics and add #BlackIron2027. Stories keep the frame clear of Instagram’s own buttons.</p>');
    document.fonts.load('900 100px Montserrat').then(function () { return document.fonts.load('700 30px Montserrat'); }).then(drawFrame, drawFrame);
  }
  // Text drawn one letter at a time with a fixed gap. Works in every browser.
  function tracked(c, s, x, y, gap) {
    c.textAlign = 'left';
    for (var i = 0, cx = x; i < s.length; i++) { c.fillText(s[i], cx, y); cx += c.measureText(s[i]).width + gap; }
    return cx - gap - x;
  }
  function trackedWidth(c, s, gap) {
    for (var i = 0, w = 0; i < s.length; i++) w += c.measureText(s[i]).width + (i < s.length - 1 ? gap : 0);
    return w;
  }
  // Outline type the brand way: white rim, opaque black interior. Never a transparent fill.
  function outlineText(c, s, x, y, fs) {
    c.textAlign = 'left'; c.lineJoin = 'round'; c.lineWidth = Math.max(5, fs * 0.068); c.strokeStyle = '#fff'; c.strokeText(s, x, y);
    c.fillStyle = '#000'; c.fillText(s, x, y);
  }
  function drawFrame(blank) {
    var cv = document.getElementById('fc'); if (!cv) return null;
    blank = blank === true;
    var story = FR.fmt === 'story', W = 1080, H = story ? 1920 : 1350, c = cv.getContext('2d');
    // Stories keep clear of Instagram's own header and reply bar.
    var safeT = story ? 250 : 0, safeB = story ? 270 : 0, x = 72;
    cv.width = W; cv.height = H;
    c.clearRect(0, 0, W, H); c.textBaseline = 'alphabetic';
    if (!blank) {
      c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
      if (FR.img) {
        var s = Math.max(W / FR.img.width, H / FR.img.height), w = FR.img.width * s, h = FR.img.height * s;
        c.drawImage(FR.img, (W - w) / 2, (H - h) / 2, w, h);
      } else {
        c.fillStyle = '#101010'; c.fillRect(0, 0, W, H);
        c.fillStyle = '#C7C7C7'; c.font = '700 34px Montserrat, Arial'; c.textAlign = 'center';
        c.fillText('YOUR PHOTO HERE', W / 2, H * 0.3);
      }
    }
    // Dark fade so the name reads on any photo.
    var fadeH = story ? 1000 : 880, g = c.createLinearGradient(0, H - safeB - fadeH, 0, H - safeB);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,.92)');
    c.fillStyle = g; c.fillRect(0, H - safeB - fadeH, W, fadeH);
    if (safeB) { c.fillStyle = 'rgba(0,0,0,.92)'; c.fillRect(0, H - safeB, W, safeB); }

    // The statement, bottom left: WE ARE (outline), BLACK, IRON, then ATHLETICS in Forge and the handle.
    var fs = story ? 168 : 144, k = fs / 176, pitch = Math.round(148 * k), big = '900 ' + fs + 'px Montserrat, Arial';
    var yb = H - safeB - 78, ya = yb - 62, y3 = ya - Math.round(78 * k), y2 = y3 - pitch, y1 = y2 - pitch;
    c.fillStyle = '#C7C7C7'; c.font = '700 24px Montserrat, Arial'; tracked(c, FRAME_HANDLE, x + 4, yb, 4);
    c.font = big; var wB = c.measureText('BLACK').width;
    c.fillStyle = '#FFD202'; c.font = '700 44px Montserrat, Arial';
    var letters = 'ATHLETICS', lw = trackedWidth(c, letters, 0);
    tracked(c, letters, x + 6, ya, (wB - 12 - lw) / (letters.length - 1));
    c.font = big; c.fillStyle = '#fff'; c.textAlign = 'left';
    c.fillText('IRON', x, y3); c.fillText('BLACK', x, y2);
    outlineText(c, 'WE ARE', x, y1, fs);
    return cv;
  }
  function saveCanvas(cv, name, type) {
    cv.toBlob(function (blob) {
      var file = new File([blob], name, { type: type });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file] }).catch(function () {});
      } else {
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
      }
    }, type, 0.92);
  }

  // ---------- routing ----------
  function render() {
    if (!S.session) return S.otpEmail ? viewOtp() : viewSignIn();
    if (!S.d) { $app.innerHTML = '<div class="ch-load">Loading…</div>'; return; }
    if (!setupDone()) return viewSetup();
    if (!me().verified) return viewPending();
    if (!S.d.membership) { $app.innerHTML = '<div class="ch-load">Finding your team…</div>'; return; }
    if (!S.d.membership.revealed) return viewReveal();
    viewHome();
  }
  var loading = false;
  function load() {
    if (loading) return Promise.resolve();
    loading = true;
    return B.rpc('bootstrap').then(function (d) {
      S.d = d; S.board = null;
      if (setupDone() && d.me.verified && !d.membership) {
        return B.rpc('join_challenge').then(function () { return B.rpc('bootstrap'); }).then(function (d2) { S.d = d2; });
      }
    }).then(function () { loading = false; render(); loadWod(); }, function (e) {
      loading = false;
      $app.innerHTML = '<main class="ch-main no-nav"><p class="err" role="alert">' + esc(B.errMsg(e)) + '</p><button class="btn btn-ghost w100" data-act="reload">Try again</button><button class="linkbtn" data-act="signout">Sign out</button></main>';
    });
  }

  // ---------- events ----------
  document.addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-act],[data-tab],[data-board],[data-pick],[data-fmt]');
    if (!el) { if (ev.target === $sheet) closeSheet(); return; }
    if (el.dataset.tab) {
      S.tab = el.dataset.tab;
      // Spots change through the day, so refresh the schedule when it is more than a minute old.
      if (S.tab === 'schedule' && S.sched && Date.now() - S.schedAt > 60000) loadSched(true);
      render(); window.scrollTo(0, 0); return;
    }
    if (el.dataset.board) { S.boardMode = el.dataset.board; render(); return; }
    if (el.dataset.pick) { var po = S.log.opts[+el.dataset.pick]; if (!po || !po.open) return; S.log.cat = po.key; S.log.mission = po.mission; S.log.photo = null; drawLog(); return; }
    if (el.dataset.fmt) {
      FR.fmt = el.dataset.fmt;
      $sheet.querySelectorAll('[data-fmt]').forEach(function (b) { b.setAttribute('aria-pressed', String(b === el)); });
      drawFrame(); return;
    }
    var act = el.dataset.act;
    if (act === 'close') return closeSheet();
    if (act === 'signout') return sb.auth.signOut();
    if (act === 'reload') return load();
    if (act === 'otp-back') { S.otpEmail = null; S.signErr = null; note('otp', null); return render(); }
    if (act === 'coach-next') { S.coachStep = (S.coachStep || 0) + 1; return render(); }
    if (act === 'guide-skip') { S.coachStep = 99; return render(); }
    if (act === 'member-guide') return sheetMemberGuide();
    if (act === 'coach-guide') return sheetCoachGuide();
    if (act === 'revealed') { S.d.membership.revealed = true; render(); return B.rpc('mark_revealed').catch(function () {}); }
    if (act === 'log') return sheetLog(el.dataset.cat, el.dataset.mission ? +el.dataset.mission : null);
    if (act === 'invite') return sheetInvite();
    if (act === 'wod-day') { S.wodDay = +el.dataset.i; return render(); }
    if (act === 'sched-day') { S.schedDay = el.dataset.d; return render(); }
    if (act === 'sched-reload') { S.sched = null; return render(); }
    if (act === 'res-go') return doReserve(el.dataset.id, 'reserve');
    if (act === 'res-cancel') {
      var rc = classById(el.dataset.id);
      if (!rc) return;
      return openSheet('Cancel your spot',
        '<p class="fine">' + esc(rc.program) + ', ' + esc(classWhen(rc)) + '. Your spot opens up for someone else.</p>' +
        '<button class="btn btn-y w100" data-act="res-cancel-yes" data-id="' + rc.id + '">Cancel my spot</button>' +
        '<button class="btn btn-ghost w100" data-act="close">Keep it</button>');
    }
    if (act === 'res-cancel-yes') return doReserve(el.dataset.id, 'cancel');
    if (act === 'share-wod') {
      var wl = (S.wod || []).filter(function (w) { return w.parts && w.parts.length && w.date >= S.d.today; });
      return sheetInvite(wl[+el.dataset.i] || null);
    }
    if (act === 'how') return sheetHow();
    if (act === 'see-points') {
      S.tab = 'me'; render();
      var pts = document.getElementById('pts'); if (pts) pts.scrollIntoView({ block: 'start' });
      return;
    }
    if (act === 'install') return sheetInstall();
    if (act === 'install-no') { note('hs', 'no'); return render(); }
    if (act === 'frame') return sheetFrame();
    if (act === 'edit') return openSheet('Edit profile', profileForm(false));
    if (act === 'share-invite') return navigator.share({ text: document.getElementById('it').value }).catch(function () {});
    if (act === 'copy-invite') return navigator.clipboard.writeText(document.getElementById('it').value).then(function () { B.toast('Copied.'); }, function () { B.toast('Couldn’t copy. Press and hold the message instead.'); });
    if (act === 'frame-save') { if (!FR.img) return B.toast('Choose a photo first.'); return saveCanvas(drawFrame(), 'black-iron-' + FR.fmt + '.jpg', 'image/jpeg'); }
    if (act === 'frame-blank') { var cv = drawFrame(true); saveCanvas(cv, 'black-iron-frame-' + FR.fmt + '.png', 'image/png'); return drawFrame(); }
    if (act === 'delete') return openSheet('Delete my account', '<p class="fine">This removes your profile, your photo and your points from Rally Point. It can’t be undone. Your gym membership isn’t affected.</p><button class="btn btn-ghost w100" data-act="delete-yes">Delete everything</button><button class="btn btn-y w100" data-act="close">Keep my account</button>');
    if (act === 'delete-yes') return deleteAccount();
  });

  document.addEventListener('input', function (ev) {
    var t = ev.target;
    if (t.id === 'it') {
      var s = document.getElementById('sms'), m = document.getElementById('mail');
      if (s) s.href = 'sms:?&body=' + encodeURIComponent(t.value);
      if (m) m.href = 'mailto:?subject=' + encodeURIComponent('Come train with me at Black Iron') + '&body=' + encodeURIComponent(t.value);
    }
  });

  document.addEventListener('change', function (ev) {
    var t = ev.target, f = t.files && t.files[0];
    if (!f) return;
    if (t.id === 'pf') {
      S.pendingAvatar = f;
      var n = document.getElementById('pfn'); if (n) n.textContent = 'Photo ready: ' + f.name + '. It uploads when you save.';
    } else if (t.id === 'lf') {
      S.log.photo = f;
      var d = document.getElementById('drop'), url = URL.createObjectURL(f);
      d.querySelector('span').textContent = 'Photo added. Tap to change.';
      var old = d.querySelector('img'); if (old) old.remove();
      var img = new Image(); img.src = url; img.alt = ''; d.insertBefore(img, d.firstChild);
    } else if (t.id === 'ff') {
      B.loadBitmap(f).then(function (img) { FR.img = img; drawFrame(); }).catch(function (e) { B.toast(B.errMsg(e)); });
    }
  });

  document.addEventListener('submit', function (ev) {
    var form = ev.target, kind = form.dataset.form;
    if (!kind) return;
    ev.preventDefault();
    var btn = form.querySelector('button[type=submit]');
    function busy(on, label) { if (btn) { btn.disabled = on; if (label) btn.textContent = label; } }

    if (kind === 'email') {
      var email = document.getElementById('em').value.trim().toLowerCase();
      busy(true, 'Sending…');
      sb.auth.signInWithOtp({ email: email, options: { shouldCreateUser: true, emailRedirectTo: location.origin + '/challenge' } }).then(function (r) {
        if (r.error) { S.signErr = B.errMsg(r.error); return render(); }
        S.otpEmail = email; S.signErr = null; note('otp', JSON.stringify({ e: email, t: Date.now() })); render();
      });
    } else if (kind === 'otp') {
      busy(true, 'Checking…');
      sb.auth.verifyOtp({ email: S.otpEmail, token: document.getElementById('code').value.trim(), type: 'email' }).then(function (r) {
        if (r.error) { S.signErr = 'That code didn’t work. Check it, or go back and send a new one.'; render(); }
        else { S.otpEmail = null; S.signErr = null; note('otp', null); }
      });
    } else if (kind === 'profile') {
      var err = document.getElementById('perr'), tv = form.querySelector('input[name=tv]:checked'), adult = document.getElementById('adult');
      var name = document.getElementById('dn').value.trim();
      function fail(m) { err.textContent = m; err.hidden = false; busy(false, adult ? 'Find my team' : 'Save'); }
      if (!name) return fail('Add the name you want on the board.');
      if (!tv) return fail('Choose yes or no for the gym TV.');
      if (adult && !adult.checked) return fail('Rally Point is for members 18 and older.');
      busy(true, 'Saving…');
      var up = S.pendingAvatar
        ? B.resizeImage(S.pendingAvatar, { max: 640, square: true }).then(function (b) { return B.upload('avatars', S.session.user.id, b); })
        : Promise.resolve(null);
      up.then(function (path) {
        var patch = { display_name: name, why_i_train: document.getElementById('why').value.trim() || null, usual_class: document.getElementById('uc').value || null, show_on_tv: tv.value === 'yes' };
        if (adult) patch.adult_confirmed = true;
        if (path) patch.photo_path = path;
        return sb.from('profiles').update(patch).eq('id', S.session.user.id).then(function (r) { if (r.error) throw r.error; });
      }).then(function () { S.pendingAvatar = null; closeSheet(); return load(); }).catch(function (e) { fail(B.errMsg(e)); });
    } else if (kind === 'log') {
      var L = S.log, c = cat(L.cat), lerr = document.getElementById('lerr');
      var link = (document.getElementById('ll') || {}).value || null, day = form.querySelector('input[name=day]:checked');
      function lfail(m) { lerr.textContent = m; lerr.hidden = false; busy(false, 'Submit'); }
      if (c.proof === 'photo' && !L.photo) return lfail('Add a photo.');
      if (c.proof === 'link_or_photo' && !L.photo && !link) return lfail('Add a photo or paste the link to your post.');
      busy(true, 'Sending…');
      var upl = L.photo ? B.resizeImage(L.photo, { max: 1600 }).then(function (b) { return B.upload('proof', S.session.user.id, b); }) : Promise.resolve(null);
      upl.then(function (path) {
        return B.rpc('submit_entry', { p_category: L.cat, p_date: day ? day.value : S.d.today, p_photo: path, p_link: link ? link.trim() : null, p_caption: document.getElementById('lc').value, p_mission: L.mission, p_qty: +((document.getElementById('lq') || {}).value || 1) });
      }).then(function (r) { closeSheet(); B.toast('Logged. +' + r.points + '.'); return load(); }).catch(function (e) { lfail(B.errMsg(e)); });
    }
  });

  function deleteAccount() {
    var uid = S.session.user.id;
    function wipe(bucket) {
      return sb.storage.from(bucket).list(uid, { limit: 1000 }).then(function (r) {
        var names = (r.data || []).map(function (o) { return uid + '/' + o.name; });
        return names.length ? sb.storage.from(bucket).remove(names) : null;
      }).catch(function () {});
    }
    Promise.all([wipe('avatars'), wipe('proof')]).then(function () { return B.rpc('delete_my_account'); })
      .then(function () { closeSheet(); return sb.auth.signOut(); })
      .catch(function (e) { B.toast(B.errMsg(e)); });
  }

  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !$sheet.hidden) closeSheet(); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && S.session && S.d && $sheet.hidden) load(); });

  sb.auth.onAuthStateChange(function (event, session) {
    var had = S.session && S.session.user.id, has = session && session.user.id;
    S.session = session;
    if (!session) { S.d = null; S.board = null; S.mine = null; S.tab = 'missions'; closeSheet(); return render(); }
    if (had !== has || !S.d) { render(); setTimeout(load, 0); }
  });
})();
