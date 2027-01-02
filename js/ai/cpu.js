// CPU・AI観戦

// ===== CPUキャラクター（難易度別） =====
const CPU_CHARS={
weak:{face:'🐥',name:'ひよこ騎士ピヨ',title:'見習い騎士',color:'#8a6d1f',
start:['よ、よろしくね！ぼく、まだ修行中なんだ…！','がんばるぞー！えいえいおー！'],
kill:['やった！ぼくでも倒せた！','えへへ、偶然じゃないよ！'],
hurt:['ひええ…！ぼくの仲間が…！','うう、まだ負けないもん！'],
win:['か、勝てた…！？やったー！！'],lose:['負けちゃった…でも楽しかった！また戦おうね！']},
normal:{face:'🦊',name:'狐策士コン',title:'読み合いの策士',color:'#7a3b12',
start:['ふふ、君の手の内、読ませてもらうよ。','さて、どんな一手を見せてくれるかな？'],
kill:['読み通り。そこが君の隙だね。','ふふ、計算通りさ。'],
hurt:['おっと…やるじゃないか。','なるほど、その手があったか。'],
win:['ふふ、策に溺れたね。また挑んでおいで。'],lose:['完敗だ。君の読み、見事だったよ。']},
strong:{face:'🐲',name:'黒竜将軍ガルム',title:'無敗の将軍',color:'#2c2c54',
start:['我が前に立つか。覚悟はできているな？','全力で来い。手加減はせん。'],
kill:['脆い。次の獲物を出せ。','我が軍の進撃は止まらん。'],
hurt:['ほう…少しは楽しませてくれるな。','その一撃、認めてやろう。'],
win:['当然の結果だ。修行を積んで出直して来い。'],lose:['まさか我が敗れるとは…！見事だ、若き勇者よ。']},
master:{face:'🐈‍⬛',name:'学習魔導AIノワール',title:'最強・学習型の黒猫魔導士（補正なし・読み切り型）',color:'#24123f',
start:['あなたの戦い方、全部記録してるよ。補正なし、同じルールで読み切るね。','前回までの傾向は解析済み。一手先まで読んで迎え撃つよ。'],
kill:['傾向通り。そのカード、よく使うよね。','学習データ更新。次はもっと読めるよ。'],
hurt:['想定外の一手…いいね、学習する価値がある。','なるほど、その使い方も記録しておくね。'],
win:['解析完了。あなたの癖、だいぶ掴めたよ。'],lose:['負けた…でも敗因も学習した。次は対策してくるよ。']}
};
function cpuChar(){return CPU_CHARS[cpuLevel]||CPU_CHARS.normal}

