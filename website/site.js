'use strict';

const find = (s, parent = document) => parent.querySelector(s);
const all = (s, parent = document) => [...parent.querySelectorAll(s)];
const asset = name => './assets/' + name + '.webp';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const header = find('header');
const menu = find('#menu');
const nav = all('header a[href^="#"]:not(.brand)');
const sections = nav.map(link => find(link.hash));
const wrap = (i, count) => (i + count) % count;
const press = (buttons, index) => buttons.forEach((b,i) => b.setAttribute('aria-pressed',i === index));

function onSwipe(target, move) {
  let start;
  target.addEventListener('touchstart', e => {
    start = e.touches.length === 1 ? e.touches[0] : null;
  }, {passive:true});
  target.addEventListener('touchend', e => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.6)) move(dx < 0 ? 1 : -1);
    start = null;
  });
}
function setMenu(open) {
  header.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',open);
  menu.setAttribute('aria-label', t(open ? '메뉴 닫기' : '메뉴 열기'));
  if (open) nav[0].focus({preventScroll:true});
}
menu.onclick = () => setMenu(!header.classList.contains('open'));
document.addEventListener('click',e => {
  if (e.target.closest('a[href^="#"]')) document.documentElement.classList.add('navigating');
  if (!menu.contains(e.target)) setMenu(false);
});
header.addEventListener('focusout',e => {
  if (e.relatedTarget && !header.contains(e.relatedTarget)) setMenu(false);
});
async function copyText(value, title, confirmation) {
  try {
    await navigator.clipboard.writeText(value);
    find('.toast').textContent = t(confirmation);
    setTimeout(() => find('.toast').textContent = '',2200);
  } catch {
    const box = find('#linkbox');
    find('#link-title',box).textContent = t(title);
    find('input',box).value = value;
    box.showModal();
    find('input',box).select();
  }
}
function copyPage(url) {
  return copyText(url,'페이지 주소 복사','페이지 주소를 복사했습니다.');
}
all('#gift .coupon').forEach(button => {
  button.onclick = () => copyText(find('code',button).textContent,'코드 복사','특전 코드를 복사했습니다.');
});

