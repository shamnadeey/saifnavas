(function () {
  if (window.__snDefInit) return; window.__snDefInit = 1;
  var LOGO = '__DEF_LOGO__', S = { state: 'idle', first: true }, lc = null, tc = null, passed = false;
  var css = `
#cmdb{display:none!important}
@keyframes sdslide{0%{left:-35%}100%{left:100%}}
@keyframes sdpulse{0%{box-shadow:0 0 0 0 rgba(15,108,189,.45)}100%{box-shadow:0 0 0 12px rgba(15,108,189,0)}}
@keyframes sdlive{0%{box-shadow:0 0 0 0 rgba(16,124,16,.55)}100%{box-shadow:0 0 0 6px rgba(16,124,16,0)}}
@keyframes sdpop{0%{opacity:0;transform:translateY(14px)}100%{opacity:1;transform:none}}
.sd-lg{position:relative;flex:none;display:inline-block}.sd-lg img{display:block;width:100%;height:100%}
.sd-ring{position:absolute;inset:-5px;border-radius:50%;border:2px solid transparent;pointer-events:none}
.sd-bar{position:absolute;left:0;right:0;bottom:0;height:3px;background:#e6f0fb;display:none}.sd-bar u{position:absolute;top:0;bottom:0;width:35%;background:#0f6cbd;border-radius:3px;animation:sdslide 1.3s ease-in-out infinite}
.scanning .sd-bar{display:block}.scanning .sd-ring{border-color:#0f6cbd;animation:sdpulse 1.2s ease-out infinite}
.sd-live{flex:none;display:inline-flex;align-items:center;gap:5px;font-size:9.5px;font-weight:700;letter-spacing:.05em;line-height:1;border-radius:999px;padding:3px 7px;background:#eef1f4;color:#59636e}
.sd-live i{width:6px;height:6px;border-radius:50%;background:#8a8f98;display:inline-block}.sd-live em{font-style:normal}
.scanning .sd-live{background:#e6f0fb;color:#0f6cbd}.scanning .sd-live i{background:#0f6cbd}
.clean .sd-live{background:#e7f5e7;color:#107c10}.clean .sd-live i{background:#107c10;animation:sdlive 1.6s ease-out infinite}
.threat .sd-live{background:#fde7e9;color:#d13438}.threat .sd-live i{background:#d13438}
.error .sd-live,.unavailable .sd-live{background:#fff4ce;color:#8a6d00}.error .sd-live i,.unavailable .sd-live i{background:#c19c00}
.sd-link{display:inline-block;margin-top:10px;color:#0f6cbd;font-size:12.5px;font-weight:700;cursor:pointer;text-decoration:underline}
/* login: scan card shown instead of the sign-in form */
.sdc{font-family:"Segoe UI",system-ui,sans-serif;color:#1b1b1b;text-align:center;background:#fff;border:1px solid #d0d7de;border-radius:16px;padding:34px 26px 30px;margin:26px 0 10px;box-shadow:0 6px 24px rgba(15,35,70,.08);position:relative;overflow:hidden;animation:sdpop .4s ease both}
.sdc.clean,.sdc.scanning{border-color:#cfe0f3}.sdc.threat{border-color:#d13438;background:#fff5f5}.sdc.error,.sdc.unavailable{border-color:#c19c00;background:#fffdf3}
.sdc .sd-lg{width:64px;height:64px;margin:0 auto 14px}.sdc .sd-h{display:block;font-size:19px;font-weight:700;margin-bottom:6px}.sdc .sd-p{font-size:13.5px;line-height:1.5;color:#46505a}.sdc .sd-s{margin-top:10px;font-size:12px;color:#0f6cbd;font-weight:600;min-height:16px}
/* dashboard top bar */
.sdt{position:relative;flex:0 1 auto;min-width:0;margin-left:10px;align-self:center;font-family:"Segoe UI",system-ui,sans-serif}
.sdt .sd-pill{position:relative;overflow:hidden;display:flex;align-items:center;gap:10px;height:40px;box-sizing:border-box;padding:0 14px 0 8px;background:#fff;border:1px solid #d9dee5;border-radius:999px;cursor:pointer;max-width:100%}
.sdt .sd-pill.clean{border-color:#bfe0bf}.sdt .sd-pill.threat{border-color:#d13438;background:#fff5f5}.sdt .sd-pill.error,.sdt .sd-pill.unavailable{border-color:#e0c25a;background:#fffdf3}
.sdt .sd-lg{width:26px;height:26px}.sdt .sd-t{min-width:0;display:flex;flex-direction:column;justify-content:center;line-height:1.25}
.sdt .sd-hr{display:flex;align-items:center;gap:8px}.sdt .sd-h{font-size:12.5px;font-weight:700;color:#1b1b1b;white-space:nowrap}
.sdt .sd-p{font-size:11px;color:#59636e;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sd-panel{display:none;position:absolute;left:0;top:48px;width:340px;z-index:50;background:#fff;border:1px solid #d0d7de;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.22);padding:12px 14px;font-size:12px;color:#1b1b1b}.sdt.open .sd-panel{display:block}
.sd-panel h4{margin:0 0 8px;font-size:13px}.sd-row{display:flex;justify-content:space-between;gap:10px;padding:3px 0;border-bottom:1px solid #eef1f4}.sd-row span:first-child{color:#59636e}.sd-row span:last-child{font-weight:600;text-align:right}
.sd-btn{margin-top:10px;width:100%;padding:7px;border:0;border-radius:8px;background:#0f6cbd;color:#fff;font:600 12px "Segoe UI",sans-serif;cursor:pointer}.sd-btn:disabled{background:#9db8d1;cursor:default}.sd-note{margin-top:8px;color:#6b7580;font-size:10.5px}
#sn-def-veil{position:fixed;inset:0;z-index:2147483600;background:rgba(255,255,255,.97);display:flex;align-items:center;justify-content:center;font-family:"Segoe UI",system-ui,sans-serif;text-align:center;color:#1b1b1b}
#sn-def-veil .vb{max-width:440px;padding:24px}#sn-def-veil .sd-lg{margin:0 auto 12px;width:64px;height:64px}#sn-def-veil b{display:block;font-size:19px;margin-bottom:6px}#sn-def-veil div.vp{color:#46505a;font-size:13.5px;line-height:1.5}
@media print{.sdc,.sdt,#sn-def-veil{display:none}}`;
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  window.cmdOpen = function () {}; // the tab search box is removed
  var $ = function (s, r) { return (r || document).querySelector(s) };
  var LG = '<span class="sd-lg"><img alt="" src="' + LOGO + '"><i class="sd-ring"></i></span>';
  function fT(t) { return t ? new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '\u2014' }
  function fD(t) { return t ? new Date(t).toLocaleDateString([], { day: 'numeric', month: 'short' }) : '\u2014' }
  // why sign-in is blocked ('' = allowed): scan = start-up check running, threat, nodef = Defender missing/not working, rtpoff = real-time protection turned off
  function policy() {
    var s = S.state;
    if (s === 'threat') return 'threat';
    if ((s === 'idle' || s === 'scanning') && S.first !== false) return 'scan';
    if (s === 'unavailable' || s === 'error') return 'nodef';
    if (S.rtp === false) return 'rtpoff';
    return '';
  }
  function blocked() { return policy() !== '' }
  function cls() { return S.state === 'idle' ? 'scanning' : (S.state === 'clean' && S.rtp === false) ? 'error' : S.state }
  function txt() {
    var p = policy(), st = S.state;
    if (st === 'idle' || st === 'scanning') { var sec = S.start ? Math.max(0, Math.round((Date.now() - S.start) / 1000)) : 0; return { h: 'Microsoft Defender is scanning', body: 'This software is protected by Microsoft Defender. Sign-in opens as soon as the scan is complete.', small: 'Checking the app\u2019s files\u2026 ' + sec + ' s', top2: 'Scanning this app\u2026 ' + sec + ' s', live: 'SCANNING' } }
    if (st === 'threat') return { h: 'Threat detected \u2014 sign-in blocked', body: 'Microsoft Defender found a threat in this app. Close the app and contact the administrator.', small: '', top2: 'Threat detected \u2014 contact the administrator', live: 'ALERT' };
    if (st === 'unavailable' || st === 'error') return { h: 'Microsoft Defender is not available', body: 'Microsoft Defender is turned off, removed or not working on this PC, so you can\u2019t use this software. Turn Microsoft Defender on in Windows Security, then press Check again.', small: '', top2: 'Turn on Microsoft Defender to keep using this software', live: 'OFF' };
    if (S.rtp === false) return { h: 'Turn on real-time protection', body: 'Microsoft Defender real-time protection is turned off, so you can\u2019t use this software. Turn it on in Windows Security \u203a Virus & threat protection \u203a Manage settings \u203a Real-time protection, then press Check again.', small: '', top2: 'Real-time protection is OFF \u2014 turn it on', live: 'RT OFF' };
    return { h: 'Protected by Microsoft Defender', body: '', small: '', top2: 'This software is protected' + (S.rtp ? ' \u00b7 Real-time protection ON' : ''), live: 'LIVE' };
  }
  function recheck() { if (window.desktopDefender) window.desktopDefender.recheck() }
  function mkLogin() {
    var e = document.createElement('div');
    e.innerHTML = LG + '<span class="sd-h"></span><div class="sd-p"></div><div class="sd-s"></div><span class="sd-link" role="button" style="display:none">Check again</span><div class="sd-bar"><u></u></div>';
    e.querySelector('.sd-link').onclick = recheck; return e;
  }
  function mkTop() {
    var e = document.createElement('div'); e.className = 'sdt';
    e.innerHTML = '<div class="sd-pill">' + LG + '<div class="sd-t"><div class="sd-hr"><b class="sd-h">Microsoft Defender</b><span class="sd-live"><i></i><em></em></span></div><div class="sd-p"></div></div><div class="sd-bar"><u></u></div></div>'
      + '<div class="sd-panel"><h4></h4>'
      + ['Status:s', 'Last scan:t', 'Scanned:w', 'Real-time protection:r', 'Virus definitions:g', 'Defender version:v', 'Scans since app opened:n', 'Next automatic scan:x'].map(function (r) { var a = r.split(':'); return '<div class="sd-row"><span>' + a[0] + '</span><span data-k="' + a[1] + '"></span></div>' }).join('')
      + '<button class="sd-btn">Scan now</button><div class="sd-note">The scan is done by the Microsoft Defender already installed on this PC. This app is not made, certified or endorsed by Microsoft.</div></div>';
    e.querySelector('.sd-pill').onclick = function () { e.classList.toggle('open') };
    e.querySelector('.sd-btn').onclick = function () { if (window.desktopDefender) window.desktopDefender.scan() };
    return e;
  }
  function set(root, sel, v) { var n = $(sel, root); if (n && n.textContent !== v) n.textContent = v }
  function paint() {
    var t = txt(), c = cls(), p = policy(), lnk = (p === 'nodef' || p === 'rtpoff') ? 'inline-block' : 'none';
    if (lc) { lc.className = 'sdc ' + c; set(lc, '.sd-h', t.h); set(lc, '.sd-p', t.body); set(lc, '.sd-s', t.small); $('.sd-link', lc).style.display = lnk }
    if (tc) {
      tc.className = 'sdt' + (tc.classList.contains('open') ? ' open' : ''); $('.sd-pill', tc).className = 'sd-pill ' + c;
      set(tc, '.sd-p', t.top2); set(tc, '.sd-live em', t.live); set(tc, 'h4', t.live === 'LIVE' ? 'This software is protected by Microsoft Defender' : 'Microsoft Defender protection');
      var K = { s: t.live === 'LIVE' ? 'Protected \u2014 no threats found' : t.h, t: S.at ? fT(S.at) + (S.ms ? ' (' + Math.round(S.ms / 1000) + ' s)' : '') : '\u2014', w: S.target || '\u2014', r: S.rtp === true ? 'On' : S.rtp === false ? 'Off' : 'Unknown', g: S.sig ? fD(S.sig) + ' ' + fT(S.sig) : '\u2014', v: S.ver || '\u2014', n: String(S.n || 0), x: S.next ? fD(S.next) + ' ' + fT(S.next) : '\u2014' };
      for (var k in K) set(tc, '[data-k="' + k + '"]', K[k]);
      $('.sd-btn', tc).disabled = S.state === 'scanning' || S.state === 'idle';
    }
  }
  // sign-in form: hidden while blocked, pops up when the check passes
  function lock(on, lbox) {
    if (!lbox) return;
    var l = Array.prototype.slice.call(lbox.querySelectorAll('.f, button')), fg = $('#lfg'); if (fg && fg.parentNode) l.push(fg.parentNode);
    l.forEach(function (e) {
      if (!!e.inert === on && e.style.display === (on ? 'none' : '')) return;
      e.inert = on; e.style.display = on ? 'none' : '';
      if (!on) { e.style.animation = 'sdpop .45s ease both'; setTimeout(function () { e.style.animation = '' }, 700) }
    });
  }
  function veil(on) {
    var v = document.getElementById('sn-def-veil');
    if (!on) { if (v) v.remove(); return }
    if (!v) { v = document.createElement('div'); v.id = 'sn-def-veil'; v.innerHTML = '<div class="vb">' + LG + '<b class="vh"></b><div class="vp"></div><span class="sd-link" style="display:none">Check again</span></div>'; document.body.appendChild(v); v.querySelector('.sd-link').onclick = recheck }
    v.className = cls(); var t = txt(), p = policy(); set(v, '.vh', t.h); set(v, '.vp', p === 'scan' ? 'This software is protected by Microsoft Defender. Please wait a few seconds\u2026' : t.body); $('.sd-link', v).style.display = (p === 'nodef' || p === 'rtpoff') ? 'inline-block' : 'none';
  }
  function wrap() { var o = window.signin; if (typeof o === 'function' && !o.__sn) { var w = function () { if (blocked()) return; return o.apply(this, arguments) }; w.__sn = 1; window.signin = w } }
  function mount() {
    wrap();
    if (!blocked()) passed = true;
    var lbox = $('#login .lbox'), loginOn = !!(lbox && lbox.offsetParent !== null), need = loginOn && blocked();
    if (need && (!lc || !lc.isConnected)) { lc = mkLogin(); var sub = $('.sub', lbox); lbox.insertBefore(lc, sub ? sub.nextSibling : lbox.firstChild) }
    if (!need && lc) { lc.remove(); lc = null }
    var app = $('#app'), appOn = !!(app && !app.classList.contains('hide')), tl = $('#app .tbar .tl');
    if (appOn && tl && (!tc || !tc.isConnected)) { tc = mkTop(); tl.appendChild(tc) }
    if (!appOn && tc) { tc.remove(); tc = null }
    lock(need, lbox); veil(appOn && (S.state === 'threat' || (blocked() && !passed))); paint();
  }
  document.addEventListener('mousedown', function (e) { if (tc && !tc.contains(e.target)) tc.classList.remove('open') });
  window.__snDef = function (d) { S = d || S; if (!S.state) S.state = 'idle'; mount() };
  setInterval(mount, 500); mount();
})();
