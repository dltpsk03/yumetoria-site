'use strict';

// Shared links use stable content keys, independent of the reader's language.
function viewLink(view, tag) {
  const url = new URL(location.href);
  url.search = url.hash = '';
  if (view === 'atlas') url.hash = 'atlas/' + (tag || realms[atlas.selected][0]);
  else if (view === 'characters') url.hash = 'characters/' + people[person][0];
  else if (view && view !== 'home') url.hash = view;
  return url;
}
// Update a detail link on deliberate choices, never while rendering scroll frames.
function updateDetail(view) {
  if (location.hash.split('/')[0] !== '#' + view) return;
  const url = viewLink(view);
  if (url.href !== location.href) history.replaceState(history.state,'',url);
}
find('#copy').onclick = () => {
  const active = nav.find(link => link.hasAttribute('aria-current'));
  const gift = find('#gift').getBoundingClientRect();
  const atGift = gift.top < innerHeight / 2 && gift.bottom > header.offsetHeight;
  copyPage(viewLink(atGift ? 'gift' : active?.hash.slice(1)).href);
};
all('[data-copy-view]').forEach(b => {
  b.onclick = () => copyPage(viewLink(b.dataset.copyView).href);
});

function visitNation(tag) {
  const index = realms.findIndex(row => row[0] === tag);
  if (index < 0) return;
  const url = viewLink('atlas',tag);
  if (location.href !== url.href) history.pushState(null,'',url);
  atlas.select(index);
  const mapSection = find('#atlas');
  mapSection.scrollIntoView({behavior:'instant'});
  const title = find('#atlas-heading');
  title.tabIndex = -1;
  title.focus({preventScroll:true});
}

// Detail fragments have no native anchor. This stops WebKit jumping back to
// the first frame of the pinned sequence after a character link has loaded.
function restoreView() {
  const [view, key] = location.hash.split('/');
  if (!key) return;
  if (view === '#atlas') {
    const i = realms.findIndex(r => r[0] === key);
    if (i >= 0) {
      atlas.select(i);
      find('#atlas').scrollIntoView({behavior:'instant'});
    }
  } else if (view === '#characters') {
    const i = people.findIndex(r => r[0] === key);
    if (i >= 0) {
      goToScene(castTrack,i);
      if (!castTrack.pinned) characters.scrollIntoView({behavior:'instant'});
    }
  }
}
document.fonts.ready.then(() => requestAnimationFrame(restoreView));
window.addEventListener('hashchange', () => requestAnimationFrame(restoreView));