const home = find('.home');
const summoning = find('.summoning');
const skies = all('.skies img');
const sceneButtons = all('button[data-scene]');
let sky = 0;
const promises = [
  '아스텔리아에서 용사를 키울까, 마왕령에서 왕좌를 지킬까?',
  '유메의 수련을 정하고, 전쟁으로 끊긴 남부의 길을 다시 이으세요.',
  '황위를 얻은 뒤에도, 법을 바꾸려면 제후들의 표가 필요합니다.'
];
function describeSky() {
  find('.hero-choice').textContent = t(promises[sky]);
}
language.onChange(describeSky);
function setSky(index) {
  sky = wrap(index, skies.length);
  home.dataset.scene = sky;
  skies.forEach((img, i) => {
    if (i === sky && !img.src) img.src = img.dataset.src;
    img.classList.toggle('current', i === sky);
    img.setAttribute('aria-hidden', i !== sky);
  });
  press(sceneButtons, sky);
  describeSky();
  if (!reduced.matches) {
    const line = find('.hero-choice');
    line.getAnimations().forEach(a => a.cancel());
    line.animate([{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none'}],
      {duration:400,easing:'ease-out'});
  }
}
sceneButtons.forEach((b, i) => b.onclick = () => setSky(i));
all('[data-step]').forEach(b => b.onclick = () => setSky(sky + Number(b.dataset.step)));
onSwipe(home, d => setSky(sky+d));
setSky(0);
for (let i = 0; i < 23; i++) {
  const star = document.createElement('i');
  star.style.cssText = 'left:' + (i * 53 % 99) + '%;top:' + (i * 37 % 95 + 8) +
    '%;width:' + (i * 7 % 13 + 6) + 'px;animation-delay:-' + (i * .86) + 's';
  find('.sparkles').append(star);
}

const locations = [
  ['west', ...all('.world-copy > *').map(x => x.textContent)],
  ['east', '동방 아샤문드',
    '해가 지면 세진국의 포구에는 등불이 하나둘 걸린다. 먼바다를 건너온 배들이 부두에 닿고, 상인들은 짐을 풀며 서방의 소식을 전한다.',
    '마왕이 돌아온다는 예언도, 용사가 나타났다는 소문도 그 뱃길을 따라 동방에 이르렀다.'],
  ['tower', '일루미나티아의 마탑',
    '마탑주 리아 폰 아스트라의 책상에는 오래된 기록이 산처럼 쌓였다. 용사가 이기더라도 마왕이 다시 깨어난다면, 이 싸움은 언제 끝날까.',
    '리아는 마왕을 세상 밖으로 내보낼 추방마법을 연구하고 있다.'],
  ['throne', '마왕령의 빈 옥좌',
    '성력 1256년, 마왕이 전장에서 쓰러졌다. 살아남은 이들을 이끌고 국경을 넘은 유스티아는 이듬해 홀로 적국의 수도를 찾았다.',
    '그로부터 여든 해. 섭정은 오늘도 아버지의 자리를 비워 둔다.']
];
const placeButtons = all('.places button');
const worldImages = all('.backdrop');
let place = 0;
function writePlace() {
  const [, ...copy] = locations[place];
  all('.world-copy > *').forEach((node,i) => node.textContent = t(copy[i]));
}
writePlace();
function setPlace(index) {
  if (place === index) return;
  const direction = Math.sign(index-place);
  place = index;
  press(placeButtons,place);
  revealScene(worldImages,place,direction);
  writePlace();
  cascade(all('.world-copy > *'),direction);
}
placeButtons.forEach((b,i) => b.onclick = () => goToScene(worldTrack,i));
onSwipe(find('.world'), d => goToScene(worldTrack,place+d));

const people = [
  ['yume','SASAKI YUME','아스텔리아 왕국 · 제2대 용사','아직 하나도\n실감이 안 나요.',
    '어느 날 낯선 소환진 한가운데서 눈을 뜬 소녀. 무기와 성유물을 불러내는 힘을 얻었다. 마왕을 상대할 용사라지만, 지금은 검을 쥐는 법부터 익혀야 한다.','#96e7ff'],
  ['ria','RIA VON ASTRA','일루미나티아 법국 · 제5대 마탑주','미신도 백 년 모으면\n통계가 되거든.',
    '소문 하나도 흘려듣지 않고 기록하는 마탑주. 각국의 마법사들과 함께 추방마법을 연구한다. 누구보다 겁이 많은 유메에게서 용사의 자질을 알아보았다.','#85f9f7'],
  ['justia','JUSTIA LUCIFERNE','마왕령 · 섭정','주인을 기다리는\n텅 빈 왕좌',
    '마왕이 쓰러진 날, 패잔병을 이끌고 국경을 넘은 마왕의 딸. 전쟁이 끝난 뒤에는 협상 테이블에서 나라를 지켰다. 여든 해 동안 마왕령을 다스리며 아버지의 귀환을 기다린다.','#e1b1ff'],
  ['wilhelmina','WILHELMINA III','슈베리엔 대공국 · 여제','황제의 한 표,\n제후들의 한 표',
    '제후들의 선거로 황위에 오른 빌헬미나 폰 슈베리엔. 제국의회에서 새 법을 통과시키려면 자신에게 표를 던진 이들부터 다시 설득해야 한다.','#ffd688']
];
const characters = find('.characters');
const castButtons = all('.cast-controls [aria-pressed]');
function castImage(container,key) {
  const image = new Image();
  image.alt = '';
  image.loading = 'lazy';
  image.src = asset(key);
  find(container).append(image);
  return image;
}
const backgrounds = ['west','tower','throne','imperial-hall'].map(key => castImage('.cast-scenery',key));
const actors = people.map(([key]) => castImage('.cast-actors',key+'-cut'));
const streak = find('.cast-streak');
const castMotion = new Set();
function animateCast(node,frames,duration,delay=0,easing='cubic-bezier(.18,.8,.24,1)') {
  const effect = node.animate(frames,{duration,delay,easing,fill:'backwards'});
  castMotion.add(effect);
  effect.onfinish = () => castMotion.delete(effect);
}
function stopCastMotion() {
  for (const effect of castMotion) effect.cancel();
  castMotion.clear();
}
reduced.addEventListener('change',stopCastMotion);

// Only the selected layers persist. An interruption can discard all transient
// animation frames without leaving a delayed callback to change the selection.
function changeCast(previous,next,dir) {
  stopCastMotion();
  for (const layers of [backgrounds,actors]) {
    layers.forEach((layer,index) => layer.classList.toggle('current',index === next));
  }
  if (reduced.matches || previous < 0) return;
  const edge = dir > 0
    ? 'polygon(118% 0,118% 0,100% 100%,100% 100%)'
    : 'polygon(0 0,0 0,-18% 100%,-18% 100%)';
  animateCast(backgrounds[previous],[
    {opacity:1,transform:'none'},{opacity:1,transform:'translateX('+(-dir*5)+'%) scale(1.09)'}
  ],590);
  animateCast(backgrounds[next],[
    {clipPath:edge},{clipPath:'polygon(0 0,118% 0,100% 100%,-18% 100%)'}
  ],565,0,'cubic-bezier(.52,0,.18,1)');
  animateCast(backgrounds[next],[
    {transform:'translateX('+(dir*7)+'%) scale(1.2)'},{transform:'none'}
  ],1020);
  animateCast(streak,[
    {opacity:0,transform:'translateX('+(dir*730)+'%) skewX(-15deg)'},
    {opacity:.54,offset:.35},{opacity:.28,offset:.65},
    {opacity:0,transform:'translateX('+(-dir*820)+'%) skewX(-15deg)'}
  ],560,0,'cubic-bezier(.52,0,.18,1)');
  animateCast(actors[previous],[
    {opacity:1,transform:'none'},
    {opacity:0,transform:'translateX('+(-dir*29)+'%) scale(.94)'}
  ],275,0,'cubic-bezier(.35,0,.5,1)');
  animateCast(actors[next],[
    {opacity:0,transform:'translateX('+(dir*41)+'%) scale(1.1)'},
    {opacity:1,offset:.36},
    {opacity:1,transform:'none'}
  ],720,105,'cubic-bezier(.15,.79,.16,1)');
  all('.role,.profile h2,.bio,.signature',characters).forEach((node,n) => {
    const side = n === 3 ? dir : -dir;
    animateCast(node,[
      {opacity:0,transform:'translateX('+(side*(50+n*18))+'px)',clipPath:'inset(0 94% 0 0)'},
      {opacity:1,clipPath:'inset(0 -5% 0 -5%)',offset:.68},
      {opacity:1,transform:'none',clipPath:'inset(-30%)'}
    ],490,140+n*65);
  });
}
let person = -1;
function writePerson(i) {
  const [,english,role,line,bio] = people[i];
  const name = castButtons[i].getAttribute('aria-label');
  find('.role').textContent = name + '  /  ' + t(role);
  find('.profile h2').replaceChildren(...t(line).split('\n').map((part,index) => {
    const span = document.createElement('span');
    span.textContent = (index && /^(ko|en)$/.test(document.documentElement.lang) ? ' ' : '') + part;
    return span;
  }));
  find('.bio').textContent = t(bio);
  find('.signature').textContent = name;
  find('.signature').dataset.name = english;
  find('.cast-controls').setAttribute('aria-label',t('인물 선택')+' · '+name);
}
function setPerson(i,direction=Math.sign(i-person)) {
  if (i === person) return;
  const previous = person;
  person = i;
  press(castButtons,i);
  characters.style.setProperty('--accent', people[i][5]);
  writePerson(i);
  characters.dataset.actor = people[i][0];
  characters.dispatchEvent(new CustomEvent('castchange',{detail:i}));
  changeCast(previous,i,direction);
}
function choosePerson(i) {
  goToScene(castTrack,i);
  updateDetail('characters');
}
castButtons.forEach((b,i) => b.onclick = () => choosePerson(i));
all('[data-direction]').forEach(b => b.onclick = () => choosePerson(person + Number(b.dataset.direction)));
onSwipe(characters,d => choosePerson(person+d));

// Chapters group related mechanics. The media viewer keeps the capture order.
const featureShots = Object.entries(captures).map(([id,[title]]) => ['play-'+id,title[0]]);
const featureImage = find('.feature-image');
const featureStill = find('img',featureImage);
const strip = find('.shot-strip');
const featureTitle = find('.feature-copy h3');
const featureBody = find('.feature-copy p');
const chapterButtons = playChapters.map((_,i) => {
  const button = document.createElement('button');
  button.onclick = () => goToScene(gameTrack,i);
  find('.feature-tabs').append(button);
  return button;
});
let feature = 0, shot = 0;
function showShot(index, direction = 0) {
  const keys = playChapters[feature][1];
  shot = wrap(index,keys.length);
  const id = keys[shot];
  const [title,description] = captures[id];
  const src = asset('play-'+id+'-preview');
  featureStill.src = src;
  featureStill.alt = featureTitle.textContent = t(title[0]);
  featureBody.textContent = t(description[0]);
  featureImage.setAttribute('aria-label',t('게임 화면 크게 보기')+' · '+featureStill.alt);
  featureImage.style.setProperty('--shot','url("'+src+'")');
  press([...strip.children],shot);
  if (!direction || reduced.matches) return;
  cascade([featureTitle,featureBody],direction);
  featureStill.getAnimations().forEach(a => a.cancel());
  featureStill.animate([{opacity:.25,translate:direction*4+'% 0'},{opacity:1,translate:'0 0'}],
    {duration:460,easing:'cubic-bezier(.17,.76,.22,1)'});
}
function renderChapter(direction = 0) {
  chapterButtons.forEach((b,i) => b.textContent = t(playChapters[i][0][0]));
  press(chapterButtons,feature);
  strip.replaceChildren(...playChapters[feature][1].map((id,i) => {
    const button = document.createElement('button');
    const img = new Image();
    img.loading = 'lazy';
    img.src = asset('play-'+id+'-preview');
    button.title = img.alt = t(captures[id][0][0]);
    button.append(img);
    button.onclick = () => showShot(i,Math.sign(i-shot));
    return button;
  }));
  showShot(shot,direction);
}
function setFeature(i) {
  if (feature === i) return;
  const direction = Math.sign(i-feature);
  feature = i;
  shot = 0;
  renderChapter(direction);
}
function stepShot(d) { showShot(shot+d,d); }
all('.shot-nav > button').forEach((b,i) => b.onclick = () => stepShot(i ? 1 : -1));
onSwipe(featureImage,stepShot);
featureImage.onclick = () => {
  const key = 'play-'+playChapters[feature][1][shot];
  openViewer(false,featureShots.findIndex(([id]) => id === key),featureShots);
};
renderChapter();

// Each chapter reserves a short stretch of native scroll. The wheel, touch and
// keyboard all use the same scroll position, including on a return trip.
const desktopMotion = matchMedia('(min-width:961px) and (min-height:650px) and (min-aspect-ratio:6/5)');
const phoneMotion = matchMedia('(min-width:360px) and (min-height:750px) and (max-aspect-ratio:6/5)');
const worldTrack = {section:find('#world'), count:locations.length, render:setPlace};
const castTrack = {section:characters, count:people.length, render:setPerson};
const gameTrack = {section:find('#game'), count:playChapters.length, render:setFeature};
const tracks = [worldTrack,castTrack,gameTrack];
function alignTracks() {
  for (const track of tracks) {
    const panel = track.section.firstElementChild;
    track.panel = panel;
    track.pinned = !reduced.matches && (desktopMotion.matches || (track !== gameTrack && phoneMotion.matches));
    track.section.classList.toggle('tracked',track.pinned);
    if (track.pinned && panel.scrollHeight > panel.clientHeight + 3) {
      track.pinned = false;
      track.section.classList.remove('tracked');
    }
    track.range = track.pinned ? track.section.offsetHeight - panel.offsetHeight : 0;
    track.last = null;
    if (!track.pinned) panel.removeAttribute('style');
  }
  requestSync();
}
function goToScene(track,index) {
  const i = wrap(index,track.count);
  if (track.pinned) {
    const base = track.section.getBoundingClientRect().top + scrollY - header.offsetHeight;
    window.scrollTo({top:base + track.range*(i+.5)/track.count,behavior:'instant'});
  }
  track.render(i,track === castTrack ? Math.sign(index-person) : undefined);
}
function revealScene(images,selected,direction) {
  images.forEach((img,i) => {
    const visible = i === selected;
    img.classList.toggle('current',visible);
    img.setAttribute('aria-hidden', !visible);
    img.getAnimations().filter(a => a.id === 'reveal').forEach(a => a.cancel());
    if (!visible || reduced.matches) return;
    img.animate([
      {transform:'translateX(' + direction*3 + '%) scale(1.1)',filter:'brightness(.8)'},
      {transform:'translateX(0) scale(1)',filter:'brightness(1)'}
    ],{duration:840,easing:'cubic-bezier(.16,.74,.18,1)',id:'reveal'});
  });
}
function cascade(lines,direction) {
  if (reduced.matches) return;
  lines.forEach((node,i) => {
    node.getAnimations().forEach(a => a.cancel());
    node.animate([
      {opacity:0, translate:'0 '+direction*28+'px',filter:'blur(4px)'},
      {opacity:1, translate:'0 0',filter:'blur(0)'}
    ],{duration:560,delay:i*65,easing:'cubic-bezier(.2,.7,.2,1)',fill:'backwards'});
  });
}
const clamp = x => Math.min(1,Math.max(0,x));
function scrub(track,top) {
  if (!track.pinned) return;
  const panel = track.panel;
  const fraction = clamp((top - track.section.getBoundingClientRect().top)/track.range);
  if (fraction === track.last) return;
  track.last = fraction;
  const pos = fraction * track.count;
  const index = Math.min(track.count-1, Math.floor(pos));
  const phase = pos - index;
  track.render(index);
  panel.style.setProperty('--zoom', 1 + .075 * phase);
  panel.style.setProperty('--drift', (0.5-phase) * 22+'px');
  panel.style.setProperty('--progress', fraction);
}
let pending = false;
function syncPage() {
  pending = false;
  if (typeof window.scrollStory === 'function') window.scrollStory();
  const y = header.offsetHeight;
  let active = 0;
  sections.forEach((section,i) => {
    if (section.getBoundingClientRect().top <= y + innerHeight * .27) active = i;
  });
  nav.forEach((a,i) => {
    if (active === i) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
  for (const track of tracks) scrub(track,y);
  if (!reduced.matches) {
    const scene = summoning.getBoundingClientRect();
    if (scene.top < innerHeight && scene.bottom > y) {
      const approach = clamp((scene.top - y - innerHeight * .14) / (innerHeight * .78));
      const departure = clamp((y - scene.top) / scene.height);
      summoning.style.setProperty('--distance',approach * approach + departure * departure);
    }
  }
  const intro = clamp(scrollY / home.offsetHeight);
  if (intro < 1 || !home.classList.contains('passed')) {
    home.style.setProperty('--exit', reduced.matches ? 0 : intro);
    home.classList.toggle('faded',intro >= 1/2.2);
    home.classList.toggle('passed',intro === 1);
  }
}
function requestSync() {
  if (!pending) requestAnimationFrame(syncPage);
  pending = true;
}
window.addEventListener('scroll',requestSync,{passive:true});
window.addEventListener('resize',alignTracks);
reduced.addEventListener('change',alignTracks);
setPerson(0);
alignTracks();
document.fonts.ready.then(alignTracks);
syncPage();

const gallery = [
  ['dawn','항구의 아침'],['summon','용사 소환'],['yume-story','해 질 무렵의 검술 훈련'],
  ['battle','밀레노바의 전장'],['imperial-hall','개회 전의 의사당'],
  ['ria-story','리아의 연구실'],['justia-story','마왕의 딸'],['diet','제국의회'],
  ['east','아샤문드의 등불'],['west','베라스의 철도'],['tower','마탑의 천문대'],['throne','여든 해의 기다림']
];
const prologue = [
  ['battle','성력 1256년, 용사의 검이 마왕을 쓰러뜨렸다.'],
  ['west','여든 해가 지나고, 전쟁이 휩쓸고 간 땅에 기찻길이 놓였다.'],
  ['tower','마탑의 학자들이 헤아린 마왕의 귀환까지 남은 시간은 스무 해.'],
  ['summon','성력 1336년, 소환진 한가운데서 한 소녀가 눈을 떴다.'],
  ['yume-story','사사키 유메. 사람들은 그 아이를 두 번째 용사라 불렀다.'],
  ['dawn','용사가 첫걸음을 내딛는 날, 당신은 어느 나라를 이끌겠습니까?']
];
const viewer = find('#viewer');
const still = find('.still');
const port = find('.frame-port');
const zoomToggle = find('.zoom-toggle');
function setZoom(zoomed, x = .5, y = .5) {
  port.classList.toggle('zoomed',zoomed);
  zoomToggle.textContent = t(zoomed ? '화면에 맞추기' : '원본 크기로 보기');
  port.scrollLeft = zoomed ? x * still.clientWidth - port.clientWidth/2 : 0;
  port.scrollTop = zoomed ? y * still.clientHeight - port.clientHeight/2 : 0;
}
zoomToggle.onclick = () => {
  const zoomed = !port.classList.contains('zoomed');
  if (still.naturalHeight > still.naturalWidth) setZoom(zoomed,0,0);
  else setZoom(zoomed);
};
still.onclick = e => {
  if (zoomToggle.hidden || !still.naturalWidth) return;
  if (port.classList.contains('zoomed')) return setZoom(false);
  const scale = Math.min(port.clientWidth/still.naturalWidth,port.clientHeight/still.naturalHeight);
  setZoom(true,.5+(e.offsetX-port.clientWidth/2)/(scale*still.naturalWidth),
    .5+(e.offsetY-port.clientHeight/2)/(scale*still.naturalHeight));
};
const playback = find('.playback');
const save = find('.save');
let slides = gallery, frame = 0, timer;
function pause() {
  clearTimeout(timer);
  timer = null;
  playback.setAttribute('aria-label',t('재생'));
  find('use',playback).setAttribute('href','#play');
}
function play() {
  pause();
  playback.setAttribute('aria-label',t('일시 정지'));
  find('use',playback).setAttribute('href','#pause');
  timer = setTimeout(() => {
    if (frame < slides.length - 1) showFrame(frame+1);
    else pause();
  },4900);
}
function showFrame(index) {
  frame = wrap(index,slides.length);
  const [key,text] = slides[frame];
  const isShot = key.startsWith('play-');
  viewer.classList.toggle('game-shot',isShot);
  zoomToggle.hidden = !isShot;
  if (isShot) {
    zoomToggle.disabled = true;
    still.onload = () => { zoomToggle.disabled = false; };
  }
  setZoom(false);
  still.src = asset(key);
  still.alt = t(gallery.find(([k]) => key === k)?.[1] || text);
  save.href = still.src;
  save.setAttribute('aria-label',t(isShot ? '게임 화면 저장' : '일러스트 저장'));
  save.download = 'Yumetoria-' + key + '.webp';
  find('.caption').textContent = t(text);
  find('.count').textContent = (frame+1) + ' / ' + slides.length;
  if (!reduced.matches) still.animate([{opacity:.3},{opacity:1}],{duration:400});
  if (timer) play();
}
function openViewer(story,index,collection=gallery) {
  pause();
  slides = story ? prologue : collection;
  viewer.classList.toggle('story',story);
  viewer.setAttribute('aria-label',t(story ? '프롤로그' : '갤러리'));
  playback.hidden = !story;
  save.hidden = story;
  viewer.showModal();
  showFrame(index);
  if (story && !reduced.matches) play();
}
function paintCollection(items) {
  const grid=find('.prints');
  grid.replaceChildren();
  items.forEach(([key,title],i) => {
  const b = document.createElement('button');
  const img = new Image();
  img.alt = '';
  img.loading = 'lazy';
  img.src = asset(key.startsWith('play-') ? key+'-preview' : key);
  const caption = document.createElement('span');
  caption.textContent = t(title);
  b.append(img,caption);
    b.onclick = () => openViewer(false,i,items);
    grid.append(b);
  });
}
paintCollection(gallery);
language.onChange(() => {
  renderChapter();
  writePlace();
  writePerson(person);
  menu.setAttribute('aria-label',t(header.classList.contains('open') ? '메뉴 닫기' : '메뉴 열기'));
  if (viewer.open) {
    viewer.setAttribute('aria-label',t(slides === prologue ? '프롤로그' : '갤러리'));
    playback.setAttribute('aria-label',t(timer ? '일시 정지' : '재생'));
    showFrame(frame);
  }
  alignTracks();
});
all('[data-watch]').forEach(b => b.onclick = () => openViewer(true,0));
all('[data-move]').forEach(b => b.onclick = () => showFrame(frame+Number(b.dataset.move)));
onSwipe(viewer,d => {
  if (!port.classList.contains('zoomed')) showFrame(frame+d);
});
playback.onclick = () => {
  if (timer) return pause();
  if (frame === slides.length-1) showFrame(0);
  play();
};
find('.close',viewer).onclick = () => viewer.close();
viewer.onclose = pause;
document.addEventListener('visibilitychange',() => { if (document.hidden) pause(); });
document.addEventListener('keydown',e => {
  if (e.key === 'Escape' && header.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  const d = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
  if (!d) return;
  if (viewer.open) {
    if (port.classList.contains('zoomed')) port.scrollBy({left:d*port.clientWidth*.6});
    else showFrame(frame+d);
  }
  else if (e.target.closest('.features')) stepShot(d);
  else if (e.target.closest('.feature-tabs')) {
    goToScene(gameTrack,feature+d);
    chapterButtons[feature].focus({preventScroll:true});
  }
  else if (e.target.closest('.cast-controls')) choosePerson(person+d);
  else if (e.target.closest('.places')) goToScene(worldTrack,place+d);
  else if (e.target.closest('.scenes')) setSky(sky+d);
  else return;
  e.preventDefault();
});