// ===== 最強CPU「学習魔導AIノワール」 =====
// カードではなくCPU対戦相手キャラ。プレイヤーの行動傾向を端末内(localStorage)に積み上げ、
// 次回以降の対策デッキ・召喚・攻撃対象・マジック選択へ反映する。外部送信はしない。
const CPU_MASTER_ART="data:image/webp;base64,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";
const CPU_LEARN_KEY='cb-cpu-learning-v1';
let cpuLearnCache=null,cpuLearnSaveFailed=false;
function cpuLearnDefault(){return{v:1,battles:0,masterBattles:0,playerWins:0,playerLosses:0,actions:0,cards:{},deckCards:{},summons:{},summonPos:[0,0],attacks:0,aoeAttacks:0,paidAttacks:0,targetPos:[0,0],magic:{},magicUses:0,levelUps:0,evolutions:0,lastDecks:{current:null,new:null},deckHistory:{current:[],new:[]},updatedAt:0}}
function cpuLearnLoad(){
 if(cpuLearnCache)return cpuLearnCache;
 let d=cpuLearnDefault();
 try{let raw=localStorage.getItem(CPU_LEARN_KEY);if(raw){let o=null;try{o=JSON.parse(raw)}catch(e){if(typeof lsBackup==='function')lsBackup(CPU_LEARN_KEY)}if(o&&typeof o==='object'&&!Array.isArray(o)){d={...d,...o};let _corrupt=false;for(let k of ['cards','deckCards','summons','magic'])if(!d[k]||typeof d[k]!=='object'||Array.isArray(d[k])){d[k]={};_corrupt=true}for(let k of ['summonPos','targetPos'])if(!Array.isArray(d[k])||d[k].length!==2){d[k]=[0,0];_corrupt=true}if(!d.lastDecks||typeof d.lastDecks!=='object'||Array.isArray(d.lastDecks)){d.lastDecks={current:null,new:null};_corrupt=true}for(let k of ['current','new'])if(d.lastDecks[k]&&(!Array.isArray(d.lastDecks[k].monsters)||!Array.isArray(d.lastDecks[k].magic))){d.lastDecks[k]=null;_corrupt=true}if(!d.deckHistory||typeof d.deckHistory!=='object'||Array.isArray(d.deckHistory)){d.deckHistory={current:[],new:[]}}for(let k of ['current','new']){if(!Array.isArray(d.deckHistory[k]))d.deckHistory[k]=[];d.deckHistory[k]=d.deckHistory[k].filter(e=>e&&Array.isArray(e.monsters)&&e.monsters.length>=8&&Array.isArray(e.magic)).slice(0,10);if(!d.deckHistory[k].length&&d.lastDecks[k])d.deckHistory[k]=[d.lastDecks[k]]}if(_corrupt&&typeof lsBackup==='function')lsBackup(CPU_LEARN_KEY);}else if(o!==null&&typeof lsBackup==='function')lsBackup(CPU_LEARN_KEY);}}catch(e){try{if(typeof lsBackup==='function')lsBackup(CPU_LEARN_KEY)}catch(_){}}
 cpuLearnCache=d;return d;
}
function cpuLearnSave(){let d=cpuLearnLoad();d.updatedAt=Date.now();let ok=false;try{let raw=JSON.stringify(d);localStorage.setItem(CPU_LEARN_KEY,raw);ok=localStorage.getItem(CPU_LEARN_KEY)===raw}catch(e){ok=false}cpuLearnSaveFailed=!ok;return ok}
function cpuLearnRefreshPreview(){try{if(typeof renderCpuCharPreview==='function')renderCpuCharPreview()}catch(e){}}
function cpuLearnInc(map,key,n){if(key===undefined||key===null)return;map[key]=(+map[key]||0)+(n||1)}
function cpuLearnObserve(kind,data){
 if(typeof onlineMode!=='undefined'&&onlineMode)return;
 if(typeof spectateMode!=='undefined'&&spectateMode)return;
 let d=cpuLearnLoad();data=data||{};d.actions++;
 if(kind==='summon'){cpuLearnInc(d.summons,data.no);cpuLearnInc(d.cards,data.no);if(data.pos===0||data.pos===1)d.summonPos[data.pos]++}
 else if(kind==='attack'){d.attacks++;cpuLearnInc(d.cards,data.no);if(data.aoe)d.aoeAttacks++;if(data.cost>0)d.paidAttacks++;(data.targets||[]).forEach(p=>{if(p===0||p===1)d.targetPos[p]++})}
 else if(kind==='magic'){d.magicUses++;cpuLearnInc(d.magic,data.no);cpuLearnInc(d.cards,data.no)}
 else if(kind==='level'){d.levelUps++;cpuLearnInc(d.cards,data.no)}
 else if(kind==='evolve'){d.evolutions++;cpuLearnInc(d.cards,data.no)}
 cpuLearnSave();cpuLearnRefreshPreview();
}
function cpuLearnBattleStart(){
 if(typeof onlineMode!=='undefined'&&onlineMode)return;
 let d=cpuLearnLoad();d.battles++;if(cpuLevel==='master')d.masterBattles++;
 let seen=new Set();
 [...(typeof youDeck!=='undefined'?youDeck:[]),...(typeof hand!=='undefined'?hand.filter(c=>!c.firstBonus):[])].forEach(c=>{if(c&&c.no&&!seen.has(c.no)){seen.add(c.no);cpuLearnInc(d.deckCards,c.no)}});
 // 直近10回分のデッキを丸ごと把握する。ノワールのデッキはこれより前に組まれているので、
 // 今回の編成には使われず、次回以降「採用比率に合わせた対策編成」にだけ効く。
 try{
  const monsters=[...(typeof youDeck!=='undefined'?youDeck:[]),...(typeof hand!=='undefined'?hand:[])].filter(c=>c&&c.type==='monster'&&c.cat!=='スーパー').map(c=>c.no);
  const magic=(typeof hand!=='undefined'?hand:[]).filter(c=>c&&c.type==='magic'&&!c.firstBonus).map(c=>c.no);
  const sup=(typeof hand!=='undefined'?hand:[]).find(c=>c&&c.cat==='スーパー');
  if(monsters.length>=8&&typeof ruleMode!=='undefined'){
   if(!d.lastDecks||typeof d.lastDecks!=='object')d.lastDecks={current:null,new:null};
   if(!d.deckHistory||typeof d.deckHistory!=='object')d.deckHistory={current:[],new:[]};
   const _r=normalizeCardRule(ruleMode);
   const _entry={monsters:monsters.slice(0,10),magic:magic.slice(0,4),super:sup?sup.no:0,at:Date.now()};
   d.lastDecks[_r]=_entry;
   if(!Array.isArray(d.deckHistory[_r]))d.deckHistory[_r]=[];
   d.deckHistory[_r]=[_entry,...d.deckHistory[_r]].slice(0,10);
  }
 }catch(e){}
 cpuLearnSave();cpuLearnRefreshPreview();
}
function cpuLearnResult(win){
 if(typeof onlineMode!=='undefined'&&onlineMode)return;
 if(typeof spectateMode!=='undefined'&&spectateMode)return;
 let d=cpuLearnLoad();if(win)d.playerWins++;else d.playerLosses++;cpuLearnSave();cpuLearnRefreshPreview();
}
function cpuLearnRate(n,total){return total>0?Math.min(1,n/total):0}
function cpuLearnProfile(){
 let d=cpuLearnLoad();
 return{d,
  maturity:Math.min(1,d.actions/160+d.battles/24),
  aoeRate:cpuLearnRate(d.aoeAttacks,d.attacks),
  paidRate:cpuLearnRate(d.paidAttacks,d.attacks),
  frontTargetRate:cpuLearnRate(d.targetPos[0],d.targetPos[0]+d.targetPos[1]),
  backTargetRate:cpuLearnRate(d.targetPos[1],d.targetPos[0]+d.targetPos[1]),
  levelRate:cpuLearnRate(d.levelUps+d.evolutions,Math.max(1,d.battles)),
  magicRate:cpuLearnRate(d.magicUses,Math.max(1,d.battles))};
}
function cpuLearnTopCard(){
 let d=cpuLearnLoad(),best=null,bn=0;
 Object.keys(d.cards).forEach(no=>{let n=+d.cards[no]||0;if(n>bn){bn=n;best=+no}});
 return best?{no:best,count:bn}:null;
}
// ===== 直近デッキ分析（ノワールが次戦で潰すための対策材料） =====
// ルール別に直近10回分のデッキを保持し、カードの採用比率（何割のデッキに入っていたか）と
// 平均採用枚数で対策の強さを決める。新しいデッキほど少し重く見る（重み0.85^i）ので、
// デッキを変えたら数戦で対策も追随し、同じデッキを繰り返すほど対策は濃くなる。
let cpuMasterCounter=null;
function cpuLearnDeckHistory(rule){
 const d=cpuLearnLoad(),r=normalizeCardRule(rule);
 const hist=(d.deckHistory&&Array.isArray(d.deckHistory[r]))?d.deckHistory[r]:[];
 const clean=hist.filter(e=>e&&Array.isArray(e.monsters)&&e.monsters.length>=8).slice(0,10)
  .map(e=>({rule:r,monsters:e.monsters.filter(no=>Number.isFinite(+no)).map(Number).slice(0,10),
   magic:(Array.isArray(e.magic)?e.magic:[]).filter(no=>Number.isFinite(+no)).map(Number).slice(0,4),
   super:+e.super||0,at:+e.at||0}));
 if(clean.length)return clean;
 const last=d.lastDecks&&d.lastDecks[r];
 if(last&&Array.isArray(last.monsters)&&last.monsters.length>=8)
  return[{rule:r,monsters:last.monsters.filter(no=>Number.isFinite(+no)).map(Number).slice(0,10),
   magic:(Array.isArray(last.magic)?last.magic:[]).filter(no=>Number.isFinite(+no)).map(Number).slice(0,4),
   super:+last.super||0,at:+last.at||0}];
 return[];
}
function cpuLearnLastDeck(rule){const h=cpuLearnDeckHistory(rule);return h.length?h[0]:null}
function cpuRecentDeckAnalysis(rule){
 const decks=cpuLearnDeckHistory(rule);if(!decks.length)return null;
 const r=decks[0].rule;
 const weights=decks.map((_,i)=>Math.pow(0.85,i));
 const totalW=weights.reduce((a,b)=>a+b,0);
 // counts/magicCounts は「1デッキあたり平均採用枚数」、adoption は「入っていたデッキの比率」
 const counts={},magicCounts={},adoption={},magicAdoption={};
 decks.forEach((deck,i)=>{
  const w=weights[i]/totalW;
  const seen={},mseen={};
  deck.monsters.forEach(no=>{counts[no]=(counts[no]||0)+w;seen[no]=1});
  Object.keys(seen).forEach(no=>adoption[no]=(adoption[no]||0)+w);
  deck.magic.forEach(no=>{magicCounts[no]=(magicCounts[no]||0)+w;mseen[no]=1});
  Object.keys(mseen).forEach(no=>magicAdoption[no]=(magicAdoption[no]||0)+w);
 });
 const a={rule:r,decks,deckCount:decks.length,last:decks[0],counts,magicCounts,adoption,magicAdoption,
  super:decks[0].super,
  front:0,back:0,aoe:0,aoePower:0,backReach:0,backSnipe:0,pierce:0,highHp:0,lowHp:0,
  highAtk:0,evoBases:0,trait:0,support:0,antiAoe:0,selfDestruct:0,core:[],shares:{aoe:0,evo:0,back:0,high:0,low:0,anti:0,trait:0}};
 // 傾向値も「1デッキあたり平均枚数」で持つ。同じデッキ10回なら従来の前回デッキ分析と同値になる。
 decks.forEach((deck,i)=>{
  const w=weights[i]/totalW;
  const t={aoe:0,evo:0,back:0,support:0,high:0,low:0,anti:0,trait:0};
  deck.monsters.forEach(no=>{
   const c=cardForRule(no,r);if(!c)return;
   if(c.cat==='前衛')a.front+=w;else if(c.cat==='後衛'){a.back+=w;t.back++}
   if(c.hp>=5){a.highHp+=w;t.high++}if(c.hp<=3){a.lowHp+=w;t.low++}if(c.atk>=2)a.highAtk+=w;
   if(BASE2SUPER[c.name]){a.evoBases+=w;t.evo++}
   if(c.trait){a.trait+=w;t.trait++}
   if([33,38,41,42,43].includes(no)){a.support+=w;t.support++}
   if([33,34,36,37,38].includes(no)){a.antiAoe+=w;t.anti++}
   const moves=(c.levels&&c.levels[0]&&c.levels[0].moves)||[];
   if(moves.some(m=>typeof origIsAoE==='function'&&origIsAoE(m)&&m.power>0)){
    a.aoe+=w;t.aoe++;a.aoePower+=w*Math.max(...moves.filter(m=>origIsAoE(m)).map(m=>m.power));
   }
   if(moves.some(m=>m.range&&m.power>0))a.backReach+=w;
   if(moves.some(m=>['1つ飛び','2つ飛び','どこでも','減るまっすぐ'].includes(m.range)&&m.power>0))a.backSnipe+=w;
   if(moves.some(m=>['全体(減衰なし)','全体(減衰あり)'].includes(m.range)&&m.power>0))a.pierce+=w;
   if(moves.some(m=>m.name==='自爆'||m.name==='大爆発'))a.selfDestruct+=w;
  });
  // その型のデッキが直近の何割か（対策の濃さを割る材料）
  if(t.aoe>=3)a.shares.aoe+=w;
  if(t.evo>=3)a.shares.evo+=w;
  if(t.back>=5||t.support>=2)a.shares.back+=w;
  if(t.high>=5)a.shares.high+=w;
  if(t.low>=5)a.shares.low+=w;
  if(t.anti>=3)a.shares.anti+=w;
  if(t.trait>=3||t.support>=2||t.anti>=3)a.shares.trait+=w;
 });
 const coreScore={};
 Object.keys(counts).map(Number).forEach(no=>{
  const c=cardForRule(no,r);if(!c)return;
  const moves=(c.levels&&c.levels[0]&&c.levels[0].moves)||[];
  let core=counts[no]*1.2+(BASE2SUPER[c.name]?2.2:0)+(c.trait?1.1:0)+c.rarity*.25;
  if(moves.some(m=>typeof origIsAoE==='function'&&origIsAoE(m)&&m.power>0))core+=1.6;
  // 採用比率が低いカードは核として薄く見る（毎回入るカードほど濃く潰す）
  coreScore[no]=core*(0.35+0.65*(adoption[no]||0));
 });
 a.core=Object.keys(coreScore).map(Number).sort((x,y)=>coreScore[y]-coreScore[x]).slice(0,4);
 a.coreScore=coreScore;
 a.topAdopted=Object.keys(adoption).map(Number)
  .sort((x,y)=>(adoption[y]-adoption[x])||((coreScore[y]||0)-(coreScore[x]||0))).slice(0,3)
  .map(no=>({no,rate:adoption[no]}));
 a.magicDamage=(magicAdoption[26]||0)+(magicAdoption[32]||0);
 a.magicShield=(magicAdoption[25]||0)+(magicAdoption[30]||0)+(magicAdoption[35]||0);
 const avg=v=>Math.round(v*10)/10;
 a.focus=[];
 if(a.aoe>=2.5)a.focus.push('全体攻撃平均'+avg(a.aoe)+'枚');
 if(a.evoBases>=2.5)a.focus.push('進化元平均'+avg(a.evoBases)+'枚');
 if(a.support>=1.5)a.focus.push('後衛サポート平均'+avg(a.support)+'枚');
 if(a.back>=5.5)a.focus.push('後衛平均'+avg(a.back)+'枚');
 if(a.front>=6.5)a.focus.push('前衛平均'+avg(a.front)+'枚');
 if(a.antiAoe>=2.5)a.focus.push('全体攻撃対策平均'+avg(a.antiAoe)+'枚');
 if(a.highHp>=4.5)a.focus.push('高HP平均'+avg(a.highHp)+'枚');
 const topText=a.topAdopted.map(t=>{const c=cardForRule(t.no,r);return c?dn(c)+Math.round(t.rate*100)+'%':''}).filter(Boolean).join('・');
 if(topText)a.focus.push('採用率 '+topText);
 if(!a.focus.length)a.focus.push('核は'+a.core.slice(0,2).map(no=>{const c=cardForRule(no,r);return c?dn(c):''}).filter(Boolean).join('・'));
 return a;
}
function cpuLastDeckAnalysis(rule){return cpuRecentDeckAnalysis(rule)}
function cpuMasterCounterAnalysis(rule){
 const r=normalizeCardRule(rule);
 if(cpuMasterCounter&&cpuMasterCounter.rule===r)return cpuMasterCounter;
 return cpuLastDeckAnalysis(r);
}
function cpuMasterCounterLog(){
 const a=(typeof ruleMode!=='undefined')?cpuMasterCounterAnalysis(ruleMode):null;
 if(!a)return'';
 return '🧠直近'+a.deckCount+'デッキ把握済み（'+a.focus.join('・')+'）。採用比率に合わせた対策編成で潰しにくるよ！';
}
function cpuLearnSummary(){
 let p=cpuLearnProfile(),d=p.d,top=cpuLearnTopCard();
 let topName=top&&typeof cardForRule==='function'&&cardForRule(top.no,'current')?dn(cardForRule(top.no,'current')):null;
 let pct=Math.round(p.maturity*100);
 const lastTexts=['current','new'].map(r=>{const a=cpuRecentDeckAnalysis(r);return a?(r==='new'?'スピード':'オリジナル')+'直近'+a.deckCount+'デッキ把握済み（'+a.focus.join('・')+'）':''}).filter(Boolean);
 return{ pct,text:'学習度 '+pct+'%（観測 '+d.battles+'戦・'+d.actions+'行動）'+(topName?'／よく使うカード：'+topName:'')+(d.attacks?'／全体攻撃率 '+Math.round(p.aoeRate*100)+'%':'')+(lastTexts.length?'／'+lastTexts.join('／'):'')+(cpuLearnSaveFailed?'／⚠️学習データの保存に失敗してるよ':'')};
}
function cpuLearnReset(){
 cpuLearnCache=cpuLearnDefault();
 try{localStorage.removeItem(CPU_LEARN_KEY);if(typeof NOIR_DECK_HISTORY_KEY!=='undefined')localStorage.removeItem(NOIR_DECK_HISTORY_KEY)}catch(e){}
 cpuLearnSave();renderCpuCharPreview();
}
function cpuIsMaster(){return cpuLevel==='master'&&!(typeof spectateMode!=='undefined'&&spectateMode)}
// 最強用デッキ：前衛5・後衛5の縛りなし。モンスター10枚の内訳は自由（同じキャラ2枚まで）で、
// 強カード・学習した傾向への対策・前衛/後衛どちらでも戦える編成・シナジーを評価して本気で組む。
// 補正なし（プレイヤーと同じ合法範囲のデッキ構築だけ）。
// 多様化（v1.4.145）：直近の自分のデッキと被るカードにペナルティを掛け、戦ごとに構築テーマを
// ローテーションして、毎回ほぼ同じ構成になるワンパターンを避ける。強さの補正ではない。
let cpuNoirTheme=null;
function cpuNoirVarietyPenalty(rule){
 const pen={};
 try{
  if(typeof loadNoirDeckHistory!=='function')return pen;
  const r=normalizeCardRule(rule);
  const hist=loadNoirDeckHistory().filter(e=>normalizeCardRule(e.rule||'current')===r).slice(0,3);
  const weights=[1,0.55,0.3];
  hist.forEach((e,i)=>{
   const cnt={};(e.cards||[]).forEach(no=>cnt[no]=(cnt[no]||0)+1);
   Object.keys(cnt).forEach(no=>{
    pen[no]=Math.min(1.9,(pen[no]||0)+weights[i]*(0.95+0.55*(cnt[no]-1)));
   });
  });
 }catch(e){}
 return pen;
}
function cpuMasterDeck(rule){
 let cards=cardsForRule(rule),p=cpuLearnProfile(),d=p.d;
 // 直近10デッキ（同じルール）の採用比率を把握して、今回はその対策編成で潰しにいく
 const counter=cpuRecentDeckAnalysis(rule);cpuMasterCounter=counter;
 const baseScore={9:9,11:9,13:9,3:8,4:8,15:5.5,16:7,5:6,1:5,2:4,34:9,36:7,20:9,7:8,8:8,19:8,23:8,37:8,33:6,38:7,18:4,17:6,22:7,41:8.5,42:6,43:7,44:9,52:7,53:7,54:7,55:6,56:7,57:8.5,58:7.5};
 let top=cpuLearnTopCard();let topCard=top?cardForRule(top.no,rule):null;
 const varietyPen=cpuNoirVarietyPenalty(rule);
 // 戦ごとの構築テーマ（全体／後衛狙い／サポート／進化／対策／高HP）を回して型を変える
 cpuNoirTheme=['aoe','snipe','support','evo','anti','high'][Math.floor(Math.random()*6)];
 const scoreMap={};
 function score(c){
  if(scoreMap[c.no]!==undefined)return scoreMap[c.no];
  let s=(baseScore[c.no]||5)+c.rarity*.35+c.hp*.45+c.atk*.7+((c.actions||1)-1)*2.2;
  if(BASE2SUPER[c.name])s+=1.6;
  // 全体攻撃が多い相手には軽減・反響・防壁を厚く
  if(p.aoeRate>.18&&[33,34,36,37,38].includes(c.no))s+=4.5*p.maturity+p.aoeRate*3;
  // レベルアップ／進化が多い相手には単体火力と弱体オーラを評価
  if(p.levelRate>.7&&[20,22,13,9].includes(c.no))s+=1.2*p.maturity;
  if(p.levelRate>.7&&c.no===2&&normalizeCardRule(rule)==='current')s+=1.5*p.maturity;
  if(counter){
   const cnt=counter.counts,mg=counter.magicCounts,ad=counter.adoption,mad=counter.magicAdoption;
   const moves=(c.levels&&c.levels[0]&&c.levels[0].moves)||[];
   const hasAoe=moves.some(m=>typeof origIsAoE==='function'&&origIsAoE(m)&&m.power>0);
   const hasPierce=moves.some(m=>['全体(減衰なし)','全体(減衰あり)'].includes(m.range)&&m.power>0);
   const hasBackSnipe=moves.some(m=>['1つ飛び','2つ飛び','どこでも','減るまっすぐ'].includes(m.range)&&m.power>0);
   const maxPower=Math.max(0,...moves.map(m=>m.power||0));
   // 対策の濃さは直近デッキの平均枚数・採用比率に比例させる。
   // 同じデッキを繰り返すほど濃く、たまにしか出ない型への対策は薄くなる。
   const sh=counter.shares||{},sf=v=>0.35+0.65*(v||0);
   const fAoe=Math.min(1,counter.aoe/3)*sf(sh.aoe),fEvo=Math.min(1,counter.evoBases/3)*sf(sh.evo),
    fBack=Math.max(Math.min(1,counter.back/5),Math.min(1,counter.support/2))*sf(sh.back),
    fHigh=Math.min(1,counter.highHp/5)*sf(sh.high),fLow=Math.min(1,counter.lowHp/5)*sf(sh.low),
    fAnti=Math.min(1,counter.antiAoe/3)*sf(sh.anti);
   // 全体攻撃・自爆が多い型には軽減・反響・防壁を厚くして受け切る
   if([33,34,36,37,38].includes(c.no))s+=fAoe*(2.2+Math.min(2.4,counter.aoe*.35));
   if([33,34,37,38].includes(c.no))s+=Math.min(1,counter.selfDestruct)*1.2;
   // 後衛・サポートが多いなら後衛を直接潰せる技と、移動封じ／マジック封じを評価
   if(hasBackSnipe)s+=1.5*fBack;
   if([52,55].includes(c.no))s+=1.6*fBack;
   // 進化元が多いなら、進化前に潰せる単体火力・影踏み・道連れ・弱体オーラを評価
   if(maxPower>=3)s+=1.1*fEvo;
   if([52,54,57,58].includes(c.no))s+=1.3*fEvo;
   if(c.no===2)s+=1.6*fEvo;
   // 高HP前衛が多いなら全体・応援・道連れで押し切る
   if(hasPierce)s+=1.3*fHigh;
   if([41,54,57,58].includes(c.no))s+=1.2*fHigh;
   // 低HPが多いなら全体攻撃でまとめて潰す
   if(hasAoe)s+=1.5*fLow;
   // 相手が全体攻撃対策を厚くしているなら、単体火力と封印系で特性ごと潰す
   if(!hasAoe&&maxPower>=2)s+=1.0*fAnti;
   if([52,55].includes(c.no))s+=0.9*fAnti;
   if(hasAoe)s-=0.7*fAnti;
   // 採用比率の高い核そのものへの名指し対策（比率に比例）
   if(hasBackSnipe||maxPower>=3)s+=1.0*(ad[44]||0); // プルンの単体-1を避ける後衛狙い・高火力
   if(hasBackSnipe)s+=1.2*(ad[34]||0);              // エコーロックに反響されない後衛狙い
   if(hasBackSnipe)s+=0.9*Math.max(ad[41]||0,ad[42]||0,ad[43]||0); // サポートを先に潰す
   if(maxPower>=3)s+=0.9*(ad[56]||0);               // 育つ前にモリモリを潰す
   if(c.hp>=5)s+=0.6*Math.max(ad[54]||0,ad[57]||0,ad[58]||0);                   // 道連れを受けても残るHP
   if(maxPower>=3)s+=0.9*Math.min(mad[39]||0,ad[1]||0); // 誓いバルドを火力で潰す
   if([37,44].includes(c.no))s+=0.9*Math.max(mad[26]||0,mad[32]||0,mad[45]||0); // マジック火力への受け
  }
  // よく使われるカードが後衛なら後衛を狙える技を評価
  if(topCard&&topCard.cat==='後衛'&&c.levels&&c.levels[0].moves.some(m=>['1つ飛び','2つ飛び','どこでも','減るまっすぐ'].includes(m.range)))s+=1.4*p.maturity;
  // テーマに沿うカードを少し押し上げて、戦ごとに型を変える
  const _moves=(c.levels&&c.levels[0]&&c.levels[0].moves)||[];
  if(cpuNoirTheme==='aoe'&&_moves.some(m=>typeof origIsAoE==='function'&&origIsAoE(m)&&m.power>0))s+=1.0;
  else if(cpuNoirTheme==='snipe'&&_moves.some(m=>['1つ飛び','2つ飛び','どこでも','減るまっすぐ'].includes(m.range)&&m.power>0))s+=1.0;
  else if(cpuNoirTheme==='support'&&[41,42,43,44,52,55].includes(c.no))s+=1.0;
  else if(cpuNoirTheme==='evo'&&BASE2SUPER[c.name])s+=1.0;
  else if(cpuNoirTheme==='anti'&&[33,34,36,37,38].includes(c.no))s+=1.0;
  else if(cpuNoirTheme==='high'&&c.hp>=5)s+=0.9;
  // 直近の自分のデッキと被るカードは下げて、同じ顔ぶれの繰り返しを避ける
  s-=(varietyPen[c.no]||0);
  // 揺らぎで毎回同じデッキに固定しない（最強でも読み切られにくく）
  s+=Math.random()*0.8;
  scoreMap[c.no]=s;return s;
 }
 const pool=cards.filter(c=>c.cat==='前衛'||c.cat==='後衛');
 // 分類の枚数ではなく「前衛で戦えるか／後衛で戦えるか」で編成を評価する（縛りは無し）
 const frontCap=c=>c.cat==='前衛'||c.hp>=5;
 const backCap=c=>c.levels[0].moves.some(m=>m.range&&m.power>0)||[33,38,41,42,43].includes(c.no);
 const attacker=c=>c.levels[0].moves.some(m=>m.power>=2&&m.name!=='自爆');
 function deckValue(list){
  const cnt={};let v=0;
  for(const c of list){cnt[c.no]=(cnt[c.no]||0)+1;v+=score(c)*(cnt[c.no]>1?0.96:1)}
  v+=3.0*Math.min(list.filter(frontCap).length,5);
  v+=3.0*Math.min(list.filter(backCap).length,5);
  if(cnt[41])v+=0.45*Math.min(list.filter(attacker).length,6);
  if(cnt[43])v+=0.35*Math.min(list.filter(c=>c.hp>=5).length,5);
  if(cnt[42])v+=0.3*Math.min(list.filter(c=>c.cat==='後衛').length,4);
  const dupPen={41:2.2,42:1.2,43:1.0,36:1.0,38:0.6,44:0.4,52:0.8,55:0.8};
  for(const no in dupPen)if(cnt[no]>1)v-=dupPen[no];
  const bases=new Set(list.filter(c=>BASE2SUPER[c.name]).map(c=>c.no));
  v+=Math.min(bases.size,3)*0.5;
  return v;
 }
 // 貪欲に10枚選び、入れ替えで改善する限り磨く
 let list=[];
 while(list.length<10){
  let best=null,bv=-Infinity;
  for(const c of pool){
   if(list.filter(x=>x.no===c.no).length>=2)continue;
   const v=deckValue([...list,c]);
   if(v>bv){bv=v;best=c}
  }
  if(!best)break;
  list.push(best);
 }
 let improved=true,guard=0;
 while(improved&&guard++<20){
  improved=false;const cur=deckValue(list);
  outer:for(let i=0;i<list.length;i++){
   for(const c of pool){
    if(c.no===list[i].no)continue;
    if(list.filter((x,j)=>j!==i&&x.no===c.no).length>=2)continue;
    const cand=list.slice();cand[i]=c;
    if(deckValue(cand)>cur+1e-9){list=cand;improved=true;break outer}
   }
  }
 }
 return shuf(list);
}
function cpuMasterSuper(monsters,rule){
 const counter=cpuMasterCounterAnalysis(rule);
 const pref=(counter&&counter.evoBases>=3.5)?[40,14,62,10,12,21,6]:[14,62,10,12,40,21,6]; // No.062焔凰神ホムラ・フェニクスも候補に入れる（無いと順位99で実質選ばれない）
 const varietyPen=cpuNoirVarietyPenalty(rule);
 let cands=monsters.filter(m=>BASE2SUPER[m.name]).map(m=>cardByNameForRule(BASE2SUPER[m.name],rule)).filter(Boolean);
 // 直近使ったスーパーほど下げ、揺らぎも足して進化先を回す
 const rank=c=>(pref.indexOf(c.no)<0?99:pref.indexOf(c.no))+(varietyPen[c.no]||0)*1.2-Math.random()*1.5;
 cands.sort((a,b)=>rank(a)-rank(b));
 return cands[0]||null;
}
function cpuMasterMagic(n,rule,monsters){
 let p=cpuLearnProfile(),cards=cardsForRule(rule).filter(c=>c.type==='magic');
 const hasBaldo=monsters.some(c=>c.no===1);
 let score={30:9,24:8,32:8,27:7,25:6,26:5,29:5,35:4,31:3,28:2,39:hasBaldo?9.5:-99,45:7,47:6,48:6,49:7,50:6,59:6,60:7,61:7};
 if(p.aoeRate>.18){score[30]+=3;score[35]+=5}
 if(p.levelRate>.7){score[27]+=3;score[29]+=4}
 if(p.magicRate>1.2){score[25]+=2;score[30]+=2}
 const counter=cpuMasterCounterAnalysis(rule);
 if(counter){
  // マジック選択も直近デッキの平均・採用比率に比例して寄せる
  const sh=counter.shares||{},sf=v=>0.35+0.65*(v||0);
  const fAoe=Math.min(1,counter.aoe/3)*sf(sh.aoe),fEvo=Math.min(1,counter.evoBases/3)*sf(sh.evo),
   fTrait=Math.max(Math.min(1,counter.trait/3),Math.min(1,counter.support/2),Math.min(1,counter.antiAoe/3))*sf(sh.trait),
   fBack=Math.max(Math.min(1,counter.back/5),Math.min(1,counter.support/2))*sf(sh.back),
   fHigh=Math.min(1,counter.highHp/5)*sf(sh.high),mad=counter.magicAdoption,ad=counter.adoption;
  score[35]+=8*fAoe;score[30]+=3*fAoe;
  score[27]+=3*fEvo;score[29]+=5*fEvo;score[32]+=2*fEvo;
  score[48]+=5*fTrait;
  score[26]+=2*fBack;score[32]+=3*fBack;
  score[27]+=2*fHigh;score[32]+=2*fHigh;
  const fMagicDmg=Math.min(1,Math.max(counter.magicDamage,mad[45]||0,mad[39]||0));
  score[30]+=3*fMagicDmg;score[25]+=2*fMagicDmg;
  score[49]+=3*Math.max(mad[32]||0,mad[30]||0,mad[39]||0,mad[50]||0);
  score[47]+=2*Math.max(ad[54]||0,ad[52]||0);
 }
 const varietyPen=cpuNoirVarietyPenalty(rule);
 let sorted=cards.sort((a,b)=>((score[b.no]||0)-(varietyPen[b.no]||0)*1.1+Math.random()*1.2)-((score[a.no]||0)-(varietyPen[a.no]||0)*1.1+Math.random()*1.2));
 // マジックはプレイヤーと同じく重複なしで、強い順に選ぶ
 return sorted.slice(0,n);
}

