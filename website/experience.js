'use strict';

// Foreground decorations use different depths from the background paintings.
const passage=find('.passage'), historySection=find('#history');
const storyPanel=find('.cast');
const feather='<svg width="30" height="11" viewBox="0 0 100 34" fill="currentColor"><path d="M99 3C74 0 44 0 21 13L9 25 35 13 6 30C38 37 72 28 83 13L65 21 86 10Z"/><path fill="none" stroke="currentColor" d="M2 32 Q37 15 87 6"/></svg>';
function scatter(selector,count,shape=''){
  const layer=find(selector);
  for(let i=0;i<count;i++){
    const piece=document.createElement('i');
    piece.innerHTML=shape;
    piece.style.cssText='--i:'+i+';--x:'+(11+i*37)%101+'%;--y:'+(i*71+9)%99+'%;--s:'+(i*7%15+7)+'px;--delay:-'+(i*1.47)+'s;--period:'+(7+i%5*2.4)+'s';
    layer.append(piece);
  }
}
scatter('.sky-drift',10,feather);
scatter('.embers',36);
const panels=[home,storyPanel,find('.world')];
for(const panel of panels){
  panel.addEventListener('pointermove',e=>{
    if (e.pointerType!=='mouse'||reduced.matches)return;
    const rect=panel.getBoundingClientRect();
    panel.style.setProperty('--mx',((e.clientX-rect.left)/rect.width-.5)*24+'px');
    panel.style.setProperty('--my',((e.clientY-rect.top)/rect.height-.5)*15+'px');
  });
  panel.addEventListener('pointerleave',()=>{
    panel.style.removeProperty('--mx');panel.style.removeProperty('--my');
  });
}

window.scrollStory=function(){
  const box=historySection.getBoundingClientRect();
  if(box.bottom<0||box.top>innerHeight||reduced.matches)return;
  const p=clamp((header.offsetHeight-box.top)/Math.max(1,box.height-passage.offsetHeight));
  passage.style.setProperty('--rebuild',clamp((p-.26)/.48));
  passage.style.setProperty('--out',clamp((p-.24)/.25));
  passage.style.setProperty('--in',clamp((p-.51)/.25));
  passage.style.setProperty('--travel',p);
};
window.scrollStory();
const visible=new IntersectionObserver(entries=>{
  entries.forEach(e=>e.target.classList.toggle('on-screen',e.isIntersecting));
});
[...panels,passage,summoning].forEach(el=>visible.observe(el));
const dial=find('.summoning .dial');
if(dial)dial.setAttribute('aria-hidden','true');

