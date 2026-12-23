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
win:['当然の結果だ。修行を積んで出直して来い。'],lose:['まさか我が敗れるとは…！見事だ、若き勇者よ。']}
};
function cpuChar(){return CPU_CHARS[cpuLevel]||CPU_CHARS.normal}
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
el.innerHTML=`<span class="cpuFace" style="background:${ch.color}">${ch.face}</span><div><b>${ch.name}</b><div class="small">${ch.title}／「${ch.start[0]}」</div></div>`;
}
function aiMoveChoice(m,mv,ts,foe){let effs=ts.map(t=>Math.max(0,t.power-(m.powerDown?1:0)+((m.powerUp?1:0)+(m.oathAtk||0))-(foe[t.pos].shield?(foe[t.pos].shieldPower!==undefined?foe[t.pos].shieldPower:1):0)));if(!effs.some(x=>x>0))return null;let vals=ts.map((t,ti)=>{let pw=effs[ti];return Math.min(pw,foe[t.pos].hp)+(pw>=foe[t.pos].hp?3:0)});let bi=0;vals.forEach((v,i)=>{if(v>vals[bi])bi=i});let score=(isSelectRange(mv.range)?vals[bi]:vals.reduce((a,b)=>a+b,0))-mv.cost*0.5;if(typeof origIsAoE==='function'&&origIsAoE(mv)){(isSelectRange(mv.range)?[bi]:ts.map((t,ti)=>ti)).forEach(ti=>{const t=ts[ti];if(foe[t.pos].no===34&&foe[t.pos].hp>effs[ti]){const refl=Math.max(0,((foe[t.pos].lv||0)+1)*(foe[t.pos].traitPower!==undefined?foe[t.pos].traitPower:1)-(m.shield?(m.shieldPower!==undefined?m.shieldPower:1):0));score-=refl+(m.hp<=refl?3:0)}})}return {mv,score,chosen:isSelectRange(mv.range)?ts[bi].pos:undefined}}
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
 if(phase==='pre'&&cpuLevel==='strong'){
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
  const add=(gross,targetSide,targetPos,pre)=>{if(gross>0)opts.push({i,c,targetSide,targetPos,pre:!!pre,gross,net:gross-c.cost*costW})};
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
 else{let good=opts.filter(o=>o.net>=(phase==='post'?0.3:0.55));if(good.length)pick=good[0]}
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
 $('oppName').textContent='AI2';$('oppFieldTitle').textContent='AI2 FIELD';$('youFieldTitle').textContent='AI1 FIELD';$('handTitle').textContent='AI1 HAND';
 setResultButtons('もう一度観戦');$('specBar').classList.remove('hidden');
 $('startOverlay').classList.add('hidden');$('resultOverlay').classList.add('hidden');
 let first=Math.random()<0.5?'you':'cpu';turn=first;render();
 showBanner(specName(first)+'が先行！');log('👀 AI同士の自動対戦開始！'+specName(first)+'が先行。');
 setTimeout(()=>{if(gen===battleGen&&spectateMode&&!ended)aiTurn(first,gen)},1500)}
function stopSpectate(){bgmSetBattle(false);spectateMode=false;battleGen++;resetFx();ended=true;updateSurrenderBtn();$('specBar').classList.add('hidden');$('resultOverlay').classList.add('hidden');$('startOverlay').classList.remove('hidden');renderMenuInfo()}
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
function aiSummonPick(cands,field){let empty=[0,1].filter(p=>!field[p]);let match=cands.filter(x=>empty.some(p=>x.c.cat===ROW[p]));let pool=(match.length&&(cpuLevel!=='weak'||Math.random()<0.5))?match:cands;let pick=cpuLevel==='strong'?[...pool].sort((a,b)=>(b.c.rarity-a.c.rarity)||(b.c.atk-a.c.atk))[0]:cpuLevel==='weak'?pool[Math.floor(Math.random()*pool.length)]:pool[0];let pos=empty.find(p=>pick.c.cat===ROW[p]);if(pos===undefined)pos=empty[0];return{idx:pick.i,pos}}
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
  checkWin();waitForFx(()=>{if(gen!==battleGen)return;if(!ended){turn='you';youStone=youMax;pushForward(you,'');you.forEach(m=>{if(m){m.attacked=false;m.actionsUsed=0}});cpu.forEach(m=>{if(m){m.attacked=false;m.actionsUsed=0;clearLevelRights(m)}});you.forEach(m=>{if(m){m.shield=false;m.sankai=false}});cpu.forEach(m=>{if(m&&m.powerDown){m.atk=m.levels[m.lv].atk+(m.oathAtk||0);m.powerDown=false}});let _firstYou=youFirstTurn;if(!_firstYou)draw('you');youFirstTurn=false;usedMagic=false;selected=null;pendingMove=null;render();log('あなたのターン！ダイヤが上限まで回復。')}});
 },650)}