let cpuSpeechTimer=null;
function showCpuSpeech(kind){
if(onlineMode||spectateMode)return;
const ch=cpuChar(),lines=ch[kind];if(!lines||!lines.length)return;
const el=$('cpuSpeech');if(!el)return;
el.textContent=ch.face+' '+ch.name+'「'+lines[Math.floor(Math.random()*lines.length)]+'」';
el.classList.remove('hidden');
if(cpuSpeechTimer)clearTimeout(cpuSpeechTimer);
cpuSpeechTimer=setTimeout(()=>el.classList.add('hidden'),3600);
}
function hideCpuSpeech(){const el=$('cpuSpeech');if(el)el.classList.add('hidden');if(cpuSpeechTimer)clearTimeout(cpuSpeechTimer)}
function renderCpuCharPreview(){
const el=$('cpuCharPreview');if(!el)return;const ch=cpuChar();
if(cpuLevel==='master'){let s=cpuLearnSummary();el.innerHTML=`<img class="cpuMasterArt" src="${CPU_MASTER_ART}" alt="${ch.name}"><div style="flex:1"><div style="display:flex;align-items:center;gap:8px"><b>${ch.name}</b><button type="button" class="secondary menuHelpBtn" id="cpuMasterHelpBtn" title="説明" aria-label="学習魔導AIノワールの説明" aria-expanded="false" aria-haspopup="dialog">？</button></div><div class="small">${ch.title}／「${ch.start[0]}」</div>${cpuLearnSaveFailed?'<div class="small">⚠️学習データの保存に失敗してるよ</div>':''}<button type="button" class="secondary cpuLearnReset" id="noirDeckHistoryBtn">🧠 直近10戦のデッキ</button><button type="button" class="secondary cpuLearnReset" id="cpuLearnResetBtn">学習データをリセット</button></div>`;let hb=$('cpuMasterHelpBtn');if(hb)hb.onclick=()=>{if(window.openMenuHelp)window.openMenuHelp(ch.name,"CPU対戦のたびにあなたの召喚・攻撃・マジック・レベルアップと直近10回分のデッキを端末内に記録し、カードの採用比率を見て次回は対策編成と行動で来るよ。デッキは前衛・後衛の枚数縛りなしで本気編成してくるよ。直近の自分のデッキと被るカードは避けて、戦ごとに型を変えてくるよ。\n🧠補正なし：HP・手札・ドロー・◆・マジック回数はあなたと同じ。1ターンの召喚・マジック・攻撃順・レベルアップ／進化の◆配分まで読み切って最善手を選ぶよ。\n\n🧠現在の学習状況\n"+(()=>{let s2=cpuLearnSummary();let filled=Math.round(s2.pct/10);return '■'.repeat(filled)+'□'.repeat(10-filled)+' '+s2.pct+'%\n'+s2.text.replace(/／/g,'\n')})(),hb)};let hb2=$('noirDeckHistoryBtn');if(hb2)hb2.onclick=()=>{if(typeof openNoirDeckHistory==='function')openNoirDeckHistory()};let rb=$('cpuLearnResetBtn');if(rb)rb.onclick=()=>{if(confirm('ノワールの学習データをリセットする？\n直近10戦のデッキ履歴も消えるよ。'))cpuLearnReset()};return}
el.innerHTML=`<span class="cpuFace" style="background:${ch.color}">${ch.face}</span><div><b>${ch.name}</b><div class="small">${ch.title}／「${ch.start[0]}」</div></div>`;
}
function aiMoveChoice(m,mv,ts,foe,atkField,apos){let _b=typeof origMoveBonus==='function'?origMoveBonus(m,atkField,apos,mv,foe):(((m.powerUp?1:0)+(m.oathAtk||0))-(m.powerDown?1:0));let effs=ts.map(t=>t.bunshinBlocked?0:Math.max(0,t.power+_b-(foe[t.pos].shield?(foe[t.pos].shieldPower!==undefined?foe[t.pos].shieldPower:1):0)));if(!effs.some(x=>x>0))return null;let master=cpuIsMaster();let smart=master||(typeof spectateMode!=='undefined'&&spectateMode);let vals=ts.map((t,ti)=>{let pw=effs[ti];let kill=pw>=foe[t.pos].hp;let v=Math.min(pw,foe[t.pos].hp)+(kill?(smart?4+aiMonsterValue(foe[t.pos])*.45:3):0);if(smart&&kill){let _myHand=atkField===(typeof you!=='undefined'?you:null)?(typeof hand!=='undefined'?hand:[]):(typeof cpuHand!=='undefined'?cpuHand:[]);if(BASE2SUPER[m.name]&&_myHand.some(c=>c.cat==='スーパー'&&BASE2SUPER[m.name]===c.name))v+=9;else if(m.lv<m.levels.length-1)v+=2.2;if(foe[t.pos].lv>=1)v+=1.5}if(smart&&!kill&&foe[t.pos].hp-pw===1)v+=.7;return v});let bi=0;vals.forEach((v,i)=>{if(v>vals[bi])bi=i});let score=(isSelectRange(mv.range)?vals[bi]:vals.reduce((a,b)=>a+b,0))-mv.cost*(smart?0.12:0.5);if(smart&&(mv.name==='自爆'||mv.name==='大爆発')){let selfPw=Math.max(0,mv.power-(m.powerDown?1:0)+((m.powerUp?1:0)+(m.oathAtk||0)));score-=selfPw*.55+(m.hp<=selfPw?4:0)}(isSelectRange(mv.range)?[bi]:ts.map((t,ti)=>ti)).forEach(ti=>{const t=ts[ti],e=foe[t.pos];if(e&&e.no===54&&e.curseUid&&effs[ti]>=e.hp){const victim=atkField.find(a=>a&&a.uid===e.curseUid);if(victim)score-=(victim.hp-Math.max(1,Math.ceil(victim.hp/3)))*0.8}if(e&&typeof origDeathMarkKind==='function'&&origDeathMarkKind(e.no)&&!e.sealed&&!e.traitless&&effs[ti]>=e.hp){const kind=origDeathMarkKind(e.no);const victims=atkField.filter(a=>a&&a.hp>0);if(victims.length)score-=Math.max(...victims.map(a=>a.hp-origDeathMarkHp(a.hp,kind)))*0.8}});if(m.deathMarks&&m.deathMarks.length&&typeof origDeathMarkHp==='function'){let _hp=m.hp;m.deathMarks.forEach(mk=>{_hp=origDeathMarkHp(_hp,mk.kind)});score-=(m.hp-_hp)*0.5}if(typeof origDeathMarkKind==='function'&&origDeathMarkKind(m.no)&&!m.sealed&&!m.traitless&&(mv.name==='自爆'||mv.name==='大爆発')){const _sp=Math.max(0,mv.power+_b);if(m.hp<=_sp&&foe.some(Boolean))score+=Math.max(...foe.filter(Boolean).map(a=>a.hp-origDeathMarkHp(a.hp,origDeathMarkKind(m.no))))*0.6}if(apos===0&&mv.name!=='自爆'&&mv.name!=='大爆発'){(isSelectRange(mv.range)?[bi]:ts.map((t,ti)=>ti)).forEach(ti=>{const t=ts[ti];if(t.pos===0&&!t.bunshinBlocked&&foe[t.pos].no===34&&foe[t.pos].hp>effs[ti]){const refl=Math.max(0,((foe[t.pos].lv||0)+1)*(foe[t.pos].traitPower!==undefined?foe[t.pos].traitPower:1)-(m.shield?(m.shieldPower!==undefined?m.shieldPower:1):0));score-=refl+(m.hp<=refl?3:0)}})}if(cpuIsMaster()){let p=cpuLearnProfile(),d=p.d;let hitPos=isSelectRange(mv.range)?[ts[bi].pos]:ts.map(x=>x.pos);hitPos.forEach(pos=>{let e=foe[pos];if(!e)return;score+=Math.min(1.6,(+d.cards[e.no]||0)*.045)*p.maturity;const _ctr=(typeof cpuMasterCounterAnalysis==='function'&&typeof ruleMode!=='undefined')?cpuMasterCounterAnalysis(ruleMode):null;if(_ctr&&_ctr.counts[e.no])score+=(0.45+Math.min(0.9,(_ctr.coreScore[e.no]||0)*0.12))*(0.3+0.7*(_ctr.adoption[e.no]||0));if(p.levelRate>.7&&(BASE2SUPER[e.name]||e.lv>0))score+=.8*p.maturity;if(e.hp<=2)score+=.35});if(typeof origIsAoE==='function'&&origIsAoE(mv)&&ts.length>1)score+=.5}
return {mv,score,chosen:isSelectRange(mv.range)?ts[bi].pos:undefined}}
// 王血覚醒ぽよまる(No.040)の変換進化は敵全滅ではなく「特性なしぽよまる(HP4・攻2)化」なので、
// 瀕死・弱体中の敵を回復・強化してしまう局面では進化しない。敵の現在価値と変換後の価値を比べ、
// 自分の進化分(HP6・攻3化)の得を足しても損なら見送る（その場合は通常のレベルアップに回る）。
function aiMonsterValue(m){if(!m)return 0;let atk=m.atk+(m.powerDown?1:0);let v=m.hp+atk*1.5+(m.lv||0)*1.0;if(m.trait&&!m.traitless&&!m.sealed)v+=1.2;if(m.shield)v+=0.8;if(m.sankai)v+=0.6;if(m.powerUp)v+=0.8;if(m.oathAtk)v+=m.oathAtk*0.5;if((m.actions||1)>1)v+=1.5;if(m.no===53)v+=(m.charge||0)*0.5;if(m.no===56)v+=0.7+(typeof origMoriAura==='function'&&origMoriAura(m)?0.6:0);if(m.no===42&&!m.sealed&&!m.traitless)v+=0.7;if(m.shadowBound)v-=0.5;if(m.bunshin)v+=1.2;if(m.spear)v+=0.4;return v}
function aiShouldEvolve(side,m,supCard,ec){if(!supCard||supCard.no!==40)return true;const foe=side==='you'?cpu:you;const poyoValue=4+2*1.5;let gain=(6+3*1.5)-aiMonsterValue(m)-0.5*(ec||1);foe.forEach(e=>{if(e)gain+=aiMonsterValue(e)-poyoValue});return gain>0}
// ===== CPU/AIのマジック使用（v1.1.1） =====
// マジックは◆が足りる限り1ターンに何枚でも併用できる（プレイヤー共通）。対象は状況で選ぶ（弱いは下手、強いは的確）。
// オンライン対戦では使わない（相手は人間）。スーパーは従来通り進化でのみ使う。
let specMagicUsed=false;let specReattackDone=false;
function aiActor(side){return spectateMode?specName(side):'CPU'}
function aiStoneOf(side){return side==='you'?youStone:cpuStone}
function aiBestPower(m,foeField){return Math.max(0,...m.levels[m.lv].moves.map(mv=>Math.max(0,mv.power-(m.powerDown?1:0)+((m.powerUp?1:0)+(m.oathAtk||0))+(typeof origChargeBonus==='function'?origChargeBonus(m,mv):0)+(typeof origGrowthBonus==='function'?origGrowthBonus(m):0)-(typeof origMoriAuraPenalty==='function'?origMoriAuraPenalty(foeField):0))))}
function aiActions(m){return m.actions||1}
function aiMagicOptions(side,phase){
 const field=side==='you'?you:cpu,foe=side==='you'?cpu:you,myHand=side==='you'?hand:cpuHand,foeSide=side==='you'?'cpu':'you';
 const stone=aiStoneOf(side);
 // 攻撃前に進化・有料技の◆を使い切らないよう、強いCPUだけ温存する
 let reserve=0;
 if(phase==='pre'&&(cpuLevel==='strong'||cpuLevel==='master'||(typeof spectateMode!=='undefined'&&spectateMode))){
  const canEvolve=field.some(m=>m&&m.lv>=1&&BASE2SUPER[m.name]&&myHand.some(c=>c.cat==='スーパー'&&BASE2SUPER[m.name]===c.name)&&alive(foe).some(e=>e.hp<=aiBestPower(m,foe)));
  const paidLethal=field.some((m,ap)=>m&&!m.attacked&&m.levels[m.lv].moves.some(mv=>mv.cost>0&&moveTargets(ap,mv,foe,typeof origMoveBonus==='function'?origMoveBonus(m,field,ap,mv,foe):(((m.powerUp?1:0)+(m.oathAtk||0))-(m.powerDown?1:0))).some(t=>Math.max(0,t.power+(typeof origMoveBonus==='function'?origMoveBonus(m,field,ap,mv,foe):0))>=foe[t.pos].hp)));
  if(canEvolve||paidLethal)reserve=1;
 }
 if(false){
  const costs=myHand.filter(c=>c.type==='monster'&&c.cat!=='スーパー').map(c=>c.cost);
  if(costs.length)reserve=Math.max(0,Math.min(...costs)-1); // 次ターン◆+1を見込んで召喚分を残す
 }
 // スピードバトルは毎ターン上限まで回復するので、攻撃後は◆を惜しまない
 const costW=(phase==='post'?0.05:0.25);
 const foeThreat=Math.max(0,...alive(foe).map(e=>aiBestPower(e,field)));
 const opts=[];
 myHand.forEach((c,i)=>{
  const _mc=(typeof origMagicCost==='function')?origMagicCost(c,(typeof origMirrorHistory==='function'?origMirrorHistory(foeSide):0)):c.cost;
  if(c.type!=='magic'||_mc>stone-reserve||c.bananaSealed)return;
  const add=(gross,targetSide,targetPos,pre,effNo,costOverride)=>{if(cpuIsMaster()&&side==='cpu'){let p=cpuLearnProfile();if([25,30,35].includes(c.no))gross+=p.aoeRate*2.2*p.maturity;if([27,29].includes(c.no))gross+=Math.min(1.6,p.levelRate)*1.1*p.maturity;if([26,32].includes(c.no)&&targetPos!==null&&foe[targetPos]&&foe[targetPos].hp<=3)gross+=.5;if(c.no===24&&p.magicRate>1)gross+=.4}if(gross>0)opts.push({i,c,targetSide,targetPos,pre:!!pre,effNo:effNo||c.no,gross,net:gross-(costOverride!==undefined?costOverride:_mc)*costW})};
  if(c.no===24)field.forEach((m,p)=>{if(!m)return;let miss=m.maxHp-m.hp;if(miss<=0)return;let heal=Math.min(c.effectPower!==undefined?c.effectPower:2,miss);add(heal*1.3+(m.hp<=2?0.8:m.hp<=3?0.3:0)+(p===0?0.2:0),side,p,false)});
  else if(c.no===25)field.forEach((m,p)=>{if(m&&!m.shield)add(1.3+Math.min(1,foeThreat*0.25)+(m.hp<=3?0.5:0)+(p===0?0.4:0),side,p,false)});
  else if(c.no===30){let n=alive(field).filter(m=>!m.shield).length;if(n)add(n===2?3.2:1.4,side,null,false)}
  else if(c.no===35){let n=alive(field).filter(m=>!m.sankai).length;let aoeThreat=foe.some((e,ep)=>e&&e.levels[e.lv].moves.some(mv=>typeof origIsAoE==='function'&&origIsAoE(mv)&&mv.power>0&&true&&moveTargets(ep,mv,field,((e.powerUp?1:0)+(e.oathAtk||0))-(e.powerDown?1:0)).some(t=>t.power-(e.powerDown?1:0)+((e.powerUp?1:0)+(e.oathAtk||0))>0)));if(n&&aoeThreat)add(n===2?2.4:1.1,side,null,false)}
  else if(c.no===39){field.forEach((m,p)=>{if(m&&m.no===1&&!m.oathAtk)add(3.4+(m.hp<=3?0.8:0)+(p===0?0.4:0),side,p,true)})}
  else if(c.no===26||c.no===32){let dmg=c.effectPower!==undefined?c.effectPower:(c.no===26?1:3);foe.forEach((m,p)=>{if(!m)return;let eff=Math.max(0,dmg-(m.shield?(m.shieldPower!==undefined?m.shieldPower:1):0));let kill=eff>=m.hp;let gross=eff===0?0.05:kill?4.5+m.rarity*0.15+m.lv*0.5:eff*0.85+(m.hp-eff<=2?0.4:0);
   let enables=!kill&&eff>0&&field.some(a=>a&&!a.attacked&&aiBestPower(a,foe)>=m.hp-eff&&aiBestPower(a,foe)<m.hp);
   add(gross,foeSide,p,kill||enables)})}
  else if(c.no===27)foe.forEach((m,p)=>{if(m&&!m.powerDown&&aiBestPower(m,field)>0)add(1.1*aiActions(m)+(aiBestPower(m,field)>=3?0.5:0)+(m.lv>=1?0.3:0),foeSide,p,false)});
  else if(c.no===28)field.forEach((m,p)=>{if(m&&m.lv<m.levels.length-1)add(m.lv===0?1.0:0.4,side,p,true)});
  else if(c.no===29)foe.forEach((m,p)=>{if(m&&m.lv>0)add(1.8+m.lv*0.6,foeSide,p,false)});
  else if(c.no===31){
   if(field[0]&&field[1]&&!(typeof origFieldBound==='function'&&origFieldBound(field))){let b=(field[1].hp-field[0].hp)*0.35+(field[0].hp<=2&&field[1].hp>=4?1:0)+(field[1].atk-field[0].atk)*0.2;add(cpuLevel==='weak'?Math.max(0.5,b):b,side,null,true)}
   if(foe[0]&&foe[1]&&!(typeof origFieldBound==='function'&&origFieldBound(foe))){let b=(foe[0].hp-foe[1].hp)*0.35+(foe[1].hp<=2?1:0)+(aiBestPower(foe[0],field)-aiBestPower(foe[1],field))*0.15;add(cpuLevel==='weak'?Math.max(0.5,b):b,foeSide,null,true)}
  }
  else if(c.no===45){let n=field.filter(m=>m&&!m.attacked&&m.levels[m.lv].moves.some(mv=>typeof origIsPhysical==='function'&&origIsPhysical(mv))).length;if(n)add(1.15*n,side,null,true)}
  else if(c.no===47)field.forEach((m,p)=>{if(m&&m.cat!=='スーパー'&&(m.hp<=3||m.powerDown||m.sealed))add(m.hp<=2?1.7:1.0,side,p,true)});
  else if(c.no===48)foe.forEach((m,p)=>{if(m&&[33,34,36,37,38,41,42,43,44,53,54,56,57,58].includes(m.no)&&!m.sealed&&!m.traitless&&(m.no!==54||m.curseUid))add([33,36,44].includes(m.no)?2.2:[54,57,58].includes(m.no)?1.9:[41,42,43,53,56].includes(m.no)?1.6:1.4,foeSide,p,true)});
  else if(c.no===50){if(field[0]&&field[1]&&typeof origBalanceHp==='function'&&origBalanceHp(field[0],field[1]))add(Math.min(field[0].hp,field[1].hp)<=2?2.0:1.0,side,null,false)}
  else if(c.no===59){let n=field.filter((m,ap)=>m&&!m.attacked&&m.levels[m.lv].moves.some(mv=>!mv.range&&mv.power>0&&mv.name!=='自爆'&&mv.name!=='大爆発'&&(ap===1?!!foe[0]:!foe[0]&&!!foe[1]))).length;if(n)add(1.6*n,side,null,true)}
  else if(c.no===60)field.forEach((m,p)=>{if(m&&m.attacked&&!m.reattackGranted){let pw=Math.max(0,aiBestPower(m,foe)-1);if(pw>0)add(0.8+pw*0.9+(foe.some(e=>e&&!e.bunshin&&e.hp<=pw)?1.6:0),side,p,false)}});
  else if(c.no===61)field.forEach((m,p)=>{if(m&&!m.bunshin)add(1.2+Math.min(1.4,foeThreat*0.35)+(m.hp<=3?0.7:0)+(m.lv>=1?0.4:0),side,p,false)});
  else if(c.no===49){const cands=(typeof origMirrorCandidates==='function')?origMirrorCandidates(origMirrorHistory(foeSide),field,foe,myHand,side==='you'?youDeck:cpuDeck,stone-reserve):[];cands.forEach(cand=>{const last=cand.no,ts=cand.targets;let val={24:1.6,25:1.4,26:1.2,27:1.4,28:0.8,29:2.0,30:2.4,31:1.0,32:3.0,35:1.6,39:3.0,45:1.8,47:1.4,48:1.8,50:1.6,59:1.6,60:2.2,61:2.0}[last]||1.0;if([26,32].includes(last)){const dmg=last===26?1:3;if(ts.some(t=>t.side==='foe'&&foe[t.pos]&&foe[t.pos].hp<=dmg))val+=1.2}let pick=ts[0];if([26,27,29,32,48].includes(last))pick=ts.slice().sort((a,b)=>foe[a.pos].hp-foe[b.pos].hp)[0];else if([24,25,28,47,61].includes(last))pick=ts.slice().sort((a,b)=>field[a.pos].hp-field[b.pos].hp)[0];else if(last===60)pick=ts.slice().sort((a,b)=>field[b.pos].atk-field[a.pos].atk)[0];add(val,pick.side==='me'?side:pick.side==='foe'?foeSide:null,pick.pos,[39,45,47,48,59].includes(last),last,cand.cost)})}
 });
 return opts.filter(o=>phase==='pre'?o.pre:true).sort((a,b)=>b.net-a.net);
}
function execAiMagic(side,opt){
 const field=side==='you'?you:cpu,foe=side==='you'?cpu:you,foeSide=side==='you'?'cpu':'you',myHand=side==='you'?hand:cpuHand;
 const c=myHand[opt.i];const _mc=(c&&c.no===49)?(typeof origMirrorCost==='function'?origMirrorCost(opt.effNo):null):(c?c.cost:0);if(!c||c!==opt.c||c.type!=='magic'||_mc===null||aiStoneOf(side)<_mc||ended||c.bananaSealed)return false;
 const targetField=opt.targetSide===side?field:foe;
 const t=opt.targetPos===null?null:targetField[opt.targetPos];let effNo=c.no,effCard=c;if(c.no===49){effNo=opt.effNo||0;effCard=effNo?cardForRule(effNo,battleRule()):null;if(!effCard||effNo===49||!origMirrorHistory(foeSide).includes(effNo))return false}
 if(![30,31,35,45,49,50,59].includes(c.no)&&!t)return false;
 if((c.no===30||c.no===35||effNo===45||effNo===59)&&!alive(field).length)return false;
 if(c.no===31&&(!(targetField[0]&&targetField[1])||(typeof origFieldBound==='function'&&origFieldBound(targetField))))return false;
 // 検証を消費より前に済ませる（失敗時に◆とカードを失わない）
 if(![24,25,26,27,28,29,30,31,32,35,39,45,47,48,50,59,60,61].includes(effNo))return false;
 if((effNo===30||effNo===35||effNo===45||effNo===59)&&!alive(field).length)return false;
 if(effNo===47&&(!t||t.cat==='スーパー'||opt.targetSide!==side))return false;
 if(effNo===48&&(!t||!t.trait||!origTraitActive(t)||opt.targetSide!==foeSide))return false;
 if(effNo===50&&!(field[0]&&field[1]&&typeof origBalanceHp==='function'&&origBalanceHp(field[0],field[1])))return false;
 if(effNo===60&&(!t||!t.attacked||t.reattackGranted||opt.targetSide!==side))return false;
 if(effNo===61&&(!t||t.bunshin||opt.targetSide!==side))return false;
 if(effNo===39&&(!t||t.no!==1||opt.targetSide!==side))return false;
 if([24,25,28].includes(effNo)&&(!t||opt.targetSide!==side))return false;
 if([26,27,29,32].includes(effNo)&&(!t||opt.targetSide!==foeSide))return false;
 if(effNo===31&&(!(targetField[0]&&targetField[1])||(typeof origFieldBound==='function'&&origFieldBound(targetField))))return false;
 if(side==='you')youStone-=_mc;else cpuStone-=_mc;
 myHand.splice(opt.i,1);
 const mfx=magicFxKind(c);currentFx={kind:mfx.kind,icon:mfx.icon,fromSide:side,fromPos:field[0]?0:1,moveName:c.name,hits:[]};
 if(c.no===49)log(aiActor(side)+'の逆転の鏡！相手の「'+dn(effCard)+'」を指定してコピー！');
 if(effNo===45){fanfareTurn[side]=true;field.forEach((m,p)=>{if(m){m.fanfare=true;currentFx.hits.push({side:side,pos:p,label:'応援+1',color:'#ffb74d'})}});log('応援ファンファーレ！このターン、'+aiActor(side)+'の味方全員の物理アタック威力+1！')}

 else if(effNo===47){if(!t||t.cat==='スーパー')return false;let _card=cardForRule(t.no,battleRule());_card.returnedThisTurn=true;myHand.push(_card);field[opt.targetPos]=null;currentFx.hits.push({side:side,pos:opt.targetPos,label:'帰還！',color:'#f8bbd0'});log('帰還の羽！'+dn(t)+'が手札に戻った！（このターンは再召喚できない）')}
 else if(effNo===48){if(!t||!t.trait||!origTraitActive(t))return false;t.sealed=true;if(typeof origRecalcAtk==='function')origRecalcAtk(t);currentFx.hits.push({side:foeSide,pos:opt.targetPos,label:'封印！',color:'#b388ff'});log('封印の札！'+dn(t)+'の特性は次の'+aiActor(side)+'ターン開始まで無効！')}
 else if(effNo===50){let _bal=(field[0]&&field[1]&&typeof origBalanceHp==='function')?origBalanceHp(field[0],field[1]):null;if(!_bal)return false;log('命の天秤！'+dn(field[0])+' HP'+field[0].hp+'→'+_bal[0]+'、'+dn(field[1])+' HP'+field[1].hp+'→'+_bal[1]+'！');field[0].hp=_bal[0];field[1].hp=_bal[1];[0,1].forEach(p=>currentFx.hits.push({side:side,pos:p,label:'HP'+_bal[p],color:'#f48fb1'}))}
 else if(effNo===59){spearTurn[side]=true;field.forEach((m,p)=>{if(m){m.spear=true;currentFx.hits.push({side:side,pos:p,label:'長槍！',color:'#ffd54d'})}});log('長槍の加護！このターン、'+aiActor(side)+'の味方全員の近接技が後衛から敵前衛に届き、前衛からは敵後衛だけでも届く！')}
 else if(effNo===60){t.attacked=false;t.reattackPending=true;t.reattackGranted=true;currentFx.hits.push({side:side,pos:opt.targetPos,label:'再起！もう1回',color:'#ffb74d'});log('再起の号令！'+dn(t)+'はもう1回攻撃できる！（2回目は威力-1）')}
 else if(effNo===61){t.bunshin=true;currentFx.hits.push({side:side,pos:opt.targetPos,label:'影分身！',color:'#b388ff'});log('影分身！'+dn(t)+'に分身が付いた！次の'+aiActor(side)+'ターン開始まで、受けるダメージ攻撃・マジックを1回無効化する！')}

 else if(effNo===24){let before=t.hp;t.hp=Math.min(t.maxHp,t.hp+(c.effectPower!==undefined?c.effectPower:2));currentFx.hits.push({side:side,pos:opt.targetPos,label:'+'+(t.hp-before),color:'#8de0a5'});log(dn(t)+'を'+(t.hp-before)+'回復！')}
 else if(effNo===25){t.shield=true;t.shieldPower=c.effectPower!==undefined?c.effectPower:1;currentFx.hits.push({side:side,pos:opt.targetPos,label:'盾！',color:'#7ee7ef'});log(dn(t)+'に鋼の守り！（次の'+aiActor(side)+'ターン開始まで）')}
 else if(effNo===30){field.forEach((m,p)=>{if(m){m.shield=true;m.shieldPower=c.effectPower!==undefined?c.effectPower:1;currentFx.hits.push({side:side,pos:p,label:'盾！',color:'#7ee7ef'})}});log(aiActor(side)+'の味方全員に双盾の守り！')}
 else if(effNo===35){field.forEach((m,p)=>{if(m){m.sankai=true;m.sankaiPower=c.effectPower!==undefined?c.effectPower:1;currentFx.hits.push({side:side,pos:p,label:'散開！',color:'#8de0a5'})}});log(aiActor(side)+'の散開の合図！味方全員、全体攻撃【全体(減衰あり)】【全体(減衰なし)】のダメージ-'+(c.effectPower!==undefined?c.effectPower:1)+'（次の'+aiActor(side)+'ターン開始まで）')}
 else if(effNo===39){if(!t||t.no!==1)return false;castOath(side,field);field.forEach((m,p)=>{if(m&&m.no===1)currentFx.hits.push({side:side,pos:p,label:'誓い！攻+2 HP+2',color:'#ffd54d'})});log('味方のバルドは攻+2・HP+2（バトル終了まで、後から召喚したバルドにも有効）！')}
 else if(effNo===26||effNo===32){let dmg=c.no===49?(effNo===26?1:3):(c.effectPower!==undefined?c.effectPower:(effNo===26?1:3));log(ROW[opt.targetPos]+'の'+dn(t)+'に'+dn(effCard)+'！'+dmg+'ダメージ！');damage(foeSide,opt.targetPos,dmg)}
 else if(effNo===27){let before=t.atk;if(!t.powerDown){t.atk=Math.max(0,t.atk-1);t.powerDown=true}currentFx.hits.push({side:foeSide,pos:opt.targetPos,label:'攻'+(t.atk-before),color:'#b388ff'});log(dn(t)+'のパワーが1下がった！（1ターン）')}
 else if(effNo===28){setLevel(t,t.lv+(Math.random()<.5?-1:1));currentFx.hits.push({side:side,pos:opt.targetPos,label:'Lv'+(t.lv+1),color:'#ffd36a'});log(dn(t)+'はLv'+(t.lv+1)+'になった！')}
 else if(effNo===29){setLevel(t,t.lv-1);currentFx.hits.push({side:foeSide,pos:opt.targetPos,label:'Lv'+(t.lv+1),color:'#b388ff'});log(dn(t)+'はLv'+(t.lv+1)+'に下がった！')}
 else if(effNo===31){let tmp=targetField[0];targetField[0]=targetField[1];targetField[1]=tmp;[0,1].forEach(p=>{if(targetField[p])currentFx.hits.push({side:opt.targetSide,pos:p,label:'位置転換',color:'#7ee7ef'})});log('位置転換！'+(opt.targetSide===side?aiActor(side)+'側の':(spectateMode?specName(foeSide)+'側の':'あなたの'))+'前衛と後衛が入れ替わった！')}
 let _mh=currentFx?currentFx.hits.slice():[];if(currentFx){currentFx.magic={name:dn(effCard),cost:_mc};pushFx(currentFx);currentFx=null}
 if(fxQueue.length)fxBusy=true;
 if(typeof origRecordMagic==='function')origRecordMagic(side,effNo);checkWin();render();showMagicBanner(side,dn(effCard),_mc,aiActor(side));logMagic(side,'✦ '+aiActor(side)+'のマジック「'+dn(effCard)+'」！ ◆'+_mc);glowMagicTargets(side,_mh);playFx();return true;
}
function tryAiMagic(side,phase){
 if(ended||onlineMode)return false;
 const opts=aiMagicOptions(side,phase);if(!opts.length)return false;
 let pick=null;
 if(typeof spectateMode!=='undefined'&&spectateMode){let good=opts.filter(o=>o.net>=(phase==='post'?0.3:0.55));if(good.length)pick=good[0]}
 else if(cpuLevel==='weak'){if(Math.random()<0.18)pick=opts[Math.floor(Math.random()*opts.length)]}
 else if(cpuLevel==='normal'){let good=opts.filter(o=>o.net>=0.7);if(good.length&&Math.random()<0.85)pick=(good.length>1&&Math.random()<0.25)?good[1]:good[0]}
 else{let good=opts.filter(o=>o.net>=(cpuLevel==='master'?(phase==='post'?0.02:0.12):(phase==='post'?0.3:0.55)));if(good.length)pick=good[0]}
 return pick?execAiMagic(side,pick):false;
}
function specMagicPhase(side,gen,phase,next){
 if(!spectateMode||gen!==battleGen||ended)return;
 if(tryAiMagic(side,phase)){if(ended)return;waitForFx(()=>{if(spectateMode&&gen===battleGen&&!ended)setTimeout(()=>specMagicPhase(side,gen,phase,next),300)});return}
 next()}