const profiles=[
  ['AST','왕실 용사 아틀리에','소환','검을 쥔 손',
   '처음부터 검을 잘 다루는 용사는 아니었다. 유메가 불러낼 수 있는 것은 무기와 성유물. 그것을 다루는 법은 왕실의 수련장에서 하루씩 배워야 한다.',
   '리아 폰 아스트라','유메가 가진 힘을 알아본 마탑주. 마왕을 영원히 추방하기 위해 유메의 도움이 필요하다.','yume-story'],
  ['ILL','마탑 평의회','추방마법','언젠가 끝날 싸움을 위해',
   '스무 살에 마탑을 이끄는 리아에게는 두 가지 숙제가 있다. 서로 다른 학파를 한자리에 앉히는 일과, 백 년마다 돌아오는 마왕을 막을 방법을 찾는 일이다.',
   '사사키 유메','이세계에서 온 두 번째 용사. 리아가 준비하는 추방마법과 유메의 소환 능력은 같은 적을 향한다.','ria-story'],
  ['DEM','마왕령 섭정','전후 교섭','왕관이 남긴 약속',
   '밀레노바에서 아버지를 잃은 유스티아는 살아남은 이들을 데리고 국경을 넘었다. 패전 이듬해, 섭정은 홀로 적국의 수도에 들어갔다.',
   '마왕','유스티아가 여든 해 동안 옥좌를 비워 둔 이유. 다른 나라가 두려워하는 귀환을 딸은 기다리고 있다.','justia-story'],
  ['SCH','그로스샤프트 제국의회','황제 선거','왕관과 한 표',
   '슈베리엔의 대공이자 제후들이 뽑은 황제. 빌헬미나에게는 제국의 법을 바꾸는 일만큼이나 자기 영지의 농노제를 개혁하는 일도 어렵다.',
   '아스트리드 폰 슈베리엔','빌헬미나의 딸이자 황태녀. 황위를 누가 이을지는 제후들의 다음 선거에 달려 있다.','diet']
];
// Four hand-drawn Latin name marks, decorative only. The real names are text.
const signs=[
 'M14 15 Q13 81 68 16 Q52 98 22 89 Q4 84 61 61 C86 56 85 40 78 45 Q65 83 97 43 Q89 72 116 43 L111 61 Q145 23 134 56 Q159 30 151 54 Q150 69 180 51 Q194 33 176 42 Q154 73 217 43 M42 76 Q110 59 220 68',
 'M22 69 Q58 -2 56 18 Q36 45 29 33 C51 -5 156 19 53 44 Q81 35 96 70 T197 70 M79 55 Q121 25 99 45 Q81 76 132 45 Q148 32 146 43 C128 33 100 80 150 42 Q140 75 204 32 M114 27 l5 -5 M161 21l5-12 4 11 12 3-13 4-4 13-4-13-10-4Z',
 'M6 38 Q64 8 95 16 M62 12 Q45 107 16 80 Q-2 64 65 54 Q77 28 70 54 Q68 72 89 43 Q77 73 113 39 Q101 45 109 54 Q112 65 97 60 Q107 62 143 23 L125 58 Q132 63 158 39 Q147 69 178 48 Q199 32 191 44 C184 29 151 81 193 42 Q186 67 219 45 M111 38 L170 30 M162 26l3-4 M27 80Q107 59 223 75',
 'M11 10 Q6 105 34 24 Q21 105 65 9 Q93 -4 56 44 L48 60 Q57 47 62 42 Q49 71 82 35 C103 5 67 38 69 56 Q80 46 86 24 L76 60 Q94 35 91 52 C87 64 117 34 103 43 Q89 70 123 33 Q139 14 113 58 Q137 30 128 54 Q148 34 141 55 Q163 28 153 56 Q176 27 168 53 Q186 35 181 54 C191 64 210 29 195 45 Q180 69 208 41 Q199 63 227 39 M60 71 L215 63 M162 33l3-5'
];
const record=find('#record');
const closeRecord=find('.close',record);
closeRecord.onclick=()=>record.close();
function displayRecord(contents,kind) {
  record.className=kind;
  find('.record-body').innerHTML=contents;
  record.showModal();
  record.scrollTop=0;
  closeRecord.focus({preventScroll:true});
}
function refreshCast(i){
  const [tag]=profiles[i];
  find('.autograph').innerHTML='<svg viewBox="0 0 240 100"><path pathLength="1" d="'+signs[i]+'"/></svg>';
  const atmos=find('.cast-atmosphere');
  atmos.innerHTML='<div class="dial"></div><img src="'+flagOf(tag)+'" alt="">';
  find('.cast-particles').replaceChildren();
  scatter('.cast-particles',i===2?24:15,i===0?feather:'');
  const crest=find('.cast-more');
  crest.style.setProperty('--country','url("'+flagOf(tag)+'")');
}
if (characters.dataset.actor) {
  characters.addEventListener('castchange',e=>refreshCast(e.detail));
  refreshCast(person);
} else {
  // Older cached site.js only updates the selected portrait.
  const syncPortrait=()=>{
    characters.dataset.actor=people[person][0];
    refreshCast(person);
  };
  new MutationObserver(syncPortrait).observe(find('.cast-controls'),{
    subtree:true,attributes:true,attributeFilter:['aria-pressed']
  });
  syncPortrait();
}
find('#profile-open').onclick=()=>{
  const i=person, [tag,group,ability,title,description,related,relation,painting]=profiles[i];
  const name=castButtons[i].getAttribute('aria-label');
  displayRecord(`<img class="record-art" src="${asset(painting)}" alt="">
    <article><div class="affiliation"><img src="${flagOf(tag)}" alt="">${t(people[i][2])}</div>
    <h2 id="record-title">${name}</h2><p class="origin">${t(group)}　·　${t(ability)}</p>
    <h3>${t(title)}</h3><p>${t(description)}</p><h3>${t('인연')}　${t(related)}</h3><p>${t(relation)}</p>
    <button class="find-realm">${t('지도에서 국가 보기')} <svg><use href="#next"/></svg></button></article>`,'dossier');
  find('.find-realm',record).onclick=()=>{
    record.close();
    visitNation(tag);
  };
};
find('#art-open').onclick=()=>openViewer(false,person,profiles.map((row,i)=>[row[7],castButtons[i].getAttribute('aria-label')]));
function collection(index) {
  if(index===0)return gallery;
  if(index===3)return featureShots;
  const [prefix,size]=index===1?['wall-','1920 × 1080']:['phone-','1080 × 1920'];
  return people.map(([id],i)=>[prefix+id,castButtons[i].getAttribute('aria-label')+' · '+size]);
}
const tabs=all('.collections button');
tabs.forEach((btn,i)=>btn.onclick=()=>{
  press(tabs,i);
  find('.prints').dataset.mode=i;
  paintCollection(collection(i));
});
find('.all-shots').onclick=()=>tabs[3].click();
const betaLaunch=['2026.12.26','공지','유메토리아 베타를 출시했습니다','dawn',
    '12월 26일부터 Steam 창작마당에서 유메토리아를 구독하고 바로 플레이할 수 있습니다. Victoria 3 본편만 있으면 됩니다.',
    '성력 1336년 1월 1일, 아스텔리아 왕궁에 사사키 유메가 소환됩니다. 아스텔리아로 시작했다면 본편 1화를 마치고 왕실 용사 아틀리에에서 유메의 첫 수련 일정을 짜 보세요.',
    '알파 때부터 함께해 주신 분들께 감사드립니다. 여러분이 처음으로 선택한 나라의 이야기를 들려주세요.','#guide','설치 안내'];
