import {ENEMY_ROSTER} from './enemy-roster.mjs?v=1.6.1';
const rows=[
['Tokyo Rooftops','東京天台','Spider Man','蜘蛛男','shocker','city','#4699ed','#b7ebff','#b94e3b'],
['Yokohama Harbor','橫濱港','Bat Man','蝙蝠男','shocker','harbor','#1e4c77','#eaba91','#a05839'],
['Shinjuku Nights','新宿夜城','Ikadevil','魷魚惡魔','shocker','city','#18274e','#704e9e','#764439'],
['Tokyo Industrial District','東京工業區','Garagaranda','加拉加蘭達','shocker','factory','#384e60','#d7a278','#8d6b46'],
['Kyoto Temple Street','京都寺町','Scissors Jaguar','剪刀美洲豹','destron','temple','#629cbb','#e9d8a4','#8e3f32'],
['Lake Biwa','琵琶湖','Kame Bazooka','龜怪人','destron','lake','#71a1cb','#d8f4e5','#63714a'],
['Nara Forest','奈良森林','Sai Tank','犀牛坦克','destron','forest','#368a8b','#f8e6a4','#786549'],
['Osaka Castle','大阪城','Marshal Armor','鎧甲元帥','destron','temple','#4665a4','#ffc8a0','#715447'],
['Kobe Port','神戶港','Apollo Geist','阿波羅蓋斯特','god','harbor','#438bbb','#a0d7ea','#778593'],
['Mt. Fuji Base','富士山基地','King Dark','黑暗大王','god','mountain','#7cb2df','#eff7ff','#677b82'],
['Yakushima Forest','屋久島森林','Snake Beastman','蛇獸人','gedon','forest','#266b5c','#c7e49c','#745f38'],
['Kagoshima Volcano','鹿兒島火山','Dobsonfly Beastman','蛇蛉獸人','gedon','mountain','#63385b','#ffb061','#53484e'],
['Okinawa Ruins','沖繩遺跡','Ten-Faced Demon Gorgos','十面鬼','gedon','temple','#258998','#f5d593','#856b45'],
['Izu Coast','伊豆海岸','Emperor Zero','零大帝','garanda','lake','#1e5e93','#eed0b6','#8c7366'],
['Nagoya City','名古屋市','Hundred-Eyed Titan','百目泰坦','black','city','#2d3b71','#feac7a','#70506f'],
['Hiroshima Factory','廣島工廠','Steel Staff Officer','鋼鐵參謀','delza','factory','#2f3548','#a8b6c9','#626570'],
['Hokkaido Snowfield','北海道雪原','Eagle Commander','荒鷹師團長','delza','mountain','#47738c','#d5edf5','#777b92'],
['Nikko Shrine','日光神社','Skull Major','骷髏少佐','delza','temple','#2d4773','#d7a9c1','#6e493e'],
['Mt. Aso','阿蘇山','Wolf Chief','狼長官','delza','mountain','#40274d','#e58967','#6e453b'],
['Tokyo Final Showdown','東京最終決戰','General Shadow','影子將軍','delza','city','#181733','#d77365','#663e57']
];
// Original-series creature identities from the Toei official character guide.
// Art is newly drawn for this fan game, not downloaded from the guides.
// Late BLACK/RX appearances are intentional crossover cameos, not canon alliances.
const monsters=[
['scorpion','Scorpion Man','Kamen Rider / Shocker',742,'medium'],
['sarracenian','Sarracenian','Kamen Rider / Shocker',743,'light'],
['hitodenger','Hitodenger','Kamen Rider / Shocker',754,'heavy'],
['tvfly','TV Fly','Kamen Rider V3 / Destron',1271,'light'],
['sawlizard','Saw Lizard','Kamen Rider V3 / Destron',1276,'medium'],
['drillmole','Drill Mole','Kamen Rider V3 / Destron',1280,'heavy'],
['neptune','Neptune','Kamen Rider X / GOD',1606,'heavy'],
['panick','Panick','Kamen Rider X / GOD',1607,'light'],
['icarus','Birdman Icarus','Kamen Rider X / GOD',1612,'light'],
['crocodile','Crocodile Beastman','Kamen Rider Amazon / Gedon',1203,'heavy'],
['crab','Crab Beastman','Kamen Rider Amazon / Gedon',1204,'medium'],
['mushroom','Mushroom Beastman','Kamen Rider Amazon / Garanda',1215,'light'],
['mechagorilla','Mecha Gorilla','Kamen Rider Stronger / Black Satan',1659,'heavy'],
['stagbeetle','Stag Beetle Kikaijin','Kamen Rider Stronger / Black Satan',1660,'medium'],
['gorgom-bat','Gorgom Bat Monster','Kamen Rider BLACK / Gorgom',1462,'light'],
['mammoth','Mammoth Monster','Kamen Rider BLACK / Gorgom',1476,'heavy'],
['gainagamos','Gaina Gamos','Kamen Rider BLACK RX / Crisis',1545,'light'],
['gungadin','Gungadin','Kamen Rider BLACK RX / Crisis',1530,'heavy']
];
const originalMonsters=monsters.map(([id,name,series,n,tier])=>({id,name,series,tier,sprite:'monster-'+id+'.png',source:'https://www.kamen-rider-official.com/zukan/phantoms/'+n}));
const extraNames={'boss1.png':'Spider Man','boss2.png':'Bat Man','boss5.png':'Scissors Jaguar','boss6.png':'Kame Bazooka','boss7.png':'Sai Tank','boss11.png':'Snake Beastman','boss12.png':'Dobsonfly Beastman','new-monster-snow-wolf.png':'Yuki Ookami','new-monster-hammer-jelly.png':'Hammer Jellyfish','new-monster-eiking.png':'Eiking','new-monster-seadragon.png':'Sea Dragon','new-monster-mantis.png':'Gorgom Mantis','new-monster-gazora.png':'Gazoragezora','new-monster-lens-ant.png':'Lens Ant','new-monster-cockroach.png':'Cockroach Spike','new-monster-centipede.png':'Gorgom Centipede','new-monster-gaina-turtle.png':'Gaina Gingham','new-monster-anemone.png':'Anemone Beastman','new-monster-shark.png':'Shark Kikaijin','new-monster-eel-turtle.png':'Utsubogames','new-monster-eagle.png':'Gorgom Eagle','new-monster-cube.png':'Cubrican'};
const originalBySprite=new Map(originalMonsters.map(m=>[m.sprite,m]));
export const MONSTERS=[...ENEMY_ROSTER.jpMonsters,...ENEMY_ROSTER.hkMonsters].map(sprite=>originalBySprite.get(sprite)||{id:sprite.replace(/\.png$/,''),name:extraNames[sprite],series:'Showa / BLACK / RX',tier:'medium',sprite,source:'https://www.kamen-rider-official.com/zukan/phantoms'});
// One named stronger creature carries across each two-stage block.
// All other catalog entries remain available for a future expansion.
const activeMonsters=['scorpion','sarracenian','tvfly','drillmole','neptune','crocodile','mushroom','mechagorilla','stagbeetle','gungadin'];
// Campaign geography is independent from boss order and the saved numeric stage IDs.
// Existing backgrounds are reused by asset name; four new locations replace duplicate prefectures.
const existing=(prefecture,i,zh)=>({prefecture,en:rows[i-1][0],zh,theme:rows[i-1][5],sky:rows[i-1][6],horizon:rows[i-1][7],brick:rows[i-1][8],background:'bg'+i+'.jpg'});
const newLocation=(prefecture,en,zh,theme,sky,horizon,brick,background)=>({prefecture,en,zh,theme,sky,horizon,brick,background});
const locations=[
 {...existing('北海道',17,'北海道雪原'),theme:'snow'},
 existing('栃木',18,'栃木・日光神社'),
 newLocation('長野','Nagano Alps','長野・日本阿爾卑斯山','snow','#75b8e8','#f0f7ff','#778a97','bg-nagano.jpg'),
 newLocation('千葉','Narita Airport','千葉・成田空港','airport','#559be5','#c4e7ff','#657b97','bg-chiba.jpg'),
 existing('神奈川',2,'神奈川・橫濱港'),
 existing('山梨',10,'山梨・富士山'),
 {...existing('靜岡',14,'靜岡・伊豆海岸'),theme:'coast'},
 existing('愛知',15,'愛知・名古屋'),
 existing('滋賀',6,'滋賀・琵琶湖'),
 existing('京都',5,'京都寺町'),
 existing('奈良',7,'奈良森林'),
 existing('大阪',8,'大阪城'),
 existing('兵庫',9,'兵庫・神戶港'),
 existing('廣島',16,'廣島工廠'),
 newLocation('福岡','Fukuoka Nakasu','福岡・中洲河畔','city','#233b77','#eda674','#766078','bg-fukuoka.jpg'),
 newLocation('長崎','Nagasaki Harbor','長崎港','harbor','#344f82','#eda378','#7c7182','bg-nagasaki.jpg'),
 {...existing('熊本',19,'熊本・阿蘇山'),theme:'volcano'},
 {...existing('鹿兒島',12,'鹿兒島・櫻島'),theme:'volcano'},
 existing('沖繩',13,'沖繩遺跡'),
 existing('東京',20,'東京最終決戰')
];
// Match creatures and bosses to the setting, while preserving each stage's combat tier.
const biomeMonsters=['mammoth','gorgom-bat','mammoth','icarus','crab','drillmole','hitodenger','tvfly','crocodile','stagbeetle','mushroom','stagbeetle','neptune','mechagorilla','crocodile','hitodenger','sawlizard','scorpion','gorgom-bat','gungadin'];
// Boss IDs refer to existing original artwork, not stage order.
const biomeBosses=[19,18,17,2,3,10,6,15,11,14,5,8,9,16,1,12,7,4,13,20];
const jpSquads=['shocker','gel-shocker','destron','god','gedon','garanda','black','delza','chap'];
const hkSquads=['gel-shocker','shocker','gedon','destron','garanda','god','delza','black','chap'];
export const soldierForStage=(i,country='jp')=>(country==='hk'?hkSquads:jpSquads)[i<14?Math.floor(i/2):7+Math.floor((i-14)/3)];
export const STAGES=rows.map((r,i)=>{
const [boss,bossZh,bossSprite]=ENEMY_ROSTER.jpBoss[i];
const squad=soldierForStage(i);
const soldier='soldier-'+squad+'.png';
const regularSprites=[ENEMY_ROSTER.jpMonsters[i],soldier];
const monsterTier=MONSTERS.find(m=>m.id===activeMonsters[Math.floor(i/2)]).tier;
return {id:i+1,...locations[i],boss,bossZh,group:squad,bossSprite,regularSprites,monsterTier};
})