// ===== AI同士の自動対戦（観戦） =====
function specName(side){return side==='you'?'AI1':'AI2'}
function startSpectate(rule){battlePlacementRequired=placementRequired;cleanupOnline();bgmSetBattle(true);hideCpuSpeech();spectateMode=true;$('log').innerHTML='';onlineMode=false;ruleMode=rule;resetFx();battleGen++;let gen=battleGen;
 you=[null,null];cpu=[null,null];hand=[];cpuHand=[];youDeck=deck(ruleMode);cpuDeck=deck(ruleMode);
 youStone=1;cpuStone=1;youMax=1;cpuMax=1;oathStacks={you:0,cpu:0};youKills=0;cpuKills=0;
 selected=null;pendingMove=null;pendingMagic=null;pendingSummonTrait=null;pendingDeathQueue=[];cpuTurnGen=null;cpuTurnYielded=false;bananaSealReq=0;bananaSealHandled=0;ended=false;usedMagic=false;resultRecorded=false;specFirstTurn={you:true,cpu:true};specTurns=0;firstSide=null;if(typeof origFlagReset==='function')origFlagReset();
if(typeof origResetMagicState==='function')origResetMagicState(); for(let i=0;i<3;i++){draw('you');draw('cpu')}
 let ys=superFor([...youDeck,...hand],ruleMode);let _ym=magicSet(ys?4:5,ruleMode,[...youDeck,...hand]);let youChoice=_ym.length>(ys?3:4)?_ym[_ym.length-1]:null;hand.push(..._ym.slice(0,ys?3:4));if(ys)hand.push(ys);
 let cs=superFor([...cpuDeck,...cpuHand],ruleMode);let _cm=magicSet(cs?4:5,ruleMode,[...cpuDeck,...cpuHand]);let cpuChoice=_cm.length>(cs?3:4)?_cm[_cm.length-1]:null;cpuHand.push(..._cm.slice(0,cs?3:4));if(cs)cpuHand.push(cs);
 $('roundLabel').textContent=(ruleMode==='new'?'スピードバトル':'オリジナル')+'・観戦';
 $('oppName').textContent='AI2';$('youName').textContent='AI1';$('oppFieldTitle').textContent='AI2 FIELD';$('youFieldTitle').textContent='AI1 FIELD';$('handTitle').textContent='AI1 HAND';
 setResultButtons('もう一度観戦');$('specBar').classList.remove('hidden');
 $('startOverlay').classList.add('hidden');$('resultOverlay').classList.add('hidden');
 let first=Math.random()<0.5?'you':'cpu';firstSide=first;let _bonus=addFirstBonusMagic(first,first==='you'?youChoice:cpuChoice);turn=first;render();
 showBanner(specName(first)+'が先攻！');if(_bonus)log(firstBonusLogText(specName(first),_bonus));log('👀 AI同士の自動対戦開始！'+specName(first)+'が先攻。');
 setTimeout(()=>{if(gen===battleGen&&spectateMode&&!ended)aiTurn(first,gen)},1500)}
