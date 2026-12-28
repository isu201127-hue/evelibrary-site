(() => {
  // 나중에 실제 폼이나 API를 붙일 때는 ENDPOINT만 채우면 된다. 다른 방식이면 send()만 바꾼다.
  const ENDPOINT = '';
  const MAIL = 'cs@evelibrary.kr';

  async function send(email) {
    if (ENDPOINT) {
      const r = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return 'sent';
    }
    location.href = `mailto:${MAIL}?subject=${encodeURIComponent('출시 알림 신청')}&body=${encodeURIComponent('출시 알림을 받을 주소: ' + email)}`;
    return 'mail';
  }

  const TEXT = {
    bad: '메일 주소를 확인해 주세요.',
    sent: '신청을 받았습니다.',
    mail: `메일 창에서 보내기를 누르면 신청됩니다. 창이 열리지 않으면 ${MAIL}로 보내 주세요.`,
    fail: `신청이 전달되지 않았습니다. ${MAIL}로 보내 주세요.`
  };

  const form = document.querySelector('.nt form');
  if (!form) return;
  const input = form.elements.email, button = form.querySelector('button'), say = form.querySelector('.say');

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const email = input.value.trim(), ok = email !== '' && input.validity.valid;
    input.setAttribute('aria-invalid', String(!ok));
    if (!ok) { say.textContent = TEXT.bad; input.focus(); return; }
    button.disabled = true;
    try { const how = await send(email); say.textContent = TEXT[how]; if (how === 'sent') form.reset(); }
    catch { say.textContent = TEXT.fail; }
    finally { button.disabled = false; }
  });
  input.addEventListener('input', () => input.removeAttribute('aria-invalid'));
})();
