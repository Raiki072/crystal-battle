// フィールド管理・描画
// 後衛絶対配置: ONの間、前衛・後衛の両枠を埋めるのが必須。空き枠があり、出せるモンスターが手札にある間はターン終了できない
// メニューのON/OFF設定（初期ON、端末保存）。対戦中は開始時に確定した battlePlacementRequired を使う（オンラインは部屋を作る側の設定に同期）
let placementRequired=true;try{placementRequired=localStorage.getItem('cb-placement-required')!=='0'}catch(e){}
let battlePlacementRequired=placementRequired;
function summonableCount(handArr){return (handArr||[]).filter(c=>c.type==='monster'&&c.cat!=='スーパー'&&!c.returnedThisTurn).length}
function placementBlock(field,handArr){const miss=[0,1].filter(p=>!field[p]);if(!miss.length)return null;if(summonableCount(handArr)<=0)return null;if(!battlePlacementRequired&&miss.length<2)return null;return miss}
function placementMsg(miss){if(!battlePlacementRequired)return '⚠️ モンスターが設定されていません。セットしてください（ターン終了できません）';return miss.length===2?'⚠️ 前衛・後衛の両方が空いています。両方に配置してください（ターン終了できません）':'⚠️ '+ROW[miss[0]]+'が空いています。前衛・後衛の両方に配置してください（ターン終了できません）'}
function renderPlacementToggle(){const b=$('placementBtn');if(b)b.textContent='🛡️ 後衛絶対配置 '+(placementRequired?'ON':'OFF');const r=$('placementRuleText');if(r)r.innerHTML=placementRequired?'<b>前衛・後衛の両方に配置必須（後衛絶対配置ON）</b>：どちらかでも空いていて、出せるモンスターが手札にある間はターン終了できない（空いている場所がメッセージで表示される）。出せるモンスターが手札にない場合（帰還の羽で戻ったばかりで再召喚できない場合を含む）は、そのままターン終了できる。CPU・観戦AI・ノワールも同じで、ターン終了前に空き枠を埋める。メニューの「後衛絶対配置」ボタンでOFFにすると、フィールドが空の時だけターン終了できない元のルールに戻る。':'<b>後衛絶対配置OFF</b>：前衛・後衛の片方だけでもターン終了できる。フィールドが空（前衛・後衛の両方が空いていて出せるモンスターが手札にある）時だけターン終了できない。メニューの「後衛絶対配置」ボタンでONにすると、前衛・後衛の両方に配置必須になる。'}
function render(){
 $('youStone').textContent=youStone;$('cpuStone').textContent=cpuStone;$('youLife').textContent=`ダイヤ上限 ${youMax} / 6`+(onlineMode?` ・デッキ ${youDeck.length}枚`:'');$('cpuLife').textContent=`ダイヤ上限 ${cpuMax} / 6`+(onlineMode?` ・${opponentName()}手札 ${oppHandCount}枚・デッキ ${oppDeckCount}枚`:'');
 $('cpuField').innerHTML=[1,0].map(i=>`<div class="rowlabel">${onlineMode?opponentName():spectateMode?'AI2':'CPU'} ${ROW[i]}</div>`+(cpu[i]?monsterHTML(cpu[i],i,'cpu'):`<div class="slot ${i===0?'row-front':'row-back'}" data-slot="cpu-${i}"><span class="empty">空きフィールド</span></div>`)).join('');
 $('youField').innerHTML=[0,1].map(i=>`<div class="rowlabel">${spectateMode?'AI1 ':''}${ROW[i]}</div>`+(you[i]?monsterHTML(you[i],i,'you'):`<div class="slot ${i===0?'row-front':'row-back'}" data-empty="${i}" data-slot="you-${i}"><span class="empty">＋ ${ROW[i]}に召喚</span></div>`)).join('');
 applySummonFx();
 {const _pb=(!spectateMode&&turn==='you'&&!ended)?placementBlock(you,hand):null;$('emptyFieldMsg').classList.toggle('hidden',!_pb);if(_pb)$('emptyFieldMsg').textContent=placementMsg(_pb)}
 $('hand').innerHTML=hand.map((c,i)=>`<div class="card ${c.type==='magic'?'magic':''} ${selected===i?'selected':''}" data-card="${i}"><div class="emoji"><img class="cardArt" src="${ART[c.no]}" alt=""></div><div class="name">${dn(c)}${c.bananaSealed?' 🔒封印中':''}</div><div class="desc">${c.type==='monster'?`${c.cat} · 攻 ${c.atk} / HP ${c.hp} · ${c.cat==='スーパー'?'直接召喚不可・進化のみ':'召喚◆不要'}`:`${c.no===49?((typeof origMirrorHistory==='function'&&origMirrorHistory('cpu').length)?'◆指定先と同じ（候補：'+origMirrorHistory('cpu').map(no=>dn(cardForRule(no,battleRule()))+'◆'+origMirrorCost(no)).join('／')+'）':'◆指定先と同じ（相手はまだマジック未使用）'):'◆'+c.cost} · ${c.bananaSealed?'バナナに封じられてる！このターンは使えない':c.desc}`}</div></div>`).join('')||'<div class="small">手札がありません</div>';
 const selUnit=(selected&&typeof selected==='object'&&'unit'in selected)?you[selected.unit]:null;
 $('moveArea').innerHTML=(typeof deathChoiceBlocking==='function'&&deathChoiceBlocking())?('<div class="small">'+(pendingDeathQueue[0].side==='you'?('🪆 '+pendingDeathQueue[0].srcName+'の【'+origDeathMarkLabel(pendingDeathQueue[0].kind)+'】！呪う敵をタップしてね（光っている敵。キャンセルはできないよ）'):('🪆 相手が'+pendingDeathQueue[0].srcName+'の呪う相手を選んでいるよ…'))+'</div>'):(!spectateMode&&turn==='you'&&typeof pendingSummonTrait!=='undefined'&&pendingSummonTrait)?('<div class="small">'+(pendingSummonTrait.no===52?'影を踏む敵':'呪う敵（道連れ対象）')+'をタップしてね（光っている敵）</div><button class="secondary" data-cancelsummon="1">対象を選ばずに進める</button>'):(!spectateMode&&turn==='you'&&pendingMagic&&pendingMagic.mirrorChoices)?('<div class="small">🪞 逆転の鏡：コピーするマジックを指定してね（必要◆は指定先と同じ）</div>'+pendingMagic.mirrorChoices.map(x=>'<button class="secondary" data-mirror="'+x.no+'">🪞 '+dn(cardForRule(x.no,battleRule()))+' ◆'+x.cost+'</button>').join('')+'<button class="secondary" data-cancelmagic="1">指定をキャンセル</button>'):(!spectateMode&&turn==='you'&&pendingMagic)?('<div class="small">'+dn(hand[pendingMagic.i])+'の対象をタップしてね（光っているモンスター）</div><button class="secondary" data-cancelmagic="1">対象選択をキャンセル</button>'):(!spectateMode&&turn==='you'&&selUnit)?(selUnit.attacked?'':selUnit.levels[selUnit.lv].moves.map((mv,mi)=>({mv,mi})).filter(x=>x.mv.power>0).map(({mv,mi})=>{let _b=typeof origMoveBonus==='function'?origMoveBonus(selUnit,you,selected.unit,mv,cpu):(((selUnit.powerUp?1:0)+(selUnit.oathAtk||0))-(selUnit.powerDown?1:0));let ts=moveTargets(selected.unit,mv,cpu,_b,selUnit);let dis=fxBusy||youStone<mv.cost||!ts.length;return `<button class="secondary" data-move="${mi}" ${dis?'disabled':''}>${dmn(mv.name)} 威力${Math.max(0,mv.power+_b)}${typeof origDondokoBonus==='function'&&origDondokoBonus(you,selected.unit,mv)?'🥁':''}${typeof origChargeBonus==='function'&&origChargeBonus(selUnit,mv)?'⚡充電+'+origChargeBonus(selUnit,mv):''}${typeof origGrowthBonus==='function'&&origGrowthBonus(selUnit)?'🌱成長+'+origGrowthBonus(selUnit):''}${selUnit.powerUp?'⬆':''}${typeof origMoriAuraPenalty==='function'&&origMoriAuraPenalty(cpu)?'🍄相手モリモリで技威力-1':''}${mv.cost?' ◆'+mv.cost:''}${' 【'+(mv.range||'射程なし')+'】'}${(mv.name==='自爆'||mv.name==='大爆発')?'（自分も同ダメージ）':''}${ts.length?aoeNote(selected.unit,mv,cpu,_b,undefined,selUnit):''}${ts.some(x=>x.purunReduced)?'（単体-1）':''}${selUnit.spear&&!mv.range?'🔱長槍':''}${selUnit.reattackPending?'📯再起（威力-1）':''}${!ts.length?'（'+moveZeroLabel(selected.unit,mv,cpu,_b,selUnit)+'）':''}</button>`}).join('')+(!you[1-selected.unit]?`<button class="secondary" data-relocate="1" ${fxBusy||selUnit.actionsUsed>0||selUnit.shadowBound?'disabled':''}>${ROW[1-selected.unit]}へ移動（移動後は攻撃不可）${selUnit.shadowBound?'（影踏み中のため不可）':selUnit.actionsUsed>0?'（行動済みのため不可）':''}</button>`:`<button class="secondary" data-swaprows="1" ${fxBusy||you[0].shadowBound||you[1].shadowBound||!(!you[0].attacked&&!you[1].attacked&&!(you[0].actionsUsed>0)&&!(you[1].actionsUsed>0))?'disabled':''}>前衛と後衛を入れ替え（2匹ともこのターン行動不可）${you[0].shadowBound||you[1].shadowBound?'（影踏み中のため不可）':(you[0].attacked||you[1].attacked||you[0].actionsUsed>0||you[1].actionsUsed>0)?'（行動済みのため不可）':''}</button>`)+(pendingMove!==null?'<div class="small">攻撃する相手をタップしてね</div><button class="secondary" data-cancelmove="1">対象選択をキャンセル</button>':''))+levelButtons(selUnit):'';
 if(!spectateMode&&turn==='you'&&!ended&&typeof origFlagActive==='function'&&origFlagActive(you)&&!pendingMagic&&!(typeof pendingSummonTrait!=='undefined'&&pendingSummonTrait)&&!(typeof deathChoiceBlocking==='function'&&deathChoiceBlocking())){
  const _fu=flagSwapUsedTurn.you;
  const _flagBtn=(target,label,tf)=>{const single=tf[0]&&!tf[1]?0:(!tf[0]&&tf[1]?1:-1);const act=single>=0?label+'の'+dn(tf[single])+'を'+ROW[1-single]+'へスライド':label+'の前衛・後衛を入れ替え';return '<button class="secondary" data-flagswap="'+target+'" '+(_fu||fxBusy||!origFlagSwapAvailable('you',you,cpu,target)?'disabled':'')+'>🚩'+act+(_fu?'（使用済み）':(!origFlagSwapAvailable('you',you,cpu,target)?'（モンスターがいる陣だけ）':'（行動済み状態はそのまま）'))+'</button>'};
  $('moveArea').innerHTML+='<div class="small">🚩進軍の旗（1ターンに1回・任意）</div>'+_flagBtn('me','自陣',you)+_flagBtn('foe','敵陣',cpu);
 }
 $('turnLabel').textContent=spectateMode?(turn==='you'?'👀 AI1のターン':'👀 AI2のターン'):(turn==='you'?myName()+'のターン':(onlineMode?opponentName()+'のターン':'CPUのターン'));
 const c=selected===null?null:hand[selected];
 $('summonBtn').disabled=spectateMode||fxBusy||turn!=='you'||(typeof deathChoiceBlocking==='function'&&deathChoiceBlocking())||(typeof pendingSummonTrait!=='undefined'&&!!pendingSummonTrait)||!c||c.type!=='monster'||c.cat==='スーパー'||c.returnedThisTurn||![0,1].some(p=>!you[p]&&canPlace(c,p));
 $('magicBtn').disabled=!pendingMagic&&(spectateMode||fxBusy||turn!=='you'||!c||c.type!=='magic'||(c.no===49?!(typeof origMirrorCandidates==='function'&&origMirrorCandidates(origMirrorHistory('cpu'),you,cpu,hand,youDeck,youStone).length):youStone<c.cost)||c.bananaSealed||(typeof pendingSummonTrait!=='undefined'&&!!pendingSummonTrait));$('magicBtn').textContent=pendingMagic?'対象選択をキャンセル':'マジック使用';
 $('attackBtn').disabled=spectateMode||fxBusy||turn!=='you'||(typeof pendingSummonTrait!=='undefined'&&!!pendingSummonTrait)||!selected||typeof selected!=='object'||!('unit'in selected)||!you[selected.unit]||you[selected.unit].attacked||(typeof usableMoveIndex==='function'&&usableMoveIndex(you[selected.unit],selected.unit,youStone)<0);
  $('endBtn').disabled=spectateMode||fxBusy||turn!=='you'||ended||!!pendingMagic||(typeof deathChoiceBlocking==='function'&&deathChoiceBlocking())||(typeof pendingSummonTrait!=='undefined'&&!!pendingSummonTrait);
 updateSurrenderBtn();if(typeof refreshFieldStatus==='function')refreshFieldStatus();
 if(onlineMode&&onlineStarted&&!applyingRemote&&(turn==='you'||ended)&&!(typeof deathChoiceBlocking==='function'&&deathChoiceBlocking()&&pendingDeathQueue[0].side==='cpu'))sendOnlineState();
}
function monsterHTML(m,i,side){const sel=side==='you'&&selected&&typeof selected==='object'&&selected.unit===i;const _pm=(side==='cpu'&&pendingMove!==null&&selected&&typeof selected==='object'&&you[selected.unit])?you[selected.unit].levels[you[selected.unit].lv].moves[pendingMove]:null;const tgt=(side==='cpu'&&typeof deathChoiceBlocking==='function'&&deathChoiceBlocking()&&pendingDeathQueue[0].side==='you')||(side==='cpu'&&_pm&&moveTargets(selected.unit,_pm,cpu,typeof origMoveBonus==='function'?origMoveBonus(you[selected.unit],you,selected.unit,_pm,cpu):((you[selected.unit].powerUp?1:0)-(you[selected.unit].powerDown?1:0)),you[selected.unit]).some(t=>t.pos===i))||(pendingMagic&&pendingMagic.targets.some(t=>t.side===side&&t.pos===i))||(side==='cpu'&&typeof pendingSummonTrait!=='undefined'&&!!pendingSummonTrait);const tgtAlly=!!(pendingMagic&&side==='you'&&pendingMagic.targets.some(t=>t.side===side&&t.pos===i));const idleDelay=-((Date.now()/1000)%2.6);return `<div class="slot ${i===0?'row-front':'row-back'}" data-unit="${side}-${i}" data-slot="${side}-${i}"><div class="monster ${side==='cpu'?'enemy':''}${sel?' selectedUnit':''}${tgt?' targetable':''}${tgtAlly?' targetable-ally':''}" ><div class="emoji"><img class="cardArt" style="animation-delay:${idleDelay.toFixed(2)}s" src="${ART[m.no]}" alt=""></div><div class="name">${dn(m)} Lv${m.lv+1}</div><div class="stats"><span class="atk">攻 ${m.atk}</span>　<span class="hp">HP ${m.hp}/${m.maxHp}</span>${m.shield?'　<span style="color:#7ee7ef">🛡️盾</span>':''}${m.powerDown?'　<span style="color:#b388ff">⬇弱体</span>':''}${m.powerUp?'　<span style="color:#ffb74d">⬆パワー+1</span>':''}${m.oathAtk?'　<span style="color:#ffd54d">🛡️誓い 攻+'+m.oathAtk+' HP+'+(m.oathHp||0)+'</span>':''}${m.sankai?'　<span style="color:#8de0a5">🚩散開</span>':''}${(()=>{const f=side==='you'?you:cpu,o=f[1-i];let s='';if(o&&o.no===41&&m.no!==41&&!o.sealed)s+='　<span style="color:#ffb74d">🥁応援+1</span>';if(m.no===42&&!m.sealed&&!m.traitless)s+='　<span style="color:#7ee7ef">🚩進軍の旗'+((typeof flagSwapUsedTurn!=='undefined'&&flagSwapUsedTurn[side])?'（使用済み）':'（入れ替え・スライド可）')+'</span>';if(m.no===44&&!m.sealed&&!m.traitless)s+='　<span style="color:#7ee7ef">🛡️単体-1</span>';if(m.fanfare)s+='　<span style="color:#ffb74d">🎺応援+1</span>';if(m.spear)s+='　<span style="color:#ffd54d">🔱長槍</span>';if(m.bunshin)s+='　<span style="color:#b388ff">🥷影分身</span>';if(m.reattackPending)s+='　<span style="color:#ffb74d">📯再起（もう1回・威力-1）</span>';if(m.sealed)s+='　<span style="color:#b388ff">🔒封印中</span>';if(m.shadowBound)s+='　<span style="color:#b388ff">🌑影踏み</span>';if(m.no===53&&(m.charge||0)>0)s+='　<span style="color:#ffd54d">⚡充電'+m.charge+'</span>';if(m.no===56&&(m.growth||0)>0)s+='　<span style="color:#8de0a5">🌱成長+'+m.growth+'</span>';if(m.no===56&&(m.moriAura||m.moriWeak)&&!m.sealed&&!m.traitless)s+='　<span style="color:#8de0a5">🍄偶数ターン：相手技威力-1</span>';{const foeF2=side==='you'?cpu:you;if(typeof origMoriAuraPenalty==='function'&&origMoriAuraPenalty(foeF2))s+='　<span style="color:#b388ff">⬇弱体（モリモリ）</span>'}if(m.deathMarks&&m.deathMarks.length)m.deathMarks.forEach(mk=>{s+='　<span style="color:#ff8a80">'+(mk.kind==='death'?'☠️即死の呪い':'💀瀕死の呪い')+'</span>'});{const foeF=side==='you'?cpu:you;if(foeF.some(w=>w&&w.no===54&&!w.sealed&&!w.traitless&&w.curseUid&&w.curseUid===m.uid))s+='　<span style="color:#ff8a80">💀道連れ</span>'}return s})()}</div></div></div>`}
function pushForward(field,label){if(!field[0]&&field[1]){field[0]=field[1];field[1]=null;log(label+dn(field[0])+'が後衛から前衛に押し出された！');return true}return false}