function stopSpectate(){bgmSetBattle(false);spectateMode=false;applyPlayerName();battleGen++;resetFx();ended=true;updateSurrenderBtn();$('specBar').classList.add('hidden');$('resultOverlay').classList.add('hidden');$('startOverlay').classList.remove('hidden');renderMenuInfo();resetMenuScroll()}
function aiTurn(side,gen){
 if(!spectateMode||gen!==battleGen||ended)return;
 if(++specTurns>160){ended=true;bgmSetBattle(false);$('resultEmoji').textContent='🤝';$('resultTitle').textContent='引き分け';$('resultText').textContent='長引いたので観戦を終了したよ。';$('resultRecord').textContent='';setResultButtons('もう一度観戦');let _dm=$('resultOverlay').querySelector('.modal');_dm.classList.remove('resultWin','resultLose');updateSurrenderBtn();$('resultOverlay').classList.remove('hidden');return}
 turn=side;if(typeof origFlagTurnStart==='function')origFlagTurnStart(side);selected=null;pendingMove=null;pendingMagic=null;specMagicUsed=false;specReattackDone=false;
if(typeof origTurnStartMagic==='function')origTurnStartMagic(side,side==='you'?you:cpu,side==='you'?cpu:you,side==='you'?hand:cpuHand,side==='you'?youDeck:cpuDeck,side==='you'?cpuHand:hand); const field=side==='you'?you:cpu,foe=side==='you'?cpu:you,myHand=side==='you'?hand:cpuHand;
 field.forEach(m=>{if(m){m.shield=false;m.sankai=false;m.attacked=false;m.actionsUsed=0;m.dondokoUsed=false;m.movedThisTurn=false;m.attackedThisTurn=false}});
 if(side==='you')youStone=youMax;else cpuStone=cpuMax
 if(!specFirstTurn[side])draw(side);
 specFirstTurn[side]=false;
 pushForward(field,specName(side)+'の');if(typeof origMintTurnStart==='function')origMintTurnStart(field);
 log('―― '+specName(side)+'のターン ――');render();
 setTimeout(()=>{if(!spectateMode||gen!==battleGen||ended)return;pushForward(field,specName(side)+'の');specSummon(side,gen,0)},900)}
function aiSummonPick(cands,field){let empty=[0,1].filter(p=>!field[p]);let match=cands.filter(x=>empty.some(p=>x.c.cat===ROW[p]));let _spec=typeof spectateMode!=='undefined'&&spectateMode;let pool=(match.length&&(_spec||cpuLevel!=='weak'||Math.random()<0.5))?match:cands;let pick;
if(_spec){const _side=field===(typeof you!=='undefined'?you:null)?'you':'cpu';const _foe=_side==='you'?(typeof cpu!=='undefined'?cpu:[]):(typeof you!=='undefined'?you:[]);const _myHand=_side==='you'?(typeof hand!=='undefined'?hand:[]):(typeof cpuHand!=='undefined'?cpuHand:[]);const _sc=x=>{const c=x.c;let v=c.rarity*1.2+c.hp*.8+c.atk*1.1+((c.actions||1)-1)*2.5;if(BASE2SUPER[c.name])v+=_myHand.some(h=>h.cat==='スーパー'&&BASE2SUPER[c.name]===h.name)?3.2:1.5;if([41,42,43,44,52,53,54,55,56,57,58].includes(c.no))v+=1.5;if([54,57,58].includes(c.no)&&_foe.some(Boolean))v+=1.6;if(c.no===52&&_foe.some(Boolean))v+=1.0;if(c.no===55)v+=0.8;if(c.no===44&&empty.includes(0))v+=1.2;if(c.no===41&&field.some(m=>m&&m.no!==41))v+=1.2;if(c.no===43&&field.some(m=>m&&m.hp<m.maxHp))v+=1.5;if(_foe[1]&&c.levels&&c.levels[0].moves.some(mv=>['1つ飛び','2つ飛び','どこでも','全体(減衰あり)','全体(減衰なし)','減るまっすぐ'].includes(mv.range)))v+=1.1;const _pos=empty.find(pp=>c.cat===ROW[pp])??empty[0];if(c.levels&&_foe.some((e,ep)=>e&&c.levels[0].moves.some(mv=>mv.power>=e.hp&&moveTargets(_pos,mv,_foe,0).some(tt=>tt.pos===ep))))v+=2.0;return v};pick=[...pool].sort((a,b)=>_sc(b)-_sc(a))[0];let _pos2=empty.find(pp=>pick.c.cat===ROW[pp]);if(_pos2===undefined)_pos2=empty[0];return{idx:pick.i,pos:_pos2}}
if(cpuLevel==='master'){let p=cpuLearnProfile();let sc=x=>{let c=x.c,s=c.rarity*1.2+c.hp*.8+c.atk*1.1+((c.actions||1)-1)*2.5+(BASE2SUPER[c.name]?1.5:0);if(p.aoeRate>.18&&[33,34,36,37,38].includes(c.no))s+=4*p.maturity;if([41,42,43,44,52,53,54,55,56,57,58].includes(c.no))s+=1.5;if([54,57,58].includes(c.no)&&you.some(Boolean))s+=1.6;if(c.no===52&&you.some(Boolean))s+=1.0;if(c.no===55)s+=0.8;if(c.no===44&&empty.includes(0))s+=1.2;if(c.no===41&&field.some(m=>m&&m.no!==41))s+=1.2;if(c.no===43&&field.some(m=>m&&m.hp<m.maxHp))s+=1.5;if(p.frontTargetRate>.6&&empty.includes(0)&&c.hp>=5)s+=1.2*p.maturity;if(p.backTargetRate>.45&&empty.includes(1)&&c.hp>=4)s+=1*p.maturity;if(BASE2SUPER[c.name]&&(typeof cpuHand!=='undefined')&&cpuHand.some(x=>x.cat==='スーパー'&&BASE2SUPER[c.name]===x.name))s+=3.2;let foe=(typeof you!=='undefined')?you:[];if(foe[1]&&c.levels&&c.levels[0].moves.some(mv=>['1つ飛び','2つ飛び','どこでも','全体(減衰あり)','全体(減衰なし)','減るまっすぐ'].includes(mv.range)))s+=0.9;return s};pick=[...pool].sort((a,b)=>sc(b)-sc(a))[0]}
else pick=cpuLevel==='strong'?[...pool].sort((a,b)=>(b.c.rarity-a.c.rarity)||(b.c.atk-a.c.atk))[0]:cpuLevel==='weak'?pool[Math.floor(Math.random()*pool.length)]:pool[0];
let pos=empty.find(p=>pick.c.cat===ROW[p]);if(pos===undefined)pos=empty[0];return{idx:pick.i,pos}}
function aiReposition(field,cands,label){if(cpuLevel==='weak'&&!(typeof spectateMode!=='undefined'&&spectateMode)&&Math.random()<0.5)return false;for(let pos=0;pos<2;pos++){let m=field[pos],to=1-pos;if(m&&m.cat!=='スーパー'&&m.cat!==ROW[pos]&&!m.attacked&&!(m.actionsUsed>0)&&!m.canLevel&&!m.canSuper&&!m.shadowBound&&!field[to]&&cands.some(x=>x.c.cat===ROW[pos])){field[to]=m;field[pos]=null;m.attacked=true;m.movedThisTurn=true;m.actionsUsed=(m.actionsUsed||0)+1;clearLevelRights(m);log(label+dn(m)+'を'+ROW[to]+'へ移動した（このターン攻撃不可）');if(typeof origDeathMarkAfterAction==='function')origDeathMarkAfterAction(field,to);return true}}return false}
function aiSwapRows(field,label){if(!field[0]||!field[1])return false;if(field[0].shadowBound||field[1].shadowBound)return false;const _reversed=field[0].cat===ROW[1]&&field[1].cat===ROW[0];if(!_reversed)return false;if(field.some(m=>m.attacked||m.actionsUsed>0||m.canLevel||m.canSuper))return false;if(cpuLevel==='weak'&&!(typeof spectateMode!=='undefined'&&spectateMode)&&Math.random()<0.5)return false;let t=field[0];field[0]=field[1];field[1]=t;field.forEach(m=>{m.attacked=true;m.movedThisTurn=true;m.actionsUsed=(m.actionsUsed||0)+1;clearLevelRights(m)});log(label+dn(field[0])+'と'+dn(field[1])+'の前衛・後衛を入れ替えた（2匹ともこのターン行動不可）');if(typeof origDeathMarkAfterAction==='function'){origDeathMarkAfterAction(field,0);origDeathMarkAfterAction(field,1)}return true}
// フラッグ【進軍の旗】: 自陣が逆配置なら整え、敵陣が整っていれば崩す（行動済み状態は変えない）
// 片方だけの陣はスライド移動: 自陣の単独モンスターが逆列にいれば正しい列へ、敵後衛だけの射程脅威は前衛へ引きずり出す
function aiFlagSwap(side,field,foe){
 if(typeof origFlagSwapAvailable!=='function'||!origFlagActive(field))return false;
 if(cpuLevel==='weak'&&!(typeof spectateMode!=='undefined'&&spectateMode)&&Math.random()<0.5)return false;
 const ownBad=field[0]&&field[1]&&field[0].cat===ROW[1]&&field[1].cat===ROW[0];
 const ownSingleBad=[0,1].some(p=>field[p]&&!field[1-p]&&field[p].cat!==ROW[p]&&field[p].cat!=='スーパー');
 const foeGood=foe[0]&&foe[1]&&foe[0].cat===ROW[0]&&foe[1].cat===ROW[1];
 const foeBackThreat=foe[1]&&foe[1].levels[foe[1].lv].moves.some(mv=>mv.power>=2&&mv.range!=='');
 const foeSingleBackThreat=!foe[0]&&foeBackThreat;
 let target=null;
 if((ownBad||ownSingleBad)&&origFlagSwapAvailable(side,field,foe,'me'))target='me';
 else if(((foeGood&&foeBackThreat)||foeSingleBackThreat)&&origFlagSwapAvailable(side,field,foe,'foe'))target='foe';
 if(!target)return false;
 return origFlagSwap(side,target);
}
function specSummon(side,gen,tries){
 if(!spectateMode||gen!==battleGen||ended)return;
 const field=side==='you'?you:cpu,myHand=side==='you'?hand:cpuHand,stone=side==='you'?youStone:cpuStone;
 let cands=myHand.map((c,i)=>({c,i})).filter(x=>x.c.type==='monster'&&x.c.cat!=='スーパー'&&!x.c.returnedThisTurn&&true&&[0,1].some(p=>!field[p]));
 if(tries===0){const _ff=aiFlagSwap(side,field,side==='you'?cpu:you);if(_ff||aiSwapRows(field,specName(side)+'の')){render();setTimeout(()=>specSummon(side,gen,1),800);return}} // 入れ替え後も召喚を続ける（tries=3だと2体目を召喚せずフラッグ入れ替え往復で停滞する）
 if(alive(field).length<2&&tries<3&&cands.length&&aiReposition(field,cands,specName(side)+'の')){render();setTimeout(()=>specSummon(side,gen,tries),800);return}
 if(alive(field).length<2&&tries<3&&cands.length){
  let pick=aiSummonPick(cands,field);
  let c=myHand.splice(pick.idx,1)[0];
  let pos=pick.pos;field[pos]=clone(c,side);poyoSummonTrait(side,pos);log(specName(side)+'が'+dn(c)+'を'+ROW[pos]+'に召喚！');render();
  setTimeout(()=>specSummon(side,gen,tries+1),800);return}
 specMagicPhase(side,gen,'pre',()=>specAttack(side,gen,[0,1,0,1,0,1]))}
function specAttack(side,gen,queue){
 if(!spectateMode||gen!==battleGen||ended)return;
 checkWin();if(ended)return;
 if(!queue.length){specMagicPhase(side,gen,'post',()=>{const f2=side==='you'?you:cpu;if(!specReattackDone&&f2.some(m=>m&&!m.attacked&&m.reattackPending)){specReattackDone=true;specAttack(side,gen,[0,1])}else specEndTurn(side,gen)});return}
 const apos=queue[0],rest=queue.slice(1);
 const field=side==='you'?you:cpu,foe=side==='you'?cpu:you,stone=side==='you'?youStone:cpuStone,m=field[apos];
 if(!m||m.attacked){specAttack(side,gen,rest);return}
 let scored=[];m.levels[m.lv].moves.forEach(mv=>{if(stone<mv.cost)return;let ts=moveTargets(apos,mv,foe,typeof origMoveBonus==='function'?origMoveBonus(m,field,apos,mv,foe):(((m.powerUp?1:0)+(m.oathAtk||0))-(m.powerDown?1:0)),m);if(!ts.length)return;let ch=aiMoveChoice(m,mv,ts,foe,field,apos);if(!ch)return;
  if(mv.name==='自爆'||mv.name==='大爆発')ch.score-=Math.max(0,mv.power+(typeof origMoveBonus==='function'?origMoveBonus(m,field,apos,mv,foe):(((m.powerUp?1:0)+(m.oathAtk||0))-(m.powerDown?1:0))))*0.4;
  scored.push(ch)});
 scored.sort((a,b)=>b.score-a.score);
 let best=null;
 if(scored.length){if(typeof spectateMode!=='undefined'&&spectateMode){best=scored[0]}else if(cpuLevel==='weak'){if(Math.random()<0.3){m.attacked=true}else best=scored[Math.floor(Math.random()*scored.length)]}
  else if(cpuLevel==='normal'){best=(scored.length>1&&Math.random()<0.25)?scored[1]:scored[0]}
  else best=scored[0]}
 if(!best){specAttack(side,gen,rest);return}
 execMoveInner(side,apos,best.mv,best.chosen);
 waitForFx(()=>{if(!spectateMode||gen!==battleGen||ended)return;setTimeout(()=>specAttack(side,gen,rest),550)})}
