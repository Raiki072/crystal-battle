// カード図鑑
let dexFilter='全部';let dexSelected=1;let dexRule='current';let dexPopupOpen=false;
function dexRender(){
 if(!cardForRule(dexSelected,dexRule))dexSelected=1;const _dt=document.getElementById('dexTitle');if(_dt)_dt.textContent='カード図鑑（'+cardRuleName(dexRule)+' 全'+cardsForRule(dexRule).length+'枚）';
 const cats=['全部','前衛','後衛','スーパー','マジック'];
 document.getElementById('dexFilters').innerHTML='<div style="flex:1 1 100%;display:grid;grid-template-columns:1fr 1fr;gap:8px"><div class="small" style="grid-column:1/-1;font-weight:700">能力表示（ルール分け）</div>'+['current','new'].map(r=>`<button class="secondary" data-dexrule="${r}" aria-pressed="${dexRule===r}" style="padding:11px 6px;${dexRule===r?'background:linear-gradient(#ffd94d,#f5b301);color:#3a2a00;outline:2px solid #ffd54d':'background:#223a63;color:#cfe0f5;box-shadow:0 3px 0 #17283d'}">${r==='new'?'スピードバトル（DS本家）':'オリジナル'}</button>`).join('')+'</div>'+cats.map(c=>`<button class="secondary" data-dexf="${c}" style="${dexFilter===c?'outline:2px solid #ffd54d':''}">${c}</button>`).join('');
 document.querySelectorAll('[data-dexrule]').forEach(b=>b.onclick=()=>{dexRule=b.dataset.dexrule;dexRender();dexShow(dexSelected,dexPopupOpen)});
 const q=document.getElementById('dexSearch').value.trim();
 const list=cardsForRule(dexRule).filter(c=>(dexFilter==='全部'||c.cat===dexFilter)&&(!q||dn(c).includes(q)||c.name.includes(q)||(c.motif&&c.motif.includes(q))));
 const _sel=cardForRule(dexSelected,dexRule);const _selHidden=_sel&&!list.some(c=>c.no===dexSelected)?`<div style="grid-column:1/-1"><span class="dexSelectedBadge">✓ 選択中</span> No.${String(_sel.no).padStart(3,'0')} ${dn(_sel)}（絞り込みで一覧に表示されていません）</div>`:'';
 document.getElementById('dexGrid').innerHTML=_selHidden+(list.map(c=>`<button class="secondary${dexSelected===c.no?' dexSelected':''}" data-dex="${c.no}" aria-pressed="${dexSelected===c.no}" style="text-align:left;padding:10px">${dexSelected===c.no?'<div><span class="dexSelectedBadge">✓ 選択中</span></div>':''}<div><img class="cardArt" style="width:64px;height:64px" src="${ART[c.no]}" alt=""></div><div>No.${String(c.no).padStart(3,'0')} ${dn(c)}</div><div class="small">${c.motif?'モチーフ：'+c.motif:(c.original?'オリジナルカード（オリジナルモードのみ）':'モチーフ：'+c.name)}</div><div class="small">${c.cat} R${c.rarity}${c.type==='monster'?' HP'+c.hp:''}</div><div class="small" style="color:#ffd54d">${c.type==='magic'?(typeof origMagicCostLabel==='function'?origMagicCostLabel(c):'◆'+c.cost):c.levels[0].moves.map(m=>dmn(m.name)+' 威力'+m.power+(m.cost?' ◆'+m.cost:'')+(m.range?' 【'+m.range+'】':' 【射程なし】')).join('／')}</div></button>`).join('')||'<div>該当なし</div>');
}
function dexEvoHtml(c){
 const supName=BASE2SUPER[c.name];
 const baseName=Object.keys(BASE2SUPER).find(k=>BASE2SUPER[k]===c.name);
 if(!supName&&!baseName)return '';
 const base=baseName?cardByNameForRule(baseName,dexRule):c;
 const sup=supName?cardByNameForRule(supName,dexRule):c;
 if(!base||!sup)return '';
 const cell=(x,rel)=>`<button class="secondary" data-dexevo="${x.no}" style="flex:1 1 0;min-width:0;text-align:center;padding:8px 4px;${x.no===c.no?'outline:3px solid #ffd54d;outline-offset:-3px;background:#6b5518;color:#fff':''}"><div class="small" style="font-weight:700">${rel}${x.no===c.no?'（このカード）':''}</div><img class="cardArt" style="width:56px;height:56px" src="${ART[x.no]}" alt=""><div>No.${String(x.no).padStart(3,'0')} ${dn(x)}</div></button>`;
 return `<div style="margin-top:10px"><b>🌟 進化関係</b><div style="display:flex;align-items:stretch;gap:6px;margin-top:6px">${cell(base,'進化元')}<div style="align-self:center;font-size:20px">➡</div>${cell(sup,'進化先')}</div><div class="small">進化元で敵を倒したターンに進化先へ進化（Lv2からは◆1、Lv1でもLv2以上の敵を倒せば◆2で一気。タップでそのカードの詳細へ）</div></div>`;
}
let simNo=1;let simRule='current';let simPos=0;let simLv=0;let simDummyPos=0;let simSankai=false;let simMori=false;let simSpear=false;let simBunshin=false;let simDummyKind='aoe';let simDummyPower=2;
let simSettingsOpen=false;let simHelpText='';
let simAllyNo=0;let simAllyLv=0;let simEnemyNo=[0,0];let simEnemyLv=[0,0]; // 配置: -1=なし 0=ダミー(HP99) それ以外=カードNo（味方配置は選択キャラの反対側、敵は前衛・後衛別々）
const SIM_DUMMY_KINDS=[{kind:'aoe',label:'全体攻撃',range:'全体(減衰なし)'},{kind:'decay',label:'減衰全体',range:'全体(減衰あり)'},{kind:'front',label:'前衛のみ（全体）',range:'全体(減衰なし)',onlyPos:0},{kind:'back',label:'後衛のみ（全体）',range:'全体(減衰なし)',onlyPos:1},{kind:'single',label:'単体',range:'1つ飛び'}];function simDummyMove(){const k=SIM_DUMMY_KINDS.find(x=>x.kind===simDummyKind)||SIM_DUMMY_KINDS[0];return{label:'ダミー'+k.label+simDummyPower,name:'ダミー'+k.label,power:simDummyPower,cost:0,range:k.range,onlyPos:k.onlyPos}}
const SIM_DUMMY_MOVES=[1,2,3,6].map(p=>({label:'ダミー全体攻撃'+p,name:'ダミー全体攻撃',power:p,cost:0,range:'全体(減衰なし)'})).concat([{label:'ダミー減衰全体2',name:'ダミー減衰全体',power:2,cost:0,range:'全体(減衰あり)'},{label:'ダミー単体2',name:'ダミー単体',power:2,cost:0,range:'1つ飛び'}]);
function simPlaceCard(no){const c=no>0?cardForRule(no,simRule):null;return c&&c.type==='monster'?c:null}
function simPlaceLv(no,lv){const c=simPlaceCard(no);return c?Math.max(0,Math.min(lv||0,c.levels.length-1)):0}
function simOrigOn(){return simRule==='current'}
function simPlaceUnit(no,lv,sankai){if(no<0)return null;const c=simPlaceCard(no);const sk=!!(sankai&&simOrigOn());if(!c)return{no:0,hp:99,sankai:sk};return{no:c.no,lv:simPlaceLv(no,lv),hp:c.levels[simPlaceLv(no,lv)].hp,sankai:sk,sankaiPower:(cardForRule(35,simRule)||{}).effectPower,traitPower:c.traitPower,moriAura:!!(simOrigOn()&&simMori&&c.no===56)}}
function simYourField(){const c=simCard();const f=[null,null];const _sp=(cardForRule(35,simRule)||{}).effectPower;const _on=simOrigOn();f[simPos]=c.type==='magic'?{no:0,hp:99,sankai:_on&&simSankai,sankaiPower:_sp,bunshin:_on&&simBunshin}:{no:c.no,lv:simLv,hp:c.levels[simLv].hp,sankai:_on&&simSankai,sankaiPower:_sp,traitPower:c.traitPower,moriAura:!!(_on&&simMori&&c.no===56),spear:_on&&simSpear,bunshin:_on&&simBunshin};const ally=simPlaceUnit(simAllyNo,simAllyLv,simSankai);if(ally)f[1-simPos]=ally;return f}
function simDummyField(){return[simPlaceUnit(simEnemyNo[0],simEnemyLv[0],false),simPlaceUnit(simEnemyNo[1],simEnemyLv[1],false)]}
function simRawMovePower(apos,m,pos){if(m.onlyPos!==undefined&&pos!==m.onlyPos)return null;switch(m.range){case '1つ飛び':return pos===(apos===0?1:0)?m.power:null;case '2つ飛び':return apos===1&&pos===1?m.power:null;case '全体(減衰なし)':case 'どこでも':return m.power;case '全体(減衰あり)':case '減るまっすぐ':return m.power-(pos===1?1:0)-(apos===1?1:0);default:return apos===0&&pos===0?m.power:null}}
function simRawPower(apos,m,pos){return simRawMovePower(apos,m,pos)}
function simCell(apos,m,field,pos,atkField){if(!field[pos])return'不在';let raw=simRawMovePower(apos,m,pos);const _atk=atkField?atkField[apos]:null;if(raw===null&&_atk&&_atk.spear&&!m.range&&m.name!=='自爆'&&m.name!=='大爆発'&&pos===(apos===1?0:(field[0]?0:1)))raw=m.power;const _b=atkField&&typeof origMoveBonus==='function'?origMoveBonus(_atk||{no:0},atkField,apos,m,field):0;if(raw===null||raw+_b<=0)return(m.onlyPos!==undefined&&pos!==m.onlyPos)?'対象外':'届かない';const ts=moveTargets(apos,m,field,_b,_atk);const t=ts.find(x=>x.pos===pos);if(!t){const barion=field[0]&&field[0].no===36;return(barion&&pos===1&&typeof origIsAoE==='function'&&origIsAoE(m))?'対象外':'軽減で0'}if(t.bunshinBlocked)return'影分身で無効';const eff=t.power+_b;return eff<raw?eff+'（'+raw+'→'+eff+'軽減）':String(eff)}
function simReflect(apos,m,field,bonus){if(apos!==0||m.name==='自爆'||m.name==='大爆発'||m.power<=0)return 0;bonus=bonus||0;let n=0;moveTargets(apos,m,field,bonus).filter(x=>m.onlyPos===undefined||x.pos===m.onlyPos).forEach(x=>{const u=field[x.pos];const eff=x.bunshinBlocked?0:Math.max(0,x.power+bonus);if(x.pos===0&&!x.bunshinBlocked&&u&&u.no===34&&eff>0&&u.hp>eff){const r=((u.lv||0)+1)*(u.traitPower!==undefined?u.traitPower:1);n=isSelectRange(m.range)?Math.max(n,r):n+r}});return n} // 単体選択技は選んだ1体からだけ反響するので合算せず最大値。全体攻撃は合算
function simDummyResult(m){const field=simYourField();const _df=simDummyField();const _db=typeof origMoveBonus==='function'?origMoveBonus(_df[simDummyPos]||{no:0},_df,simDummyPos,m,field):0;const ts=moveTargets(simDummyPos,m,field,_db,_df[simDummyPos]).filter(x=>m.onlyPos===undefined||x.pos===m.onlyPos);const cells=[0,1].map(pos=>({pos:pos,text:simCell(simDummyPos,m,field,pos,_df)}));return{field:field,ts:ts,cells:cells,reflect:simReflect(simDummyPos,m,field)}}
// 両列とも「選択キャラがその列・味方配置が反対側」前提で計算する（ドンドコ自身には+1せず、相方には+1）。
function simAtkField(apos){const base=simYourField();const f=[null,null];f[apos]=base[simPos];f[1-apos]=base[1-simPos];return f}
function simBonus(apos,m){const f=simAtkField(apos);const u=f[apos]||{no:simCard().no};return typeof origMoveBonus==='function'?origMoveBonus(u,f,apos,m,simDummyField()):0}
function simDamage(apos,m,pos){const _b=simBonus(apos,m);const _f=simAtkField(apos);const t=moveTargets(apos,m,simDummyField(),_b,_f[apos]).find(x=>x.pos===pos);return t?(t.bunshinBlocked?0:t.power+_b):null}
function simCard(){return cardForRule(simNo,simRule)||cardForRule(cardDefs[0].no,simRule)}
function simRender(){
const c=simCard();simNo=c.no;let simMagicEff='';let simTableNote='';let simDummyNoteText='';
if(c.type!=='magic')simLv=Math.min(simLv,c.levels.length-1);
const picker=document.getElementById('simPicker');const _simScroll=picker.scrollLeft;
picker.innerHTML=cardsForRule(simRule).map(x=>`<button class="secondary" data-simcard="${x.no}" aria-pressed="${x.no===simNo}" title="${dn(x)}" style="flex:0 0 auto;padding:4px;${x.no===simNo?'outline:3px solid #ffd54d;outline-offset:-3px;background:#6b5518':''}"><img class="cardArt" style="width:40px;height:40px" src="${ART[x.no]}" alt=""><div class="small" style="max-width:56px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">${dn(x)}</div></button>`).join('');picker.scrollLeft=_simScroll;
picker.querySelectorAll('[data-simcard]').forEach(b=>b.onclick=()=>{simNo=+b.dataset.simcard;simLv=0;simRender()});
const btn=(attr,val,label,active)=>`<button class="secondary" data-${attr}="${val}" aria-pressed="${active}" style="padding:4px 8px;font-size:12.5px;${active?'outline:3px solid #ffd54d;outline-offset:-3px;background:#6b5518;color:#fff':''}">${label}</button>`;
const origOn=simRule==='current'&&typeof origAdjustTargets==='function'&&(typeof ORIGINAL_CARDS_ENABLED==='undefined'||ORIGINAL_CARDS_ENABLED); // 散開の合図はオリジナルカードなのでスピードでは出さない
 let ctl='<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0"><span class="small">能力表示</span>'+btn('simrule','current','オリジナル',simRule==='current')+btn('simrule','new','スピードバトル',simRule==='new')+(cardRuleDiffers(c.no)?'<span class="small">※このカードはルールで能力が違う</span>':'')+'</div>'
 +`<div style="display:flex;align-items:center;gap:8px;font-weight:900;margin:6px 0"><span>No.${String(c.no).padStart(3,'0')} ${dn(c)} <span class="small">${c.cat}${c.type==='magic'?' '+(typeof origMagicCostLabel==='function'?origMagicCostLabel(c):'◆'+c.cost):''}（${cardRuleName(simRule)}）</span></span><button type="button" class="secondary simHelpBtn" data-simhelp="1" aria-label="技シミュレートの説明" title="説明">？</button></div>`;
if(c.type!=='magic')ctl+='<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0"><span class="small">攻撃側</span>'+btn('simpos',0,'前衛から',simPos===0)+btn('simpos',1,'後衛から',simPos===1)+'<span class="small">レベル</span>'+c.levels.map((l,i)=>btn('simlv',i,'Lv'+(i+1),simLv===i)).join('')+'</div>';
const placeOpts=(sel)=>'<option value="-1"'+(sel===-1?' selected':'')+'>なし</option><option value="0"'+(sel===0?' selected':'')+'>ダミー（HP99）</option>'+cardsForRule(simRule).filter(x=>x.type==='monster').map(x=>'<option value="'+x.no+'"'+(x.no===sel?' selected':'')+'>No.'+String(x.no).padStart(3,'0')+' '+dn(x)+'（'+x.cat+'）</option>').join('');
const placeLvOpts=(no,lv)=>{const pc=simPlaceCard(no);const n=pc?pc.levels.length:1;return Array.from({length:n},(_,i)=>'<option value="'+i+'"'+(i===simPlaceLv(no,lv)?' selected':'')+'>Lv'+(i+1)+'</option>').join('')};
const placeRow=(label,id,no,lv)=>'<div style="display:flex;gap:6px;align-items:center;margin:4px 0"><span class="small" style="flex:0 0 64px">'+label+'</span><select id="'+id+'" aria-label="'+label+'に配置するキャラ" style="flex:1 1 auto;min-width:0;padding:5px;border-radius:10px;background:#1b1f3a;color:#fff;border:1px solid #555;font-size:14px">'+placeOpts(no)+'</select><select id="'+id+'Lv" aria-label="'+label+'のレベル" style="flex:0 0 72px;padding:5px;border-radius:10px;background:#1b1f3a;color:#fff;border:1px solid #555;font-size:14px"'+(simPlaceCard(no)?'':' disabled')+'>'+placeLvOpts(no,lv)+'</select></div>';
const _act=[];if(simAllyNo!==0)_act.push('味方配置');if(simEnemyNo[0]!==0||simEnemyNo[1]!==0)_act.push('敵配置');if(simDummyPos===1)_act.push('ダミー後衛から');if(origOn&&simSankai)_act.push('散開ON');if(origOn&&simMori)_act.push('モリモリ偶数ON');if(origOn&&simSpear)_act.push('長槍ON');if(origOn&&simBunshin)_act.push('影分身ON');
ctl+='<div style="margin:6px 0 2px"><button type="button" class="secondary" data-simsettings="1" aria-expanded="'+simSettingsOpen+'" style="width:100%;padding:6px 10px;font-size:13px">'+(simSettingsOpen?'▲ 配置・設定を隠す':'▼ 配置・設定を表示（味方配置・敵配置・トグル）')+(_act.length?'　⚠有効中：'+_act.join('・'):'')+'</button></div><div id="simSettingsBlock"'+(simSettingsOpen?'':' style="display:none"')+'>';
ctl+=placeRow('味方配置','simAllySel',simAllyNo,simAllyLv);
ctl+=placeRow('敵前衛','simEnemy0Sel',simEnemyNo[0],simEnemyLv[0]);
ctl+=placeRow('敵後衛','simEnemy1Sel',simEnemyNo[1],simEnemyLv[1]);
ctl+='<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:4px 0"><span class="small">ダミー攻撃側</span>'+btn('simdummypos',0,'前衛から',simDummyPos===0)+btn('simdummypos',1,'後衛から',simDummyPos===1)+(origOn?'<span class="small">散開の合図</span>'+btn('simsankai',1,'ON',simSankai)+btn('simsankai',0,'OFF',!simSankai)+'<span class="small">モリモリ偶数ターン</span>'+btn('simmori',1,'ON',simMori)+btn('simmori',0,'OFF',!simMori)+'<span class="small">長槍の加護</span>'+btn('simspear',1,'ON',simSpear)+btn('simspear',0,'OFF',!simSpear)+'<span class="small">影分身（自分側）</span>'+btn('simbunshin',1,'ON',simBunshin)+btn('simbunshin',0,'OFF',!simBunshin):'')+'</div></div>';
document.getElementById('simControls').innerHTML=ctl;
 document.querySelectorAll('#simControls [data-simsettings]').forEach(b=>b.onclick=()=>{simSettingsOpen=!simSettingsOpen;simRender()});
 document.querySelectorAll('#simControls [data-simhelp]').forEach(b=>b.onclick=()=>{if(window.openMenuHelp)window.openMenuHelp('🎯 技シミュレートの説明',simHelpText,b)});
 document.querySelectorAll('#simControls [data-simrule]').forEach(b=>b.onclick=()=>{simRule=b.dataset.simrule;simRender()});
 document.querySelectorAll('#simControls [data-simpos]').forEach(b=>b.onclick=()=>{simPos=+b.dataset.simpos;simRender()});
document.querySelectorAll('#simControls [data-simlv]').forEach(b=>b.onclick=()=>{simLv=+b.dataset.simlv;simRender()});
document.querySelectorAll('#simControls [data-simdummypos]').forEach(b=>b.onclick=()=>{simDummyPos=+b.dataset.simdummypos;simRender()});
const bindPlace=(id,setNo,setLv)=>{const s=document.getElementById(id);if(s)s.onchange=e=>{setNo(+e.target.value);simRender()};const l=document.getElementById(id+'Lv');if(l)l.onchange=e=>{setLv(+e.target.value);simRender()}};
bindPlace('simAllySel',v=>{simAllyNo=v;simAllyLv=0},v=>{simAllyLv=v});
bindPlace('simEnemy0Sel',v=>{simEnemyNo[0]=v;simEnemyLv[0]=0},v=>{simEnemyLv[0]=v});
bindPlace('simEnemy1Sel',v=>{simEnemyNo[1]=v;simEnemyLv[1]=0},v=>{simEnemyLv[1]=v});
document.querySelectorAll('#simControls [data-simsankai]').forEach(b=>b.onclick=()=>{simSankai=b.dataset.simsankai==='1';simRender()});document.querySelectorAll('#simControls [data-simmori]').forEach(b=>b.onclick=()=>{simMori=b.dataset.simmori==='1';simRender()});
document.querySelectorAll('#simControls [data-simspear]').forEach(b=>b.onclick=()=>{simSpear=b.dataset.simspear==='1';simRender()});document.querySelectorAll('#simControls [data-simbunshin]').forEach(b=>b.onclick=()=>{simBunshin=b.dataset.simbunshin==='1';simRender()});
const dummy=(pos)=>{const unit=simDummyField()[pos];const pc=simPlaceCard(simEnemyNo[pos]);const plv=simPlaceLv(simEnemyNo[pos],simEnemyLv[pos]);return `<div class="rowlabel">敵 ${ROW[pos]}</div>`+(unit?`<div class="slot ${pos===0?'row-front':'row-back'}"><div class="monster enemy" id="simTgt${pos}"><div class="emoji">${pc?`<img class="cardArt" src="${ART[pc.no]}" alt="">`:'<span style="display:block;width:64px;height:64px;font-size:48px;line-height:64px;text-align:center">🎯</span>'}</div><div class="name">${pc?dn(pc)+' Lv'+(plv+1):'ダミー'+ROW[pos]}</div><div class="stats">${pc?`<span class="atk">攻 ${pc.levels[plv].atk}</span>　<span class="hp">HP ${pc.levels[plv].hp}/${pc.levels[plv].hp}</span>`:'<span class="hp">HP 99/99</span>'}</div>${pc&&pc.trait?'<div class="small">特性あり</div>':''}</div></div>`:`<div class="slot ${pos===0?'row-front':'row-back'}"><span class="empty">空きフィールド</span></div>`)};
document.getElementById('simDummyField').innerHTML=[1,0].map(dummy).join('');
const atkHp=c.type==='magic'?'':`HP ${c.levels[simLv].hp}/${c.levels[simLv].hp}`;
const allyCard=simPlaceCard(simAllyNo);const allyLv=simPlaceLv(simAllyNo,simAllyLv);const allyUnit=simPlaceUnit(simAllyNo,simAllyLv,simSankai);
document.getElementById('simYourField').innerHTML=[0,1].map(pos=>`<div class="rowlabel">${ROW[pos]}</div>`+(pos===simPos?`<div class="slot ${pos===0?'row-front':'row-back'}"><div class="monster selectedUnit" id="simAtk"><div class="emoji"><img class="cardArt" src="${ART[c.no]}" alt=""></div><div class="name">${dn(c)}${c.type==='magic'?'':' Lv'+(simLv+1)}</div><div class="stats">${c.type==='magic'?'マジック '+(typeof origMagicCostLabel==='function'?origMagicCostLabel(c):'◆'+c.cost):`<span class="atk">攻 ${c.levels[simLv].atk}</span>　<span class="hp">${atkHp}</span>`}</div></div></div>`:(allyUnit?`<div class="slot ${pos===0?'row-front':'row-back'}"><div class="monster" id="simAlly${pos}"><div class="emoji">${allyCard?`<img class="cardArt" src="${ART[allyCard.no]}" alt="">`:'<span style="display:block;width:64px;height:64px;font-size:48px;line-height:64px;text-align:center">🛡️</span>'}</div><div class="name">${allyCard?dn(allyCard)+' Lv'+(allyLv+1):'味方ダミー'}</div><div class="stats">${allyCard?`<span class="atk">攻 ${allyCard.levels[allyLv].atk}</span>　<span class="hp">HP ${allyCard.levels[allyLv].hp}/${allyCard.levels[allyLv].hp}</span>`:'<span class="hp">HP 99/99</span>'}</div>${allyCard&&allyCard.trait?'<div class="small">特性あり</div>':''}</div></div>`:`<div class="slot ${pos===0?'row-front':'row-back'}"><span class="empty">空きフィールド</span></div>`))).join('');
const movesBox=document.getElementById('simMoves');const tableBox=document.getElementById('simTable');
if(c.type==='magic'){
const dmg=(c.no===26||c.no===32)?(c.effectPower!==undefined?c.effectPower:(c.no===26?1:3)):null;
const _ep=c.effectPower!==undefined?c.effectPower:1;const eff=(c.no===26||c.no===32)?'敵1体（前衛・後衛どちらでも選択可）に'+dmg+'ダメージ':c.no===24?'味方1体をHP+'+_ep+'回復':c.no===25?'味方1体に盾（受けるダメージ-'+_ep+'）':c.no===30?'味方全員に盾（受けるダメージ-'+_ep+'）':c.no===27?'敵1体のパワー-1（1ターン）':c.no===28?'味方1体のレベル±1':c.no===29?'敵1体をレベルダウン':c.no===31?'前衛と後衛を入れ替え（どちらかの側）':c.no===35?'味方全員が全体攻撃【全体(減衰あり)】【全体(減衰なし)】で受けるダメージ-'+_ep+'（次の自分のターン開始まで）':c.no===39?'盾騎士バルド専用。味方のバルド全員が攻+2・HP+2（バトル終了まで、後から召喚したバルドにも有効）。バルドが入っていないデッキには入れられない':c.no===45?'このターン中、味方全員の物理アタック（◆0・単体技）威力+1（後から召喚した味方にも有効）':c.no===47?'味方1体を手札に戻す（このターンは再召喚不可、スーパー対象外）':c.no===48?'敵1体の特性を次の自分のターン開始まで無効化':c.no===49?'相手がこの対戦で使ったマジックの中から1枚を指定してコピー発動（対象選び直し可、必要◆は指定先と同じ、鏡自体は指定不可）':c.no===50?'味方2体の現在HPを合計そのままで均等化':c.no===59?'このターン中、味方全員の射程なし（近接）技が後衛から敵前衛に届き、前衛からは敵が後衛だけでも届く（敵後衛の直接狙撃は不可、自爆系・射程のある技には効果なし）':c.no===60?'攻撃済みの味方1体がもう1回攻撃できる（2回目は威力-1、最低0。追加は1回だけ）':c.no===61?'味方1体に分身を付け、次の自分のターン開始まで、その味方が受けるダメージ攻撃・マジックを1回無効化（全体攻撃も含む全ての攻撃。相方へのダメージは通常どおり）':'';
movesBox.innerHTML=`<button class="secondary" data-simmagic="1">▶ ${dn(c)} ${typeof origMagicCostLabel==='function'?origMagicCostLabel(c):'◆'+c.cost}</button>`;
tableBox.innerHTML=dmg!==null?`<p class="small" style="margin:8px 0 0">敵1体（前衛・後衛どちらでも選択可）に <b style="font-size:18px;color:#ffd54d">${dmg}</b> ダメージ</p>`:'';simMagicEff=eff;
}else{
const moves=c.levels[simLv].moves;
movesBox.innerHTML=moves.map((m,mi)=>{
const df=simCell(simPos,m,simDummyField(),0,simAtkField(simPos)),db=simCell(simPos,m,simDummyField(),1,simAtkField(simPos));
const refl=simReflect(simPos,m,simDummyField(),simBonus(simPos,m));
return `<button class="secondary" data-simmove="${mi}" style="text-align:left">▶ ${dmn(m.name)} 威力${m.power}${m.cost?' ◆'+m.cost:''}${' 【'+(m.range||'射程なし')+'】'}<br><span class="small">${ROW[simPos]}から → 敵前衛 ${df} ／ 敵後衛 ${db}${refl?' ／ 反響で自分に'+(isSelectRange(m.range)?'最大':'')+refl:''}</span></button>`;
}).join('');
const cell=(apos,m,pos)=>{const txt=simCell(apos,m,simDummyField(),pos,simAtkField(apos));return `<td style="padding:6px 4px;text-align:center;${apos===simPos?'background:#3a2f10;':''}">${/^\d/.test(txt)?'<b style="font-size:15px;color:#ffd54d">'+txt+'</b>':'<span class="small">'+txt+'</span>'}</td>`};
tableBox.innerHTML='<div style="overflow-x:auto"><table style="width:100%;min-width:300px;border-collapse:collapse;margin-top:10px;font-size:13px"><tr><th style="padding:4px;text-align:left">技＼攻撃側</th><th style="padding:4px">前衛から<br>前衛／後衛</th><th style="padding:4px">後衛から<br>前衛／後衛</th><th style="padding:4px">合計<br>前衛から／後衛から</th></tr>'
+moves.map(m=>{
const totals=[0,1].map(apos=>{const _b=simBonus(apos,m);const ts=moveTargets(apos,m,simDummyField(),_b);if(!ts.length)return '—';if(isSelectRange(m.range))return '単体';return ts.reduce((a,t)=>a+t.power+_b,0)});
const note=isSelectRange(m.range)?(m.range==='どこでも'?'単体選択':'単体選択'):(['全体(減衰なし)','全体(減衰あり)'].includes(m.range)?'全体':(m.range?'単体':'射程なし'));
const recoil=(m.name==='自爆'||m.name==='大爆発')?'・反動'+Math.max(0,m.power+simBonus(simPos,m)):'';
return `<tr><td style="padding:6px 4px"><b>${dmn(m.name)}</b><div class="small">${note}${recoil}</div></td><td style="padding:6px 4px;text-align:center;${simPos===0?'outline:2px solid #ffd54d':''}">${cell(0,m,0).replace(/<\/?td[^>]*>/g,'')} ／ ${cell(0,m,1).replace(/<\/?td[^>]*>/g,'')}</td><td style="padding:6px 4px;text-align:center;${simPos===1?'outline:2px solid #ffd54d':''}">${cell(1,m,0).replace(/<\/?td[^>]*>/g,'')} ／ ${cell(1,m,1).replace(/<\/?td[^>]*>/g,'')}</td><td style="padding:6px 4px;text-align:center">${totals[0]} ／ ${totals[1]}</td></tr>`;
}).join('')+'</table></div>';simTableNote='配置キャラの特性込みのダメージ（盾・弱体なし。ダミーHP99には特性がない。ボルトンの充電・モリモリの成長（上限なし）は0の状態で表示）。金枠が選択中の攻撃側の位置。';
}
const dmBox=document.getElementById('simDummyMoves');
if(dmBox){
const dm=simDummyMove();const dr=simDummyResult(dm);
dmBox.innerHTML='<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">'
+'<select id="simDummyKindSel" aria-label="ダミー攻撃パターン" style="flex:1 1 140px;padding:6px;border-radius:10px;background:#1b1f3a;color:#fff;border:1px solid #555;font-size:15px">'+SIM_DUMMY_KINDS.map(k=>'<option value="'+k.kind+'"'+(k.kind===simDummyKind?' selected':'')+'>'+k.label+'</option>').join('')+'</select>'
+'<select id="simDummyPowerSel" aria-label="ダミー攻撃の威力" style="flex:0 0 92px;padding:6px;border-radius:10px;background:#1b1f3a;color:#fff;border:1px solid #555;font-size:15px">'+[1,2,3,4,5,6].map(p=>'<option value="'+p+'"'+(p===simDummyPower?' selected':'')+'>威力'+p+'</option>').join('')+'</select>'
+'<button class="secondary" data-simdummymove="0" style="flex:0 0 auto;padding:6px 14px;font-weight:900">▶ 撃つ</button></div>'
+'<div id="simDummyResult" style="position:sticky;bottom:0;margin-top:8px;padding:8px 10px;border-radius:10px;background:#141833;border:1px solid #ffd54d;font-size:15px">ダミー'+ROW[simDummyPos]+'から '+dm.label+' → 前衛 <b style="color:#ffd54d">'+dr.cells[0].text+'</b> ／ 後衛 <b style="color:#ffd54d">'+dr.cells[1].text+'</b>'+(dr.reflect?' ／ 反響でダミーに'+dr.reflect:'')+'</div>';
simDummyNoteText=origOn?'配置キャラの特性・散開の合図・モリモリ偶数ターン（配置したモリモリが相手全員の技威力-1）込みの実ダメージ（撃つでモーション、フィールドへスクロール）。全体攻撃対策の特性が効くのは【全体(減衰あり)】【全体(減衰なし)】だけで、【どこでも】【減るまっすぐ】には効かない。':'ダミーの攻撃で受けるダメージ（撃つでモーション）。';document.getElementById('simDummyNote').innerHTML='';
document.getElementById('simDummyKindSel').onchange=e=>{simDummyKind=e.target.value;simRender()};
document.getElementById('simDummyPowerSel').onchange=e=>{simDummyPower=+e.target.value;simRender()};
dmBox.querySelectorAll('[data-simdummymove]').forEach(b=>b.onclick=()=>{
const m=simDummyMove();const _fp=document.getElementById('simFieldPanel');if(_fp)_fp.scrollIntoView({behavior:'smooth',block:'start'});
const r=simDummyResult(m);
const src=document.getElementById('simTgt'+simDummyPos)||document.getElementById('simDummyField');
const elFor=pos=>pos===simPos?document.getElementById('simAtk'):document.getElementById('simAlly'+pos);
let hits=r.ts.map(x=>({el:elFor(x.pos),amount:x.power,died:!!(r.field[x.pos]&&r.field[x.pos].no!==0&&r.field[x.pos].hp<=x.power)})).filter(h=>h.el);
const labels=[];
r.cells.forEach(cell=>{if(cell.text==='対象外'||cell.text==='軽減で0'){const el=elFor(cell.pos);if(el)labels.push({el:el,label:cell.text,color:'#7ee7ef'})}});
if(r.reflect&&src)labels.push({el:src,label:'反響 -'+r.reflect,color:'#ffd36a'});
if(!hits.length&&!labels.length)hits.push({el:src,label:'届かない',color:'#9aa3c7'});
const isAoE=typeof origIsAoE==='function'?origIsAoE(m):['全体(減衰なし)','全体(減衰あり)'].includes(m.range);
if(hits.length){pushFx({kind:isAoE?'beam':'proj',icon:'💥',color:'#ff6b6b',local:true,fromEl:src,hits:hits});playFx()}
if(labels.length){pushFx({kind:'pop',icon:'✨',local:true,fromEl:src,hits:labels});playFx()}
});
}
movesBox.querySelectorAll('[data-simmove]').forEach(b=>b.onclick=()=>{
const atk=document.getElementById('simAtk');if(!atk)return;
const m=c.levels[simLv].moves[+b.dataset.simmove];if(!m)return;
const _sb=simBonus(simPos,m);let ts=moveTargets(simPos,m,simDummyField(),_sb).map(x=>({...x,power:x.power+_sb}));
if(isSelectRange(m.range)&&ts.length>1)ts=[ts.find(t=>t.pos===0)||ts[0]];
const k=fxKind(m,c);
const hits=ts.map(t=>({el:document.getElementById('simTgt'+t.pos),amount:t.power})).filter(x=>x.el);
if((m.name==='自爆'||m.name==='大爆発'))hits.push({el:atk,amount:Math.max(0,m.power+_sb)});
const whiff=!hits.length;if(whiff){const _cells=[0,1].map(p=>simCell(simPos,m,simDummyField(),p,simAtkField(simPos)));hits.push({el:atk,label:_cells.includes('軽減で0')?'軽減で0':(_cells.includes('対象外')?'対象外':'届かない'),color:'#9aa3c7'})}
pushFx({kind:whiff?'pop':k.kind,icon:whiff?'💨':k.icon,color:k.color,local:true,moveName:m.name,fromEl:atk,selfBoom:(m.name==='自爆'||m.name==='大爆発'),hits});playFx();
});
movesBox.querySelectorAll('[data-simmagic]').forEach(b=>b.onclick=()=>{
const atk=document.getElementById('simAtk');if(!atk)return;
const k=magicFxKind(c);const heal=[24,25,28,30,35,39,45,47,50,59,60,61].includes(c.no);
const tgt=document.getElementById('simTgt'+(simDummyField()[0]?0:1));
const lbl=(c.no===24?'+'+(c.effectPower!==undefined?c.effectPower:2):c.no===25||c.no===30?'盾！':c.no===35?'散開！':c.no===39?'誓い！攻+2 HP+2':c.no===27?'攻-1':c.no===28?'Lv±1':c.no===29?'Lv-1':c.no===45?'応援+1':c.no===47?'帰還！':c.no===48?'封印！':c.no===49?'コピー！':c.no===50?'HP均等化':c.no===59?'長槍！':c.no===60?'再起！もう1回':c.no===61?'影分身！':undefined);
let hits;
if(c.no===31){hits=[0,1].filter(p=>simDummyField()[p]).map(p=>({el:document.getElementById('simTgt'+p),label:'位置転換',color:'#7ee7ef'})).filter(h=>h.el);if(!hits.length)hits=[{el:atk,label:'位置転換',color:'#7ee7ef'}]}
else hits=[{el:heal?atk:(tgt||atk),amount:(!heal&&!tgt)?null:((c.no===26||c.no===32)?(c.effectPower!==undefined?c.effectPower:(c.no===26?1:3)):null),label:(!heal&&!tgt)?'対象がいない':lbl,color:lbl?'#8de0a5':undefined}];
pushFx({kind:k.kind,icon:k.icon,local:true,fromEl:atk,hits});playFx();
});
simHelpText=['No.'+String(c.no).padStart(3,'0')+' '+dn(c)+'（'+cardRuleName(simRule)+'）',(c.trait&&c.type!=='magic')?'特性：'+c.trait:'',simMagicEff?'効果：'+simMagicEff:'',simTableNote?'ダメージ表：'+simTableNote:'',simDummyNoteText?'ダミーの攻撃：'+simDummyNoteText:'','配置・設定（味方配置・敵前衛・敵後衛・ダミー攻撃側・散開の合図・モリモリ偶数ターン・長槍の加護・影分身）は上の「配置・設定を表示」で開閉できる。'].filter(Boolean).join('\n\n');
}
function openSim(no){if(no)simNo=no;simSettingsOpen=false;const ov=document.getElementById('simOverlay');ov.style.display='block';ov.scrollTop=0;simRender();const sel=document.querySelector('#simPicker [aria-pressed="true"]');if(sel)sel.scrollIntoView({block:'nearest',inline:'center'})}
function dexClosePopup(){dexPopupOpen=false;const ov=document.getElementById('dexDetailOverlay');if(ov)ov.classList.add('hidden');const card=document.querySelector('[data-dex="'+dexSelected+'"]');if(card&&document.getElementById('dex').style.display!=='none')card.focus({preventScroll:true})}
function dexShow(no,popup){
 fxQueue=fxQueue.filter(e=>!e.local);
 const c=cardForRule(no,dexRule);if(!c)return;dexSelected=no;dexRender();
 let h=`<div style="display:flex;gap:12px;align-items:center"><img class="cardArt" style="width:84px;height:84px;flex:0 0 auto" src="${ART[c.no]}" alt=""><h3>${c.emoji} No.${String(c.no).padStart(3,'0')} ${dn(c)} <span class="dexSelectedBadge">✓ 選択中</span></h3></div><div class="small">${c.motif?'モチーフ：'+c.motif:(c.original?'オリジナルカード（オリジナルモードのみ）':'モチーフ：'+c.name)}</div><div class="small">${c.cat}／レアリティ${c.rarity}／${c.type==='magic'?(typeof origMagicCostLabel==='function'?origMagicCostLabel(c):'◆'+c.cost):(c.cat==='スーパー'?'直接召喚不可・進化のみ':'召喚◆不要')}／${cardRuleName(dexRule)}の能力${cardRuleDiffers(c.no)?'（※ルールで能力が違う）':''}</div>`;
 h+=dexEvoHtml(c);
 if(c.type==='magic')h+=`<p>${c.desc}</p>`;
 else{h+='<div style="margin-top:8px;padding:8px 10px;border:1px solid #ffd54d;border-radius:10px;background:#141833"><b>技・射程</b><br>'+c.levels.map((l,i)=>'Lv'+(i+1)+' HP'+l.hp+' 攻'+l.atk+'：'+l.moves.map(m=>dmn(m.name)+(c.original?'':'（モチーフ技：'+m.name+'）')+' 威力'+m.power+(m.cost?' ◆'+m.cost:'')+(m.range?' 【'+m.range+'】':' 【射程なし】')).join('／')).join('<br>')+'</div>';if(c.no===15)h+='<p><b>特技：</b>「剛角突進」を受けたモンスターは、次の攻撃1回だけパワーが1上がる（レベルは上がらない）。</p>'}
 if(typeof origTraitHtml==='function')h+=origTraitHtml(c); // ORIGINAL_HOOK
document.getElementById('dexDetail').innerHTML=h;
document.getElementById('dexDetail').querySelectorAll('[data-dexevo]').forEach(b=>b.onclick=()=>dexShow(+b.dataset.dexevo,true));
 if(popup){dexPopupOpen=true;const ov=document.getElementById('dexDetailOverlay');ov.classList.remove('hidden');document.getElementById('dexDetailBox').scrollTop=0;document.getElementById('dexDetailCloseX').focus({preventScroll:true})}
}
['summonBtn','attackBtn','magicBtn'].forEach(id=>document.getElementById(id).addEventListener('click',()=>document.getElementById('fieldPanel').scrollIntoView({behavior:'smooth',block:'start'})));
document.getElementById('moveArea').addEventListener('click',e=>{if(e.target.closest('button'))document.getElementById('fieldPanel').scrollIntoView({behavior:'smooth',block:'start'})});
document.getElementById('dexBtn').onclick=()=>{document.getElementById('dex').style.display='block';document.getElementById('dex').scrollTop=0;dexPopupOpen=false;document.getElementById('dexDetailOverlay').classList.add('hidden');dexRender();dexShow(1)};{let openRules=()=>{$('rulesOverlay').classList.remove('hidden');let _rm=$('rulesOverlay').querySelector('.modal');if(_rm)_rm.scrollTop=0};let rb=$('rulesBtn');if(rb)rb.onclick=openRules;let mb=$('menuRulesBtnTop');if(mb)mb.onclick=openRules;let rc=$('rulesCloseBtn');if(rc)rc.onclick=()=>$('rulesOverlay').classList.add('hidden');$('rulesOverlay').addEventListener('click',e=>{if(e.target.id==='rulesOverlay')$('rulesOverlay').classList.add('hidden')})}
document.getElementById('dexClose').onclick=()=>{fxQueue=fxQueue.filter(e=>!e.local);dexPopupOpen=false;document.getElementById('dexDetailOverlay').classList.add('hidden');document.getElementById('dex').style.display='none'};
document.getElementById('dexDetailCloseX').onclick=dexClosePopup;
document.getElementById('dexDetailCloseBtn').onclick=dexClosePopup;
document.getElementById('dexDetailOverlay').addEventListener('click',e=>{if(e.target.id==='dexDetailOverlay')dexClosePopup()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&dexPopupOpen)dexClosePopup()});
document.getElementById('menuSimBtn').onclick=()=>openSim();
document.getElementById('simClose').onclick=()=>{resetFx();document.getElementById('simOverlay').style.display='none'};
document.querySelectorAll('[data-simhelpstatic]').forEach(b=>b.onclick=()=>{if(window.openMenuHelp)window.openMenuHelp('🎯 技シミュレートの説明',simHelpText,b)});
document.getElementById('dexSearch').oninput=dexRender;
document.getElementById('dexFilters').onclick=e=>{let b=e.target.closest('[data-dexf]');if(b){dexFilter=b.dataset.dexf;dexRender()}};
document.getElementById('dexGrid').onclick=e=>{let b=e.target.closest('[data-dex]');if(b)dexShow(+b.dataset.dex,true)};
