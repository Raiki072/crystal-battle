// カード図鑑
let dexFilter='全部';let dexSelected=1;
function dexRender(){
 const cats=['全部','前衛','後衛','スーパー','マジック'];
 document.getElementById('dexFilters').innerHTML=cats.map(c=>`<button class="secondary" data-dexf="${c}" style="${dexFilter===c?'outline:2px solid #ffd54d':''}">${c}</button>`).join('');
 const q=document.getElementById('dexSearch').value.trim();
 const list=cardDefs.filter(c=>(dexFilter==='全部'||c.cat===dexFilter)&&(!q||dn(c).includes(q)||c.name.includes(q)));
 const _sel=cardDefs.find(c=>c.no===dexSelected);const _selHidden=_sel&&!list.some(c=>c.no===dexSelected)?`<div style="grid-column:1/-1"><span class="dexSelectedBadge">✓ 選択中</span> No.${String(_sel.no).padStart(3,'0')} ${dn(_sel)}（絞り込みで一覧に表示されていません）</div>`:'';
 document.getElementById('dexGrid').innerHTML=_selHidden+(list.map(c=>`<button class="secondary${dexSelected===c.no?' dexSelected':''}" data-dex="${c.no}" aria-pressed="${dexSelected===c.no}" style="text-align:left;padding:10px">${dexSelected===c.no?'<div><span class="dexSelectedBadge">✓ 選択中</span></div>':''}<div><img class="cardArt" style="width:64px;height:64px" src="${ART[c.no]}" alt=""></div><div>No.${String(c.no).padStart(3,'0')} ${dn(c)}</div><div class="small">モチーフ：${c.name}</div><div class="small">${c.cat} R${c.rarity}${c.type==='monster'?' HP'+c.hp:''}</div></button>`).join('')||'<div>該当なし</div>');
}
function dexEvoHtml(c){
 const supName=BASE2SUPER[c.name];
 const baseName=Object.keys(BASE2SUPER).find(k=>BASE2SUPER[k]===c.name);
 if(!supName&&!baseName)return '';
 const base=baseName?cardDefs.find(x=>x.name===baseName):c;
 const sup=supName?cardDefs.find(x=>x.name===supName):c;
 if(!base||!sup)return '';
 const cell=(x,rel)=>`<button class="secondary" data-dexevo="${x.no}" style="flex:1 1 0;min-width:0;text-align:center;padding:8px 4px;${x.no===c.no?'outline:3px solid #ffd54d;outline-offset:-3px;background:#6b5518;color:#fff':''}"><div class="small" style="font-weight:700">${rel}${x.no===c.no?'（このカード）':''}</div><img class="cardArt" style="width:56px;height:56px" src="${ART[x.no]}" alt=""><div>No.${String(x.no).padStart(3,'0')} ${dn(x)}</div></button>`;
 return `<div style="margin-top:10px"><b>🌟 進化関係</b><div style="display:flex;align-items:stretch;gap:6px;margin-top:6px">${cell(base,'進化元')}<div style="align-self:center;font-size:20px">➡</div>${cell(sup,'進化先')}</div><div class="small">進化元がLv2で敵を倒したターンに◆1で進化先へ進化（タップでそのカードの詳細へ）</div></div>`;
}
let dexSimPos=0;let dexSimLv=0;let dexSimField='both';
function dexSimDummyField(){return [dexSimField!=='back'?{hp:99}:null,dexSimField!=='front'?{hp:99}:null]}
function dexSimDamage(apos,m,pos){const t=moveTargets(apos,m,dexSimDummyField()).find(x=>x.pos===pos);return t?t.power:null}
function dexSimRender(c){
const box=document.getElementById('dexSim');if(!box)return;
if(c.type!=='magic')dexSimLv=Math.min(dexSimLv,c.levels.length-1);
const btn=(attr,val,label,active)=>`<button class="secondary" data-${attr}="${val}" aria-pressed="${active}" style="padding:6px 10px;${active?'outline:3px solid #ffd54d;outline-offset:-3px;background:#6b5518;color:#fff':''}">${label}</button>`;
let h='<div style="margin-top:14px"><b>🎯 技シミュレート（モーション＋火力）</b>';
h+='<div class="small" style="margin:4px 0">ダミー前衛・後衛への素のダメージ（盾・弱体なし）。攻撃側の位置で火力がどう変わるか比べられるよ。</div>';
if(c.type!=='magic'){
h+='<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0"><span class="small">攻撃側</span>'+btn('simpos',0,'前衛から',dexSimPos===0)+btn('simpos',1,'後衛から',dexSimPos===1)
+'<span class="small">レベル</span>'+c.levels.map((l,i)=>btn('simlv',i,'Lv'+(i+1),dexSimLv===i)).join('')+'</div>';
}
h+='<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0"><span class="small">ダミー</span>'+btn('simfield','both','前衛＋後衛',dexSimField==='both')+btn('simfield','front','前衛のみ',dexSimField==='front')+btn('simfield','back','後衛のみ',dexSimField==='back')+'</div>';
const dummy=(pos)=>{const present=dexSimDummyField()[pos];return `<div class="monster enemy" id="dexTgt${pos}" style="flex:1 1 0;min-width:0;max-width:118px;${present?'':'opacity:.25'}"><div class="emoji" style="font-size:40px;line-height:64px">🎯</div><div class="name">ダミー${ROW[pos]}</div><div class="stats"><span class="hp">${present?'HP 99':'不在'}</span></div></div>`};
h+='<div id="dexStage" style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin:10px 0;padding:14px 10px;background:#141a33;border-radius:12px">'
+`<div class="monster" id="dexAtk" style="flex:1 1 0;min-width:0;max-width:118px"><div class="emoji"><img class="cardArt" src="${ART[c.no]}" alt=""></div><div class="name">${dn(c)}${c.type==='magic'?'':'（'+ROW[dexSimPos]+'・Lv'+(dexSimLv+1)+'）'}</div></div>`
+'<div style="font-size:22px">⚔️</div><div style="display:flex;flex-direction:column;gap:6px;flex:1 1 0;min-width:0;max-width:118px">'+dummy(0)+dummy(1)+'</div></div>';
if(c.type==='magic'){
const dmg=c.no===26?1:c.no===32?3:null;
const eff=c.no===24?'味方1体をHP+2回復':c.no===25?'味方1体に盾（受けるダメージ-1）':c.no===30?'味方全員に盾（受けるダメージ-1）':c.no===27?'敵1体のパワー-1（1ターン）':c.no===28?'味方1体のレベル±1':c.no===29?'敵1体をレベルダウン':c.no===31?'前衛と後衛を入れ替え（どちらかの側）':'';
h+=`<div style="background:#141a33;border-radius:12px;padding:10px;margin:8px 0"><b>${dn(c)}</b> ◆${c.cost}<div class="small">${dmg!==null?'敵1体（前衛・後衛どちらでも選択可）に <b style="font-size:16px;color:#ffd54d">'+dmg+'</b> ダメージ':eff}</div><button data-simmagic="1" style="margin-top:6px">▶ モーション</button></div>`;
}else{
const moves=c.levels[dexSimLv].moves;
h+=moves.map((m,mi)=>{
const cell=(apos,pos)=>{const d=dexSimDamage(apos,m,pos);const sel=apos===dexSimPos;return `<td style="padding:6px 4px;text-align:center;${sel?'background:#3a2f10;':''}">${d===null?'<span class="small">届かない</span>':'<b style="font-size:18px;color:'+(d>0?'#ffd54d':'#9aa3c7')+'">'+d+'</b>'}</td>`};
const totals=[0,1].map(apos=>{const ts=moveTargets(apos,m,dexSimDummyField());if(!ts.length)return '—';if(isSelectRange(m.range))return '単体選択';return ts.reduce((a,t)=>a+t.power,0)});
const note=isSelectRange(m.range)?'単体・対象選択（どちらか1体だけに当たる）':(m.range?'範囲内の両方に当たる':'前衛優先（前衛不在なら後衛）');
const recoil=(m.name==='自爆'||m.name==='大爆発')?'／自分も同ダメージ（反動）':'';
return `<div style="background:#141a33;border-radius:12px;padding:10px;margin:8px 0"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><b>${dmn(m.name)}</b><span class="small">威力${m.power}${m.cost?' ◆'+m.cost:''}${m.range?' ':''}</span><button data-simmove="${mi}">▶ モーション</button></div>`
+`<div style="overflow-x:auto"><table style="width:100%;min-width:340px;border-collapse:collapse;margin-top:6px;font-size:13px"><tr><th style="padding:4px;text-align:left">攻撃側＼ダミー</th><th style="padding:4px">前衛ダミー</th><th style="padding:4px">後衛ダミー</th><th style="padding:4px">合計</th></tr>`
+[0,1].map(apos=>`<tr${apos===dexSimPos?' style="outline:2px solid #ffd54d"':''}><td style="padding:6px 4px">${ROW[apos]}から${apos===dexSimPos?' ◀選択中':''}</td>${cell(apos,0)}${cell(apos,1)}<td style="padding:6px 4px;text-align:center">${totals[apos]}</td></tr>`).join('')
+`</table></div><div class="small">${note}${recoil}</div></div>`;
}).join('');
}
h+='</div>';
box.innerHTML=h;
box.querySelectorAll('[data-simpos]').forEach(b=>b.onclick=()=>{dexSimPos=+b.dataset.simpos;dexSimRender(c)});
box.querySelectorAll('[data-simlv]').forEach(b=>b.onclick=()=>{dexSimLv=+b.dataset.simlv;dexSimRender(c)});
box.querySelectorAll('[data-simfield]').forEach(b=>b.onclick=()=>{dexSimField=b.dataset.simfield;dexSimRender(c)});
box.querySelectorAll('[data-simmove]').forEach(b=>b.onclick=()=>{
const atk=document.getElementById('dexAtk');if(!atk)return;
const m=c.levels[dexSimLv].moves[+b.dataset.simmove];if(!m)return;
let ts=moveTargets(dexSimPos,m,dexSimDummyField());
if(isSelectRange(m.range)&&ts.length>1)ts=[ts.find(t=>t.pos===0)||ts[0]];
const k=fxKind(m,c);
const hits=ts.map(t=>({el:document.getElementById('dexTgt'+t.pos),amount:t.power})).filter(x=>x.el);
if((m.name==='自爆'||m.name==='大爆発'))hits.push({el:atk,amount:m.power});
pushFx({kind:k.kind,icon:k.icon,color:k.color,local:true,fromEl:atk,selfBoom:(m.name==='自爆'||m.name==='大爆発'),hits});playFx();
});
box.querySelectorAll('[data-simmagic]').forEach(b=>b.onclick=()=>{
const atk=document.getElementById('dexAtk');if(!atk)return;
const k=magicFxKind(c);const heal=c.no===24||c.no===25||c.no===28||c.no===30;
const tgt=document.getElementById('dexTgt'+(dexSimField==='back'?1:0));
pushFx({kind:k.kind,icon:k.icon,local:true,fromEl:atk,hits:[{el:heal?atk:tgt,amount:(c.no===26?1:c.no===32?3:null),label:(c.no===24?'+2':c.no===25||c.no===30?'盾！':c.no===27?'攻-1':c.no===28?'Lv±1':c.no===29?'Lv-1':c.no===31?'位置転換':undefined),color:'#8de0a5'}]});playFx();
});
}
function dexShow(no){
 fxQueue=fxQueue.filter(e=>!e.local);
 const c=cardDefs.find(x=>x.no===no);if(!c)return;dexSelected=no;dexRender();
 let h=`<h3 style="margin:4px 0">${c.emoji} No.${String(c.no).padStart(3,'0')} ${dn(c)} <span class="dexSelectedBadge">✓ 選択中</span></h3><div class="small">モチーフ：${c.name}</div><div class="small">${c.cat}／レアリティ${c.rarity}／${c.type==='magic'?'◆'+c.cost:(ruleMode==='new'?'召喚◆不要（スピードバトル）':'召喚◆'+c.cost)}</div>`;
 h+=dexEvoHtml(c);
 if(c.type==='magic')h+=`<p>${c.desc}</p>`;
 else{if(c.no===15)h+='<p><b>特技：</b>「剛角突進」を受けたモンスターは、次の攻撃1回だけパワーが1上がる（レベルは上がらない）。</p>';h+=c.levels.map((l,i)=>`<div style="margin-top:8px"><b>Lv${i+1}</b> HP${l.hp}<br>${l.moves.map(m=>`・${dmn(m.name)}（モチーフ技：${m.name}） 威力${m.power}${m.cost?' ◆'+m.cost:''}${m.range?' 【'+m.range+'】':''}`).join('<br>')}</div>`).join('')}
 h+='<div id="dexSim"></div>';
document.getElementById('dexDetail').innerHTML=h;
document.getElementById('dexDetail').querySelectorAll('[data-dexevo]').forEach(b=>b.onclick=()=>dexShow(+b.dataset.dexevo));
dexSimRender(c);
}
['summonBtn','attackBtn','magicBtn'].forEach(id=>document.getElementById(id).addEventListener('click',()=>document.getElementById('fieldPanel').scrollIntoView({behavior:'smooth',block:'start'})));
document.getElementById('moveArea').addEventListener('click',e=>{if(e.target.closest('button'))document.getElementById('fieldPanel').scrollIntoView({behavior:'smooth',block:'start'})});
document.getElementById('dexBtn').onclick=()=>{document.getElementById('dex').style.display='block';dexRender();dexShow(1)};{let openRules=()=>$('rulesOverlay').classList.remove('hidden');let rb=$('rulesBtn');if(rb)rb.onclick=openRules;let mb=$('menuRulesBtnTop');if(mb)mb.onclick=openRules;let rc=$('rulesCloseBtn');if(rc)rc.onclick=()=>$('rulesOverlay').classList.add('hidden');$('rulesOverlay').addEventListener('click',e=>{if(e.target.id==='rulesOverlay')$('rulesOverlay').classList.add('hidden')})}
document.getElementById('dexClose').onclick=()=>{fxQueue=fxQueue.filter(e=>!e.local);document.getElementById('dex').style.display='none'};
document.getElementById('dexSearch').oninput=dexRender;
document.getElementById('dexFilters').onclick=e=>{let b=e.target.closest('[data-dexf]');if(b){dexFilter=b.dataset.dexf;dexRender()}};
document.getElementById('dexGrid').onclick=e=>{let b=e.target.closest('[data-dex]');if(b)dexShow(+b.dataset.dex)};