// ===== 場のモンスタータップでステータス表示 =====
let fieldStatusTarget=null; // {side,pos,uid}
function fieldStatusHtml(side,pos){
  const field=side==='you'?you:cpu,m=field[pos];
  if(!m)return '';
  const foeField=side==='you'?cpu:you,partner=field[1-pos];
  const sideLabel=spectateMode?(side==='you'?'AI1':'AI2'):onlineMode?(side==='you'?myName():opponentName()):(side==='you'?myName():'CPU');
  const moves=m.levels[m.lv].moves.map(mv=>{
    const b=typeof origMoveBonus==='function'?origMoveBonus(m,field,pos,mv,foeField):0;
    return '<li>'+dmn(mv.name)+' 威力'+Math.max(0,mv.power+b)+(mv.cost?' ◆'+mv.cost:'')+(mv.range?' 【'+mv.range+'】':' 【射程なし】')+'</li>';
  }).join('');
  const st=[];
  if(m.shield)st.push('🛡️盾（ダメージ-'+(m.shieldPower!==undefined?m.shieldPower:1)+'）');
  if(m.sankai)st.push('🚩散開（全体攻撃ダメージ-'+(m.sankaiPower!==undefined?m.sankaiPower:1)+'）');
  if(m.powerDown)st.push('⬇弱体（技威力-1）');
  if(m.powerUp)st.push('⬆パワーアップ（次の攻撃+1）');
  if(m.oathAtk)st.push('🛡️聖盾の誓い（攻+'+m.oathAtk+'・HP+'+(m.oathHp||0)+'）');
  if(m.fanfare)st.push('🎺応援ファンファーレ（物理アタック+1）');
  if(m.spear)st.push('🔱長槍の加護（このターン、近接技が後衛→敵前衛／前衛→敵後衛のみにも届く）');
  if(m.bunshin)st.push('🥷影分身（次の自分のターン開始まで、受けるダメージ攻撃・マジックを1回無効化。全体攻撃も含む）');
  if(m.reattackPending)st.push('📯再起の号令（もう1回攻撃できる。2回目は威力-1）');
  if(partner&&partner.no===41&&m.no!==41&&!partner.sealed&&!partner.traitless)st.push('🥁太鼓の応援（攻撃技+1）');
  if(m.no===42&&!m.sealed&&!m.traitless)st.push('🚩進軍の旗（自分のターンに1回、自陣または敵陣の前衛・後衛を入れ替え可。片方だけの陣は逆側へスライド移動'+((typeof flagSwapUsedTurn!=='undefined'&&flagSwapUsedTurn[side])?'。このターンは使用済み':'')+'）');
  if(m.no===44&&!m.sealed&&!m.traitless)st.push('🛡️単体軽減（前衛からの物理アタック-1）');
  if(m.no===62)st.push(m.phoenixRevived?'🔥不死鳥（復活は使用済み）':'🔥不死鳥（倒れた時1回だけHP3で復活）');
  if(m.sealed)st.push('🔒封印中（特性無効）');
  if(m.traitless)st.push('特性なし（ぽよまる化）');
  if(m.shadowBound)st.push('🌑影踏み（移動・入れ替え不可）');
  if(m.no===53&&(m.charge||0)>0)st.push('⚡充電'+m.charge);
  if(m.no===56&&(m.growth||0)>0)st.push('🌱成長+'+m.growth);
  if(m.no===56&&m.moriAge)st.push('🍄召喚後'+m.moriAge+'ターン目'+((m.moriAura||m.moriWeak)&&!m.sealed&&!m.traitless?'（偶数ターン：相手モンスター全員の技威力-1中）':''));
  if(typeof origMoriAuraPenalty==='function'&&origMoriAuraPenalty(foeField))st.push('⬇弱体（相手モリモリの偶数ターン効果で技威力-1）');
  if(foeField.some(w=>w&&w.no===54&&!w.sealed&&!w.traitless&&w.curseUid&&w.curseUid===m.uid))st.push('💀道連れの呪い（ワラシベが倒れたらHP3分の1）');
  if(m.no===54&&m.curseUid&&!m.sealed&&!m.traitless){const t=foeField.find(e=>e&&e.uid===m.curseUid);if(t)st.push('💀道連れ対象：'+dn(t))}
  if(m.deathMarks&&m.deathMarks.length)m.deathMarks.forEach(mk=>st.push((mk.kind==='death'?'☠️即死の呪い':'💀瀕死の呪い')+'（'+mk.src+'：次に行動を終えた直後に'+(mk.kind==='death'?'即死する':'HPが1になる')+'）'));
  if(m.attacked)st.push('行動済み');
  if(m.canLevel||m.canSuper)st.push('⬆レベルアップ権利あり（最大'+(m.levelCredits||0)+'段階）');
  return '<div style="display:flex;gap:12px;align-items:center"><img src="'+ART[m.no]+'" alt="" style="width:84px;height:84px;object-fit:contain"><div><h3 style="margin:0">'+(m.emoji?m.emoji+' ':'')+'No.'+String(m.no).padStart(3,'0')+' '+dn(m)+' Lv'+(m.lv+1)+'</h3>'
    +'<div class="small">'+sideLabel+'の'+ROW[pos]+'／'+m.cat+'／レアリティ'+m.rarity+'</div>'
    +'<div><span class="atk">攻 '+m.atk+'</span>　<span class="hp">HP '+m.hp+'/'+m.maxHp+'</span></div></div></div>'
    +'<div style="border:1px solid #ffd54d;border-radius:10px;padding:8px 12px;margin:10px 0"><b>技・射程</b><ul style="margin:6px 0;padding-left:20px">'+moves+'</ul></div>'
    +(m.trait?'<p><b>特性：</b>'+m.trait+'</p>':'')
    +(st.length?'<p><b>現在の状態：</b><br>'+st.join('<br>')+'</p>':'<p class="small">現在の状態：なし</p>');
}
function openFieldStatus(side,pos){
  const field=side==='you'?you:cpu,m=field[pos];
  const ov=$('fieldStatusOverlay');
  if(!m||!ov)return;
  fieldStatusTarget={side:side,pos:pos,uid:m.uid};
  $('fieldStatusBody').innerHTML=fieldStatusHtml(side,pos);
  ov.classList.remove('hidden');
  const _fb=$('fieldStatusBox');if(_fb)_fb.scrollTop=0;
}
function closeFieldStatus(){
  fieldStatusTarget=null;
  const ov=$('fieldStatusOverlay');
  if(ov)ov.classList.add('hidden');
}
function refreshFieldStatus(){
  if(!fieldStatusTarget)return;
  const field=fieldStatusTarget.side==='you'?you:cpu,m=field[fieldStatusTarget.pos];
  if(!m||m.uid!==fieldStatusTarget.uid){closeFieldStatus();return}
  const body=$('fieldStatusBody');
  if(body)body.innerHTML=fieldStatusHtml(fieldStatusTarget.side,fieldStatusTarget.pos);
}
