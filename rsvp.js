(() => {
  const form = document.getElementById('rsvp-form');
  const guest = form.elements.guest;
  const button = form.querySelector('button[type=submit]');
  const status = document.getElementById('rsvp-status');
  const deviceKey = 'maxim-darya-2027-device';
  let device;
  function sync() {
    const decline = form.elements.attendance.value === 'no';
    for (const group of form.querySelectorAll('fieldset.menu')) {
      group.disabled = group.hidden = decline;
    }
    guest.setCustomValidity(!guest.value || /\p{L}/u.test(guest.value)
      ? '' : 'Укажите имя и фамилию.');
    status.textContent = '';
    status.classList.remove('error');
    button.textContent = 'Отправить ответ';
  }
  form.addEventListener('input', sync);
  window.addEventListener('pageshow', sync);
  sync();

  async function responseId(name) {
    if (!device) {
      device = crypto.randomUUID();
      try {
        device = localStorage.getItem(deviceKey) || device;
        localStorage.setItem(deviceKey, device);
      } catch {
        // With storage blocked, edits are possible until the page reloads.
      }
    }
    const bytes = new TextEncoder().encode(device + ':' + name.toLowerCase());
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
  }

  async function save(answer) {
    const response = await fetch(form.action, {
      method: 'POST', credentials: 'omit', headers: {'Content-Type':'text/plain;charset=UTF-8'},
      body: JSON.stringify(answer), signal: AbortSignal.timeout(30000)
    });
    if (!response.ok || !(await response.json()).ok) throw new Error('RSVP');
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled) return;
    const data = new FormData(form);
    const name = data.get('guest').normalize().trim().replace(/\s+/g, ' ');
    const controls = [guest, ...form.querySelectorAll('fieldset'), button];
    controls.forEach(control => control.disabled = true);
    status.classList.remove('error');
    status.textContent = 'Сохраняем ответ…';
    try {
      await save({
        id: await responseId(name), guest: name, attendance: data.get('attendance'),
        meal: data.get('meal') || '', drinks: data.getAll('drinks')
      });
      status.textContent = 'Спасибо! Ваш ответ получен.';
      button.textContent = 'Обновить ответ';
    } catch {
      status.classList.add('error');
      status.textContent = 'Не удалось подтвердить сохранение. Попробуйте ещё раз.';
    } finally {
      controls.forEach(control => control.disabled = control.hidden);
    }
  });
})();