// Second, independently playable campaign. All combat data and stage numbers
// are inherited from Japan; only location and background presentation differ.
const hkLocations=[
 ['赤鱲角','赤鱲角・香港國際機場','Hong Kong International Airport','airport'],
 ['昂坪','昂坪・天壇大佛','Tian Tan Buddha','mountain'],
 ['大澳','大澳水鄉','Tai O','harbor'],
 ['青馬大橋','青馬大橋','Tsing Ma Bridge','harbor'],
 ['荃灣','荃灣海濱','Tsuen Wan Waterfront','harbor'],
 ['沙田','沙田馬場','Sha Tin Racecourse','forest'],
 ['大埔','大埔海濱公園','Tai Po Waterfront Park','forest'],
 ['西貢','西貢海濱','Sai Kung Waterfront','coast'],
 ['黃大仙','黃大仙祠','Wong Tai Sin Temple','temple'],
 ['九龍城','九龍寨城公園','Kowloon Walled City Park','temple'],
 ['深水埗','深水埗街市','Sham Shui Po Market','city'],
 ['旺角','旺角・女人街','Mong Kok Ladies Market','city'],
 ['油麻地','油麻地・廟街','Temple Street','city'],
 ['中環','中環・維多利亞港','Central Victoria Harbour','city'],
 ['長洲','長洲碼頭','Cheung Chau Pier','harbor'],
 ['赤柱','赤柱海濱','Stanley Waterfront','coast'],
 ['淺水灣','淺水灣海灘','Repulse Bay','coast'],
 ['香港仔','香港仔・海洋公園','Ocean Park','mountain'],
 ['太平山','太平山頂','Victoria Peak','mountain'],
 ['尖沙咀','尖沙咀鐘樓・最終決戰','Tsim Sha Tsui Clock Tower – Final Battle','harbor'],
];
const hkAnchor=[.19,.55,.22,.37,.42,.76,.42,.35,.50,.53,.55,.38,.5,.42,.25,.29,.29,.51,.40,.49];
export const HK_STAGES=STAGES.map((s,i)=>{
 const [prefecture,zh,en,theme]=hkLocations[i],landmarkIndex=i===13?19:i===19?13:i;
 const group=soldierForStage(i,'hk'),[boss,bossZh,bossSprite]=ENEMY_ROSTER.hkBoss[i];return {...s,boss,bossZh,bossSprite,group,regularSprites:[ENEMY_ROSTER.hkMonsters[landmarkIndex],'soldier-'+group+'.png'],prefecture,zh,en,theme,country:'hk',landmarkAnchor:hkAnchor[landmarkIndex],background:'hk-bg-'+(landmarkIndex+1)+'.jpg'};
});
export function stagesForCountry(country='jp'){
 if(country==='jp')return STAGES;
 if(country==='hk')return HK_STAGES;
 return [];
}