const articles=[
  betaLaunch,
  ['2026.12.25','업데이트','알파 0.3과 성야 특전','play-arrival-preview',
    '유메토리아를 플레이하고 의견을 보내 주신 모든 분께 감사드립니다. 성력 1336년 1월 1일, 새 게임에서 만나요!',
    '사전 알파테스트에 함께해 주신 분들을 위해 성야 선물을 준비했습니다. 유메 아틀리에에서 특전 코드를 입력하고 사사키 유메의 산타걸 의상을 받아 가세요.','#gift','성야 특전 코드 보기'],
  ['2026.12.24','개발 소식','두 대륙의 국경을 한눈에','play-continents-preview',
    '성력 1336년 첫날의 지도를 웹에서 펼쳐 볼 수 있습니다. 124개국의 국경을 그린 뒤, 두 대륙에서 여덟 나라를 골라 첫 목표를 적었습니다.',
    '지도의 국기나 영토를 누르면 그 나라의 통치자와 사정을 확인할 수 있습니다. 세계 전체를 보려면 전 세계를 누르세요.','#atlas','지도 열기'],
  ['2026.12.18','업데이트','알파 0.1.2 · 마탑과 왕실','tower',
    '일루미나티아 법국의 마도교류협약에 아스텔리아와 델라 레예카, 가도 다섯 나라가 참여합니다. 법국은 광산과 항구를 정비했고 마왕령에서는 마왕이 돌아올 때까지 유스티아가 섭정을 맡습니다.',
    '왕실 용사 아틀리에에서 균형 발전을 한 달 유지하면 무력과 마법, 매력이 각각 0.55씩 늘어납니다. 같은 달에 여러 번 소환하면 국고 지출과 유메의 피로가 함께 늘어납니다.',
    '시작 시점의 법과 건물이 바뀌었습니다. 성력 1336년 1월 1일 새 게임으로 시작하세요.','#guide','설치 안내'],
  ['2026.12.18','플레이 가이드','아스텔리아에서 보내는 첫 달','yume-story',
    '용사 소환이 끝나면 왼쪽에서 유메 연대기와 기억의 서를 여세요. 본편 1화가 끝나면 아틀리에에서 유메의 수련을 정할 수 있습니다.',
    '2화를 마치면 첫 10회 소환은 무료입니다. 마지막 카드를 확인한 다음 보상 수령을 눌러야 소지품이 늘어납니다.',
    '이제 남방 개척청에서 길을 막는 조건을 확인하세요. 용사를 훈련하는 동안 왕국은 원정대가 떠날 길을 준비할 수 있습니다.','#game','플레이 화면 보기']
];
const cover=find('.cover');
function showCover(i){
  cover.classList.toggle('launch',articles[i]===betaLaunch);
  cover.style.backgroundImage='url("'+asset(articles[i][3])+'")';
}
const loadNews=new IntersectionObserver(entries=>{
  if(entries.some(e=>e.isIntersecting)){
    if (!cover.style.backgroundImage)showCover(0);
    loadNews.disconnect();
  }
},{rootMargin:'550px'});
loadNews.observe(cover);
articles.forEach((article,i)=>{
  const [date,kind,title,image,...content]=article;
  const row=document.createElement('button');
  row.setAttribute('aria-haspopup','dialog');
  const label=()=>{
    row.innerHTML=`<span>${t(kind)}　<time datetime="${date.replaceAll('.','-')}">${date}</time></span><strong>${t(title)}</strong><svg><use href="#next"/></svg>`;
  };
  label();
  language.onChange(label);
  row.onmouseenter=row.onfocus=()=>showCover(i);
  row.onclick=()=>{
    displayRecord(`<img class="record-art" src="${asset(image)}" alt="">
      <article><div class="affiliation">${t(kind)}　${date}</div>
      <h2 id="record-title">${t(title)}</h2>
      ${content.slice(0,-2).map(p=>'<p>'+t(p)+'</p>').join('')}
      <a class="find-realm" href="${content.at(-2)}">${t(content.at(-1))} <svg><use href="#next"/></svg></a></article>`,article===betaLaunch?'article launch':'article');
    find('a',record).onclick=()=>record.close();
  };
  if(article===betaLaunch) find('.edition').onclick=row.onclick;
  find('.posts').append(row);
});

const methods=all('.methods button');
function recipe(i){
  press(methods,i);
  const materials=i===0?['마석 24','강철 10','유리 10']:['고위마석 14','마력 15','강철 14','유리 10'];
  find('.resources div').replaceChildren(...materials.map(name=>{
    const item=document.createElement('span');
    item.textContent=t(name);
    return item;
  }));
  find('.output strong').textContent=i===0?'75':'100';
  find('.recipe').classList.toggle('advanced',i===1);
  cascade(all('.resources span,.output strong'),i===0?-1:1);
}
methods.forEach((b,i)=>b.onclick=()=>recipe(i));
recipe(0);
language.onChange(()=>{
  paintCollection(collection(tabs.findIndex(b=>b.getAttribute('aria-pressed')==='true')));
  recipe(methods.findIndex(b=>b.getAttribute('aria-pressed')==='true'));
});
