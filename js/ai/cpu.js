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
master:{face:'🐈‍⬛',name:'学習魔導AIノワール',title:'最強・学習型の黒猫魔導士',color:'#24123f',
start:['あなたの戦い方、全部記録してるよ。今日も学習させてね。','前回までの傾向は解析済み。対策デッキで迎え撃つよ。'],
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
function cpuLearnDefault(){return{v:1,battles:0,masterBattles:0,playerWins:0,playerLosses:0,actions:0,cards:{},deckCards:{},summons:{},summonPos:[0,0],attacks:0,aoeAttacks:0,paidAttacks:0,targetPos:[0,0],magic:{},magicUses:0,levelUps:0,evolutions:0,updatedAt:0}}
function cpuLearnLoad(){
 if(cpuLearnCache)return cpuLearnCache;
 let d=cpuLearnDefault();
 try{let raw=localStorage.getItem(CPU_LEARN_KEY);if(raw){let o=JSON.parse(raw);if(o&&typeof o==='object'&&!Array.isArray(o)){d={...d,...o};for(let k of ['cards','deckCards','summons','magic'])if(!d[k]||typeof d[k]!=='object'||Array.isArray(d[k]))d[k]={};for(let k of ['summonPos','targetPos'])if(!Array.isArray(d[k])||d[k].length!==2)d[k]=[0,0]}}}catch(e){}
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
 [...(typeof youDeck!=='undefined'?youDeck:[]),...(typeof hand!=='undefined'?hand:[])].forEach(c=>{if(c&&c.no&&!seen.has(c.no)){seen.add(c.no);cpuLearnInc(d.deckCards,c.no)}});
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
function cpuLearnSummary(){
 let p=cpuLearnProfile(),d=p.d,top=cpuLearnTopCard();
 let topName=top&&typeof cardForRule==='function'&&cardForRule(top.no,'current')?dn(cardForRule(top.no,'current')):null;
 let pct=Math.round(p.maturity*100);
 return{ pct,text:'学習度 '+pct+'%（観測 '+d.battles+'戦・'+d.actions+'行動）'+(topName?'／よく使うカード：'+topName:'')+(d.attacks?'／全体攻撃率 '+Math.round(p.aoeRate*100)+'%':'')+(cpuLearnSaveFailed?'／⚠️学習データの保存に失敗してるよ':'')};
}
function cpuLearnReset(){
 cpuLearnCache=cpuLearnDefault();
 try{localStorage.removeItem(CPU_LEARN_KEY)}catch(e){}
 cpuLearnSave();renderCpuCharPreview();
}
function cpuIsMaster(){return cpuLevel==='master'&&!(typeof spectateMode!=='undefined'&&spectateMode)}
// 最強用デッキ：強カードを軸に、学習した傾向へ対策カードを寄せる（前衛5・後衛5、ルール内カードのみ）
function cpuMasterDeck(rule){
 let cards=cardsForRule(rule),p=cpuLearnProfile(),d=p.d;
 const baseScore={9:9,11:9,13:9,3:8,4:8,15:7,16:7,5:6,1:5,2:4,34:7,36:7,20:9,7:8,8:8,19:8,23:8,37:8,33:6,38:7,18:4,17:6,22:7};
 function score(c){
  let s=(baseScore[c.no]||5)+c.rarity*.35+c.hp*.45+c.atk*.7+((c.actions||1)-1)*2.2;
  if(BASE2SUPER[c.name])s+=1.6;
  // 全体攻撃が多い相手には軽減・反響・防壁を厚く
  if(p.aoeRate>.18&&[33,34,36,37,38].includes(c.no))s+=4.5*p.maturity+p.aoeRate*3;
  // レベルアップ／進化が多い相手には単体火力と弱体オーラを評価
  if(p.levelRate>.7&&[20,22,13,9].includes(c.no))s+=1.2*p.maturity;
  if(p.levelRate>.7&&c.no===2&&normalizeCardRule(rule)==='current')s+=1.5*p.maturity;
  // よく使われるカードが後衛なら後衛を狙える技、前衛なら前衛突破を評価
  let top=cpuLearnTopCard();
  if(top){let tc=cardForRule(top.no,rule);if(tc&&tc.cat==='後衛'&&c.levels&&c.levels[0].moves.some(m=>['1つ飛び','2つ飛び','2つ＆桂馬飛び','どこでも','単体・後衛-1','単体・後衛-1／後衛から-1'].includes(m.range)))s+=1.4*p.maturity}
  // 多少の揺らぎで毎回同じデッキに固定しない（最強でも読み切られにくく）
  s+=Math.random()*.9;
  return s;
 }
 let front=cards.filter(c=>c.cat==='前衛').sort((a,b)=>score(b)-score(a)).slice(0,5);
 let back=cards.filter(c=>c.cat==='後衛').sort((a,b)=>score(b)-score(a)).slice(0,5);
 // バルドを入れるなら誓いも使える形に寄せる／入れないなら誓いは候補から外れる
 return shuf([...front,...back]);
}
function cpuMasterSuper(monsters,rule){
 const pref=[14,10,12,40,21,6];
 let cands=monsters.filter(m=>BASE2SUPER[m.name]).map(m=>cardByNameForRule(BASE2SUPER[m.name],rule)).filter(Boolean);
 cands.sort((a,b)=>(pref.indexOf(a.no)<0?99:pref.indexOf(a.no))-(pref.indexOf(b.no)<0?99:pref.indexOf(b.no)));
 return cands[0]||null;
}
function cpuMasterMagic(n,rule,monsters){
 let p=cpuLearnProfile(),cards=cardsForRule(rule).filter(c=>c.type==='magic');
 const hasBaldo=monsters.some(c=>c.no===1);
 let score={30:9,24:8,32:8,27:7,25:6,26:5,29:5,35:4,31:3,28:2,39:hasBaldo?9.5:-99};
 if(p.aoeRate>.18){score[30]+=3;score[35]+=5}
 if(p.levelRate>.7){score[27]+=3;score[29]+=4}
 if(p.magicRate>1.2){score[25]+=2;score[30]+=2}
 return cards.sort((a,b)=>((score[b.no]||0)+Math.random()*.6)-((score[a.no]||0)+Math.random()*.6)).slice(0,n);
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
if(cpuLevel==='master'){let s=cpuLearnSummary();el.innerHTML=`<img class="cpuMasterArt" src="${CPU_MASTER_ART}" alt="${ch.name}"><div style="flex:1"><b>${ch.name}</b><div class="small">${ch.title}／「${ch.start[0]}」</div><div class="small">🧠 ${s.text}<br>CPU対戦のたびにあなたの召喚・攻撃・マジック・レベルアップを端末内に記録し、対策デッキと行動に反映するよ。</div><div class="cpuLearnBar"><i style="width:${s.pct}%"></i></div><button type="button" class="secondary cpuLearnReset" id="cpuLearnResetBtn">学習データをリセット</button></div>`;let rb=$('cpuLearnResetBtn');if(rb)rb.onclick=()=>{if(confirm('ノワールの学習データをリセットする？'))cpuLearnReset()};return}
el.innerHTML=`<span class="cpuFace" style="background:${ch.color}">${ch.face}</span><div><b>${ch.name}</b><div class="small">${ch.title}／「${ch.start[0]}」</div></div>`;
}
function aiMoveChoice(m,mv,ts,foe){let effs=ts.map(t=>Math.max(0,t.power-(m.powerDown?1:0)+((m.powerUp?1:0)+(m.oathAtk||0))-(foe[t.pos].shield?(foe[t.pos].shieldPower!==undefined?foe[t.pos].shieldPower:1):0)));if(!effs.some(x=>x>0))return null;let vals=ts.map((t,ti)=>{let pw=effs[ti];return Math.min(pw,foe[t.pos].hp)+(pw>=foe[t.pos].hp?3:0)});let bi=0;vals.forEach((v,i)=>{if(v>vals[bi])bi=i});let score=(isSelectRange(mv.range)?vals[bi]:vals.reduce((a,b)=>a+b,0))-mv.cost*0.5;if(typeof origIsAoE==='function'&&origIsAoE(mv)){(isSelectRange(mv.range)?[bi]:ts.map((t,ti)=>ti)).forEach(ti=>{const t=ts[ti];if(foe[t.pos].no===34&&foe[t.pos].hp>effs[ti]){const refl=Math.max(0,((foe[t.pos].lv||0)+1)*(foe[t.pos].traitPower!==undefined?foe[t.pos].traitPower:1)-(m.shield?(m.shieldPower!==undefined?m.shieldPower:1):0));score-=refl+(m.hp<=refl?3:0)}})}if(cpuIsMaster()){let p=cpuLearnProfile(),d=p.d;let hitPos=isSelectRange(mv.range)?[ts[bi].pos]:ts.map(x=>x.pos);hitPos.forEach(pos=>{let e=foe[pos];if(!e)return;score+=Math.min(1.6,(+d.cards[e.no]||0)*.045)*p.maturity;if(p.levelRate>.7&&(BASE2SUPER[e.name]||e.lv>0))score+=.8*p.maturity;if(e.hp<=2)score+=.35});if(typeof origIsAoE==='function'&&origIsAoE(mv)&&ts.length>1)score+=.5}
return {mv,score,chosen:isSelectRange(mv.range)?ts[bi].pos:undefined}}
// 王血覚醒ぽよまる(No.040)の変換進化は敵全滅ではなく「特性なしぽよまる(HP4・攻2)化」なので、
// 瀕死・弱体中の敵を回復・強化してしまう局面では進化しない。敵の現在価値と変換後の価値を比べ、
// 自分の進化分(HP6・攻3化)の得を足しても損なら見送る（その場合は通常のレベルアップに回る）。
function aiMonsterValue(m){if(!m)return 0;let atk=m.atk+(m.powerDown?1:0);let v=m.hp+atk*1.5+(m.lv||0)*1.0;if(m.trait&&!m.traitless)v+=1.2;if(m.shield)v+=0.8;if(m.sankai)v+=0.6;if(m.powerUp)v+=0.8;if(m.oathAtk)v+=m.oathAtk*0.5;if((m.actions||1)>1)v+=1.5;return v}
function aiShouldEvolve(side,m,supCard,ec){if(!supCard||supCard.no!==40)return true;const foe=side==='you'?cpu:you;const poyoValue=4+2*1.5;let gain=(6+3*1.5)-aiMonsterValue(m)-0.5*(ec||1);foe.forEach(e=>{if(e)gain+=aiMonsterValue(e)-poyoValue});return gain>0}
// ===== CPU/AIのマジック使用（v1.1.1） =====
// プレイヤーと同じく1ターンに1枚まで。対象は状況で選ぶ（弱いは下手、強いは的確）。
// オンライン対戦では使わない（相手は人間）。スーパーは従来通り進化でのみ使う。
let specMagicUsed=false;
function aiActor(side){return spectateMode?specName(side):'CPU'}
function aiStoneOf(side){return side==='you'?youStone:cpuStone}
function aiBestPower(m){return Math.max(0,...m.levels[m.lv].moves.map(mv=>Math.max(0,mv.power-(m.powerDown?1:0)+((m.powerUp?1:0)+(m.oathAtk||0)))))}
function aiActions(m){return m.actions||1}
function aiMagicOptions(side,phase){
 const field=side==='you'?you:cpu,foe=side==='you'?cpu:you,myHand=side==='you'?hand:cpuHand,foeSide=side==='you'?'cpu':'you';
 const stone=aiStoneOf(side);
 // 攻撃前に進化・有料技の◆を使い切らないよう、強いCPUだけ温存する
 let reserve=0;
 if(phase==='pre'&&(cpuLevel==='strong'||cpuLevel==='master')){
  const canEvolve=field.some(m=>m&&m.lv>=1&&BASE2SUPER[m.name]&&myHand.some(c=>c.cat==='スーパー'&&BASE2SUPER[m.name]===c.name)&&alive(foe).some(e=>e.hp<=aiBestPower(m)));
  const paidLethal=field.some((m,ap)=>m&&!m.attacked&&m.levels[m.lv].moves.some(mv=>mv.cost>0&&moveTargets(ap,mv,foe,((m.powerUp?1:0)+(m.oathAtk||0))-(m.powerDown?1:0)).some(t=>Math.max(0,t.power-(m.powerDown?1:0))>=foe[t.pos].hp)));
  if(canEvolve||paidLethal)reserve=1;
 }
 if(false){
  const costs=myHand.filter(c=>c.type==='monster'&&c.cat!=='スーパー').map(c=>c.cost);
  if(costs.length)reserve=Math.max(0,Math.min(...costs)-1); // 次ターン◆+1を見込んで召喚分を残す
 }
 // スピードバトルは毎ターン上限まで回復するので、攻撃後は◆を惜しまない
 const costW=(phase==='post'?0.05:0.25);
 const foeThreat=Math.max(0,...alive(foe).map(aiBestPower));
 const opts=[];
 myHand.forEach((c,i)=>{
  if(c.type!=='magic'||c.cost>stone-reserve)return;
  const add=(gross,targetSide,targetPos,pre)=>{if(cpuIsMaster()&&side==='cpu'){let p=cpuLearnProfile();if([25,30,35].includes(c.no))gross+=p.aoeRate*2.2*p.maturity;if([27,29].includes(c.no))gross+=Math.min(1.6,p.levelRate)*1.1*p.maturity;if([26,32].includes(c.no)&&targetPos!==null&&foe[targetPos]&&foe[targetPos].hp<=3)gross+=.5;if(c.no===24&&p.magicRate>1)gross+=.4}if(gross>0)opts.push({i,c,targetSide,targetPos,pre:!!pre,gross,net:gross-c.cost*costW})};
  if(c.no===24)field.forEach((m,p)=>{if(!m)return;let miss=m.maxHp-m.hp;if(miss<=0)return;let heal=Math.min(c.effectPower!==undefined?c.effectPower:2,miss);add(heal*1.3+(m.hp<=2?0.8:m.hp<=3?0.3:0)+(p===0?0.2:0),side,p,false)});
  else if(c.no===25)field.forEach((m,p)=>{if(m&&!m.shield)add(1.3+Math.min(1,foeThreat*0.25)+(m.hp<=3?0.5:0)+(p===0?0.4:0),side,p,false)});
  else if(c.no===30){let n=alive(field).filter(m=>!m.shield).length;if(n)add(n===2?3.2:1.4,side,null,false)}
  else if(c.no===35){let n=alive(field).filter(m=>!m.sankai).length;let aoeThreat=foe.some((e,ep)=>e&&e.levels[e.lv].moves.some(mv=>typeof origIsAoE==='function'&&origIsAoE(mv)&&mv.power>0&&true&&moveTargets(ep,mv,field,((e.powerUp?1:0)+(e.oathAtk||0))-(e.powerDown?1:0)).some(t=>t.power-(e.powerDown?1:0)+((e.powerUp?1:0)+(e.oathAtk||0))>0)));if(n&&aoeThreat)add(n===2?2.4:1.1,side,null,false)}
  else if(c.no===39){field.forEach((m,p)=>{if(m&&m.no===1&&!m.oathAtk)add(3.4+(m.hp<=3?0.8:0)+(p===0?0.4:0),side,p,true)})}
  else if(c.no===26||c.no===32){let dmg=c.effectPower!==undefined?c.effectPower:(c.no===26?1:3);foe.forEach((m,p)=>{if(!m)return;let eff=Math.max(0,dmg-(m.shield?(m.shieldPower!==undefined?m.shieldPower:1):0));let kill=eff>=m.hp;let gross=eff===0?0.05:kill?4.5+m.rarity*0.15+m.lv*0.5:eff*0.85+(m.hp-eff<=2?0.4:0);
   let enables=!kill&&eff>0&&field.some(a=>a&&!a.attacked&&aiBestPower(a)>=m.hp-eff&&aiBestPower(a)<m.hp);
   add(gross,foeSide,p,kill||enables)})}
  else if(c.no===27)foe.forEach((m,p)=>{if(m&&!m.powerDown&&aiBestPower(m)>0)add(1.1*aiActions(m)+(aiBestPower(m)>=3?0.5:0)+(m.lv>=1?0.3:0),foeSide,p,false)});
  else if(c.no===28)field.forEach((m,p)=>{if(m&&m.lv<m.levels.length-1)add(m.lv===0?1.0:0.4,side,p,true)});
  else if(c.no===29)foe.forEach((m,p)=>{if(m&&m.lv>0)add(1.8+m.lv*0.6,foeSide,p,false)});
  else if(c.no===31){
   if(field[0]&&field[1]){let b=(field[1].hp-field[0].hp)*0.35+(field[0].hp<=2&&field[1].hp>=4?1:0)+(field[1].atk-field[0].atk)*0.2;add(cpuLevel==='weak'?Math.max(0.5,b):b,side,null,true)}
   if(foe[0]&&foe[1]){let b=(foe[0].hp-foe[1].hp)*0.35+(foe[1].hp<=2?1:0)+(aiBestPower(foe[0])-aiBestPower(foe[1]))*0.15;add(cpuLevel==='weak'?Math.max(0.5,b):b,foeSide,null,true)}
  }
 });
 return opts.filter(o=>phase==='pre'?o.pre:true).sort((a,b)=>b.net-a.net);
}
function execAiMagic(side,opt){
 const field=side==='you'?you:cpu,foe=side==='you'?cpu:you,foeSide=side==='you'?'cpu':'you',myHand=side==='you'?hand:cpuHand;
 const c=myHand[opt.i];if(!c||c!==opt.c||c.type!=='magic'||aiStoneOf(side)<c.cost||ended)return false;
 const targetField=opt.targetSide===side?field:foe;
 const t=opt.targetPos===null?null:targetField[opt.targetPos];
 if(c.no!==30&&c.no!==31&&c.no!==35&&!t)return false;
 if((c.no===30||c.no===35)&&!alive(field).length)return false;
 if(c.no===31&&!(targetField[0]&&targetField[1]))return false;
 if(side==='you')youStone-=c.cost;else cpuStone-=c.cost;
 myHand.splice(opt.i,1);
 const mfx=magicFxKind(c);currentFx={kind:mfx.kind,icon:mfx.icon,fromSide:side,fromPos:field[0]?0:1,moveName:c.name,hits:[]};
 log(aiActor(side)+'のマジック「'+dn(c)+'」！ ◆'+c.cost);
 if(c.no===24){let before=t.hp;t.hp=Math.min(t.maxHp,t.hp+(c.effectPower!==undefined?c.effectPower:2));currentFx.hits.push({side:side,pos:opt.targetPos,label:'+'+(t.hp-before),color:'#8de0a5'});log(dn(t)+'を'+(t.hp-before)+'回復！')}
 else if(c.no===25){t.shield=true;t.shieldPower=c.effectPower!==undefined?c.effectPower:1;currentFx.hits.push({side:side,pos:opt.targetPos,label:'盾！',color:'#7ee7ef'});log(dn(t)+'に鋼の守り！（次の'+aiActor(side)+'ターン開始まで）')}
 else if(c.no===30){field.forEach((m,p)=>{if(m){m.shield=true;m.shieldPower=c.effectPower!==undefined?c.effectPower:1;currentFx.hits.push({side:side,pos:p,label:'盾！',color:'#7ee7ef'})}});log(aiActor(side)+'の味方全員に双盾の守り！')}
 else if(c.no===35){field.forEach((m,p)=>{if(m){m.sankai=true;m.sankaiPower=c.effectPower!==undefined?c.effectPower:1;currentFx.hits.push({side:side,pos:p,label:'散開！',color:'#8de0a5'})}});log(aiActor(side)+'の散開の合図！味方全員、全体攻撃ダメージ-'+(c.effectPower!==undefined?c.effectPower:1)+'（次の'+aiActor(side)+'ターン開始まで）')}
 else if(c.no===39){if(t.no!==1)return false;castOath(side,field);field.forEach((m,p)=>{if(m&&m.no===1)currentFx.hits.push({side:side,pos:p,label:'誓い！攻+2 HP+2',color:'#ffd54d'})});log('味方のバルドは攻+2・HP+2（バトル終了まで、後から召喚したバルドにも有効）！')}
 else if(c.no===26||c.no===32){let dmg=c.effectPower!==undefined?c.effectPower:(c.no===26?1:3);log(ROW[opt.targetPos]+'の'+dn(t)+'に'+dn(c)+'！'+dmg+'ダメージ！');damage(foeSide,opt.targetPos,dmg)}
 else if(c.no===27){let before=t.atk;if(!t.powerDown){t.atk=Math.max(0,t.atk-1);t.powerDown=true}currentFx.hits.push({side:foeSide,pos:opt.targetPos,label:'攻'+(t.atk-before),color:'#b388ff'});log(dn(t)+'のパワーが1下がった！（1ターン）')}
 else if(c.no===28){setLevel(t,t.lv+(Math.random()<.5?-1:1));currentFx.hits.push({side:side,pos:opt.targetPos,label:'Lv'+(t.lv+1),color:'#ffd36a'});log(dn(t)+'はLv'+(t.lv+1)+'になった！')}
 else if(c.no===29){setLevel(t,t.lv-1);currentFx.hits.push({side:foeSide,pos:opt.targetPos,label:'Lv'+(t.lv+1),color:'#b388ff'});log(dn(t)+'はLv'+(t.lv+1)+'に下がった！')}
 else if(c.no===31){let tmp=targetField[0];targetField[0]=targetField[1];targetField[1]=tmp;[0,1].forEach(p=>{if(targetField[p])currentFx.hits.push({side:opt.targetSide,pos:p,label:'位置転換',color:'#7ee7ef'})});log('位置転換！'+(opt.targetSide===side?aiActor(side)+'側の':(spectateMode?specName(foeSide)+'側の':'あなたの'))+'前衛と後衛が入れ替わった！')}
 if(currentFx){if(currentFx.hits.length)pushFx(currentFx);currentFx=null}
 if(fxQueue.length)fxBusy=true;
 checkWin();render();playFx();return true;
}
function tryAiMagic(side,phase){
 if(ended||onlineMode)return false;
 const opts=aiMagicOptions(side,phase);if(!opts.length)return false;
 let pick=null;
 if(cpuLevel==='weak'){if(Math.random()<0.18)pick=opts[Math.floor(Math.random()*opts.length)]}
 else if(cpuLevel==='normal'){let good=opts.filter(o=>o.net>=0.7);if(good.length&&Math.random()<0.85)pick=(good.length>1&&Math.random()<0.25)?good[1]:good[0]}
 else{let good=opts.filter(o=>o.net>=(cpuLevel==='master'?(phase==='post'?0.15:0.35):(phase==='post'?0.3:0.55)));if(good.length)pick=good[0]}
 return pick?execAiMagic(side,pick):false;
}
function specMagicPhase(side,gen,phase,next){
 if(!spectateMode||gen!==battleGen||ended)return;
 if(!specMagicUsed&&tryAiMagic(side,phase)){specMagicUsed=true;if(ended)return;waitForFx(()=>{if(spectateMode&&gen===battleGen&&!ended)setTimeout(next,500)});return}
 next()}

// ===== AI同士の自動対戦（観戦） =====
function specName(side){return side==='you'?'AI1':'AI2'}
function startSpectate(rule){cleanupOnline();bgmSetBattle(true);hideCpuSpeech();spectateMode=true;$('log').innerHTML='';onlineMode=false;ruleMode=rule;resetFx();battleGen++;let gen=battleGen;
 you=[null,null];cpu=[null,null];hand=[];cpuHand=[];youDeck=deck(ruleMode);cpuDeck=deck(ruleMode);
 youStone=1;cpuStone=1;youMax=1;cpuMax=1;oathStacks={you:0,cpu:0};youKills=0;cpuKills=0;
 selected=null;pendingMove=null;pendingMagic=null;ended=false;usedMagic=false;resultRecorded=false;specFirstTurn={you:true,cpu:true};specTurns=0;
 for(let i=0;i<3;i++){draw('you');draw('cpu')}
 let ys=superFor([...youDeck,...hand],ruleMode);hand.push(...magicSet(ys?3:4,ruleMode,[...youDeck,...hand]));if(ys)hand.push(ys);
 let cs=superFor([...cpuDeck,...cpuHand],ruleMode);cpuHand.push(...magicSet(cs?3:4,ruleMode,[...cpuDeck,...cpuHand]));if(cs)cpuHand.push(cs);
 $('roundLabel').textContent=(ruleMode==='new'?'スピードバトル':'オリジナル')+'・観戦';
 $('oppName').textContent='AI2';$('youName').textContent='AI1';$('oppFieldTitle').textContent='AI2 FIELD';$('youFieldTitle').textContent='AI1 FIELD';$('handTitle').textContent='AI1 HAND';
 setResultButtons('もう一度観戦');$('specBar').classList.remove('hidden');
 $('startOverlay').classList.add('hidden');$('resultOverlay').classList.add('hidden');
 let first=Math.random()<0.5?'you':'cpu';turn=first;render();
 showBanner(specName(first)+'が先行！');log('👀 AI同士の自動対戦開始！'+specName(first)+'が先行。');
 setTimeout(()=>{if(gen===battleGen&&spectateMode&&!ended)aiTurn(first,gen)},1500)}
function stopSpectate(){bgmSetBattle(false);spectateMode=false;applyPlayerName();battleGen++;resetFx();ended=true;updateSurrenderBtn();$('specBar').classList.add('hidden');$('resultOverlay').classList.add('hidden');$('startOverlay').classList.remove('hidden');renderMenuInfo()}
function aiTurn(side,gen){
 if(!spectateMode||gen!==battleGen||ended)return;
 if(++specTurns>160){ended=true;bgmSetBattle(false);$('resultEmoji').textContent='🤝';$('resultTitle').textContent='引き分け';$('resultText').textContent='長引いたので観戦を終了したよ。';$('resultRecord').textContent='';setResultButtons('もう一度観戦');let _dm=$('resultOverlay').querySelector('.modal');_dm.classList.remove('resultWin','resultLose');updateSurrenderBtn();$('resultOverlay').classList.remove('hidden');return}
 turn=side;selected=null;pendingMove=null;pendingMagic=null;specMagicUsed=false;
 const field=side==='you'?you:cpu,foe=side==='you'?cpu:you,myHand=side==='you'?hand:cpuHand;
 field.forEach(m=>{if(m){m.shield=false;m.sankai=false;m.attacked=false;m.actionsUsed=0}});
 if(side==='you')youStone=youMax;else cpuStone=cpuMax
 if(!specFirstTurn[side])draw(side);
 specFirstTurn[side]=false;
 pushForward(field,specName(side)+'の');
 log('―― '+specName(side)+'のターン ――');render();
 setTimeout(()=>{if(!spectateMode||gen!==battleGen||ended)return;pushForward(field,specName(side)+'の');specSummon(side,gen,0)},900)}
function aiSummonPick(cands,field){let empty=[0,1].filter(p=>!field[p]);let match=cands.filter(x=>empty.some(p=>x.c.cat===ROW[p]));let pool=(match.length&&(cpuLevel!=='weak'||Math.random()<0.5))?match:cands;let pick;
if(cpuLevel==='master'){let p=cpuLearnProfile();let sc=x=>{let c=x.c,s=c.rarity*1.2+c.hp*.8+c.atk*1.1+((c.actions||1)-1)*2.5+(BASE2SUPER[c.name]?1.5:0);if(p.aoeRate>.18&&[33,34,36,37,38].includes(c.no))s+=4*p.maturity;if(p.frontTargetRate>.6&&empty.includes(0)&&c.hp>=5)s+=1.2*p.maturity;if(p.backTargetRate>.45&&empty.includes(1)&&c.hp>=4)s+=1*p.maturity;return s};pick=[...pool].sort((a,b)=>sc(b)-sc(a))[0]}
else pick=cpuLevel==='strong'?[...pool].sort((a,b)=>(b.c.rarity-a.c.rarity)||(b.c.atk-a.c.atk))[0]:cpuLevel==='weak'?pool[Math.floor(Math.random()*pool.length)]:pool[0];
let pos=empty.find(p=>pick.c.cat===ROW[p]);if(pos===undefined)pos=empty[0];return{idx:pick.i,pos}}
function aiReposition(field,cands,label){if(cpuLevel==='weak'&&Math.random()<0.5)return false;for(let pos=0;pos<2;pos++){let m=field[pos],to=1-pos;if(m&&m.cat!=='スーパー'&&m.cat!==ROW[pos]&&!m.attacked&&!(m.actionsUsed>0)&&!m.canLevel&&!m.canSuper&&!field[to]&&cands.some(x=>x.c.cat===ROW[pos])){field[to]=m;field[pos]=null;m.attacked=true;m.actionsUsed=(m.actionsUsed||0)+1;clearLevelRights(m);log(label+dn(m)+'を'+ROW[to]+'へ移動した（このターン攻撃不可）');return true}}return false}
function aiSwapRows(field,label){if(!field[0]||!field[1]||field[0].cat!==ROW[1]||field[1].cat!==ROW[0])return false;if(field.some(m=>m.attacked||m.actionsUsed>0||m.canLevel||m.canSuper))return false;if(cpuLevel==='weak'&&Math.random()<0.5)return false;let t=field[0];field[0]=field[1];field[1]=t;field.forEach(m=>{m.attacked=true;m.actionsUsed=(m.actionsUsed||0)+1;clearLevelRights(m)});log(label+dn(field[0])+'と'+dn(field[1])+'の前衛・後衛を入れ替えた（2匹ともこのターン行動不可）');return true}
function specSummon(side,gen,tries){
 if(!spectateMode||gen!==battleGen||ended)return;
 const field=side==='you'?you:cpu,myHand=side==='you'?hand:cpuHand,stone=side==='you'?youStone:cpuStone;
 let cands=myHand.map((c,i)=>({c,i})).filter(x=>x.c.type==='monster'&&x.c.cat!=='スーパー'&&true&&[0,1].some(p=>!field[p]));
 if(tries===0&&aiSwapRows(field,specName(side)+'の')){render();setTimeout(()=>specSummon(side,gen,3),800);return}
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
 if(!queue.length){specMagicPhase(side,gen,'post',()=>specEndTurn(side,gen));return}
 const apos=queue[0],rest=queue.slice(1);
 const field=side==='you'?you:cpu,foe=side==='you'?cpu:you,stone=side==='you'?youStone:cpuStone,m=field[apos];
 if(!m||m.attacked){specAttack(side,gen,rest);return}
 let scored=[];m.levels[m.lv].moves.forEach(mv=>{if(stone<mv.cost)return;let ts=moveTargets(apos,mv,foe,((m.powerUp?1:0)+(m.oathAtk||0))-(m.powerDown?1:0));if(!ts.length)return;let ch=aiMoveChoice(m,mv,ts,foe);if(!ch)return;
  if(mv.name==='自爆'||mv.name==='大爆発')ch.score-=Math.max(0,mv.power-(m.powerDown?1:0))*0.4;
  scored.push(ch)});
 scored.sort((a,b)=>b.score-a.score);
 let best=null;
 if(scored.length){if(cpuLevel==='weak'){if(Math.random()<0.3){m.attacked=true}else best=scored[Math.floor(Math.random()*scored.length)]}
  else if(cpuLevel==='normal'){best=(scored.length>1&&Math.random()<0.25)?scored[1]:scored[0]}
  else best=scored[0]}
 if(!best){specAttack(side,gen,rest);return}
 execMoveInner(side,apos,best.mv,best.chosen);
 waitForFx(()=>{if(!spectateMode||gen!==battleGen||ended)return;setTimeout(()=>specAttack(side,gen,rest),550)})}
function specEndTurn(side,gen){
 if(!spectateMode||gen!==battleGen)return;
 const field=side==='you'?you:cpu;
 field.forEach(m=>{if(m){clearLevelRights(m);if(m.powerDown){m.atk=m.levels[m.lv].atk+(m.oathAtk||0);m.powerDown=false}}});
 checkWin();render();if(ended)return;
 setTimeout(()=>aiTurn(side==='you'?'cpu':'you',gen),900)}

function cpuTurn(){
 if(ended)return;let gen=battleGen;turn='cpu';cpu.forEach(m=>{if(m){m.shield=false;m.sankai=false}});you.forEach(m=>{if(m&&m.powerDown){m.atk=m.levels[m.lv].atk+(m.oathAtk||0);m.powerDown=false}});cpuStone=cpuMax;if(!cpuFirstTurn)draw('cpu');cpuFirstTurn=false;pushForward(cpu,'CPUの');render();setTimeout(()=>{if(gen!==battleGen||ended)return;pushForward(cpu,'CPUの');
  // CPU summons affordable monsters
  aiSwapRows(cpu,'CPUの');
  aiReposition(cpu,cpuHand.map((c,i)=>({c,i})).filter(x=>x.c.type==='monster'&&x.c.cat!=='スーパー'&&true),'CPUの');
  let tries=0;while(alive(cpu).length<2&&tries++<3){let cands=cpuHand.map((c,i)=>({c,i})).filter(x=>x.c.type==='monster'&&x.c.cat!=='スーパー'&&true&&[0,1].some(p=>!cpu[p]&&canPlace(x.c,p)));if(!cands.length)break;let pick=aiSummonPick(cands,cpu);let c=cpuHand.splice(pick.idx,1)[0];let pos=pick.pos;cpu[pos]=clone(c,'cpu');poyoSummonTrait('cpu',pos);log(`CPUが${dn(c)}を${ROW[pos]}に召喚！`);}
  let cpuMagicUsed=tryAiMagic('cpu','pre');
  // CPU attacks weakest available target
  for(let rep=0;rep<3;rep++)cpu.forEach((m,apos)=>{if(ended||!m||m.attacked)return;let scored=[];m.levels[m.lv].moves.forEach(mv=>{if(cpuStone<mv.cost)return;let ts=moveTargets(apos,mv,you,((m.powerUp?1:0)+(m.oathAtk||0))-(m.powerDown?1:0));if(!ts.length)return;let ch=aiMoveChoice(m,mv,ts,you);if(ch)scored.push(ch)});scored.sort((a,b)=>b.score-a.score);let best=null;if(scored.length){if(cpuLevel==='weak'){if(Math.random()<0.3){best=null;m.attacked=true}else best=scored[Math.floor(Math.random()*scored.length)]}else if(cpuLevel==='normal'){best=(scored.length>1&&Math.random()<0.25)?scored[1]:scored[0]}else best=scored[0]}if(best)execMove('cpu',apos,best.mv,best.chosen)});
  if(!cpuMagicUsed&&!ended)tryAiMagic('cpu','post');
  if(!alive(you).length&&alive(cpu).length>=2)log('フィールドを立て直そう！');
  checkWin();waitForFx(()=>{if(gen!==battleGen)return;if(!ended){turn='you';youStone=youMax;pushForward(you,'');you.forEach(m=>{if(m){m.attacked=false;m.actionsUsed=0}});cpu.forEach(m=>{if(m){m.attacked=false;m.actionsUsed=0;clearLevelRights(m)}});you.forEach(m=>{if(m){m.shield=false;m.sankai=false}});cpu.forEach(m=>{if(m&&m.powerDown){m.atk=m.levels[m.lv].atk+(m.oathAtk||0);m.powerDown=false}});let _firstYou=youFirstTurn;if(!_firstYou)draw('you');youFirstTurn=false;usedMagic=false;selected=null;pendingMove=null;render();log(myName()+'のターン！ダイヤが上限まで回復。')}});
 },650)}