// 後衛絶対配置: ターン終了前に空き枠があれば、出せるモンスターで埋める（CPU・観戦AI・ノワール共通）
function aiFillEmptySlots(side){
 if(typeof battlePlacementRequired!=='undefined'&&!battlePlacementRequired)return 0;
 const field=side==='you'?you:cpu,myHand=side==='you'?hand:cpuHand;
 let filled=0;
 while(!ended&&filled<2){
  const miss=[0,1].filter(p=>!field[p]);if(!miss.length)break;
  const cands=myHand.map((c,i)=>({c,i})).filter(x=>x.c.type==='monster'&&x.c.cat!=='スーパー'&&!x.c.returnedThisTurn);
  if(!cands.length)break;
  const pick=aiSummonPick(cands,field);
  const c=myHand.splice(pick.idx,1)[0];
  const pos=field[pick.pos]?miss[0]:pick.pos;
  field[pos]=clone(c,side);poyoSummonTrait(side,pos);
  log((spectateMode?specName(side):'CPU')+'が'+dn(c)+'を'+ROW[pos]+'に召喚！（前衛・後衛の両方に配置必須）');
  filled++;
 }
 return filled;
}
function specEndTurn(side,gen){
 if(!spectateMode||gen!==battleGen)return;
 if(!ended)aiFillEmptySlots(side);
 const field=side==='you'?you:cpu;
 field.forEach(m=>{if(m){clearLevelRights(m);if(m.powerDown){m.powerDown=false;if(typeof origRecalcAtk==='function')origRecalcAtk(m);else m.atk=m.levels[m.lv].atk+(m.oathAtk||0)+(m.growth||0)}}});
 checkWin();render();if(ended)return;
 setTimeout(()=>aiTurn(side==='you'?'cpu':'you',gen),900)}


