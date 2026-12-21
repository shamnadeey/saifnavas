(function () {
  if (window.__snDefInit) return; window.__snDefInit = 1;
  var STRICT = false; // false: if Microsoft Defender is missing on a PC, sign-in still opens (with a notice). true: sign-in stays blocked there too.
  var LOGO = '__DEF_LOGO__', S = { state: 'idle', first: true }, lc = null, tc = null;
  var css = `
#cmdb{display:none!important}
.sd-card{position:relative;overflow:hidden;display:flex;align-items:center;gap:12px;background:#fff;border:1px solid #d0d7de;border-left:4px solid #8a8f98;border-radius:12px;font-family:"Segoe UI",system-ui,sans-serif;color:#1b1b1b;text-align:left}
.sdc{padding:12px 14px;margin:14px 0 8px;box-shadow:0 2px 10px rgba(0,0,0,.06)}
.sdt{flex:1 1 auto;max-width:620px;min-width:0;margin-left:10px;display:block;position:relative;overflow:visible;padding:0;border:0;background:none}
.sdt .sd-pill{position:relative;overflow:hidden;display:flex;align-items:center;gap:11px;background:#fff;border:1px solid #d0d7de;border-left:4px solid #8a8f98;border-radius:14px;padding:7px 14px 7px 10px;height:50px;cursor:pointer;box-sizing:border-box}
.sd-lg{position:relative;width:34px;height:34px;flex:none}.sd-lg img{width:34px;height:34px;display:block}
.sd-ring{position:absolute;inset:-4px;border-radius:50%;border:2px solid transparent;pointer-events:none}
.sd-t{min-width:0;flex:1}.sd-hr{display:flex;align-items:center;gap:8px}
.sd-h{font-size:13.5px;font-weight:700;white-space:nowrap}.sd-p{font-size:11.5px;color:#59636e;line-height:1.4;margin-top:1px}
.sdt .sd-p{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sd-chip,.sd-live{font-size:10px;font-weight:700;letter-spacing:.04em;border-radius:20px;padding:2px 8px;background:#eef1f4;color:#59636e;display:inline-flex;align-items:center;gap:5px;white-space:nowrap}
.sd-live i{width:7px;height:7px;border-radius:50%;background:#8a8f98;display:inline-block}
.sd-bar{position:absolute;left:0;right:0;bottom:0;height:3px;background:#e6f0fb;display:none}.sd-bar u{position:absolute;top:0;bottom:0;width:35%;background:#0f6cbd;border-radius:3px;animation:sdslide 1.3s ease-in-out infinite}
@keyframes sdslide{0%{left:-35%}100%{left:100%}}@keyframes sdpulse{0%{box-shadow:0 0 0 0 rgba(15,108,189,.5)}100%{box-shadow:0 0 0 10px rgba(15,108,189,0)}}@keyframes sdlive{0%{box-shadow:0 0 0 0 rgba(16,124,16,.6)}100%{box-shadow:0 0 0 7px rgba(16,124,16,0)}}
.scanning{border-left-color:#0f6cbd!important}.scanning .sd-bar{display:block}.scanning .sd-ring{border-color:#0f6cbd;animation:sdpulse 1.2s ease-out infinite}.scanning .sd-chip,.scanning .sd-live{background:#e6f0fb;color:#0f6cbd}.scanning .sd-live i{background:#0f6cbd}
.clean{border-left-color:#107c10!important}.clean .sd-chip,.clean .sd-live{background:#e7f5e7;color:#107c10}.clean .sd-live i{background:#107c10;animation:sdlive 1.6s ease-out infinite}
.threat{border-left-color:#d13438!important;background:#fff5f5!important}.threat .sd-chip,.threat .sd-live{background:#fde7e9;color:#d13438}.threat .sd-live i{background:#d13438}
.error,.unavailable{border-left-color:#c19c00!important}.error .sd-chip,.unavailable .sd-chip,.error .sd-live,.unavailable .sd-live{background:#fff4ce;color:#8a6d00}
.sd-panel{display:none;position:absolute;left:0;top:58px;width:330px;z-index:50;background:#fff;border:1px solid #d0d7de;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.22);padding:12px 14px;font-size:12px}.sdt.open .sd-panel{display:block}
.sd-panel h4{margin:0 0 8px;font-size:13px}.sd-row{display:flex;justify-content:space-between;gap:10px;padding:3px 0;border-bottom:1px solid #eef1f4}.sd-row span:first-child{color:#59636e}.sd-row span:last-child{font-weight:600;text-align:right}
.sd-btn{margin-top:10px;width:100%;padding:7px;border:0;border-radius:8px;background:#0f6cbd;color:#fff;font:600 12px "Segoe UI",sans-serif;cursor:pointer}.sd-btn:disabled{background:#9db8d1;cursor:default}.sd-note{margin-top:8px;color:#6b7580;font-size:10.5px}
#sn-def-veil{position:fixed;inset:0;z-index:2147483600;background:rgba(255,255,255,.97);display:flex;align-items:center;justify-content:center;font-family:"Segoe UI",system-ui,sans-serif;text-align:center;color:#1b1b1b}
#sn-def-veil .vb{max-width:420px;padding:24px}#sn-def-veil .sd-lg{margin:0 auto 12px;width:64px;height:64px}#sn-def-veil .sd-lg img{width:64px;height:64px}#sn-def-veil b{display:block;font-size:18px;margin-bottom:6px}#sn-def-veil div.vp{color:#59636e;font-size:13px}
@media print{.sd-card,#sn-def-veil{display:none}}`;
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  window.cmdOpen = function () {}; // the tab search box is removed
  var $ = function (s, r) { return (r || document).querySelector(s) };
  var LG = '<span class="sd-lg"><img alt="" src="' + LOGO + '"><i class="sd-ring"></i></span>';
  function fT(t) { return t ? new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '\u2014' }
  function fD(t) { return t ? new Date(t).toLocaleDateString([], { day: 'numeric', month: 'short' }) : '\u2014' }
  function ago(t) { if (!t) return '\u2014'; var s = Math.max(0, Math.round((Date.now() - t) / 1000)); return s < 60 ? s + ' s ago' : Math.round(s / 60) + ' min ago' }
  function blocked() {
    var s = S.state;
    if (s === 'threat') return true;
    if (s === 'idle' || s === 'scanning') return S.first !== false; // only the check at app start blocks sign-in
    if (s === 'unavailable' || s === 'error') return STRICT;
    return false;
  }
  function cls() { return S.state === 'idle' ? 'scanning' : S.state }
  function txt() {
    var st = S.state, rt = S.rtp === false ? 'Real-time protection is OFF' : S.rtp ? 'Real-time protection ON' : 'Real-time protection \u2014';
    if (st === 'idle' || st === 'scanning') { var sec = S.start ? Math.max(0, Math.round((Date.now() - S.start) / 1000)) : 0; return { h: 'Microsoft Defender is checking this app', top: 'Microsoft Defender is scanning\u2026', sub: 'Checking the app\u2019s files\u2026 ' + sec + ' s', body: 'Sign-in opens as soon as this check finishes. It only takes a few seconds.', chip: 'SCANNING', live: 'SCANNING' } }
    if (st === 'clean') return { h: 'Protected by Microsoft Defender', top: 'Protected by Microsoft Defender', sub: rt + ' \u00b7 Last scan ' + fT(S.at) + ' \u00b7 Definitions ' + fD(S.sig) + ' \u00b7 Checked ' + ago(S.chk), body: 'This software is protected by Microsoft Defender. It checks this app every time it opens and keeps watching this PC in real time, so threats are caught early. Last scan ' + fT(S.at) + ' \u00b7 no threats found.' + (S.rtp === false ? ' Note: real-time protection is OFF on this PC.' : ''), chip: 'SAFE TO SIGN IN', live: S.rtp === false ? 'RT OFF' : 'LIVE' };
    if (st === 'threat') return { h: 'Threat detected \u2014 sign-in blocked', top: 'Threat detected by Microsoft Defender', sub: 'Close the app and contact the administrator', body: 'Microsoft Defender found a threat in this app. Sign-in is blocked. Close the app and contact the administrator.', chip: 'BLOCKED', live: 'ALERT' };
    return { h: 'Microsoft Defender could not check this PC', top: 'Microsoft Defender not available', sub: 'This PC could not scan the app \u2014 tell the administrator', body: (STRICT ? 'Sign-in is blocked until Microsoft Defender can check this app. Contact the administrator.' : 'You can sign in, but please tell the administrator that this PC could not run the Defender check.'), chip: STRICT ? 'BLOCKED' : 'NOT CHECKED', live: 'NOT CHECKED' };
  }
  function mkLogin() {
    var e = document.createElement('div'); e.className = 'sd-card sdc';
    e.innerHTML = LG + '<div class="sd-t"><div class="sd-hr"><b class="sd-h"></b><span class="sd-chip"></span></div><div class="sd-p"></div></div><div class="sd-bar"><u></u></div>'; return e;
  }
  function mkTop() {
    var e = document.createElement('div'); e.className = 'sd-card sdt';
    e.innerHTML = '<div class="sd-pill">' + LG + '<div class="sd-t"><div class="sd-hr"><b class="sd-h"></b><span class="sd-live"><i></i><em></em></span></div><div class="sd-p"></div></div><div class="sd-bar"><u></u></div></div>'
      + '<div class="sd-panel"><h4>Microsoft Defender protection</h4>'
      + ['Status:s', 'Last scan:t', 'Scanned:w', 'Real-time protection:r', 'Virus definitions:g', 'Defender version:v', 'Scans since app opened:n', 'Next automatic scan:x'].map(function (r) { var a = r.split(':'); return '<div class="sd-row"><span>' + a[0] + '</span><span data-k="' + a[1] + '"></span></div>' }).join('')
      + '<button class="sd-btn">Scan now</button><div class="sd-note">The scan is done by the Microsoft Defender already installed on this PC. This app is not made, certified or endorsed by Microsoft.</div></div>';
    e.querySelector('.sd-pill').onclick = function () { e.classList.toggle('open') };
    e.querySelector('.sd-btn').onclick = function () { if (window.desktopDefender) window.desktopDefender.scan() };
    return e;
  }
  function set(root, sel, v) { var n = $(sel, root); if (n && n.textContent !== v) n.textContent = v }
  function paint() {
    var t = txt(), c = cls();
    if (lc) { lc.className = 'sd-card sdc ' + c; set(lc, '.sd-h', t.h); set(lc, '.sd-p', t.body); set(lc, '.sd-chip', t.chip) }
    if (tc) {
      tc.className = 'sd-card sdt ' + c + (tc.classList.contains('open') ? ' open' : '');
      $('.sd-pill', tc).className = 'sd-pill ' + c; set(tc, '.sd-h', t.top); set(tc, '.sd-p', t.sub); set(tc, '.sd-live em', t.live);
      var K = { s: t.live === 'LIVE' ? 'Protected \u2014 no threats found' : t.top, t: S.at ? fT(S.at) + (S.ms ? ' (' + Math.round(S.ms / 1000) + ' s)' : '') : '\u2014', w: S.target || '\u2014', r: S.rtp === true ? 'On' : S.rtp === false ? 'Off' : 'Unknown', g: S.sig ? fD(S.sig) + ' ' + fT(S.sig) : '\u2014', v: S.ver || '\u2014', n: String(S.n || 0), x: S.next ? fD(S.next) + ' ' + fT(S.next) : '\u2014' };
      for (var k in K) set(tc, '[data-k="' + k + '"]', K[k]);
      $('.sd-btn', tc).disabled = S.state === 'scanning' || S.state === 'idle';
    }
  }
  function lock(on, lbox) {
    if (!lbox) return;
    var l = Array.prototype.slice.call(lbox.querySelectorAll('.f, button')), fg = $('#lfg'); if (fg && fg.parentNode) l.push(fg.parentNode);
    l.forEach(function (e) { if (!!e.inert !== on) { e.inert = on; e.style.opacity = on ? '.4' : '' } });
  }
  function veil(on) {
    var v = document.getElementById('sn-def-veil');
    if (!on) { if (v) v.remove(); return }
    if (!v) { v = document.createElement('div'); v.id = 'sn-def-veil'; v.innerHTML = '<div class="vb">' + LG + '<b class="vh"></b><div class="vp"></div></div>'; document.body.appendChild(v) }
    v.className = cls(); var t = txt(); set(v, '.vh', t.h); set(v, '.vp', S.state === 'threat' ? t.body : 'Please wait a few seconds\u2026');
  }
  function wrap() { var o = window.signin; if (typeof o === 'function' && !o.__sn) { var w = function () { if (blocked()) return; return o.apply(this, arguments) }; w.__sn = 1; window.signin = w } }
  function mount() {
    wrap();
    var lbox = $('#login .lbox'), loginOn = !!(lbox && lbox.offsetParent !== null);
    if (loginOn && (!lc || !lc.isConnected)) { lc = mkLogin(); var sub = $('.sub', lbox); lbox.insertBefore(lc, sub ? sub.nextSibling : lbox.firstChild) }
    if (!loginOn && lc) { lc.remove(); lc = null }
    var app = $('#app'), appOn = !!(app && !app.classList.contains('hide')), tl = $('#app .tbar .tl');
    if (appOn && tl && (!tc || !tc.isConnected)) { tc = mkTop(); tl.appendChild(tc) }
    if (!appOn && tc) { tc.remove(); tc = null }
    lock(loginOn && blocked(), lbox); veil(appOn && blocked()); paint();
  }
  document.addEventListener('mousedown', function (e) { if (tc && !tc.contains(e.target)) tc.classList.remove('open') });
  window.__snDef = function (d) { S = d || S; if (!S.state) S.state = 'idle'; mount() };
  setInterval(mount, 500); mount();
})();
