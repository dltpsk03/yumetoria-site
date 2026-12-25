'use strict';

// The media library follows capture order. Each chapter below refers to the
// same title and screenshot, so the viewer always opens the selected frame.
const captures = {
  arrival: [
    ['소환진 위의 소녀','召喚陣の少女','The Girl in the Summoning Circle','召唤阵中的少女'],
    ['성력 1336년, 아스텔리아 왕궁의 소환진에 불이 들어옵니다. 마왕이 깨어나기까지 남은 20년 동안 유메는 무엇을 배워야 할까요?',
     '聖暦1336年、アステリア王宮の召喚陣が輝きます。魔王が目覚めるまでの20年、ユメに何を学ばせますか？',
     'In HE 1336, a summoning circle lights up in the palace of Astellia. What will you teach Yume in the twenty years before the Demon King wakes?',
     '圣历1336年，阿斯忒莉亚王宫的召唤阵亮了起来。距离魔王苏醒还有二十年，你想让梦学会什么？']
  ],
  main: [
    ['항구에서 시작하는 모험','港から始まる冒険','An Adventure Begins at the Harbor','从港口出发'],
    ['항구에서 리아와 유메가 기다립니다. 새 나라를 골라 첫날을 맞거나, 지난번에 멈췄던 날부터 이야기를 이어 가세요.',
     '港でリアとユメが待っています。国を選んで最初の一日を迎えるもよし、前回の続きから遊ぶもよし。',
     'Ria and Yume are waiting at the harbor. Choose a nation for a new campaign or pick up where you left off.',
     '莉娅和梦在港口等你。选择一个国家开启新战役，或从上次存档的那一天继续。']
  ],
  nations: [
    ['베라스의 다섯 나라','ヴェラスの五か国','Five Nations of Veras','维拉斯的五个国家'],
    ['아스텔리아에서 용사를 키울까요, 마왕령에서 귀환을 준비할까요? 각국의 첫 목표와 난이도를 비교하고 출발할 나라를 정하세요.',
     'アステリアで勇者を育てるか、魔王領で帰還に備えるか。各国の最初の目標と難易度を比べて、出発の地を選びましょう。',
     'Train a hero in Astellia or prepare for the Demon King’s return in The Darkhold. Compare each nation’s difficulty and first objective before you choose.',
     '在阿斯忒莉亚培养勇者，还是在魔王领迎接魔王归来？比较各国的难度和初始目标，选定你的起点。']
  ],
  continents: [
    ['베라스와 아샤문드','ヴェラスとアシャムンド','Veras and Ashamund','维拉斯与阿沙蒙德'],
    ['두 대륙의 국경을 따라 출발할 곳을 찾아보세요. 아스텔리아에서는 남방 개척청을 열어 전쟁으로 끊긴 길을 잇고 정착지를 넓힐 수 있습니다.',
     '二つの大陸の国境をたどり、出発の地を探しましょう。アステリアでは南部開拓庁を通じて戦火で途切れた道をつなぎ、入植地を広げられます。',
     'Trace the borders of two continents. In Astellia, the Southern Development Office lets you rebuild roads lost to war and expand the settlements in the south.',
     '沿着两片大陆的国界寻找起点。在阿斯忒莉亚，你可以通过南方开拓厅修复因战争中断的道路，扩建南部的定居点。']
  ],
  meeting: [
    ['유메와 리아의 첫 만남','ユメとリアの出会い','When Yume Meets Ria','梦与莉娅的初遇'],
    ['낯선 왕궁에서 처음으로 이름을 물어 온 사람은 리아였습니다. 기억의 서에서 두 사람의 첫 대화를 읽고 유메의 수련을 시작하세요.',
     '見知らぬ王宮で、最初に名前を尋ねたのはリアでした。記憶の書で二人の出会いを読み、ユメの訓練を始めましょう。',
     'Ria is the first person to ask Yume her name in the unfamiliar palace. Read their first conversation in the Book of Memories to begin Yume’s training.',
     '在陌生的王宫里，第一个问起梦的名字的人是莉娅。在记忆之书中读完两人的初次对话，开始梦的训练吧。']
  ],
  training: [
    ['왕실 용사 아틀리에','王立勇者アトリエ',"Royal Hero's Atelier",'王室勇者工坊'],
    ['검술과 마법을 익히는 사이에도 휴식은 필요합니다. 유메의 피로를 살펴 한 달 일정을 짜고, 모험에 나설 때 챙겨 줄 장비를 고르세요.',
     '剣術や魔法の稽古の合間には休息も必要です。ユメの疲れ具合を見てひと月の予定を組み、冒険に持たせる装備を選びましょう。',
     'Even a hero needs time off. Check Yume’s fatigue, plan a month of training and rest, and choose the gear she’ll take on her next adventure.',
     '练习剑术和魔法之余，勇者也需要休息。根据梦的疲劳程度安排每月日程，再挑选冒险时要带的装备。']
  ],
  starlight: [
    ['별빛 소환','星光の召喚','Starlight Summoning','星光召唤'],
    ['본편 2화를 마치면 첫 10회 소환은 무료입니다. 그다음부터는 왕실 금고에서 비용이 나갑니다. 100회마다 5성 카드 한 장을 확정으로 얻습니다.',
     '本編第2話を終えると、最初の10連召喚は無料です。以降の費用は王室の金庫から支払われます。100回ごとに星5カードが1枚確定します。',
     'Complete Chapter 2 for ten free summons. The royal treasury pays for subsequent summons. Every 100 summons guarantees a five-star card.',
     '完成主线第2话后，首次十连召唤免费。之后的费用由王室金库支付。每召唤100次，必得一张五星卡。']
  ],
  'holy-see': [
    ['델라 레예카의 교황청','デラ・レエカの教皇庁','The Papacy of Della Leyeka','德拉·雷耶卡的教廷'],
    ['성녀와 교황 사이에서 권력의 무게추가 움직입니다. 교회의 부패를 살피고 각국이 보내는 십일조와 추기경 수를 대조해 보세요.',
     '聖女と教皇の間で権力の均衡が揺れ動きます。教会の腐敗を監視し、各国の十分の一税と枢機卿の数を見比べましょう。',
     'Power shifts between the Saintess and the Pope. Watch for corruption in the Church and compare each nation’s tithes with its seats in the College of Cardinals.',
     '权力的天平在圣女与教皇之间摆动。留意教会的腐败程度，对照各国缴纳的什一税和枢机主教人数。']
  ],
  darkhold: [
    ['마왕령의 섭정','魔王領の摂政','Regent of The Darkhold','魔王领的摄政'],
    ['유스티아가 지켜 온 마왕령에는 어떤 힘이 남았을까요? 군대와 함대의 규모, 소속 시장과 외교 관계를 살펴 귀환에 대비하세요.',
     'ユスティアが守ってきた魔王領には、どれほどの力が残っているでしょうか。陸海軍の規模や所属市場、外交関係を確かめて帰還に備えましょう。',
     'How much strength remains in The Darkhold after eighty years of Justia’s regency? Review its army, fleet, market and diplomatic ties before the Demon King returns.',
     '尤斯蒂娅守护的魔王领还剩多少实力？查看陆军、舰队、所属市场和外交关系，为魔王归来做好准备。']
  ],
  shogun: [
    ['카미나리 황국의 쇼군','神成皇国の将軍','Shogun of the Kaminari Empire','神成皇国的将军'],
    ['코세노스쿠네 나가카게는 한 나라의 통치자이자 군대를 이끄는 장군입니다. 인물 기록에서 쇼군이 지지하는 세력과 직접 거느린 병력을 확인하세요.',
     '巨勢宿禰永景は国を治め、自ら軍を率いる将軍です。人物記録で将軍が支持する勢力や指揮下の部隊を確認しましょう。',
     'Kosenosukune Nagakage rules a nation and commands an army. Open the shogun’s profile to check political ties and troop strength.',
     '巨势宿祢永景既统治国家，也亲自领兵。在人物档案中查看将军支持的势力和直接指挥的部队。']
  ],
  'imperial-diet': [
    ['제후들의 한 표','諸侯の一票','The Princes’ Vote','诸侯的一票'],
    ['그로스샤프트 제국의회 168석 중 슈베리엔 대표단의 의석은 64석입니다. 황제 선거에서 내 편이었던 제후가 새 법안에도 찬성할까요?',
     'グロスシャフト帝国議会の全168議席のうち、シュヴェーリエン代表団は64議席。皇帝選挙で味方だった諸侯は、新しい法案にも賛成してくれるでしょうか。',
     'Schwerien holds 64 of the 168 seats in the Imperial Diet of Grossschaft. Will the princes who backed you in the imperial election support your next bill?',
     '在格罗斯沙夫特帝国议会的168个席位中，施韦林代表团占64席。皇帝选举时支持你的诸侯，还会投票赞成你的新法案吗？']
  ],
  'central-plains': [
    ['대양국의 중원 67주','大猫国の中原六十七州','Great Nyan’s 67 States','大猫国的中原六十七州'],
    ['네 황도 중 어느 곳을 장악하고 있나요? 중원 지도에서 67주의 주인을 확인하고 다섯 권역의 점유율을 비교하세요.',
     '四つの皇都のうち、どこを掌握していますか？ 中原の地図で六十七州の領有国を確認し、五つの地域の支配率を比べましょう。',
     'Which of the four imperial capitals do you hold? Check who controls each of the 67 states in the Central Plains and compare your share of the five regions.',
     '四座皇都中，有几座在你手中？在中原地图上查看六十七州的归属，比较五大区域的控制比例。']
  ],
  assembly: [
    ['갈라테이아 국민의회','ガラテイアの国民議会','Galateia’s National Assembly','加拉蒂亚国民议会'],
    ['과반을 얻으려면 몇 표가 더 필요할까요? 정당별 의석과 선거구 지도를 나란히 놓고, 각 지역에서 어느 정당이 앞서는지 살펴보세요.',
     '過半数まであと何票でしょうか。政党別の議席と選挙区の地図を見比べて、各地でどの党が優勢かを調べましょう。',
     'How many votes short of a majority are you? Compare the seat chart with the electoral map to see which party leads in each district.',
     '距离过半还差多少票？对照各党席位和选区地图，看看每个地区由哪个政党领先。']
  ]
};
const playChapters = [
  [['이야기','物語','Story','故事'],['arrival','meeting','main']],
  [['수련과 소환','育成と召喚','Training & Summoning','培养与召唤'],['training','starlight']],
  [['국가 선택','国家選択','Starting Nations','国家选择'],['nations','continents']],
  [['의회와 교황청','議会と教皇庁','Assemblies & Papacy','议会与教廷'],['imperial-diet','holy-see','assembly']],
  [['통치와 외교','統治と外交','Rule & Diplomacy','统治与外交'],['central-plains','shogun','darkhold']]
];
const gameplayText = [
  ...Object.values(captures).flat(),...playChapters.map(([label])=>label),
  ['게임 화면 저장','ゲーム画面を保存','Save screenshot','保存截图'],
  ['원본 크기로 보기','等倍で表示','View at actual size','查看原始大小'],
  ['화면에 맞추기','画面に合わせる','Fit to screen','适应屏幕'],
  ['모든 게임 화면 보기','ゲーム画面をすべて見る','All screenshots','全部游戏截图']
];