(() => {
  const dialog = find('#finder');
  const title = find('#finder-heading');
  const mark = find('.voyage-mark span');
  const back = find('.voyage-back');
  const options = find('.voyage-options');
  const result = find('.recommendation');
  const ruler = find('.ruler',dialog);
  const artwork = find('.voyage-art');
  const topics = [
    {
      name:'용사와 마왕의 귀환', scene:'yume-story',
      question:'마왕이 돌아올 때까지 누구와 함께할까요?',
      choices:[['AST','유메를 훈련시키고 남부를 재건한다','west'],
               ['DEM','유스티아와 함께 세 거점을 지킨다','throne']]
    },
    {
      name:'마법과 신앙의 힘', scene:'tower',
      question:'의견이 갈린 이들을 어떻게 모을까요?',
      choices:[['ILL','마법사들을 모아 추방마법을 연구한다','tower'],
               ['HLY','성녀와 교황의 두 인장으로 공의회를 이끈다','imperial-hall']]
    },
    {
      name:'궁정의 협상과 개혁', scene:'diet',
      question:'어떤 자리에서 설득에 나설까요?',
      choices:[['SCH','제국의회에서 제후들의 지지를 얻는다','imperial-hall'],
               ['SEJ','여섯 정파 앞에서 교육 예산을 지켜낸다','east']]
    },
    {
      name:'바다의 주도권을 건 싸움', scene:'east',
      question:'항구에 낯선 배가 나타났습니다.',
      choices:[['KAM','개항을 준비하고 근대 함대를 키운다','east'],
               ['BAN','선장들과 해협을 지나는 배의 호송료를 정한다','east']]
    }
  ];
  let topic, match, previousButton, shownScene, revision = 0;

  // Keep the previous painting until its replacement decodes, even on rapid hover.
  async function paint(scene) {
    if (shownScene === scene) return;
    shownScene = scene;
    const token = ++revision;
    const img = new Image();
    img.className = 'vista';
    img.alt = '';
    img.src = asset(scene);
    try { await img.decode(); } catch { if (token === revision) shownScene = null; return; }
    if (token !== revision) return;
    const old = find('.vista',artwork);
    old.className = 'departing';
    artwork.prepend(img);
    if (!reduced.matches) {
      const leave = old.animate([{opacity:1},{opacity:0}],{duration:420,fill:'forwards'});
      img.animate([{transform:'scale(1.07)'},{transform:'none'}],{duration:720,easing:'ease-out'});
      await leave.finished.catch(()=>{});
    }
    old.remove();
  }

  function choice(text, scene, action, index, tag) {
    const b = document.createElement('button');
    b.type = 'button';
    const motif = document.createElement('span');
    if (tag) {
      const flag = new Image();
      flag.src = flagOf(tag);
      flag.alt = '';
      motif.append(flag);
    } else {
      motif.innerHTML = '<svg aria-hidden="true"><use href="#star"/></svg>';
    }
    b.append(motif,document.createTextNode(t(text)));
    b.insertAdjacentHTML('beforeend','<svg class="point" aria-hidden="true"><use href="#next"/></svg>');
    function preview() {
      paint(scene);
      dialog.style.setProperty('--bearing',(index*42-24)+'deg');
    }
    b.onfocus = preview;
    b.onpointerenter = event => { if (event.pointerType === 'mouse') preview(); };
    b.onclick = action;
    options.append(b);
  }
  function render(focusIndex) {
    const stage = match ? 'result' : topic ? 'choice' : 'start';
    dialog.dataset.stage = stage;
    back.hidden = !topic;
    options.replaceChildren();
    result.hidden = !match;
    ruler.hidden = !match;
    if (!match) mark.textContent = t(topic ? topic.name : '첫 나라 찾기');
    if (match) {
      const [tag,,scene] = match;
      const [,name,level,leader,image,,,,goal] = realms.find(row => row[0] === tag);
      mark.textContent = t('추천 국가') + '  ·  ' + t(level);
      paint(scene);
      ruler.src = asset(image);
      title.textContent = t(name);
      const flag = new Image();
      flag.src = flagOf(tag);
      flag.alt = '';
      find('.office',dialog).replaceChildren(flag,document.createTextNode(t(leader)));
      find('.goal',dialog).textContent = t(goal);
      find('a[href="#atlas"]',dialog).onclick = e => {
        e.preventDefault();
        dialog.close();
        visitNation(tag);
      };
    } else if (topic) {
      title.textContent = t(topic.question);
      paint(topic.scene);
      topic.choices.forEach((row,i) => choice(row[1],row[2],() => {
        previousButton = i;
        match = row;
        render();
      },i,row[0]));
    } else {
      title.textContent = t('어떤 이야기가 끌리나요?');
      paint(topics[0].scene);
      topics.forEach((row,i) => choice(row.name,row.scene,() => {
        topic = row;
        render();
      },i));
    }
    dialog.scrollTop = 0;
    (options.children[focusIndex] || title).focus({preventScroll:true});
    if (!reduced.matches) {
      const panel = find('.voyage-copy');
      panel.getAnimations().forEach(a => a.cancel());
      panel.animate([{opacity:0,transform:'translateX(-16px)'},{opacity:1,transform:'none'}],
        {duration:340,easing:'cubic-bezier(.2,.75,.2,1)'});
    }
  }
  back.onclick = () => {
    if (match) {
      match = null;
      render(previousButton);
    } else {
      const i = topics.indexOf(topic);
      topic = null;
      render(i);
    }
  };
  function reset() {
    topic = match = null;
    dialog.style.setProperty('--bearing','0deg');
    render();
  }
  find('.restart',dialog).onclick = reset;
  find('.voyage-close').onclick = () => dialog.close();
  find('a[href="#guide"]',dialog).onclick = e => {
    e.preventDefault();
    dialog.close();
    history.pushState(null,'',viewLink('guide'));
    find('#guide').scrollIntoView({behavior:'instant'});
    find('#guide .steam').focus({preventScroll:true});
  };
  function openFinder(opener) {
    if (dialog.open) return;
    opener.focus({preventScroll:true});
    dialog.showModal();
    reset();
  }
  all('[data-find-country]').forEach(b => b.onclick = () => openFinder(b));
  // A campaign can link straight to the first question.
  function openFromLink() {
    if (location.hash === '#find-country') openFinder(find('#home [data-find-country]'));
    else if (dialog.open) dialog.close();
  }
  dialog.onclose = () => {
    if (location.hash !== '#find-country') return;
    history.replaceState(null,'',viewLink('home'));
    window.scrollTo({top:0,behavior:'instant'});
  };
  window.addEventListener('hashchange',openFromLink);
  openFromLink();
})();
