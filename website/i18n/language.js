'use strict';

// Resolve the device region locally. No geolocation permissions or network calls.
const language = (() => {
  const options = {ko:'한국어', ja:'日本語', en:'English', zh:'简体中文'};
  const codes = Object.keys(options);
  const rows = new Map([...interfaceText, ...storyText, ...recordText, ...gameplayText].map(row => [row[0], row]));
  const key = 'yumetoria-language';
  const regions = {KR:'ko', KP:'ko', JP:'ja', CN:'zh', TW:'zh', HK:'zh', MO:'zh'};
  const zones = {Seoul:'ko', Pyongyang:'ko', Tokyo:'ja', Shanghai:'zh', Chongqing:'zh',
    Taipei:'zh', Hong_Kong:'zh', Macau:'zh', Urumqi:'zh'};
  const bindings = [];
  const pickers = [];
  let current, preference = 'auto';
  try {
    const saved = localStorage.getItem(key);
    if (codes.includes(saved)) preference = saved;
  } catch { /* Storage can be disabled. The picker still works for this visit. */ }

  function automatic() {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    const city = zone.split('/').pop();
    if (zones[city]) return zones[city];
    // A named zone outside the three local regions uses international English.
    if (zone.includes('/') && !zone.startsWith('Etc/')) return 'en';
    // UTC, privacy modes and devices without a regional time zone.
    const locales = navigator.languages?.length ? navigator.languages : [navigator.language];
    const region = locales[0]?.match(/-([A-Z]{2})$/)?.[1];
    return regions[region] || locales.map(tag => tag?.split('-')[0]).find(tag => codes.includes(tag)) || 'en';
  }
  function text(source) {
    return rows.get(source)?.[codes.indexOf(current)] ?? source;
  }

  // Capture the original text once, before any scene scripts populate their views.
  const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const value = node.data;
    const source = value.trim();
    if (!rows.has(source) || node.parentElement.closest('[data-rich],.world-copy')) continue;
    bindings.push(() => { node.data = value.replace(source, () => text(source)); });
  }
  for (const el of document.querySelectorAll('[aria-label],[title],[alt],meta[content]')) {
    for (const attr of ['aria-label','title','alt','content']) {
      const source = el.getAttribute(attr);
      if (rows.has(source)) bindings.push(() => el.setAttribute(attr,text(source)));
    }
  }
  // Brackets move a single existing emphasis or link without translating any HTML.
  for (const el of document.querySelectorAll('[data-rich]')) {
    const mark = el.firstElementChild;
    const source = [...el.childNodes].map(n => n === mark ? '['+n.textContent+']' : n.textContent).join('');
    bindings.push(() => {
      const [before, inside, after] = text(source).split(/[\[\]]/);
      mark.textContent = inside;
      el.replaceChildren(before, mark, after);
    });
  }

  function picker(root) {
    const id = root.id+'-list';
    root.innerHTML =
      '<button type="button" class="lang-toggle" aria-expanded="false" aria-controls="'+id+'">'+
        '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/>'+
        '<ellipse cx="12" cy="12" rx="4.3" ry="9.5"/><path d="M2.5 12h19"/></svg><b></b></button>'+
      '<div id="'+id+'" class="lang-list" hidden></div>';
    const trigger = root.querySelector('button');
    const list = root.querySelector('.lang-list');
    const note = document.createElement('p');
    const buttons = ['auto',...codes].map(code => {
      const b = document.createElement('button');
      b.dataset.lang = code;
      if (code !== 'auto') {
        b.lang = code === 'zh' ? 'zh-Hans' : code;
        b.textContent = options[code];
      }
      b.onclick = () => {
        close();
        trigger.focus({preventScroll:true});
        preference = code;
        try {
          if (code === 'auto') localStorage.removeItem(key);
          else localStorage.setItem(key,code);
        } catch {}
        apply();
      };
      list.append(b);
      return b;
    });
    list.append(note);
    function close() {
      list.hidden = true;
      trigger.setAttribute('aria-expanded','false');
    }
    trigger.onclick = () => {
      if (!list.hidden) return close();
      list.hidden = false;
      trigger.setAttribute('aria-expanded','true');
      list.querySelector('[aria-pressed=true]').focus({preventScroll:true});
    };
    root.addEventListener('keydown',e => {
      if (e.key === 'Escape' && !list.hidden) {
        e.stopPropagation();
        e.preventDefault();
        close();
        trigger.focus({preventScroll:true});
      }
    });
    root.addEventListener('focusout', e => {
      // WebKit focuses the enclosing dialog between a press and its click.
      // Keep the option mounted until the click arrives. Outside presses close below.
      const next = e.relatedTarget;
      if (next instanceof Element && !root.contains(next) && !next.contains(root)) close();
    });
    document.addEventListener('pointerdown', e => { if (!root.contains(e.target)) close(); });
    pickers.push(() => {
      trigger.setAttribute('aria-label',text('언어 설정')+' · '+options[current]);
      trigger.title = text('언어 설정');
      trigger.querySelector('b').textContent = current.toUpperCase();
      buttons[0].textContent = text('지역 자동 감지');
      for (const b of buttons) b.setAttribute('aria-pressed',b.dataset.lang === preference);
      note.textContent = text('기기 시간대와 브라우저 언어로 자동 선택합니다.');
    });
  }
  // Preserve the scroll-driven scene if translated paragraphs above it change height.
  function keepPosition() {
    if (!current || !window.scrollY) return;
    const top = document.querySelector('header').offsetHeight;
    const section = [...document.querySelectorAll('main > section,footer')].find(el =>
      el.getBoundingClientRect().bottom > top);
    if (!section) return;
    const offset = top - section.getBoundingClientRect().top;
    const active = section.classList.contains('tracked');
    return () => {
      const rect = section.getBoundingClientRect();
      const target = active && !section.classList.contains('tracked') ? 0 : Math.min(offset,rect.height - 1);
      const delta = rect.top - top + target;
      if (Math.abs(delta) >= .5) window.scrollBy({top:delta,behavior:'instant'});
    };
  }
  function apply() {
    const next = preference === 'auto' ? automatic() : preference;
    const changed = next !== current;
    const restore = changed && keepPosition();
    current = next;
    document.documentElement.lang = current === 'zh' ? 'zh-Hans' : current;
    for (const update of pickers) update();
    if (!changed) return;
    for (const update of bindings) update();
    document.dispatchEvent(new Event('yumetoria-language'));
    restore?.();
  }

  document.querySelectorAll('.language').forEach(picker);
  apply();
  return {text, onChange(fn) { document.addEventListener('yumetoria-language',fn); }};
})();
const t = language.text;
