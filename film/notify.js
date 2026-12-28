(() => {
  /* ─────────────────────────────────────────────────────────────
     출시 알림 저장 위치: 아래 따옴표 안에 주소 한 줄만 넣으면 바로 저장된다.

     Formspree      const ENDPOINT = 'https://formspree.io/f/폼아이디';
     Google Sheets  const ENDPOINT = 'https://script.google.com/macros/s/배포아이디/exec';

     비어 있으면 저장하지 않고 메일 창을 연다.

     Google Sheets는 시트의 확장 프로그램 > Apps Script에 아래를 붙여 넣고,
     웹 앱으로 배포한다(액세스 권한: 모든 사용자).

       function doPost(e) {
         const s = SpreadsheetApp.getActiveSheet(), m = String(e.parameter.email || '').trim().toLowerCase();
         const ok = /^[^\s@=+]+(\+[^\s@]+)?@[^\s@]+\.[^\s@]{2,}$/.test(m);
         const has = ok && s.getLastRow() > 0 && s.getRange(1, 2, s.getLastRow()).getValues().flat().includes(m);
         if (ok && !has) s.appendRow([new Date(), m]);
         return ContentService.createTextOutput(JSON.stringify({ ok })).setMimeType(ContentService.MimeType.JSON);
       }
     ───────────────────────────────────────────────────────────── */
  const ENDPOINT = '';

  const MAIL = 'cs@evelibrary.kr';
  const TEXT = {
    idle: '입력한 메일 주소는 출시 알림에만 씁니다.',
    empty: '이메일 주소를 입력해 주세요.',
    bad: '이메일 주소의 형식을 확인해 주세요.',
    wait: '기록하는 중입니다.',
    done: '알림 신청이 기록되었습니다.',
    again: '이미 기록된 주소입니다.',
    mail: `메일 창에서 보내기를 누르면 신청됩니다. 창이 열리지 않으면 ${MAIL}로 보내 주세요.`,
    fail: `기록하지 못했습니다. 잠시 후 다시 신청하거나 ${MAIL}로 보내 주세요.`
  };

  const form = document.querySelector('.nt form');
  if (!form) return;
  const input = form.elements.email, button = form.querySelector('button'), say = form.querySelector('.say');
  const label = button.textContent, saved = new Set();
  let busy = false;

  const valid = v => v.length <= 254 && input.validity.valid && /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/.test(v);
  const pause = ms => new Promise(r => setTimeout(r, ms));

  // 저장된 것이 확인될 때만 끝난다. 확인되지 않으면 오류로 본다.
  async function save(email) {
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 15000);
    try {
      const r = await fetch(ENDPOINT, { method: 'POST', headers: { Accept: 'application/json' }, body: new URLSearchParams({ email }), signal: stop.signal });
      const d = await r.json();
      if (!r.ok || !d || d.ok === false || d.error || d.errors) throw new Error('not saved');
    } finally { clearTimeout(timer); }
  }

  const openMail = email => {
    location.href = `mailto:${MAIL}?subject=${encodeURIComponent('출시 알림 신청')}&body=${encodeURIComponent('출시 알림을 받을 주소: ' + email)}`;
  };

  const show = (key, wrong = false) => {
    say.textContent = TEXT[key];
    wrong ? input.setAttribute('aria-invalid', 'true') : input.removeAttribute('aria-invalid');
  };
  const lock = on => { busy = on; button.disabled = on; input.readOnly = on; form.setAttribute('aria-busy', String(on)); };

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (busy) return;
    const email = input.value.trim().toLowerCase();
    if (!email || !valid(email)) { show(email ? 'bad' : 'empty', true); input.focus(); return; }
    if (saved.has(email)) { show('again'); return; }
    lock(true);
    if (!ENDPOINT) { openMail(email); show('mail'); await pause(3000); lock(false); return; }
    show('wait');
    try {
      await save(email);
      saved.add(email); lock(false); show('done');
      button.textContent = '기록됨'; button.disabled = true;
    } catch { lock(false); show('fail'); }
  });

  input.addEventListener('input', () => {
    if (busy) return;
    if (button.textContent !== label) { button.textContent = label; button.disabled = false; }
    if (say.textContent !== TEXT.idle) show('idle');
  });
})();
