(() => {
  const gate = document.getElementById('welcome');
  const music = document.getElementById('music');
  const audio = document.getElementById('theme');
  const meter = gate.querySelector('progress');
  const quiet = matchMedia('(prefers-reduced-motion: reduce)');
  let chosen = false;
  let opening = false;
  audio.volume = 0.34;

  function markSound() {
    const on = !audio.paused;
    music.setAttribute('aria-pressed',on);
    music.title = t(on ? '배경음악 끄기' : '배경음악 켜기');
    music.setAttribute('aria-label',music.title);
  }
  function startMusic() {
    audio.play().catch(error => {
      markSound();
      if (error.name === 'AbortError') return;
      const toast = document.querySelector('.toast');
      toast.textContent = t('배경음악을 재생할 수 없습니다.');
      setTimeout(() => toast.textContent = '',3500);
    });
  }
  music.onclick = () => {
    if (audio.paused) startMusic();
    else audio.pause();
    markSound();
  };
  audio.addEventListener('play',markSound);
  audio.addEventListener('pause',markSound);
  language.onChange(markSound);

  // Direct links and return visits within this tab go straight to the page.
  const revealPage = () => document.documentElement.classList.add('entered');
  if (location.hash || !gate.showModal) return revealPage();
  try { if (sessionStorage.getItem('yumetoria-entered')) return revealPage(); } catch {}
  const status = gate.querySelector('.loading-status span');
  function updateStatus() {
    status.textContent = t(meter.value === 100 ? '입장 준비 완료' : '불러오는 중');
  }
  language.onChange(updateStatus);
  updateStatus();
  gate.showModal();
  const orbit = gate.querySelector('.orbit');
  for (const [i,angle] of [12,36,59,118,157,184,210,248,313,337].entries()) {
    const a = angle * Math.PI / 180;
    const r = i%3 ? 50 : 39;
    orbit.insertAdjacentHTML('beforeend','<svg aria-hidden="true" style="left:'+
      (48+r*Math.cos(a))+'%;top:'+(48+r*Math.sin(a))+'%"><use href="#star"/></svg>');
  }
  async function enter(withSound) {
    if (opening) return;
    opening = true;
    if (withSound) startMusic();
    chosen = true;
    revealPage();
    try { sessionStorage.setItem('yumetoria-entered','yes'); } catch {}
    if (!quiet.matches) {
      await gate.animate([{opacity:1},{opacity:0,transform:'scale(1.045)'}],
        {duration:440,easing:'ease-in',fill:'forwards'}).finished;
    }
    gate.close();
    if (!quiet.matches) document.querySelector('.hero-text').animate(
      [{opacity:0,translate:'0 28px'},{opacity:1,translate:'0 0'}],
      {duration:720,easing:'cubic-bezier(.18,.8,.25,1)'});
  }
  gate.querySelector('#silent').onclick = () => enter(false);
  gate.querySelector('#withMusic').onclick = () => enter(true);
  gate.oncancel = e => { e.preventDefault(); enter(false); };

  // Count decoded first-screen resources. Neither the audio nor a slow asset can lock out entry.
  const loads = [
    ...['.gate-logo','.runners','.skies img'].map(sel => document.querySelector(sel).decode()),
    document.fonts.load('700 18px Pretendard','유메토리아'),
    document.fonts.load('700 11px "Public Sans"','YUMETORIA')
  ];
  let completed = 0;
  function tick() {
    if (chosen) return;
    const percent = Math.round(100 * ++completed / loads.length);
    meter.value = percent;
    gate.querySelector('output').textContent = percent + '%';
    if (percent === 100) updateStatus();
  }
  loads.forEach(load => load.then(tick,tick));
})();