// ===== ノワールの読み切りプランナー（補正なし・頭脳だけ） =====
// HP・手札・ドロー・◆・マジック回数はプレイヤーと完全に同じ条件で、
// 1ターンの召喚／マジック（1回）／攻撃順／入れ替え・移動／
// レベルアップ・進化への◆配分までをビームサーチで読み切り、最善の手順を選ぶ。
// 相手の次のターンの脅威（倒されそうな味方・進化されそうな敵）も評価に入れる。
let masterLevelChoice=null; // execMoveInner が読む一手ごとのレベルアップ／進化の選択
let masterMagicUsedTurn=false; // 旧・マジック1回制限用（現在は併用可のため未使用）
function masterCloneMonster(m){if(!m)return null;const c={...m};if(m.deathMarks)c.deathMarks=m.deathMarks.map(mk=>({...mk}));return c}
function masterState(){
 return{me:cpu.map(masterCloneMonster),foe:you.map(masterCloneMonster),
  stone:cpuStone,meMax:cpuMax,foeMax:youMax,hand:cpuHand.slice(),deck:cpuDeck.slice(),magicUsed:masterMagicUsedTurn,fanfare:(typeof fanfareTurn!=='undefined'&&fanfareTurn.cpu)||false,spear:(typeof spearTurn!=='undefined'&&spearTurn.cpu)||false,foeMagicHistory:(typeof origMirrorHistory==='function'?origMirrorHistory('you'):[]),myMagicHistory:(typeof origMirrorHistory==='function'?origMirrorHistory('cpu'):[]),
  oath:(typeof oathStacks!=='undefined'&&oathStacks.cpu)||0,flagSwapUsed:(typeof flagSwapUsedTurn!=='undefined'&&flagSwapUsedTurn.cpu)||false};
}
function masterCloneState(st){
 return{me:st.me.map(masterCloneMonster),foe:st.foe.map(masterCloneMonster),
  stone:st.stone,meMax:st.meMax,foeMax:st.foeMax,hand:st.hand.slice(),deck:(st.deck||[]).slice(),magicUsed:st.magicUsed,oath:st.oath,fanfare:!!st.fanfare,spear:!!st.spear,foeMagicHistory:(st.foeMagicHistory||[]).slice(),myMagicHistory:(st.myMagicHistory||[]).slice(),bananaSealed:!!st.bananaSealed,flagSwapUsed:!!st.flagSwapUsed};
}
function masterBestMovePower(m,foeField){
 let best=0;
 for(const mv of m.levels[m.lv].moves){
  let p=Math.max(0,mv.power+(m.oathAtk||0)-(m.powerDown?1:0)+(m.powerUp?1:0)+(typeof origChargeBonus==='function'?origChargeBonus(m,mv):0)+(typeof origGrowthBonus==='function'?origGrowthBonus(m):0)-(typeof origMoriAuraPenalty==='function'?origMoriAuraPenalty(foeField):0));
  if(typeof origIsAoE==='function'&&origIsAoE(mv))p*=1.45;
  if(mv.cost>=2)p*=0.85;
  if(p>best)best=p;
 }
 return best;
}
function masterMonsterValue(m,pos,field,foeField){
 if(!m)return 0;
 let v=2.0+m.hp*0.72+masterBestMovePower(m,foeField)*1.05+(m.lv||0)*1.0;
 if((m.actions||1)>1)v+=((m.actions||1)-1)*1.8;
 if(m.cat==='スーパー')v+=1.2;
 if(m.trait&&!m.traitless&&!m.sealed)v+=0.9;
 if(m.shield)v+=0.7;
 if(m.sankai)v+=0.5;
 if(m.bunshin)v+=1.1;
 if(m.spear)v+=0.3;
 if(m.powerUp)v+=0.7;
 if(pos!==undefined&&m.cat===ROW[pos])v+=0.25;
 if(m.no===36&&!m.sealed&&pos===0&&field&&field[1])v+=0.5; // バリオン前衛で後衛を守る
 if(m.no===38&&!m.sealed&&pos===1&&field&&field[0])v+=0.5; // セレス後衛で前衛を守る
 if(m.no===53&&!m.sealed)v+=(m.charge||0)*0.55+0.3; // ボルトンの充電
 if(m.no===56&&!m.sealed)v+=0.9;if(m.no===56&&typeof origMoriAura==='function'&&origMoriAura(m))v+=0.6;if((m.no===57||m.no===58)&&!m.sealed&&!m.traitless)v+=0.5; // モリモリは上限なし成長（生き残るほど育つ）
 if(m.shadowBound)v-=0.7; // 影踏み中は動けない
 if(field){const o=field[1-pos];if(m.no===41&&!m.sealed&&o)v+=1.1;if(m.no===42&&!m.sealed&&!m.traitless)v+=0.8;if(m.no===43&&!m.sealed&&o)v+=o.hp<o.maxHp?0.9:0.45;if(m.no===44&&!m.sealed)v+=0.5;if(o&&o.no===41&&!o.sealed&&m.no!==41)v+=0.7}
 return v;
}
// そのモンスターが次のターンに与えられる最大ダメージ（撃破ボーナス込み）
function masterThreat(field,apos,foeField,budget){
 const m=field[apos];if(!m)return 0;
 let best=0;
 for(const mv of m.levels[m.lv].moves){
  if(mv.cost>budget)continue;
  const bonus=typeof origMoveBonus==='function'?origMoveBonus(m,field,apos,mv,foeField):(((m.powerUp?1:0)+(m.oathAtk||0))-(m.powerDown?1:0));
  const ts=moveTargets(apos,mv,foeField,bonus,m);
  if(!ts.length)continue;
  const eff=t=>t.bunshinBlocked?0:Math.max(0,t.power+bonus
    -(foeField[t.pos].shield?(foeField[t.pos].shieldPower!==undefined?foeField[t.pos].shieldPower:1):0));
  const val=t=>Math.min(eff(t),foeField[t.pos].hp)+(eff(t)>=foeField[t.pos].hp?1.4:0);
  const total=isSelectRange(mv.range)?Math.max(...ts.map(val)):ts.reduce((s,t)=>s+val(t),0);
  // 前衛エコーロックへの前衛からの攻撃は反響分を差し引く
  let net=total;
  if(apos===0&&mv.name!=='自爆'&&mv.name!=='大爆発'){
   for(const t of ts){const e=foeField[t.pos];
    if(t.pos===0&&!t.bunshinBlocked&&e.no===34&&!e.sealed&&e.hp>eff(t))net-=Math.max(0,((e.lv||0)+1)*(e.traitPower!==undefined?e.traitPower:1)
      -(m.shield?(m.shieldPower!==undefined?m.shieldPower:1):0));}
  }
  if(net>best)best=net;
 }
 return best;
}
function masterEval(st){
 if(st.foeMax>=6)return 1000;
 if(st.meMax>=6)return -1000;
 const p=(typeof cpuLearnProfile==='function')?cpuLearnProfile():null;
 let v=(st.foeMax-st.meMax)*2.0;
 st.me.forEach((m,pos)=>{if(m)v+=masterMonsterValue(m,pos,st.me,st.foe)});
 st.foe.forEach((m,pos)=>{
  if(!m)return;
  v-=masterMonsterValue(m,pos,st.foe,st.me);
  if(p)v-=Math.min(1.2,(+p.d.cards[m.no]||0)*0.04)*p.maturity; // よく使うカードは早めに潰す
  const _ctr=(typeof cpuMasterCounterAnalysis==='function'&&typeof ruleMode!=='undefined')?cpuMasterCounterAnalysis(ruleMode):null;
  if(_ctr&&_ctr.counts[m.no])v-=(0.35+Math.min(0.85,(_ctr.coreScore[m.no]||0)*0.11))*(0.3+0.7*(_ctr.adoption[m.no]||0)); // 採用比率の高い核を優先して潰す
  if(p&&p.levelRate>0.7&&(BASE2SUPER[m.name]||m.lv>0))v-=0.6*p.maturity;
 });
 // 次ターンの火力ポテンシャルと、相手ターンの脅威
 st.me.forEach((m,pos)=>{if(m)v+=masterThreat(st.me,pos,st.foe,st.meMax)*0.20});
 st.foe.forEach((m,pos)=>{if(m)v-=masterThreat(st.foe,pos,st.me,st.foeMax)*0.30});
 // 空きスロットはテンポ損（相手がいる間）
 if(st.foe.some(Boolean))v-=st.me.filter(m=>!m).length*0.35;
 if(st.me.some(Boolean))v+=st.foe.filter(m=>!m).length*0.35;
 // 手札の価値（使い切らずに残す分も評価するので無駄撃ちしない）
 const magicVal={24:0.75,25:0.6,26:0.65,27:0.7,28:0.5,29:0.8,30:0.95,31:0.55,32:0.95,35:0.6,39:0.9,45:0.8,47:0.65,48:0.7,49:0.85,50:0.7,59:0.7,60:0.9,61:0.9};
 for(const c of st.hand){
  if(c.cat==='スーパー'){
   const baseAlive=st.me.some(m=>m&&BASE2SUPER[m.name]===c.name);
   const baseInHand=st.hand.some(x=>BASE2SUPER[x.name]===c.name);
   v+=baseAlive?1.7:baseInHand?1.1:0.6;
  }else if(c.type==='magic')v+=magicVal[c.no]!==undefined?magicVal[c.no]:0.55;
  else v+=(c.hp+c.atk)*0.16+((c.actions||1)-1)*0.5;
 }
 v+=st.stone*0.04;
 if(st.bananaSealed)v+=0.8; // バナナで相手マジックを1枚封じた分
 st.me.forEach(m=>{if(m&&m.no===54&&m.curseUid&&!m.sealed&&!m.traitless){const t=st.foe.find(e=>e&&e.uid===m.curseUid);if(t)v+=Math.min(1.4,(t.hp-Math.max(1,Math.ceil(t.hp/3)))*0.45)}}); // 道連れの脅し（封印中は発動しない）
 st.foe.forEach(m=>{if(m&&m.no===54&&m.curseUid&&!m.sealed&&!m.traitless){const t=st.me.find(e=>e&&e.uid===m.curseUid);if(t)v-=Math.min(1.4,(t.hp-Math.max(1,Math.ceil(t.hp/3)))*0.45)}});
 st.me.forEach(m=>{if(m&&m.deathMarks&&m.deathMarks.length&&typeof origDeathMarkHp==='function'){let hp=m.hp;m.deathMarks.forEach(mk=>{hp=origDeathMarkHp(hp,mk.kind)});v-=(m.hp-hp)*0.45+(m.deathMarks.some(mk=>mk.kind==='death')?1.2+m.atk*0.3+(m.cat==='スーパー'?1.5:0):0)}});st.foe.forEach(m=>{if(m&&m.deathMarks&&m.deathMarks.length&&typeof origDeathMarkHp==='function'){let hp=m.hp;m.deathMarks.forEach(mk=>{hp=origDeathMarkHp(hp,mk.kind)});v+=(m.hp-hp)*0.45+(m.deathMarks.some(mk=>mk.kind==='death')?1.2+m.atk*0.3+(m.cat==='スーパー'?1.5:0):0)}});if(p&&p.aoeRate>0.18){
  // 全体攻撃が多い相手には軽減特性・盾の価値を上げる
  st.me.forEach(m=>{if(m&&[33,34,36,37,38].includes(m.no))v+=0.8*p.maturity;
   if(m&&m.shield)v+=0.4*p.maturity;if(m&&m.sankai)v+=0.5*p.maturity});
 }
 return v;
}
function masterApplyOathSim(st,m){
 if(!m||m.no!==1)return;
 const wa=st.oath*2,wh=st.oath*2,da=wa-(m.oathAtk||0),dh=wh-(m.oathHp||0);
 if(da||dh){m.oathAtk=wa;m.oathHp=wh;m.atk+=da;m.hp+=dh;m.maxHp+=dh}
}
function masterSummonSim(st,handIdx,pos){
 const c=st.hand[handIdx];
 const m={...c,hp:c.hp,maxHp:c.hp,atk:c.atk,lv:0,attacked:false,actionsUsed:0,uid:'sim'+Math.random().toString(36).slice(2)};
 st.hand.splice(handIdx,1);
 st.me[pos]=m;if(st.fanfare)m.fanfare=true;if(st.spear)m.spear=true;
 masterApplyOathSim(st,m);
 if(m.no===43&&!m.traitless&&!m.sealed){const partner=st.me[1-pos];if(partner)partner.hp=Math.min(partner.maxHp,partner.hp+1)}
 if(m.no===52&&!m.traitless&&!m.sealed){const tp=typeof origSummonTargetPos==='function'?origSummonTargetPos(st.foe):-1;if(tp>=0)st.foe[tp].shadowBound=true}
 if(m.no===54&&!m.traitless&&!m.sealed){const tp=typeof origSummonTargetPos==='function'?origSummonTargetPos(st.foe):-1;if(tp>=0)m.curseUid=st.foe[tp].uid}
 if(m.no===55&&!m.traitless&&!m.sealed)st.bananaSealed=true;
 if(m.no===2&&m.trait&&!m.traitless){
  const pw=m.traitPower!==undefined?m.traitPower:1;
  st.foe.forEach(t=>{if(t&&!t.powerDown){t.atk=Math.max(0,t.atk-pw);t.powerDown=true}});
 }
}
function masterDamageSim(st,fieldSide,pos,amount){
 const field=fieldSide==='me'?st.me:st.foe,m=field[pos];
 if(!m)return;
 if(m.bunshin&&amount>0){m.bunshin=false;amount=0}
 if(m.shield)amount=Math.max(0,amount-(m.shieldPower!==undefined?m.shieldPower:1));
 m.hp-=amount;
 if(m.hp<=0&&m.no===62&&!m.phoenixRevived&&!m.sealed&&!m.traitless){m.phoenixRevived=true;m.hp=3}
 if(amount>0&&m.hp>0&&m.no===53&&!m.sealed&&!m.traitless&&(m.charge||0)<3)m.charge=(m.charge||0)+1;
 if(m.hp<=0){
  field[pos]=null;
  if(fieldSide==='foe')st.foeMax=Math.min(6,st.foeMax+1);
  else st.meMax=Math.min(6,st.meMax+1);
  if(m.no===54&&m.curseUid&&!m.sealed&&!m.traitless){
   const of=fieldSide==='foe'?st.me:st.foe,op=of.findIndex(e=>e&&e.uid===m.curseUid);
   if(op>=0){const victim=of[op],before=victim.hp;victim.hp=Math.max(1,Math.ceil(before/3));if(before>victim.hp&&victim.no===53&&!victim.sealed&&!victim.traitless&&(victim.charge||0)<3)victim.charge=(victim.charge||0)+1}
  }
  if(typeof origDeathMarkKind==='function'&&origDeathMarkKind(m.no)&&!m.sealed&&!m.traitless){const of=fieldSide==='foe'?st.me:st.foe;const tp=typeof origDeathChoiceAutoPos==='function'?origDeathChoiceAutoPos(of,origDeathMarkKind(m.no)):-1;if(tp>=0&&of[tp]){if(!of[tp].deathMarks)of[tp].deathMarks=[];of[tp].deathMarks.push({kind:origDeathMarkKind(m.no),src:dn(m)})}}
 }
}
// 読み切り用：自分のモンスターが行動を終えた直後の呪い発動（即死は場から除去＋自分の◆上限+1、倒れた人形の特性は連鎖）
function masterDeathMarkAfterActionSim(st,pos){
 const m=st.me[pos];
 if(!m||!m.deathMarks||!m.deathMarks.length)return;
 const marks=m.deathMarks;m.deathMarks=[];
 for(const mk of marks){
  if(st.me[pos]!==m||m.hp<=0)break;
  const before=m.hp;
  m.hp=typeof origDeathMarkHp==='function'?origDeathMarkHp(m.hp,mk.kind):m.hp;
  if(mk.kind==='death'){
   if(m.no===62&&!m.phoenixRevived&&!m.sealed&&!m.traitless){m.phoenixRevived=true;m.hp=3;continue}
   st.me[pos]=null;st.meMax=Math.min(6,st.meMax+1);
   if(m.no===54&&m.curseUid&&!m.sealed&&!m.traitless){const op=st.foe.findIndex(e=>e&&e.uid===m.curseUid);if(op>=0)st.foe[op].hp=Math.max(1,Math.ceil(st.foe[op].hp/3))}
   if(typeof origDeathMarkKind==='function'&&origDeathMarkKind(m.no)&&!m.sealed&&!m.traitless){const tp=typeof origDeathChoiceAutoPos==='function'?origDeathChoiceAutoPos(st.foe,origDeathMarkKind(m.no)):-1;if(tp>=0&&st.foe[tp]){if(!st.foe[tp].deathMarks)st.foe[tp].deathMarks=[];st.foe[tp].deathMarks.push({kind:origDeathMarkKind(m.no),src:dn(m)})}}
   break;
  }
  if(before>m.hp&&m.no===53&&!m.sealed&&!m.traitless&&(m.charge||0)<3)m.charge=(m.charge||0)+1;
 }
}
function masterSetLevelSim(m,lv){
 lv=Math.max(0,Math.min(m.levels.length-1,lv));
 const diff=m.levels[lv].hp-m.levels[m.lv].hp;
 m.lv=lv;m.maxHp=m.levels[lv].hp+(m.oathHp||0)+(m.growth||0);
 m.hp=Math.max(1,Math.min(m.maxHp,m.hp+diff));
 m.atk=Math.max(0,m.levels[lv].atk+(m.oathAtk||0)+(m.growth||0)-(m.powerDown?1:0));
}
// 攻撃1回分のシミュレーション。レベルアップ／進化の選択ごとに分岐した状態を返す。
function masterAttackSims(st,apos,mv,chosen){
 const m0=st.me[apos];
 const bonus=typeof origMoveBonus==='function'?origMoveBonus(m0,st.me,apos,mv,st.foe):(((m0.powerUp?1:0)+(m0.oathAtk||0))-(m0.powerDown?1:0));
 let targets=moveTargets(apos,mv,st.foe,bonus,m0);
 if(isSelectRange(mv.range))targets=chosen!==undefined?targets.filter(t=>t.pos===chosen):targets.slice(0,1);
 if(!targets.length||st.stone<mv.cost)return[];
 const base=masterCloneState(st);
 const m=base.me[apos];
 base.stone-=mv.cost;
 m.attacked=true;m.attackedThisTurn=true;m.reattackPending=false;
 if(typeof origDondokoConsume==='function')origDondokoConsume(base.me,apos,mv);
 const hadPowerUp=!!m.powerUp;
 let credits=m.levelCredits||0;
 for(const t of targets){
  const target=base.foe[t.pos];if(!target)continue;
  const pw=Math.max(0,t.power+bonus);
  const beforeLv=target.lv,wasAlive=target.hp>0;
  masterDamageSim(base,'foe',t.pos,pw);
  const after=base.foe[t.pos];
  if(mv.name==='パワーホーン'&&after===target&&target.hp>0&&!target.powerUp)target.powerUp=true;
  if(wasAlive&&!after&&base.me[apos]===m)credits=Math.max(credits,(beforeLv||0)+1);
 }
 if(m.no===53&&mv.name==='ほうでん'&&!m.sealed&&!m.traitless)m.charge=0; // 反響より先に放出（反響で得た充電は残る）
 // エコーロックの反響（前衛同士のみ）
 if(apos===0&&mv.name!=='自爆'&&mv.name!=='大爆発'){
  for(const t of targets){
   if(t.pos!==0||t.bunshinBlocked)continue; // 後衛のエコーロックは反響しない。影分身で無効化された攻撃にも反響しない
   const echo=base.foe[t.pos];
   if(!echo||echo.no!==34||echo.sealed||echo.hp<=0)continue;
   if(base.me[apos]!==m||m.hp<=0)break;
   const refl=((echo.lv||0)+1)*(echo.traitPower!==undefined?echo.traitPower:1);
   masterDamageSim(base,'me',apos,refl);
  }
 }
 if(hadPowerUp)m.powerUp=false;
 if(mv.name==='自爆'||mv.name==='大爆発'){
  const selfPw=Math.max(0,mv.power+bonus);
  m.hp-=selfPw;
  if(m.hp<=0){base.me[apos]=null;if(typeof origDeathMarkKind==='function'&&origDeathMarkKind(m.no)&&!m.sealed&&!m.traitless){const tp=typeof origDeathChoiceAutoPos==='function'?origDeathChoiceAutoPos(base.foe,origDeathMarkKind(m.no)):-1;if(tp>=0&&base.foe[tp]){if(!base.foe[tp].deathMarks)base.foe[tp].deathMarks=[];base.foe[tp].deathMarks.push({kind:origDeathMarkKind(m.no),src:dn(m)})}}}
 }
 m.levelCredits=credits;
 const finish=(s,trigger=true)=>{
  const mm=s.me[apos];
  if(mm&&(mm===m||mm.uid===m.uid)){
   if(trigger)masterDeathMarkAfterActionSim(s,apos);
   mm.actionsUsed=(mm.actionsUsed||0)+1;
   if(mm.actionsUsed<(mm.actions||1))mm.attacked=false;
  }
  return s;
 };
 // 倒せていない／自分が倒れた場合はレベル分岐なし
 if(base.me[apos]!==m||credits<=0)return[{st:finish(base),levelChoice:'none'}];
 const out=[];
 const ec=m.lv>=1?1:2;
 const superIdx=base.hand.findIndex(c=>c.cat==='スーパー'&&BASE2SUPER[m.name]===c.name);
 if(superIdx>=0&&credits>=ec&&base.stone>=ec){
  const s=masterCloneState(base),sm=s.me[apos],supCard=s.hand[superIdx];
  s.stone-=ec;s.hand.splice(superIdx,1);
  const sup={...supCard,hp:supCard.hp,maxHp:supCard.hp,atk:supCard.atk,lv:0,
   attacked:true,actionsUsed:(sm.actionsUsed||0)+1,uid:'sim'+Math.random().toString(36).slice(2)};
  s.me[apos]=sup;if(sm.sealed)sup.sealed=true;if(sm.deathMarks&&sm.deathMarks.length)sup.deathMarks=sm.deathMarks;if(s.fanfare)sup.fanfare=true;if(s.spear)sup.spear=true;if(sm.bunshin)sup.bunshin=true;masterApplyOathSim(s,sup);
  if(sup.no===40){
   const poyo=cardForRule(2,battleRule());
   s.foe.forEach((em,p)=>{if(em){const nm={...poyo,hp:poyo.hp,maxHp:poyo.hp,atk:poyo.atk,lv:0,attacked:false,actionsUsed:0,traitless:true,uid:'sim'+Math.random().toString(36).slice(2)};delete nm.trait;delete nm.traitPower;s.foe[p]=nm}});
  }else{
   const _wiped=[];s.foe.forEach((em,p)=>{if(em){if(em.no===62&&!em.phoenixRevived&&!em.sealed&&!em.traitless){em.phoenixRevived=true;em.hp=3;return}_wiped.push(em);s.foe[p]=null;s.foeMax=Math.min(6,s.foeMax+1)}});_wiped.forEach(em=>{if(em.no===54&&em.curseUid&&!em.sealed&&!em.traitless){const op=s.me.findIndex(e=>e&&e.uid===em.curseUid);if(op>=0)s.me[op].hp=Math.max(1,Math.ceil(s.me[op].hp/3))}if(typeof origDeathMarkKind==='function'&&origDeathMarkKind(em.no)&&!em.sealed&&!em.traitless){const tp=typeof origDeathChoiceAutoPos==='function'?origDeathChoiceAutoPos(s.me,origDeathMarkKind(em.no)):-1;if(tp>=0&&s.me[tp]){if(!s.me[tp].deathMarks)s.me[tp].deathMarks=[];s.me[tp].deathMarks.push({kind:origDeathMarkKind(em.no),src:dn(em)})}}});
  }
  masterDeathMarkAfterActionSim(s,apos);out.push({st:s,levelChoice:'evolve'});
 }
 const maxSteps=Math.min(credits,m.levels.length-1-m.lv,base.stone);
 for(let steps=1;steps<=maxSteps;steps++){
  const s=masterCloneState(base),sm=s.me[apos];
  s.stone-=steps;sm.lv+=steps;
  sm.maxHp=sm.levels[sm.lv].hp+(sm.oathHp||0)+(sm.growth||0);sm.hp=sm.maxHp;
  sm.atk=Math.max(0,sm.levels[sm.lv].atk+(sm.oathAtk||0)+(sm.growth||0)-(sm.powerDown?1:0));
  sm.levelCredits=credits-steps;
  out.push({st:finish(s),levelChoice:steps});
 }
 out.push({st:finish(masterCloneState(base)),levelChoice:'none'});
 return out;
}
function masterMagicSims(st,handIdx,targetSide,targetPos,effNoOverride){
 const c=st.hand[handIdx];
 let effNo=c.no;if(c.no===49){effNo=effNoOverride||0;if(!effNo||effNo===49||!(st.foeMagicHistory||[]).includes(effNo))return[]}
 const _mc=(c.no===49)?origMirrorCost(effNo):c.cost;
 if(_mc===null||st.stone<_mc)return[];
 const mk=()=>{const s=masterCloneState(st);s.stone-=_mc;s.hand.splice(handIdx,1);s.magicUsed=true;const h=s.myMagicHistory;const hi=h.indexOf(effNo);if(hi>=0)h.splice(hi,1);h.push(effNo);return s};
 const fieldOf=s=>targetSide==='me'?s.me:s.foe;
 if(effNo===45){const s=mk();if(!s.me.some(Boolean))return[];s.fanfare=true;s.me.forEach(m=>{if(m)m.fanfare=true});return[{st:s}]}
 if(effNo===47){const s=mk(),t=s.me[targetPos];if(!t||t.cat==='スーパー')return[];let card=cardForRule(t.no,battleRule());card.returnedThisTurn=true;s.hand.push(card);s.me[targetPos]=null;return[{st:s}]}
 if(effNo===48){const s=mk(),t=s.foe[targetPos];if(!t||!t.trait||t.sealed||t.traitless)return[];t.sealed=true;return[{st:s}]}
 if(effNo===50){const s=mk();let bal=(s.me[0]&&s.me[1]&&typeof origBalanceHp==='function')?origBalanceHp(s.me[0],s.me[1]):null;if(!bal)return[];s.me[0].hp=bal[0];s.me[1].hp=bal[1];return[{st:s}]}
 if(effNo===59){const s=mk();if(!s.me.some(Boolean))return[];s.spear=true;s.me.forEach(m=>{if(m)m.spear=true});return[{st:s}]}
 if(effNo===60){const s=mk(),t=s.me[targetPos];if(!t||!t.attacked||t.reattackGranted)return[];t.attacked=false;t.reattackPending=true;t.reattackGranted=true;return[{st:s}]}
 if(effNo===61){const s=mk(),t=s.me[targetPos];if(!t||t.bunshin)return[];t.bunshin=true;return[{st:s}]}
 if(effNo===24){const s=mk(),t=fieldOf(s)[targetPos];if(!t)return[];
  t.hp=Math.min(t.maxHp,t.hp+(c.effectPower!==undefined?c.effectPower:2));return[{st:s}]}
 if(effNo===25){const s=mk(),t=fieldOf(s)[targetPos];if(!t)return[];
  t.shield=true;t.shieldPower=c.effectPower!==undefined?c.effectPower:1;return[{st:s}]}
 if(effNo===30){const s=mk();s.me.forEach(m=>{if(m){m.shield=true;m.shieldPower=c.effectPower!==undefined?c.effectPower:1}});return[{st:s}]}
 if(effNo===35){const s=mk();s.me.forEach(m=>{if(m){m.sankai=true;m.sankaiPower=c.effectPower!==undefined?c.effectPower:1}});return[{st:s}]}
 if(effNo===39){const s=mk();if(!s.me.some(m=>m&&m.no===1))return[];
  s.oath++;s.me.forEach(m=>masterApplyOathSim(s,m));return[{st:s}]}
 if(effNo===26||effNo===32){const s=mk();const tp=targetPos;if(!s.foe[tp])return[];
  masterDamageSim(s,'foe',tp,c.no===49?(effNo===26?1:3):(c.effectPower!==undefined?c.effectPower:(effNo===26?1:3)));return[{st:s}]}
 if(effNo===27){const s=mk(),t=s.foe[targetPos];if(!t)return[];
  if(!t.powerDown){t.atk=Math.max(0,t.atk-1);t.powerDown=true}return[{st:s}]}
 if(effNo===28){
  // ランダムなレベル変動。両結果を分岐させ、実行後は読み直す
  return[1,-1].map(d=>{const s=mk(),t=fieldOf(s)[targetPos];if(!t)return null;
   masterSetLevelSim(t,t.lv+d);return{st:s,random:true}}).filter(Boolean);
 }
 if(effNo===29){const s=mk(),t=s.foe[targetPos];if(!t)return[];
  masterSetLevelSim(t,t.lv-1);return[{st:s}]}
 if(effNo===31){const s=mk(),f=fieldOf(s);if(!(f[0]&&f[1])||(typeof origFieldBound==='function'&&origFieldBound(f)))return[];
  const tmp=f[0];f[0]=f[1];f[1]=tmp;return[{st:s}]}
 return[];
}
// 現在の状態から取れる全アクション {action, st, random?}
function masterActions(st){
 const out=[];
 if(st.foeMax>=6||st.meMax>=6)return out;
 // 召喚（同じカードの重複分岐は除く）
 const seenSummon=new Set();
 st.hand.forEach((c,i)=>{
  if(c.type!=='monster'||c.cat==='スーパー'||c.returnedThisTurn)return;
  [0,1].forEach(pos=>{
   if(st.me[pos])return;
   const key=c.no+'@'+pos;if(seenSummon.has(key))return;seenSummon.add(key);
   const s=masterCloneState(st);masterSummonSim(s,i,pos);
   out.push({action:{kind:'summon',no:c.no,pos},st:s});
  });
 });
 // 攻撃
 st.me.forEach((m,apos)=>{
  if(!m||m.attacked)return;
  m.levels[m.lv].moves.forEach((mv,mi)=>{
   if(st.stone<mv.cost)return;
   const bonus=typeof origMoveBonus==='function'?origMoveBonus(m,st.me,apos,mv,st.foe):(((m.powerUp?1:0)+(m.oathAtk||0))-(m.powerDown?1:0));
   const ts=moveTargets(apos,mv,st.foe,bonus,m);
   if(!ts.length)return;
   const choices=isSelectRange(mv.range)?ts.map(t=>t.pos):[undefined];
   for(const chosen of choices){
    for(const r of masterAttackSims(st,apos,mv,chosen)){
     out.push({action:{kind:'attack',apos,mi,moveName:mv.name,chosen,levelChoice:r.levelChoice},st:r.st});
    }
   }
  });
 });
 // マジック（◆が足りる限り併用可）
 {
  const seenMagic=new Set();
  st.hand.forEach((c,i)=>{
   if(c.type!=='magic'||c.bananaSealed||seenMagic.has(c.no))return;
   seenMagic.add(c.no);
   if(c.no===49){
    const cands=(typeof origMirrorCandidates==='function')?origMirrorCandidates(st.foeMagicHistory||[],st.me,st.foe,st.hand,st.deck,st.stone):[];
    for(const cand of cands){
     for(const t of cand.targets){
      for(const r of masterMagicSims(st,i,t.side,t.pos,cand.no)){
       out.push({action:{kind:'magic',no:c.no,effNo:cand.no,targetSide:t.side,targetPos:t.pos},st:r.st,random:!!r.random});
      }
     }
    }
    return;
   }
   if(st.stone<c.cost)return;
   const targets=(typeof origMagicTargets==='function'?origMagicTargets(c.no,st.me,st.foe,st.hand,st.deck,0):[]).map(t=>[t.side,t.pos]);
   for(const[targetSide,targetPos]of targets){
    for(const r of masterMagicSims(st,i,targetSide,targetPos)){
     out.push({action:{kind:'magic',no:c.no,targetSide,targetPos},st:r.st,random:!!r.random});
    }
   }
  });
 }
 // 前衛・後衛の入れ替え（2匹とも行動不可になるので、得なときだけ選ばれる）
 if(st.me[0]&&st.me[1]&&!st.me.some(m=>m.shadowBound)&&!st.me.some(m=>m.attacked||m.actionsUsed>0)){
  const s=masterCloneState(st);const tmp=s.me[0];s.me[0]=s.me[1];s.me[1]=tmp;
  s.me.forEach(m=>{m.attacked=true;m.movedThisTurn=true;m.actionsUsed=(m.actionsUsed||0)+1;m.levelCredits=0});
  masterDeathMarkAfterActionSim(s,0);masterDeathMarkAfterActionSim(s,1);out.push({action:{kind:'swap'},st:s});
 }
 // フラッグ【進軍の旗】: 1ターン1回、自陣または敵陣の前衛・後衛を入れ替え（片方だけの陣は逆側へスライド。行動済み状態はそのまま）
 if(!st.flagSwapUsed&&typeof origFlagActive==='function'&&origFlagActive(st.me)){
  for(const target of['me','foe']){
   const tf=target==='foe'?st.foe:st.me;
   if((!tf[0]&&!tf[1])||tf.some(m=>m&&m.shadowBound))continue;
   const s=masterCloneState(st);const sf=target==='foe'?s.foe:s.me;const tmp=sf[0];sf[0]=sf[1];sf[1]=tmp;s.flagSwapUsed=true;
   out.push({action:{kind:'flagswap',target},st:s});
  }
 }
 // 空きスロットへの移動（移動後は攻撃不可）
 st.me.forEach((m,from)=>{
  const to=1-from;
  if(!m||st.me[to]||m.attacked||m.actionsUsed>0||m.shadowBound)return;
  const s=masterCloneState(st);s.me[to]=s.me[from];s.me[from]=null;
  s.me[to].attacked=true;s.me[to].movedThisTurn=true;s.me[to].actionsUsed=(s.me[to].actionsUsed||0)+1;s.me[to].levelCredits=0;masterDeathMarkAfterActionSim(s,to);
  out.push({action:{kind:'relocate',from,to},st:s});
 });
 return out;
}
function masterSignature(st){
 const f=field=>field.map(m=>m?[m.no,m.hp,m.lv,m.attacked?1:0,m.shield?1:0,m.powerDown?1:0,m.powerUp?1:0,m.sankai?1:0,m.actionsUsed||0,m.dondokoUsed?1:0,m.sealed?1:0,m.fanfare?1:0,m.spear?1:0,m.bunshin?1:0,m.reattackPending?1:0,m.reattackGranted?1:0,m.shadowBound?1:0,m.charge||0,m.growth||0,m.curseUid||'',(m.deathMarks||[]).map(mk=>mk.kind).join('+'),m.moriAge||0,(m.moriAura||m.moriWeak)?1:0,m.movedThisTurn?1:0,m.attackedThisTurn?1:0].join(','):'-').join('|');
 return[f(st.me),f(st.foe),st.stone,st.meMax,st.foeMax,st.magicUsed?1:0,st.oath,
  st.hand.map(c=>c.no+(c.returnedThisTurn?'r':'')+(c.bananaSealed?'b':'')).sort().join(','),(st.deck||[]).map(c=>c.no).join(','),st.fanfare?1:0,st.spear?1:0,(st.foeMagicHistory||[]).join('.'),(st.myMagicHistory||[]).join('.'),st.bananaSealed?1:0,st.flagSwapUsed?1:0].join('#');
}
// 1ターン分の最善手順をビームサーチで求める
function masterPlan(){
 const init=masterState();
 let best={path:[],score:masterEval(init)};
 let beam=[{st:init,path:[],score:best.score}];
 for(let depth=0;depth<9;depth++){
  const cand=[];
  for(const node of beam){
   for(const a of masterActions(node.st)){
    // ランダム要素（運命の変転）は期待値分を割り引く
    const score=masterEval(a.st)-(a.random?0.8:0)-0.01;
    cand.push({st:a.st,path:[...node.path,a.action],score});
   }
  }
  if(!cand.length)break;
  const bySig=new Map();
  for(const c of cand){
   const sig=masterSignature(c.st);
   if(!bySig.has(sig)||bySig.get(sig).score<c.score)bySig.set(sig,c);
  }
  const uniq=[...bySig.values()].sort((a,b)=>b.score-a.score);
  if(uniq[0]&&uniq[0].score>best.score)best={path:uniq[0].path,score:uniq[0].score};
  beam=uniq.slice(0,48);
  if(best.score>=1000)break;
 }
 return best.path;
}
function masterExecAction(action){
 if(ended)return false;
 if(action.kind==='summon'){
  if(cpu[action.pos])return false;
  const i=cpuHand.findIndex(c=>c.type==='monster'&&c.cat!=='スーパー'&&c.no===action.no);
  if(i<0)return false;
  const c=cpuHand.splice(i,1)[0];
  cpu[action.pos]=clone(c,'cpu');poyoSummonTrait('cpu',action.pos);
  log(`CPUが${dn(c)}を${ROW[action.pos]}に召喚！`);render();return true;
 }
 if(action.kind==='attack'){
  const m=cpu[action.apos];
  if(!m||m.attacked)return false;
  const mv=m.levels[m.lv].moves[action.mi];
  if(!mv||mv.name!==action.moveName||cpuStone<mv.cost)return false;
  masterLevelChoice=action.levelChoice;
  try{return execMove('cpu',action.apos,mv,action.chosen)}
  finally{masterLevelChoice=null}
 }
 if(action.kind==='magic'){
  const i=cpuHand.findIndex(c=>c.type==='magic'&&c.no===action.no);
  if(i<0||cpuStone<(cpuHand[i].no===49?(origMirrorCost(action.effNo)===null?Infinity:origMirrorCost(action.effNo)):cpuHand[i].cost))return false;
  const opt={i,c:cpuHand[i],effNo:action.effNo||action.no,
   targetSide:action.targetSide==='me'?'cpu':action.targetSide==='foe'?'you':null,
   targetPos:action.targetPos};
  const ok=execAiMagic('cpu',opt);
  if(ok)masterMagicUsedTurn=true;
  return ok;
 }
 if(action.kind==='flagswap'){
  if(typeof origFlagSwap!=='function'||!origFlagSwap('cpu',action.target))return false;
  render();return true;
 }
 if(action.kind==='swap'){
  if(!cpu[0]||!cpu[1]||cpu.some(m=>m.shadowBound)||cpu.some(m=>m.attacked||m.actionsUsed>0))return false;
  const tmp=cpu[0];cpu[0]=cpu[1];cpu[1]=tmp;
  cpu.forEach(m=>{m.attacked=true;m.movedThisTurn=true;m.actionsUsed=(m.actionsUsed||0)+1;clearLevelRights(m)});
  log('CPUの'+dn(cpu[0])+'と'+dn(cpu[1])+'の前衛・後衛を入れ替えた（2匹ともこのターン行動不可）');if(typeof origDeathMarkAfterAction==='function'){origDeathMarkAfterAction(cpu,0);origDeathMarkAfterAction(cpu,1)}
  render();return true;
 }
 if(action.kind==='relocate'){
  const m=cpu[action.from];
  if(!m||cpu[action.to]||m.attacked||m.actionsUsed>0||m.shadowBound)return false;
  cpu[action.to]=m;cpu[action.from]=null;
  m.attacked=true;m.movedThisTurn=true;m.actionsUsed=(m.actionsUsed||0)+1;clearLevelRights(m);
  log('CPUの'+dn(m)+'を'+ROW[action.to]+'へ移動した（このターン攻撃不可）');if(typeof origDeathMarkAfterAction==='function')origDeathMarkAfterAction(cpu,action.to);
  render();return true;
 }
 return false;
}
// 読み切った手順を実行する。ランダム要素や想定外でずれたら、その場で読み直す。
let cpuTurnGen=null,cpuTurnYielded=false;
function deathChoiceResume(){if(cpuTurnGen&&cpuTurnYielded){cpuTurnYielded=false;const g=cpuTurnGen;const r=g.next();if(r.done&&cpuTurnGen===g)cpuTurnGen=null}}
function* masterTakeTurn(gen){
 for(let round=0;round<12&&!ended;round++){
  const plan=masterPlan();
  if(!plan.length)break;
  let progressed=false,replan=false;
  for(const action of plan){
   if(ended)break;
   if(!masterExecAction(action)){replan=true;break}
   progressed=true;if(typeof deathChoiceBlocking==='function'&&deathChoiceBlocking()){cpuTurnYielded=true;yield;if(gen!==battleGen||ended)return}
   if(action.kind==='magic'&&[28,49].includes(action.no)){replan=true;break} // ランダム結果を見て読み直す
  }
  if(!replan)break;
  if(!progressed)break; // 実行できない手しか無い場合は無限ループ回避
 }
}

