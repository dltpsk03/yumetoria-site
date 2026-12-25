'use strict';

const realms = [
  ['AST','아스텔리아 왕국','입문','국왕 루돌프 3세','leader-ast',1494,321,
    '일곱 나라가 선대 용사에게 왕관을 바쳐 세운 왕국. 왕성에는 새 용사가 왔지만, 남쪽의 길은 아직 저주에 가로막혀 있다.',
    '유메의 첫 수련을 정하고 남방 개척청에서 가도 복구를 시작하세요.'],
  ['ILL','일루미나티아 법국','입문','마탑주 리아 폰 아스트라','ria',1599,305,
    '피난길의 마법사들이 세운 아카데미가 한 나라가 되었다. 리아는 대륙의 중재자로 남으려 하지만, 평의회의 생각은 다르다.',
    '마탑의 개혁 방침을 정하고 마왕을 추방할 마법을 연구하세요.'],
  ['HLY','델라 레예카','보통','성녀 달리아 루스데나','leader-hly',1505,349,
    '성녀와 교황이 인장을 하나씩 나누어 쥔 성국. 십일조 장부를 둘러싼 다툼에 또 다른 성녀가 나타났다는 소문까지 번진다.',
    '밀레노바의 교구를 정비하고 두 인장으로 공의회를 이끄세요.'],
  ['SCH','슈베리엔 대공국','도전','여제 빌헬미나 3세','wilhelmina',1795,332,
    '제후들의 표로 황위를 얻은 빌헬미나. 대공국 안에서는 농노제가 개혁의 발목을 잡고, 제국의회에서는 제후들이 저마다 대가를 요구한다.',
    '황제 선거와 법안 표결의 지지표를 따로 세고 동맹을 확보하세요.'],
  ['DEM','마왕령','도전','섭정 유스티아 루시페르네','justia',1764,545,
    '마왕이 사라진 뒤 여든 해 동안 섭정이 지켜 온 땅. 이제 아버지가 돌아올 날이 다가온다.',
    '세 거점을 지키며 마왕의 귀환에 대비하세요.'],
  ['SEJ','세진국','보통','국왕 송현','leader-sej',913,307,
    '대양국과 카미나리 황국 사이에 자리한 반도 왕국. 여섯 정파가 모이는 어전에서 국왕은 나라의 돈을 어디에 썼는지 밝혀야 한다.',
    '교육에 투자하고 내해의 두 강국과 교섭해 자립의 길을 여세요.'],
  ['KAM','카미나리 황국','보통','쇼군 코세노스쿠네 나가카게','leader-kam',909,598,
    '현인신의 신권과 쇼군의 무력이 함께 다스리는 열도. 굳게 닫은 항구로 낯선 책과 개항을 요구하는 외국 함선이 밀려온다.',
    '개항을 준비하고 근대 함대와 마도 병기를 갖추세요.'],
  ['BAN','반딧해국','도전 추천','선장 아복 반딧','leader-ban',803,512,
    '관청보다 선장의 도장이 더 잘 통하는 네 섬. 해협을 지나는 배를 약탈할지, 호송 계약을 맺을지에 따라 이웃 나라와의 관계가 달라진다.',
    '다섯 해마다 선장들의 몫을 정산하고 호송 수입으로 함대를 키우세요.']
];
const flagOf = tag => asset('flag-' + tag.toLowerCase());
const atlas = (() => {
  const sea=find('.sea'), map=find('.cartography'), pins=find('.pins'), paper=find('.gazette');
  const regions=all('.regions button'), zoomers=all('[data-zoom]');
  const dots=[], flags=[], paths=[];
  const shortNames = {AST:'아스텔리아',ILL:'일루미나티아',HLY:'델라',SCH:'슈베리엔',
    DEM:'마왕령',SEJ:'세진',KAM:'카미나리',BAN:'반딧'};
  let selected=0, region='west', x=1632, y=414, zoom=1, drag;
  const limit=(v,a,b)=>Math.min(b,Math.max(a,v));
  const minZoom=()=>Math.min(sea.clientWidth/2080,sea.clientHeight/946);
  function draw() {
    const w=sea.clientWidth,h=sea.clientHeight;
    x=limit(x,Math.min(1024,w*.4/zoom),2048-Math.min(1024,w*.4/zoom));
    y=limit(y,Math.min(452,h*.36/zoom),904-Math.min(452,h*.36/zoom));
    const tx=w/2-x*zoom,ty=h/2-y*zoom;
    map.style.transform='translate('+tx+'px,'+ty+'px) scale('+zoom+')';
    dots.forEach((b,i)=>{
      const [, , , , ,cx,cy]=realms[i];
      const ax=tx+cx*zoom,ay=ty+cy*zoom;
      b.style.transform='translate('+ax+'px,'+ay+'px)';
      b.classList.toggle('dense',zoom<1.15);
      b.toggleAttribute('inert',ax<0||ay<0||ax>w||ay>h);
    });
    zoomers[0].disabled=zoom<=minZoom()+.001;
    zoomers[1].disabled=zoom>=5;
    regions.forEach(b=>b.setAttribute('aria-pressed',b.dataset.region===region));
  }
  function focus(i) {
    region='target';
    x=realms[i][5]; y=realms[i][6];
    zoom=limit(Math.min(sea.clientWidth/300,sea.clientHeight/222),1.2,4.2);
    draw();
  }
  function select(i,center=true) {
    const [tag,name,level,ruler,image,,,intro,task]=realms[i];
    selected=i;
    press(dots,i);press(flags,i);
    paths.forEach((p,n)=>p.classList.toggle('marked',n===i));
    find('.flag',paper).src=flagOf(tag);
    find('.flag',paper).alt=t('{name} 국기').replace('{name}',t(name));
    find('.sovereign',paper).src=asset(image);
    find('.difficulty',paper).textContent=t(i<5?'베라스':'아샤문드')+'   /   '+t(level);
    find('h3',paper).textContent=t(name);
    find('.leader',paper).textContent=t(ruler);
    find('.conflict',paper).textContent=t(intro);
    find('.mandate',paper).textContent=t(task);
    cascade(all('.sovereign,.nation-copy',paper),1);
    if(center)focus(i);
  }
  function setRegion(key,choose=true){
    region=key;
    const east=key==='east';
    if(choose&&key!=='all'&&east!==(selected>=5))select(east?5:0,false);
    const area=key==='west'?[1640,420,800,670]:east?[638,452,1030,920]:[1024,452,2080,946];
    [x,y]=area;
    zoom=Math.min(sea.clientWidth/area[2],sea.clientHeight/area[3]);
    draw();
  }
  function choose(i) {
    select(i);
    updateDetail('atlas');
  }
  realms.forEach(([tag,name],i)=>{
    const path=document.createElementNS('http://www.w3.org/2000/svg','path');
    path.setAttribute('d',borders[tag]);
    path.onclick=()=>choose(i);
    find('svg',map).append(path);
    paths.push(path);
    const pin=document.createElement('button'),flag=document.createElement('button');
    pin.innerHTML='<span></span>';
    flag.innerHTML='<img src="'+flagOf(tag)+'" alt=""><span></span>';
    function label() {
      pin.title=t(name);
      pin.setAttribute('aria-label',t('{name} 확대').replace('{name}',t(name)));
      find('span',pin).textContent=t(name);
      find('span',flag).textContent=t(shortNames[tag]);
      flag.setAttribute('aria-label',t(name));
    }
    label();
    language.onChange(label);
    pin.onclick=flag.onclick=()=>choose(i);
    pins.append(pin);dots.push(pin);
    find('.countries').append(flag);flags.push(flag);
  });
  regions.forEach(b=>b.onclick=()=>{
    const previous=selected;
    setRegion(b.dataset.region);
    if (selected !== previous) updateDetail('atlas');
  });
  zoomers.forEach(b=>b.onclick=()=>{
    region='custom';zoom=limit(zoom*Math.pow(1.55,Number(b.dataset.zoom)),minZoom(),5);draw();
  });
  find('#recenter').onclick=()=>focus(selected);
  sea.addEventListener('pointerdown',e=>{
    if(e.button||!e.isPrimary)return;
    drag={x,y,sx:e.clientX,sy:e.clientY,id:e.pointerId};
  });
  sea.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.sx,dy=e.clientY-drag.sy;
    if(!drag.moving && Math.hypot(dx,dy)<6)return;
    drag.moving=true;
    sea.setPointerCapture(e.pointerId);
    sea.classList.add('dragging');
    region='custom'; x=drag.x-dx/zoom; y=drag.y-dy/zoom;draw();
  });
  for(const event of ['pointerup','pointercancel','pointerleave','lostpointercapture']){
    sea.addEventListener(event,e=>{
      if(!drag || e.pointerId!==drag.id || (event==='lostpointercapture' && e.target!==sea))return;
      drag=null;
      sea.classList.remove('dragging');
    });
  }
  function fit(){
    if(region==='target')focus(selected);
    else if(region==='custom')draw();
    else setRegion(region,false);
  }
  new ResizeObserver(fit).observe(sea);
  select(0,false);fit();
  language.onChange(()=>select(selected,false));
  return {select, get selected() { return selected; }};
})();
