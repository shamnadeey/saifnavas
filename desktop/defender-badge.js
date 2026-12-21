(function () {
  if (document.getElementById('sn-def')) return;
  var LOGO = '__DEF_LOGO__';
  var css = '#sn-def{position:fixed;left:14px;bottom:14px;z-index:2147483000;font:12px/1.35 "Segoe UI",system-ui,sans-serif;color:#1b1b1b;user-select:none}'
    + '#sn-def .pill{display:flex;align-items:center;gap:9px;background:#fff;border:1px solid #d0d7de;border-left:4px solid #8a8f98;border-radius:12px;padding:7px 12px 7px 9px;box-shadow:0 4px 18px rgba(0,0,0,.18);cursor:pointer;position:relative;overflow:hidden;max-width:340px;transition:max-width .35s,padding .35s}'
    + '#sn-def .lg{position:relative;width:30px;height:30px;flex:none}#sn-def .lg img{width:30px;height:30px;display:block}'
    + '#sn-def .ring{position:absolute;inset:-4px;border-radius:50%;border:2px solid transparent;pointer-events:none}'
    + '#sn-def .tx{display:flex;flex-direction:column;min-width:0;white-space:nowrap;overflow:hidden}#sn-def .tx b{font-size:12.5px}#sn-def .tx small{color:#59636e;font-size:11px}'
    + '#sn-def .bar{position:absolute;left:0;right:0;bottom:0;height:3px;background:#e6f0fb;display:none}#sn-def .bar u{position:absolute;top:0;bottom:0;width:35%;background:#0f6cbd;border-radius:3px;animation:sndef 1.3s ease-in-out infinite}'
    + '@keyframes sndef{0%{left:-35%}100%{left:100%}}@keyframes sndefp{0%{box-shadow:0 0 0 0 rgba(15,108,189,.55)}100%{box-shadow:0 0 0 10px rgba(15,108,189,0)}}'
    + '#sn-def.scanning .pill{border-left-color:#0f6cbd}#sn-def.scanning .bar{display:block}#sn-def.scanning .ring{border-color:#0f6cbd;animation:sndefp 1.2s ease-out infinite}'
    + '#sn-def.clean .pill{border-left-color:#107c10}#sn-def.threat .pill{border-left-color:#d13438;background:#fff5f5}#sn-def.error .pill{border-left-color:#c19c00}'
    + '#sn-def.mini .pill{max-width:46px;padding:7px 8px}#sn-def.mini:hover .pill{max-width:340px;padding:7px 12px 7px 9px}'
    + '#sn-def .panel{display:none;position:absolute;left:0;bottom:56px;width:310px;background:#fff;border:1px solid #d0d7de;border-radius:12px;box-shadow:0 8px 28px rgba(0,0,0,.22);padding:12px 14px}#sn-def.open .panel{display:block}'
    + '#sn-def .panel h4{margin:0 0 8px;font-size:13px}#sn-def .row{display:flex;justify-content:space-between;gap:10px;padding:3px 0;border-bottom:1px solid #eef1f4}#sn-def .row span:first-child{color:#59636e}#sn-def .row span:last-child{text-align:right;font-weight:600}'
    + '#sn-def button{margin-top:10px;width:100%;padding:7px;border:0;border-radius:8px;background:#0f6cbd;color:#fff;font:600 12px "Segoe UI",sans-serif;cursor:pointer}#sn-def button:disabled{background:#9db8d1;cursor:default}'
    + '#sn-def .note{margin-top:8px;color:#6b7580;font-size:10.5px}@media print{#sn-def{display:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var box = document.createElement('div'); box.id = 'sn-def'; box.className = 'scanning';
  box.innerHTML = '<div class="panel"><h4>Microsoft Defender protection</h4>'
    + '<div class="row"><span>Status</span><span id="sd-s"></span></div><div class="row"><span>Last scan</span><span id="sd-t"></span></div>'
    + '<div class="row"><span>Scanned</span><span id="sd-w"></span></div><div class="row"><span>Real-time protection</span><span id="sd-r"></span></div>'
    + '<div class="row"><span>Virus definitions</span><span id="sd-g"></span></div><div class="row"><span>Defender version</span><span id="sd-v"></span></div>'
    + '<button id="sd-b">Scan now</button><div class="note">This scan is done by the Microsoft Defender already installed on this PC. This app is not made, certified or endorsed by Microsoft.</div></div>'
    + '<div class="pill"><span class="lg"><img alt="" src="' + LOGO + '"><i class="ring"></i></span><span class="tx"><b id="sd-h">Microsoft Defender</b><small id="sd-m">Starting…</small></span><div class="bar"><u></u></div></div>';
  document.body.appendChild(box);
  var $ = function (i) { return document.getElementById(i) }, tick = null, miniT = null;
  box.querySelector('.pill').onclick = function () { box.classList.toggle('open') };
  document.addEventListener('mousedown', function (e) { if (!box.contains(e.target)) box.classList.remove('open') });
  $('sd-b').onclick = function () { if (window.desktopDefender) window.desktopDefender.scan() };
  var fmt = function (t) { return t ? new Date(t).toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—' };
  window.__snDef = function (d) {
    clearInterval(tick); clearTimeout(miniT);
    box.className = (d.state === 'idle' ? 'scanning' : d.state) + (box.classList.contains('open') ? ' open' : '');
    var h = $('sd-h'), m = $('sd-m'), s = $('sd-s');
    $('sd-b').disabled = d.state === 'scanning';
    if (d.state === 'scanning') {
      h.textContent = 'Microsoft Defender is scanning'; s.textContent = 'Scanning…';
      var upd = function () { m.textContent = 'Checking this app\u2019s files\u2026 ' + Math.max(0, Math.round((Date.now() - (d.start || Date.now())) / 1000)) + ' s' }; upd(); tick = setInterval(upd, 1000);
    } else if (d.state === 'clean') {
      h.textContent = 'Protected by Microsoft Defender'; m.textContent = 'No threats found \u00b7 ' + fmt(d.at); s.textContent = 'No threats found';
      miniT = setTimeout(function () { if (box.classList.contains('clean') && !box.classList.contains('open')) box.classList.add('mini') }, 10000);
    } else if (d.state === 'threat') {
      h.textContent = 'Threat detected'; m.textContent = 'Close the app and contact the administrator'; s.textContent = 'Threat found';
    } else if (d.state === 'unavailable') {
      h.textContent = 'Microsoft Defender not available'; m.textContent = 'This PC could not scan the app'; s.textContent = 'Not available';
    } else { h.textContent = 'Scan did not finish'; m.textContent = 'Click for details'; s.textContent = 'Scan did not finish'; }
    $('sd-t').textContent = d.at ? fmt(d.at) + (d.ms ? ' (' + Math.round(d.ms / 1000) + ' s)' : '') : '—';
    $('sd-w').textContent = d.target || '—';
    $('sd-r').textContent = d.rtp === true ? 'On' : d.rtp === false ? 'Off' : 'Unknown';
    $('sd-g').textContent = d.sig ? fmt(d.sig) : '—'; $('sd-v').textContent = d.ver || '—';
  };
})();
