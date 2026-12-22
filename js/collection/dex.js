// カード図鑑
let dexFilter='全部';let dexSelected=1;
function dexRender(){
 const _dt=document.getElementById('dexTitle');if(_dt)_dt.textContent='カード図鑑（全'+cardDefs.length+'枚）';
 const cats=['全部','前衛','後衛','スーパー','マジック'];
 document.getElementById('dexFilters').innerHTML=cats.map(c=>`<button class="secondary" data-dexf="${c}" style="${dexFilter===c?'outline:2px solid #ffd54d':''}">${c}</button>`).join('');
 const q=document.getElementById('dexSearch').value.trim();
 const list=cardDefs.filter(c=>(dexFilter==='全部'||c.cat===dexFilter)&&(!q||dn(c).includes(q)||c.name.includes(q)));
 const _sel=cardDefs.find(c=>c.no===dexSelected);const _selHidden=_sel&&!list.some(c=>c.no===dexSelected)?`<div style="grid-column:1/-1"><span class="dexSelectedBadge">✓ 選択中</span> No.${String(_sel.no).padStart(3,'0')} ${dn(_sel)}（絞り込みで一覧に表示されていません）</div>`:'';
 document.getElementById('dexGrid').innerHTML=_selHidden+(list.map(c=>`<button class="secondary${dexSelected===c.no?' dexSelected':''}" data-dex="${c.no}" aria-pressed="${dexSelected===c.no}" style="text-align:left;padding:10px">${dexSelected===c.no?'<div><span class="dexSelectedBadge">✓ 選択中</span></div>':''}<div><img class="cardArt" style="width:64px;height:64px" src="${ART[c.no]}" alt=""></div><div>No.${String(c.no).padStart(3,'0')} ${dn(c)}</div><div class="small">${c.original?'オリジナルカード':'モチーフ：'+c.name}</div><div class="small">${c.cat} R${c.rarity}${c.type==='monster'?' HP'+c.hp:''}</div></button>`).join('')||'<div>該当なし</div>');
}
function dexEvoHtml(c){
 const supName=BASE2SUPER[c.name];
 const baseName=Object.keys(BASE2SUPER).find(k=>BASE2SUPER[k]===c.name);
 if(!supName&&!baseName)return '';
 const base=baseName?cardDefs.find(x=>x.name===baseName):c;
 const sup=supName?cardDefs.find(x=>x.name===supName):c;
 if(!base||!sup)return '';
 const cell=(x,rel)=>`<button class="secondary" data-dexevo="${x.no}" style="flex:1 1 0;min-width:0;text-align:center;padding:8px 4px;${x.no===c.no?'outline:3px solid #ffd54d;outline-offset:-3px;background:#6b5518;color:#fff':''}"><div class="small" style="font-weight:700">${rel}${x.no===c.no?'（このカード）':''}</div><img class="cardArt" style="width:56px;height:56px" src="${ART[x.no]}" alt=""><div>No.${String(x.no).padStart(3,'0')} ${dn(x)}</div></button>`;
 return `<div style="margin-top:10px"><b>🌟 進化関係</b><div style="display:flex;align-items:stretch;gap:6px;margin-top:6px">${cell(base,'進化元')}<div style="align-self:center;font-size:20px">➡</div>${cell(sup,'進化先')}</div><div class="small">進化元で敵を倒したターンに進化先へ進化（Lv2からは◆1、Lv1でもLv2以上の敵を倒せば◆2で一気。タップでそのカードの詳細へ）</div></div>`;
}
let simNo=1;let simPos=0;let simLv=0;let simField='both';let simDummyPos=0;let simAlly=true;let simSankai=false;let simDummyKind='aoe';let simDummyPower=2;
const SIM_DUMMY_KINDS=[{kind:'aoe',label:'全体攻撃',range:'まっすぐ'},{kind:'decay',label:'減衰全体',range:'減るまっすぐ／後衛から-1'},{kind:'front',label:'前衛のみ（全体）',range:'まっすぐ',onlyPos:0},{kind:'back',label:'後衛のみ（全体）',range:'まっすぐ',onlyPos:1},{kind:'single',label:'単体',range:'1つ飛び'}];function simDummyMove(){const k=SIM_DUMMY_KINDS.find(x=>x.kind===simDummyKind)||SIM_DUMMY_KINDS[0];return{label:'ダミー'+k.label+simDummyPower,name:'ダミー'+k.label,power:simDummyPower,cost:0,range:k.range,onlyPos:k.onlyPos}}
const SIM_DUMMY_MOVES=[1,2,3,6].map(p=>({label:'ダミー全体攻撃'+p,name:'ダミー全体攻撃',power:p,cost:0,range:'まっすぐ'})).concat([{label:'ダミー減衰全体2',name:'ダミー減衰全体',power:2,cost:0,range:'減るまっすぐ／後衛から-1'},{label:'ダミー単体2',name:'ダミー単体',power:2,cost:0,range:'1つ飛び'}]);
function simYourField(){const c=simCard();const f=[null,null];f[simPos]=c.type==='magic'?{no:0,hp:99,sankai:simSankai}:{no:c.no,hp:c.levels[simLv].hp,sankai:simSankai};if(simAlly)f[1-simPos]={no:0,hp:99,sankai:simSankai};return f}
function simRawPower(apos,m,pos){if(m.onlyPos!==undefined&&pos!==m.onlyPos)return null;if(m.range==='まっすぐ')return m.power;if(m.range==='減るまっすぐ／後衛から-1')return Math.max(0,m.power-(pos===1?1:0)-(apos===1?1:0));if(m.range==='1つ飛び')return pos===(apos===0?1:0)?m.power:null;return null}
function simDummyResult(m){const field=simYourField();const ts=moveTargets(simDummyPos,m,field).filter(x=>m.onlyPos===undefined||x.pos===m.onlyPos);const map={};ts.forEach(x=>{map[x.pos]=x.power});const cells=[0,1].map(pos=>{if(!field[pos])return{pos:pos,text:'不在'};const raw=simRawPower(simDummyPos,m,pos);if(raw===null||raw<=0)return{pos:pos,text:(m.onlyPos!==undefined&&pos!==m.onlyPos)?'対象外':'届かない'};if(!(pos in map)){const barion=field[0]&&field[0].no===36;return{pos:pos,raw:raw,final:0,text:(barion&&pos===1&&typeof origIsAoE==='function'&&origIsAoE(m))?'対象外':'軽減で0'}}const fin=map[pos];return{pos:pos,raw:raw,final:fin,text:fin<raw?fin+'（'+raw+'→'+fin+'軽減）':String(fin)}});let reflect=0;const echoPos=field.findIndex(x=>x&&x.no===34);if(typeof origIsAoE==='function'&&origIsAoE(m)&&echoPos>=0&&(echoPos in map)&&field[echoPos].hp>map[echoPos])reflect=1;return{field:field,ts:ts,cells:cells,reflect:reflect}}
function simDummyField(){return [simField!=='back'?{hp:99}:null,simField!=='front'?{hp:99}:null]}
function simDamage(apos,m,pos){const t=moveTargets(apos,m,simDummyField()).find(x=>x.pos===pos);return t?t.power:null}
function simCard(){return cardDefs.find(c=>c.no===simNo)||cardDefs[0]}
function simRender(){
const c=simCard();simNo=c.no;
if(c.type!=='magic')simLv=Math.min(simLv,c.levels.length-1);
const picker=document.getElementById('simPicker');const _simScroll=picker.scrollLeft;
picker.innerHTML=cardDefs.map(x=>`<button class="secondary" data-simcard="${x.no}" aria-pressed="${x.no===simNo}" title="${dn(x)}" style="flex:0 0 auto;padding:6px;${x.no===simNo?'outline:3px solid #ffd54d;outline-offset:-3px;background:#6b5518':''}"><img class="cardArt" style="width:48px;height:48px" src="${ART[x.no]}" alt=""><div class="small" style="max-width:64px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">${dn(x)}</div></button>`).join('');picker.scrollLeft=_simScroll;
picker.querySelectorAll('[data-simcard]').forEach(b=>b.onclick=()=>{simNo=+b.dataset.simcard;simLv=0;simRender()});
const btn=(attr,val,label,active)=>`<button class="secondary" data-${attr}="${val}" aria-pressed="${active}" style="padding:5px 9px;font-size:13px;${active?'outline:3px solid #ffd54d;outline-offset:-3px;background:#6b5518;color:#fff':''}">${label}</button>`;
const origOn=typeof origAdjustTargets==='function'&&(typeof ORIGINAL_CARDS_ENABLED==='undefined'||ORIGINAL_CARDS_ENABLED);
let ctl=`<div style="font-weight:900;margin:6px 0">No.${String(c.no).padStart(3,'0')} ${dn(c)} <span class="small">${c.cat}${c.type==='magic'?' ◆'+c.cost:''}</span></div>`+(c.trait?'<div class="small">特性：'+c.trait+'</div>':'');
if(c.type!=='magic')ctl+='<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0"><span class="small">攻撃側</span>'+btn('simpos',0,'前衛から',simPos===0)+btn('simpos',1,'後衛から',simPos===1)+'<span class="small">レベル</span>'+c.levels.map((l,i)=>btn('simlv',i,'Lv'+(i+1),simLv===i)).join('')+'</div>';
ctl+='<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0"><span class="small">ダミー</span>'+btn('simfield','both','前衛＋後衛',simField==='both')+btn('simfield','front','前衛のみ',simField==='front')+btn('simfield','back','後衛のみ',simField==='back')+'</div>';
ctl+='<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0"><span class="small">ダミー攻撃側</span>'+btn('simdummypos',0,'前衛から',simDummyPos===0)+btn('simdummypos',1,'後衛から',simDummyPos===1)+'<span class="small">味方ダミー</span>'+btn('simally',1,'あり',simAlly)+btn('simally',0,'なし',!simAlly)+(origOn?'<span class="small">散開の合図</span>'+btn('simsankai',1,'ON',simSankai)+btn('simsankai',0,'OFF',!simSankai):'')+'</div>';
document.getElementById('simControls').innerHTML=ctl;
document.querySelectorAll('#simControls [data-simpos]').forEach(b=>b.onclick=()=>{simPos=+b.dataset.simpos;simRender()});
document.querySelectorAll('#simControls [data-simlv]').forEach(b=>b.onclick=()=>{simLv=+b.dataset.simlv;simRender()});
document.querySelectorAll('#simControls [data-simfield]').forEach(b=>b.onclick=()=>{simField=b.dataset.simfield;simRender()});
document.querySelectorAll('#simControls [data-simdummypos]').forEach(b=>b.onclick=()=>{simDummyPos=+b.dataset.simdummypos;simRender()});
document.querySelectorAll('#simControls [data-simally]').forEach(b=>b.onclick=()=>{simAlly=b.dataset.simally==='1';simRender()});
document.querySelectorAll('#simControls [data-simsankai]').forEach(b=>b.onclick=()=>{simSankai=b.dataset.simsankai==='1';simRender()});
const dummy=(pos)=>{const present=simDummyField()[pos];return `<div class="rowlabel">ダミー ${ROW[pos]}</div>`+(present?`<div class="slot ${pos===0?'row-front':'row-back'}"><div class="monster enemy" id="simTgt${pos}"><div class="emoji"><span style="display:block;width:64px;height:64px;font-size:48px;line-height:64px;text-align:center">🎯</span></div><div class="name">ダミー${ROW[pos]}</div><div class="stats"><span class="hp">HP 99/99</span></div></div></div>`:`<div class="slot ${pos===0?'row-front':'row-back'}"><span class="empty">空きフィールド</span></div>`)};
document.getElementById('simDummyField').innerHTML=[1,0].map(dummy).join('');
const atkHp=c.type==='magic'?'':`HP ${c.levels[simLv].hp}/${c.levels[simLv].hp}`;
document.getElementById('simYourField').innerHTML=[0,1].map(pos=>`<div class="rowlabel">${ROW[pos]}</div>`+(pos===simPos?`<div class="slot ${pos===0?'row-front':'row-back'}"><div class="monster selectedUnit" id="simAtk"><div class="emoji"><img class="cardArt" src="${ART[c.no]}" alt=""></div><div class="name">${dn(c)}${c.type==='magic'?'':' Lv'+(simLv+1)}</div><div class="stats">${c.type==='magic'?'マジック ◆'+c.cost:`<span class="atk">攻 ${c.levels[simLv].atk}</span>　<span class="hp">${atkHp}</span>`}</div></div></div>`:(simAlly?`<div class="slot ${pos===0?'row-front':'row-back'}"><div class="monster" id="simAlly${pos}"><div class="emoji"><span style="display:block;width:64px;height:64px;font-size:48px;line-height:64px;text-align:center">🛡️</span></div><div class="name">味方ダミー</div><div class="stats"><span class="hp">HP 99/99</span></div></div></div>`:`<div class="slot ${pos===0?'row-front':'row-back'}"><span class="empty">空きフィールド</span></div>`))).join('');
const movesBox=document.getElementById('simMoves');const tableBox=document.getElementById('simTable');
if(c.type==='magic'){
const dmg=c.no===26?1:c.no===32?3:null;
const eff=c.no===24?'味方1体をHP+2回復':c.no===25?'味方1体に盾（受けるダメージ-1）':c.no===30?'味方全員に盾（受けるダメージ-1）':c.no===27?'敵1体のパワー-1（1ターン）':c.no===28?'味方1体のレベル±1':c.no===29?'敵1体をレベルダウン':c.no===31?'前衛と後衛を入れ替え（どちらかの側）':c.no===35?'味方全員が全体攻撃で受けるダメージ-1（次の自分のターン開始まで）':'';
movesBox.innerHTML=`<button class="secondary" data-simmagic="1">▶ ${dn(c)} ◆${c.cost}</button>`;
tableBox.innerHTML=`<p class="small" style="margin:8px 0 0">${dmg!==null?'敵1体（前衛・後衛どちらでも選択可）に <b style="font-size:18px;color:#ffd54d">'+dmg+'</b> ダメージ':eff}</p>`;
}else{
const moves=c.levels[simLv].moves;
movesBox.innerHTML=moves.map((m,mi)=>{
const df=simDamage(simPos,m,0),db=simDamage(simPos,m,1);
const badge=(label,d)=>label+(d===null?'届かない':d);
return `<button class="secondary" data-simmove="${mi}" style="text-align:left">▶ ${dmn(m.name)} 威力${m.power}${m.cost?' ◆'+m.cost:''}${m.range?' 【'+m.range+'】':''}<br><span class="small">${ROW[simPos]}から → 前衛ダミー ${badge('',df)} ／ 後衛ダミー ${badge('',db)}</span></button>`;
}).join('');
const cell=(apos,m,pos)=>{const d=simDamage(apos,m,pos);return `<td style="padding:6px 4px;text-align:center;${apos===simPos?'background:#3a2f10;':''}">${d===null?'<span class="small">届かない</span>':'<b style="font-size:18px;color:'+(d>0?'#ffd54d':'#9aa3c7')+'">'+d+'</b>'}</td>`};
tableBox.innerHTML='<div style="overflow-x:auto"><table style="width:100%;min-width:300px;border-collapse:collapse;margin-top:10px;font-size:13px"><tr><th style="padding:4px;text-align:left">技＼攻撃側</th><th style="padding:4px">前衛から<br>前衛／後衛</th><th style="padding:4px">後衛から<br>前衛／後衛</th><th style="padding:4px">合計<br>前衛から／後衛から</th></tr>'
+moves.map(m=>{
const totals=[0,1].map(apos=>{const ts=moveTargets(apos,m,simDummyField());if(!ts.length)return '—';if(isSelectRange(m.range))return '単体';return ts.reduce((a,t)=>a+t.power,0)});
const note=isSelectRange(m.range)?'単体選択':(['まっすぐ','貫通','一直線','減るまっすぐ','減るまっすぐ／後衛から-1'].includes(m.range)?'全体':(m.range?'単体':'前衛からのみ'));
const recoil=(m.name==='自爆'||m.name==='大爆発')?'・反動'+m.power:'';
return `<tr><td style="padding:6px 4px"><b>${dmn(m.name)}</b><div class="small">${note}${recoil}</div></td><td style="padding:6px 4px;text-align:center;${simPos===0?'outline:2px solid #ffd54d':''}">${cell(0,m,0).replace(/<\/?td[^>]*>/g,'')} ／ ${cell(0,m,1).replace(/<\/?td[^>]*>/g,'')}</td><td style="padding:6px 4px;text-align:center;${simPos===1?'outline:2px solid #ffd54d':''}">${cell(1,m,0).replace(/<\/?td[^>]*>/g,'')} ／ ${cell(1,m,1).replace(/<\/?td[^>]*>/g,'')}</td><td style="padding:6px 4px;text-align:center">${totals[0]} ／ ${totals[1]}</td></tr>`;
}).join('')+'</table></div><p class="small">素のダメージ（盾・弱体・特性・散開の合図なし。ダミーには特性がない）。金枠が選択中の攻撃側の位置。</p>';
}
const dmBox=document.getElementById('simDummyMoves');
if(dmBox){
const dm=simDummyMove();const dr=simDummyResult(dm);
dmBox.innerHTML='<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">'
+'<select id="simDummyKindSel" aria-label="ダミー攻撃パターン" style="flex:1 1 140px;padding:9px;border-radius:10px;background:#1b1f3a;color:#fff;border:1px solid #555;font-size:15px">'+SIM_DUMMY_KINDS.map(k=>'<option value="'+k.kind+'"'+(k.kind===simDummyKind?' selected':'')+'>'+k.label+'</option>').join('')+'</select>'
+'<select id="simDummyPowerSel" aria-label="ダミー攻撃の威力" style="flex:0 0 92px;padding:9px;border-radius:10px;background:#1b1f3a;color:#fff;border:1px solid #555;font-size:15px">'+[1,2,3,4,5,6].map(p=>'<option value="'+p+'"'+(p===simDummyPower?' selected':'')+'>威力'+p+'</option>').join('')+'</select>'
+'<button class="secondary" data-simdummymove="0" style="flex:0 0 auto;padding:9px 16px;font-weight:900">▶ 撃つ</button></div>'
+'<div id="simDummyResult" style="position:sticky;bottom:0;margin-top:8px;padding:8px 10px;border-radius:10px;background:#141833;border:1px solid #ffd54d;font-size:15px">ダミー'+ROW[simDummyPos]+'から '+dm.label+' → 前衛 <b style="color:#ffd54d">'+dr.cells[0].text+'</b> ／ 後衛 <b style="color:#ffd54d">'+dr.cells[1].text+'</b>'+(dr.reflect?' ／ 反響でダミーに1':'')+'</div>';
document.getElementById('simDummyNote').innerHTML='<p class="small" style="margin:6px 0 0">'+(origOn?'特性・散開の合図込みの実ダメージ（撃つでモーション、フィールドへスクロール）。単体技には全体攻撃対策の特性は効かない。':'ダミーの攻撃で受けるダメージ（撃つでモーション）。')+'</p>';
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
if(r.reflect&&src)labels.push({el:src,label:'反響 -1',color:'#ffd36a'});
if(!hits.length&&!labels.length)hits.push({el:src,label:'届かない',color:'#9aa3c7'});
const isAoE=typeof origIsAoE==='function'?origIsAoE(m):['まっすぐ','減るまっすぐ／後衛から-1'].includes(m.range);
if(hits.length){pushFx({kind:isAoE?'beam':'proj',icon:'💥',color:'#ff6b6b',local:true,fromEl:src,hits:hits});playFx()}
if(labels.length){pushFx({kind:'pop',icon:'✨',local:true,fromEl:src,hits:labels});playFx()}
});
}
movesBox.querySelectorAll('[data-simmove]').forEach(b=>b.onclick=()=>{
const atk=document.getElementById('simAtk');if(!atk)return;
const m=c.levels[simLv].moves[+b.dataset.simmove];if(!m)return;
let ts=moveTargets(simPos,m,simDummyField());
if(isSelectRange(m.range)&&ts.length>1)ts=[ts.find(t=>t.pos===0)||ts[0]];
const k=fxKind(m,c);
const hits=ts.map(t=>({el:document.getElementById('simTgt'+t.pos),amount:t.power})).filter(x=>x.el);
if((m.name==='自爆'||m.name==='大爆発'))hits.push({el:atk,amount:m.power});
const whiff=!hits.length;if(whiff)hits.push({el:atk,label:'届かない',color:'#9aa3c7'});
pushFx({kind:whiff?'pop':k.kind,icon:whiff?'💨':k.icon,color:k.color,local:true,fromEl:atk,selfBoom:(m.name==='自爆'||m.name==='大爆発'),hits});playFx();
});
movesBox.querySelectorAll('[data-simmagic]').forEach(b=>b.onclick=()=>{
const atk=document.getElementById('simAtk');if(!atk)return;
const k=magicFxKind(c);const heal=c.no===24||c.no===25||c.no===28||c.no===30||c.no===35;
const tgt=document.getElementById('simTgt'+(simField==='back'?1:0));
const lbl=(c.no===24?'+2':c.no===25||c.no===30?'盾！':c.no===35?'散開！':c.no===27?'攻-1':c.no===28?'Lv±1':c.no===29?'Lv-1':undefined);
let hits;
if(c.no===31){hits=[0,1].filter(p=>simDummyField()[p]).map(p=>({el:document.getElementById('simTgt'+p),label:'位置転換',color:'#7ee7ef'})).filter(h=>h.el);if(!hits.length)hits=[{el:atk,label:'位置転換',color:'#7ee7ef'}]}
else hits=[{el:heal?atk:tgt,amount:(c.no===26?1:c.no===32?3:null),label:lbl,color:lbl?'#8de0a5':undefined}];
pushFx({kind:k.kind,icon:k.icon,local:true,fromEl:atk,hits});playFx();
});
}
function openSim(no){if(no)simNo=no;const ov=document.getElementById('simOverlay');ov.style.display='block';ov.scrollTop=0;simRender();const sel=document.querySelector('#simPicker [aria-pressed="true"]');if(sel)sel.scrollIntoView({block:'nearest',inline:'center'})}
function dexShow(no){
 fxQueue=fxQueue.filter(e=>!e.local);
 const c=cardDefs.find(x=>x.no===no);if(!c)return;dexSelected=no;dexRender();
 let h=`<h3 style="margin:4px 0">${c.emoji} No.${String(c.no).padStart(3,'0')} ${dn(c)} <span class="dexSelectedBadge">✓ 選択中</span></h3><div class="small">${c.original?'オリジナルカード':'モチーフ：'+c.name}</div><div class="small">${c.cat}／レアリティ${c.rarity}／${c.type==='magic'?'◆'+c.cost:(ruleMode==='new'?'召喚◆不要（スピードバトル）':'召喚◆'+c.cost)}</div>`;
 h+=dexEvoHtml(c);if(typeof origTraitHtml==='function')h+=origTraitHtml(c); // ORIGINAL_HOOK
 if(c.type==='magic')h+=`<p>${c.desc}</p>`;
 else{if(c.no===15)h+='<p><b>特技：</b>「剛角突進」を受けたモンスターは、次の攻撃1回だけパワーが1上がる（レベルは上がらない）。</p>';h+=c.levels.map((l,i)=>`<div style="margin-top:8px"><b>Lv${i+1}</b> HP${l.hp}<br>${l.moves.map(m=>`・${dmn(m.name)}${c.original?'':'（モチーフ技：'+m.name+'）'} 威力${m.power}${m.cost?' ◆'+m.cost:''}${m.range?' 【'+m.range+'】':''}`).join('<br>')}</div>`).join('')}
document.getElementById('dexDetail').innerHTML=h;
document.getElementById('dexDetail').querySelectorAll('[data-dexevo]').forEach(b=>b.onclick=()=>dexShow(+b.dataset.dexevo));
}
['summonBtn','attackBtn','magicBtn'].forEach(id=>document.getElementById(id).addEventListener('click',()=>document.getElementById('fieldPanel').scrollIntoView({behavior:'smooth',block:'start'})));
document.getElementById('moveArea').addEventListener('click',e=>{if(e.target.closest('button'))document.getElementById('fieldPanel').scrollIntoView({behavior:'smooth',block:'start'})});
document.getElementById('dexBtn').onclick=()=>{document.getElementById('dex').style.display='block';dexRender();dexShow(1)};{let openRules=()=>$('rulesOverlay').classList.remove('hidden');let rb=$('rulesBtn');if(rb)rb.onclick=openRules;let mb=$('menuRulesBtnTop');if(mb)mb.onclick=openRules;let rc=$('rulesCloseBtn');if(rc)rc.onclick=()=>$('rulesOverlay').classList.add('hidden');$('rulesOverlay').addEventListener('click',e=>{if(e.target.id==='rulesOverlay')$('rulesOverlay').classList.add('hidden')})}
document.getElementById('dexClose').onclick=()=>{fxQueue=fxQueue.filter(e=>!e.local);document.getElementById('dex').style.display='none'};
document.getElementById('menuSimBtn').onclick=()=>openSim();
document.getElementById('simClose').onclick=()=>{resetFx();document.getElementById('simOverlay').style.display='none'};
document.getElementById('dexSearch').oninput=dexRender;
document.getElementById('dexFilters').onclick=e=>{let b=e.target.closest('[data-dexf]');if(b){dexFilter=b.dataset.dexf;dexRender()}};
document.getElementById('dexGrid').onclick=e=>{let b=e.target.closest('[data-dex]');if(b)dexShow(+b.dataset.dex)};