function cpuTurn(){
 if(ended)return;let gen=battleGen;turn='cpu';if(typeof origFlagTurnStart==='function')origFlagTurnStart('cpu');if(typeof origTurnStartMagic==='function')origTurnStartMagic('cpu',cpu,you,cpuHand,cpuDeck,hand);cpu.forEach(m=>{if(m){m.shield=false;m.sankai=false;m.dondokoUsed=false;m.movedThisTurn=false;m.attackedThisTurn=false}});you.forEach(m=>{if(m&&m.powerDown){m.powerDown=false;if(typeof origRecalcAtk==='function')origRecalcAtk(m);else m.atk=m.levels[m.lv].atk+(m.oathAtk||0)+(m.growth||0)}});cpuStone=cpuMax;if(!cpuFirstTurn){draw('cpu')}cpuFirstTurn=false;pushForward(cpu,'CPUの');if(typeof origMintTurnStart==='function')origMintTurnStart(cpu);render();setTimeout(()=>{if(gen!==battleGen||ended)return;cpuTurnGen=cpuTurnBody(gen);const _r=cpuTurnGen.next();if(_r.done)cpuTurnGen=null},650)}
function* cpuTurnBody(gen){pushForward(cpu,'CPUの');
  if(cpuIsMaster()){
   // ノワール: 補正なしで1ターンを読み切るプランナーに任せる
   masterMagicUsedTurn=false;
   try{yield* masterTakeTurn(gen)}catch(e){
    // プランナーで想定外が起きてもターンが止まらないよう、通常の貪欲行動に落とす
    let tries2=0;while(alive(cpu).length<2&&tries2++<3){let cands=cpuHand.map((c,i)=>({c,i})).filter(x=>x.c.type==='monster'&&x.c.cat!=='スーパー'&&!x.c.returnedThisTurn&&[0,1].some(p=>!cpu[p]));if(!cands.length)break;let pick=aiSummonPick(cands,cpu);let c=cpuHand.splice(pick.idx,1)[0];cpu[pick.pos]=clone(c,'cpu');poyoSummonTrait('cpu',pick.pos);log(`CPUが${dn(c)}を${ROW[pick.pos]}に召喚！`);}
    while(tryAiMagic('cpu','pre')){}if(typeof deathChoiceBlocking==='function'&&deathChoiceBlocking()){cpuTurnYielded=true;yield;if(gen!==battleGen||ended)return}
    for(let rep=0;rep<3;rep++)for(let apos=0;apos<2;apos++){const m=cpu[apos];if(ended||!m||m.attacked)continue;let scored=[];m.levels[m.lv].moves.forEach(mv=>{if(cpuStone<mv.cost)return;let ts=moveTargets(apos,mv,you,typeof origMoveBonus==='function'?origMoveBonus(m,cpu,apos,mv,you):(((m.powerUp?1:0)+(m.oathAtk||0))-(m.powerDown?1:0)),m);if(!ts.length)return;let ch=aiMoveChoice(m,mv,ts,you,cpu,apos);if(ch)scored.push(ch)});scored.sort((a,b)=>b.score-a.score);if(scored.length)execMove('cpu',apos,scored[0].mv,scored[0].chosen);if(typeof deathChoiceBlocking==='function'&&deathChoiceBlocking()){cpuTurnYielded=true;yield;if(gen!==battleGen||ended)return}}
    while(!ended&&tryAiMagic('cpu','post')){}
   }
  }else{
  // CPU summons affordable monsters
  aiFlagSwap('cpu',cpu,you);aiSwapRows(cpu,'CPUの');
  aiReposition(cpu,cpuHand.map((c,i)=>({c,i})).filter(x=>x.c.type==='monster'&&x.c.cat!=='スーパー'&&!x.c.returnedThisTurn&&true),'CPUの');
  let tries=0;while(alive(cpu).length<2&&tries++<3){let cands=cpuHand.map((c,i)=>({c,i})).filter(x=>x.c.type==='monster'&&x.c.cat!=='スーパー'&&!x.c.returnedThisTurn&&true&&[0,1].some(p=>!cpu[p]&&canPlace(x.c,p)));if(!cands.length)break;let pick=aiSummonPick(cands,cpu);let c=cpuHand.splice(pick.idx,1)[0];let pos=pick.pos;cpu[pos]=clone(c,'cpu');poyoSummonTrait('cpu',pos);log(`CPUが${dn(c)}を${ROW[pos]}に召喚！`);}
  let cpuMagicLeft=99;
  while(cpuMagicLeft>0&&tryAiMagic('cpu','pre'))cpuMagicLeft--;if(typeof deathChoiceBlocking==='function'&&deathChoiceBlocking()){cpuTurnYielded=true;yield;if(gen!==battleGen||ended)return}
  {
   for(let rep=0;rep<3;rep++)for(let apos=0;apos<2;apos++){const m=cpu[apos];if(ended||!m||m.attacked)continue;let scored=[];m.levels[m.lv].moves.forEach(mv=>{if(cpuStone<mv.cost)return;let ts=moveTargets(apos,mv,you,typeof origMoveBonus==='function'?origMoveBonus(m,cpu,apos,mv,you):(((m.powerUp?1:0)+(m.oathAtk||0))-(m.powerDown?1:0)),m);if(!ts.length)return;let ch=aiMoveChoice(m,mv,ts,you,cpu,apos);if(ch)scored.push(ch)});scored.sort((a,b)=>b.score-a.score);let best=null;if(scored.length){if(cpuLevel==='weak'){if(Math.random()<0.3){best=null;m.attacked=true}else best=scored[Math.floor(Math.random()*scored.length)]}else if(cpuLevel==='normal'){best=(scored.length>1&&Math.random()<0.25)?scored[1]:scored[0]}else best=scored[0]}if(best)execMove('cpu',apos,best.mv,best.chosen);if(typeof deathChoiceBlocking==='function'&&deathChoiceBlocking()){cpuTurnYielded=true;yield;if(gen!==battleGen||ended)return}}
  }
  while(cpuMagicLeft>0&&!ended){if(tryAiMagic('cpu','post')){cpuMagicLeft--;if(typeof deathChoiceBlocking==='function'&&deathChoiceBlocking()){cpuTurnYielded=true;yield;if(gen!==battleGen||ended)return}}else break}
  // 再起の号令で攻撃可能に戻ったモンスターはもう1回攻撃する
  for(let apos=0;apos<2;apos++){const m=cpu[apos];if(ended||!m||m.attacked||!m.reattackPending)continue;let scored=[];m.levels[m.lv].moves.forEach(mv=>{if(cpuStone<mv.cost)return;let ts=moveTargets(apos,mv,you,typeof origMoveBonus==='function'?origMoveBonus(m,cpu,apos,mv,you):(((m.powerUp?1:0)+(m.oathAtk||0))-(m.powerDown?1:0)),m);if(!ts.length)return;let ch=aiMoveChoice(m,mv,ts,you,cpu,apos);if(ch)scored.push(ch)});scored.sort((a,b)=>b.score-a.score);if(scored.length)execMove('cpu',apos,scored[0].mv,scored[0].chosen);if(typeof deathChoiceBlocking==='function'&&deathChoiceBlocking()){cpuTurnYielded=true;yield;if(gen!==battleGen||ended)return}}
  }
  if(!alive(you).length&&alive(cpu).length>=2)log('フィールドを立て直そう！');
  checkWin();if(typeof deathChoiceBlocking==='function'&&deathChoiceBlocking()){cpuTurnYielded=true;yield;if(gen!==battleGen||ended)return}if(!ended&&aiFillEmptySlots('cpu'))render();checkWin();waitForFx(()=>{if(gen!==battleGen)return;if(!ended){turn='you';if(typeof origFlagTurnStart==='function')origFlagTurnStart('you');youStone=youMax;pushForward(you,'');you.forEach(m=>{if(m){m.attacked=false;m.actionsUsed=0;m.dondokoUsed=false;m.movedThisTurn=false;m.attackedThisTurn=false}});if(typeof origMintTurnStart==='function')origMintTurnStart(you);cpu.forEach(m=>{if(m){m.attacked=false;m.actionsUsed=0;clearLevelRights(m)}});you.forEach(m=>{if(m){m.shield=false;m.sankai=false}});cpu.forEach(m=>{if(m&&m.powerDown){m.powerDown=false;if(typeof origRecalcAtk==='function')origRecalcAtk(m);else m.atk=m.levels[m.lv].atk+(m.oathAtk||0)+(m.growth||0)}});let _firstYou=youFirstTurn;if(!_firstYou)draw('you');youFirstTurn=false;usedMagic=false;selected=null;pendingMove=null;if(typeof origTurnStartMagic==='function')origTurnStartMagic('you',you,cpu,hand,youDeck,cpuHand);render();log(myName()+'のターン！ダイヤが上限まで回復。')}});}

