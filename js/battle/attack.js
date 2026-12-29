// 攻撃処理・マジック使用
function moveTargets(apos,move,field,bonus,atkMon){
 if(!move||move.power<=0)return[]; // 威力0のダミー通常攻撃（後衛キャラ等）はバフが乗っても使えない
 bonus=bonus||0;
 const has=p=>!!field[p];
 let ts;
 switch(move.range){
  case '1つ飛び':{let p=apos===0?1:0;ts=has(p)?[{pos:p,power:move.power}]:[];break}
  case '2つ飛び':ts=apos===1&&has(1)?[{pos:1,power:move.power}]:[];break;
  case '全体(減衰なし)':ts=[0,1].filter(has).map(p=>({pos:p,power:move.power}));break;
  case '全体(減衰あり)':case '減るまっすぐ':ts=[0,1].filter(has).map(p=>({pos:p,power:move.power-(p===1?1:0)-(apos===1?1:0)}));break; // 減衰はバフ込み威力から引く（充電等で威力が上がっても後衛-1が残るよう、ここでは0で止めない）。全体(減衰あり)は両方、減るまっすぐは単体選択でどちらか1体（isSelectRange）
  case 'どこでも':ts=[0,1].filter(has).map(p=>({pos:p,power:move.power}));break;
  default:{ // 通常攻撃・近接技（射程なし）は前衛から敵前衛にだけ届く。長槍の加護中は後衛→敵前衛、前衛→敵後衛のみの時も届く（敵後衛の直接狙撃は不可、自爆系は対象外）
   if(atkMon&&atkMon.spear&&move.name!=='自爆'&&move.name!=='大爆発'){let tp=apos===1?(has(0)?0:-1):(has(0)?0:has(1)?1:-1);ts=tp>=0?[{pos:tp,power:move.power}]:[]}
   else ts=apos===0&&has(0)?[{pos:0,power:move.power}]:[]}
 }
 if(typeof origAdjustTargets==='function')ts=origAdjustTargets(move,field,ts,apos); // ORIGINAL_HOOK
 // 減衰などで威力0になる相手には当たらない（表示・演出・ログにも出さない）。パワーアップ+1で1以上になる場合は当たる。
 return ts.filter(t=>t.power+bonus>0);
}
function moveZeroLabel(apos,move,field,bonus,atkMon){const stripped=field.map(m=>m?{no:0,hp:m.hp}:null);const raw=moveTargets(apos,move,stripped,Math.max(bonus||0,0),atkMon);if(!raw.length)return'届かない';return(bonus||0)<0?'弱体・軽減で0':'軽減で0'} // 射程内だが散開・特性・弱体で威力0のとき「届かない」と表示しない
function aoeNote(apos,move,field,bonus,onlyPos,atkMon){const ts0=moveTargets(apos,move,field,bonus,atkMon);const _bn=ts0.filter(t=>t.bunshinBlocked).map(t=>ROW[t.pos]+'は影分身で無効');const _bs=_bn.length?'（'+_bn.join('・')+'）':'';const _sel=isSelectRange(move.range)&&onlyPos===undefined;if(!_sel&&!(typeof origIsAoE==='function'&&origIsAoE(move)))return _bs;const raw=moveTargets(apos,move,field.map(m=>m?{no:0,hp:m.hp}:null),bonus,atkMon).filter(r=>onlyPos===undefined||r.pos===onlyPos);const ts=ts0;let diff=false;const parts=raw.map(r=>{const t=ts.find(x=>x.pos===r.pos);const eff=t?(t.bunshinBlocked?0:Math.max(0,t.power+(bonus||0))):0;if(eff!==Math.max(0,r.power+(bonus||0)))diff=true;return ROW[r.pos]+(t?(t.bunshinBlocked?'影分身で無効':eff):((field[0]&&field[0].no===36&&r.pos===1)?'対象外':'軽減で0'))});if(_sel&&raw.length>1)return '（単体選択'+(diff?'・軽減後':'')+'：'+parts.join('／')+'のどちらか1体）';return diff?'（全体攻撃対策・軽減後：'+parts.join('・')+'）':_bs} // リンネ等の軽減が見えるように表示する。単体選択技（骨投げ等）は前衛・後衛の両方に当たるように読めないよう「どちらか1体」と明記する
function isSelectRange(r){return r==='どこでも'||r==='減るまっすぐ'}
function execMove(side,apos,move,chosenPos){return onlineAction(()=>execMoveInner(side,apos,move,chosenPos))}
function execMoveInner(side,apos,move,chosenPos){
 const atkField=side==='you'?you:cpu,defField=side==='you'?cpu:you,m=atkField[apos];
 if(!m||m.attacked)return false;
 const _bonus=typeof origMoveBonus==='function'?origMoveBonus(m,atkField,apos,move,defField):(((m.powerUp?1:0)+(m.oathAtk||0))-(m.powerDown?1:0));const _dondoko=typeof origDondokoBonus==='function'?origDondokoBonus(atkField,apos,move):0;const _charge=typeof origChargeBonus==='function'?origChargeBonus(m,move):0;
 let targets=moveTargets(apos,move,defField,_bonus,m);
 if(isSelectRange(move.range)){targets=chosenPos!==undefined?targets.filter(t=>t.pos===chosenPos):targets.slice(0,1)}
 if(!targets.length){log(dmn(move.name)+'は'+moveZeroLabel(apos,move,defField,_bonus,m)+'！');return false}
 if(side==='you'){if(youStone<move.cost){log('ダイヤが足りない！');return false}youStone-=move.cost}
 else{if(cpuStone<move.cost)return false;cpuStone-=move.cost}
 m.attacked=true;m.attackedThisTurn=true;if(m.reattackPending){m.reattackPending=false;log('再起の号令の2回目攻撃！威力-1')} 
 if(typeof origDondokoConsume==='function')origDondokoConsume(atkField,apos,move);
 if(side==='you'&&typeof cpuLearnObserve==='function')cpuLearnObserve('attack',{no:m.no,cost:move.cost,aoe:(typeof origIsAoE==='function'?origIsAoE(move):['全体(減衰なし)','全体(減衰あり)'].includes(move.range)),targets:targets.map(x=>x.pos)});
 const fxk=fxKind(move,m);currentFx={kind:fxk.kind,icon:fxk.icon,color:fxk.color,fromSide:side,fromPos:apos,moveName:move.name,selfBoom:(move.name==='自爆'||move.name==='大爆発'),hits:[]};log((spectateMode?(side==='you'?'AI1の':'AI2の'):(side==='cpu'?'CPUの':''))+dn(m)+'の'+dmn(move.name)+'！');
 const hadPowerUp=!!m.powerUp;const _aoeNote=aoeNote(apos,move,defField,_bonus,isSelectRange(move.range)&&targets.length?targets[0].pos:undefined);if(_aoeNote)log('全体攻撃対策で軽減！'+_aoeNote);targets.forEach(t=>{let target=defField[t.pos];if(target){let pw=Math.max(0,t.power+_bonus);if(t.purunReduced)log('特性【単体軽減】！'+dn(target)+'は物理ダメージ-1！');if(t.bunshinBlocked)log(ROW[t.pos]+'の'+dn(target)+'への攻撃は影分身に当たる！');else log(ROW[t.pos]+'の'+dn(target)+'に'+pw+'ダメージ！'+(m.powerDown?'（パワーダウン中）':'')+((typeof origMoriAuraPenalty==='function'&&origMoriAuraPenalty(defField))?'（モリモリの偶数ターン効果で技威力-1）':'')+(hadPowerUp?'（パワーアップ中+1）':'')+(_dondoko?'（太鼓の応援+1）':'')+(_charge?'（充電+'+_charge+'）':''));let before=target.hp;damage(side==='you'?'cpu':'you',t.pos,pw);if(!t.bunshinBlocked&&move.name==='パワーホーン'&&defField[t.pos]===target&&target.hp>0&&!target.powerUp){target.powerUp=true;log('特技！'+dn(target)+'は興奮してパワーが1上がった！（次の攻撃1回だけ）')}else if(!t.bunshinBlocked&&move.name==='パワーホーン'&&defField[t.pos]===target&&target.hp>0){log('特技！'+dn(target)+'のパワーアップは継続中！')} if(before>0&&target.hp<=0&&atkField[apos]===m)grantLevelCredits(m,target.lv)}});
 if(m.no===53&&move.name==='ほうでん'&&atkField[apos]===m&&typeof origTraitActive==='function'&&origTraitActive(m)){m.charge=0;if(_charge>0)log('特性【蓄電】！'+dn(m)+'は充電を放出して0に戻った！')} // 反響より先に放出する（反響で得た充電は残る）
 if(typeof origAfterMove==='function')origAfterMove(side,apos,move,targets,atkField,defField,m); // ORIGINAL_HOOK
 if(hadPowerUp)m.powerUp=false;
 if(move.name==='自爆'||move.name==='大爆発'){let selfPw=Math.max(0,move.power+_bonus);m.hp-=selfPw;if(currentFx)currentFx.hits.push({side:side,pos:apos,amount:selfPw,died:m.hp<=0});log(dn(m)+'は爆発の反動で自分も'+selfPw+'ダメージ！');if(m.hp<=0){atkField[apos]=null;clearLevelRights(m);log(dn(m)+'は爆発して倒れた！');if(typeof origDeathDollDeath==='function')origDeathDollDeath(m,side)}}
 let cpuWipeFx=null;
 let _ec=m.lv>=1?1:2;let _mlc=(side==='cpu'&&typeof masterLevelChoice!=='undefined')?masterLevelChoice:null;if((side==='cpu'||spectateMode)&&_mlc!=='none'&&typeof _mlc!=='number'&&atkField[apos]===m&&m.canSuper&&(m.levelCredits||0)>=_ec&&(side==='you'?youStone:cpuStone)>=_ec){let atkHand=side==='you'?hand:cpuHand;let hi=atkHand.findIndex(c=>c.cat==='スーパー'&&BASE2SUPER[m.name]===c.name);if(hi>=0&&(_mlc==='evolve'||typeof aiShouldEvolve!=='function'||aiShouldEvolve(side,m,atkHand[hi],_ec))){if(side==='you')youStone-=_ec;else cpuStone-=_ec;let sup=clone(atkHand[hi],side);atkHand.splice(hi,1);sup.invested=(m.invested||0)+_ec;sup.cost=m.cost;sup.attacked=true;sup.actionsUsed=(m.actionsUsed||0)+1;if(m.sealed)sup.sealed=true;if(m.deathMarks&&m.deathMarks.length)sup.deathMarks=m.deathMarks;atkField[apos]=sup;log((spectateMode?(side==='you'?'AI1の':'AI2の'):'CPUの')+dn(m)+'は'+dn(sup)+'に進化した！');cpuWipeFx=evolveFieldEffect(side,apos,sup)}}
 if((side==='cpu'||spectateMode)&&_mlc!=='none'&&atkField[apos]===m&&m.canLevel&&(side==='you'?youStone:cpuStone)>=1&&m.lv<m.levels.length-1){let steps=Math.min(m.levelCredits||0,m.levels.length-1-m.lv,side==='you'?youStone:cpuStone,typeof _mlc==='number'?_mlc:99);if(steps>0){if(side==='you')youStone-=steps;else cpuStone-=steps;m.invested=(m.invested||0)+steps;m.lv+=steps;m.maxHp=m.levels[m.lv].hp+(m.oathHp||0)+(m.growth||0);m.hp=m.maxHp;if(typeof origRecalcAtk==='function')origRecalcAtk(m);else m.atk=Math.max(0,m.levels[m.lv].atk+(m.oathAtk||0)+(m.growth||0)-(m.powerDown?1:0));m.levelCredits=(m.levelCredits||0)-steps;syncLevelRights(m);log((spectateMode?(side==='you'?'AI1の':'AI2の'):'CPUの')+dn(m)+'は'+(steps>1?steps+'段階上がって':'')+'Lv'+(m.lv+1)+'にレベルアップ！')}}
 let maxAct=m.actions||1;m.actionsUsed=(m.actionsUsed||0)+1;if(atkField[apos]===m&&m.actionsUsed<maxAct){m.attacked=false;log(dn(m)+'はまだ行動できる！（'+(m.actionsUsed+1)+'回目）')}
 if(typeof origDeathMarkAfterAction==='function')origDeathMarkAfterAction(atkField,apos);
 if(currentFx){if(currentFx.hits.length||currentFx.selfBoom)pushFx(currentFx);currentFx=null}if(cpuWipeFx)pushFx(cpuWipeFx);if(fxQueue.length)fxBusy=true;pendingMove=null;checkWin();render();playFx();return true;
}
// 「攻撃する」ボタン用：実際に使える技（威力1以上・◆が足りる・届く）の番号。なければ -1。
function usableMoveIndex(m,apos,stone){if(!m)return -1;return m.levels[m.lv].moves.findIndex(mv=>mv.power>0&&mv.cost<=(stone||0)&&moveTargets(apos,mv,cpu,typeof origMoveBonus==='function'?origMoveBonus(m,you,apos,mv,cpu):(((m.powerUp?1:0)+(m.oathAtk||0))-(m.powerDown?1:0)),m).length>0)}
function attack(i){if(turn!=='you'||ended||fxBusy||(typeof deathChoiceBlocking==='function'&&deathChoiceBlocking()))return;let m=you[i];if(!m||m.attacked)return;const mi=usableMoveIndex(m,i,youStone);if(mi<0)return;const mv=m.levels[m.lv].moves[mi];const _ts=moveTargets(i,mv,cpu,typeof origMoveBonus==='function'?origMoveBonus(m,you,i,mv,cpu):(((m.powerUp?1:0)+(m.oathAtk||0))-(m.powerDown?1:0)),m);if(isSelectRange(mv.range)&&_ts.length>1){selected={unit:i};pendingMove=mi;render();log('攻撃する相手をタップしてね');return}execMove('you',i,mv,_ts.length===1?_ts[0].pos:undefined)}
function magicTargetList(c,effNo){if(c.no===49&&effNo)return origMagicTargets(effNo,you,cpu,hand,youDeck,0).map(t=>({side:t.side==='me'?'you':t.side==='foe'?'cpu':null,pos:t.pos}));
 const list=(side,field)=>field.map((m,pos)=>m?{side,pos}:null).filter(Boolean);
 if(c.no===39)return list('you',you).filter(t=>you[t.pos].no===1);
 if([24,25,28].includes(c.no))return list('you',you);
 if([26,27,29,32].includes(c.no))return list('cpu',cpu);
 if(c.no===31)return [...(you[0]&&you[1]&&!(typeof origFieldBound==='function'&&origFieldBound(you))?list('you',you):[]),...(cpu[0]&&cpu[1]&&!(typeof origFieldBound==='function'&&origFieldBound(cpu))?list('cpu',cpu):[])];
 if([45,47,48,50,59,60,61].includes(c.no)&&typeof origMagicTargets==='function')return origMagicTargets(c.no,you,cpu,hand,youDeck,0).map(t=>({side:t.side==='me'?'you':t.side==='foe'?'cpu':null,pos:t.pos}));
 return [];
}
function magic(i){return onlineAction(()=>{if(typeof deathChoiceBlocking==='function'&&deathChoiceBlocking()){log('先に呪う相手を選んでね');return}
 if(pendingMagic){pendingMagic=null;log('マジックの対象選択をキャンセルした。');render();return}
 if(turn!=='you'||ended||fxBusy)return;
 let c=hand[i];if(!c||c.type!=='magic'||usedMagic||youStone<(typeof origMagicCost==='function'?origMagicCost(c,typeof origMirrorHistory==='function'?origMirrorHistory('cpu'):0):c.cost))return;
 if(c.bananaSealed){log('「'+dn(c)+'」はバナナに封じられてる！次の自分のターンまで使えないよ');return}
 if(typeof pendingSummonTrait!=='undefined'&&pendingSummonTrait){log('先に召喚時特性の対象を選んでね');return}
 if(c.no===49){
  const cands=(typeof origMirrorCandidates==='function')?origMirrorCandidates(origMirrorHistory('cpu'),you,cpu,hand,youDeck,youStone):[];
  if(!cands.length){log('逆転の鏡は使えない！（相手がまだマジックを使っていないか、指定できるマジックの対象がいないか、◆が足りない）');return}
  if(cands.length===1){const ts=magicTargetList(c,cands[0].no);if(ts.length===1||[30,35,45,50,59].includes(cands[0].no)){magicInner(i,ts[0]||null,cands[0].no);return}pendingMagic={i,targets:ts,mirrorNo:cands[0].no};pendingMove=null;selected=i;log('逆転の鏡で「'+dn(cands[0].card)+'」を指定！対象をタップしてね');render();return}
  pendingMagic={i,targets:[],mirrorChoices:cands.map(x=>({no:x.no,cost:x.cost}))};pendingMove=null;selected=i;
  log('逆転の鏡！コピーするマジックを指定してね');render();return;
 }
 const targets=magicTargetList(c);
 if([30,35,45,50,59].includes(c.no)){if(typeof origMagicTargets==='function'&&!origMagicTargets(c.no,you,cpu,hand,youDeck,0).length){log(c.no===50?'命の天秤は使えない！（味方が2体いないか、HPがすでに均等）':'対象がいない！');return}if(!alive(you).length&&(c.no===30||c.no===35||c.no===45)){log('対象がいない！');return}magicInner(i,null);return}
 if(!targets.length){log(c.no===60?'再起の号令は使えない！（攻撃済みの味方がいない）':c.no===61?'影分身は使えない！（分身を付けられる味方がいない）':c.no===31?'位置転換できる側がいない！（前衛と後衛が両方いる側が必要）':c.no===39?'「聖盾の誓い」は盾騎士バルドにしか使えない！（場にバルドがいない）':c.no===49?'逆転の鏡は使えない！（相手がまだマジックを使っていないか、指定できるマジックの対象がいないか、◆が足りない）':c.no===47?'帰還の羽は使えない！（戻せる味方モンスターがいない）':c.no===48?'封印の札は使えない！（特性のある敵がいない）':'対象がいない！');return}
 if(targets.length===1||(c.no===31&&new Set(targets.map(t=>t.side)).size===1)){magicInner(i,targets[0]);return}
 pendingMagic={i,targets};pendingMove=null;selected=i;
 log(dn(c)+'の対象をタップしてね'+(c.no===31?'（入れ替える側のモンスター）':''));
 render();
})}
function chooseMirrorMagic(no){
 if(!pendingMagic||!pendingMagic.mirrorChoices||turn!=='you'||ended||fxBusy)return;
 const i=pendingMagic.i,c=hand[i];
 if(!c||c.no!==49||!origMirrorHistory('cpu').includes(no)){log('そのマジックは指定できない！');return}
 const cand=origMirrorCandidates(origMirrorHistory('cpu'),you,cpu,hand,youDeck,youStone).find(x=>x.no===no);
 if(!cand){log('逆転の鏡は使えない！（対象がいないか◆が足りない）');pendingMagic=null;render();return}
 const ts=magicTargetList(c,no);
 if(ts.length===1||[30,35,45,50,59].includes(no)){pendingMagic=null;magicInner(i,ts[0]||null,no);return}
 pendingMagic={i,targets:ts,mirrorNo:no};selected=i;
 log('逆転の鏡で「'+dn(cand.card)+'」を指定！対象をタップしてね');render();
}
function magicInner(i,target,mirrorNo){if(turn!=='you'||ended||fxBusy)return;let c=hand[i];const _mcost=(c&&c.no===49)?(typeof origMirrorCost==='function'?origMirrorCost(mirrorNo):null):(c?c.cost:0);if(!c||c.type!=='magic'||usedMagic||_mcost===null||youStone<_mcost||c.bananaSealed)return;
pendingMagic=null;
const mfx=magicFxKind(c);currentFx={kind:mfx.kind,icon:mfx.icon,fromSide:'you',fromPos:you[0]?0:1,moveName:c.name,hits:[]};
 let tPos=target&&target.side==='cpu'?target.pos:(cpu[0]?0:1);const t=cpu[tPos],mPos=target&&target.side==='you'?target.pos:(you[0]?0:1),me=you[mPos];
 let effNo=c.no,effCard=c;
 if(c.no===49){effNo=mirrorNo||0;effCard=effNo?cardForRule(effNo,battleRule()):null;if(!effCard||effNo===49||!origMirrorHistory('cpu').includes(effNo)){log('逆転の鏡は使えない！（相手が使ったマジックを指定してね）');currentFx=null;return}log('逆転の鏡！相手の「'+dn(effCard)+'」を指定してコピー！（◆'+_mcost+'）')}
 if(effNo===45){if(!alive(you).length){log('対象がいない！');currentFx=null;return}fanfareTurn.you=true;you.forEach((m,p)=>{if(m){m.fanfare=true;currentFx.hits.push({side:'you',pos:p,label:'応援+1',color:'#ffb74d'})}});log('応援ファンファーレ！このターン、味方全員の物理アタック威力+1！')}

 else if(effNo===47){if(!me||me.cat==='スーパー'){log('帰還の羽は使えない！');currentFx=null;return}let _card=cardForRule(me.no,battleRule());_card.returnedThisTurn=true;hand.push(_card);you[mPos]=null;currentFx.hits.push({side:'you',pos:mPos,label:'帰還！',color:'#f8bbd0'});log('帰還の羽！'+dn(me)+'が手札に戻った！（このターンは再召喚できない）')}
 else if(effNo===48){if(!t||!t.trait||!origTraitActive(t)){log('封印の札は使えない！');currentFx=null;return}t.sealed=true;if(typeof origRecalcAtk==='function')origRecalcAtk(t);currentFx.hits.push({side:'cpu',pos:tPos,label:'封印！',color:'#b388ff'});log('封印の札！'+dn(t)+'の特性は次の自分のターン開始まで無効！')}
 else if(effNo===50){let _bal=(you[0]&&you[1]&&typeof origBalanceHp==='function')?origBalanceHp(you[0],you[1]):null;if(!_bal){log('命の天秤は使えない！');currentFx=null;return}log('命の天秤！'+dn(you[0])+' HP'+you[0].hp+'→'+_bal[0]+'、'+dn(you[1])+' HP'+you[1].hp+'→'+_bal[1]+'！');you[0].hp=_bal[0];you[1].hp=_bal[1];[0,1].forEach(p=>currentFx.hits.push({side:'you',pos:p,label:'HP'+_bal[p],color:'#f48fb1'}))}
 else if(effNo===59){if(!alive(you).length){log('対象がいない！');currentFx=null;return}spearTurn.you=true;you.forEach((m,p)=>{if(m){m.spear=true;currentFx.hits.push({side:'you',pos:p,label:'長槍！',color:'#ffd54d'})}});log('長槍の加護！このターン、味方全員の近接技が後衛から敵前衛に届き、前衛からは敵後衛だけでも届く！')}
 else if(effNo===60){if(!me||!me.attacked||me.reattackGranted){log('再起の号令は使えない！（攻撃済みの味方を選んでね）');currentFx=null;return}me.attacked=false;me.reattackPending=true;me.reattackGranted=true;currentFx.hits.push({side:'you',pos:mPos,label:'再起！もう1回',color:'#ffb74d'});log('再起の号令！'+dn(me)+'はもう1回攻撃できる！（2回目は威力-1）')}
 else if(effNo===61){if(!me||me.bunshin){log('影分身は使えない！');currentFx=null;return}me.bunshin=true;currentFx.hits.push({side:'you',pos:mPos,label:'影分身！',color:'#b388ff'});log('影分身！'+dn(me)+'に分身が付いた！次の自分のターン開始まで、受けるダメージ攻撃・マジックを1回無効化する！')}


 else if(effNo===24){if(!me){log('回復する味方がいない！');currentFx=null;return}let beforeHp=me.hp;me.hp=Math.min(me.maxHp,me.hp+(c.effectPower!==undefined?c.effectPower:2));currentFx.hits.push({side:'you',pos:mPos,label:'+'+(me.hp-beforeHp),color:'#8de0a5'});log(ROW[mPos]+'の'+dn(me)+'を'+(me.hp-beforeHp)+'回復！')}
 else if(effNo===25){if(!me){log('対象がいない！');currentFx=null;return}me.shield=true;me.shieldPower=c.effectPower!==undefined?c.effectPower:1;currentFx.hits.push({side:'you',pos:mPos,label:'盾！',color:'#7ee7ef'});log(ROW[mPos]+'の'+dn(me)+'に鋼の守り！')}
 else if(effNo===30){if(!alive(you).length){log('対象がいない！');currentFx=null;return}you.forEach((m,p)=>{if(m){m.shield=true;m.shieldPower=c.effectPower!==undefined?c.effectPower:1;currentFx.hits.push({side:'you',pos:p,label:'盾！',color:'#7ee7ef'})}});log('味方全員に双盾の守り！')}
 else if(effNo===35){if(!alive(you).length){log('対象がいない！');currentFx=null;return}you.forEach((m,p)=>{if(m){m.sankai=true;m.sankaiPower=c.effectPower!==undefined?c.effectPower:1;currentFx.hits.push({side:'you',pos:p,label:'散開！',color:'#8de0a5'})}});log('散開の合図！味方全員、全体攻撃【全体(減衰あり)】【全体(減衰なし)】のダメージ-'+(c.effectPower!==undefined?c.effectPower:1)+'（次の自分のターン開始まで）')}
 else if(effNo===39){if(!me||me.no!==1){log('「聖盾の誓い」は盾騎士バルドにしか使えない！');currentFx=null;return}castOath('you',you);you.forEach((m,p)=>{if(m&&m.no===1)currentFx.hits.push({side:'you',pos:p,label:'誓い！攻+2 HP+2',color:'#ffd54d'})});log('聖盾の誓い！味方のバルドは攻+2・HP+2（バトル終了まで、後から召喚したバルドにも有効）！')}
 else if(effNo===26||effNo===32){if(!t){log('対象がいない！');currentFx=null;return}let dmg=c.no===49?(effNo===26?1:3):(c.effectPower!==undefined?c.effectPower:(effNo===26?1:3));log(ROW[tPos]+'の'+dn(t)+'に'+dn(effCard)+'！'+dmg+'ダメージ！');damage('cpu',tPos,dmg)}
 else if(effNo===27){if(!t){log('対象がいない！');currentFx=null;return}let beforeAtk=t.atk;if(!t.powerDown){t.atk=Math.max(0,t.atk-1);t.powerDown=true}currentFx.hits.push({side:'cpu',pos:tPos,label:'攻'+(t.atk-beforeAtk),color:'#b388ff'});log(ROW[tPos]+'の'+dn(t)+(beforeAtk===t.atk?'はすでに弱体化している！':'のパワーが1下がった！（1ターン）'))}
 else if(effNo===28){if(!me){log('対象がいない！');currentFx=null;return}setLevel(me,me.lv+(Math.random()<.5?-1:1));currentFx.hits.push({side:'you',pos:mPos,label:'Lv'+(me.lv+1),color:'#ffd36a'});log(ROW[mPos]+'の'+dn(me)+'はLv'+(me.lv+1)+'になった！')}
 else if(effNo===29){if(!t){log('対象がいない！');currentFx=null;return}let beforeLv=t.lv;setLevel(t,t.lv-1);currentFx.hits.push({side:'cpu',pos:tPos,label:'Lv'+(t.lv+1),color:'#b388ff'});log(ROW[tPos]+'の'+dn(t)+(t.lv===beforeLv?'はこれ以上レベルが下がらない！':'はLv'+(t.lv+1)+'に下がった！'))}
 else if(effNo===31){let f=target?(target.side==='cpu'?cpu:you):(alive(cpu).length===2?cpu:you);if(!(f[0]&&f[1])||(typeof origFieldBound==='function'&&origFieldBound(f))){log('位置転換できる側がいない！（影踏み中は入れ替えできない）');currentFx=null;return}let tmp=f[0];f[0]=f[1];f[1]=tmp;[0,1].forEach(p=>{if(f[p])currentFx.hits.push({side:f===cpu?'cpu':'you',pos:p,label:'位置転換',color:'#7ee7ef'})});log('位置転換！'+(f===cpu?(onlineMode?'相手側':'CPU側'):'自分側')+'の前衛と後衛が入れ替わった！')}
 if(typeof origRecordMagic==='function')origRecordMagic('you',effNo); if(typeof cpuLearnObserve==='function')cpuLearnObserve('magic',{no:c.no});youStone-=_mcost;{let _mi=hand.indexOf(c);if(_mi>=0)hand.splice(_mi,1)}selected=null;usedMagic=true;let _mh=currentFx?currentFx.hits.slice():[];if(currentFx){currentFx.magic={name:dn(effCard),cost:_mcost};if(currentFx.hits.length||true)pushFx(currentFx);currentFx=null}if(fxQueue.length)fxBusy=true;checkWin();render();showMagicBanner('you',dn(effCard),_mcost,myName());logMagic('you','✦ '+myName()+'のマジック「'+dn(effCard)+'」！ ◆'+_mcost);glowMagicTargets('you',_mh);playFx()}
