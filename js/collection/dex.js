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
function dexShow(no){
 fxQueue=fxQueue.filter(e=>!e.local);
 const c=cardDefs.find(x=>x.no===no);if(!c)return;dexSelected=no;dexRender();
 let h=`<h3 style="margin:4px 0">${c.emoji} No.${String(c.no).padStart(3,'0')} ${dn(c)} <span class="dexSelectedBadge">✓ 選択中</span></h3><div class="small">モチーフ：${c.name}</div><div class="small">${c.cat}／レアリティ${c.rarity}／${c.type==='magic'?'◆'+c.cost:(ruleMode==='new'?'召喚◆不要（スピードバトル）':'召喚◆'+c.cost)}</div>`;
 h+=dexEvoHtml(c);
 if(c.type==='magic')h+=`<p>${c.desc}</p>`;
 else{if(c.no===15)h+='<p><b>特技：</b>「剛角突進」を受けたモンスターは、次の攻撃1回だけパワーが1上がる（レベルは上がらない）。</p>';h+=c.levels.map((l,i)=>`<div style="margin-top:8px"><b>Lv${i+1}</b> HP${l.hp}<br>${l.moves.map(m=>`・${dmn(m.name)}（モチーフ技：${m.name}） 威力${m.power}${m.cost?' ◆'+m.cost:''}${m.range?' 【'+m.range+'】':''}`).join('<br>')}</div>`).join('')}
 h+='<div style="margin-top:14px"><b>攻撃モーション確認</b><div id="dexStage" style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin:10px 0;padding:14px 10px;background:#141a33;border-radius:12px">'
+'<div class="monster" id="dexAtk" style="flex:1 1 0;min-width:0;max-width:118px"><div class="emoji"><img class="cardArt" src="'+ART[c.no]+'" alt=""></div><div class="name">'+dn(c)+'</div></div>'
+'<div style="font-size:22px">⚔️</div>'
+'<div class="monster enemy" id="dexTgt" style="flex:1 1 0;min-width:0;max-width:118px"><div class="emoji" style="font-size:44px;line-height:72px">🎯</div><div class="name">ダミー</div><div class="stats"><span class="hp">HP 99</span></div></div></div>';
if(c.type==='magic')h+='<button data-dexmagic="1">▶ '+dn(c)+'のモーション</button>';
else{const seen={};c.levels.forEach(l=>l.moves.forEach(m=>{seen[m.name]=m}));
h+=Object.values(seen).map(m=>'<button data-dexmove="'+m.name+'" style="margin:0 6px 6px 0">▶ '+dmn(m.name)+'</button>').join('');}
h+='</div>';
document.getElementById('dexDetail').innerHTML=h;
document.getElementById('dexDetail').querySelectorAll('[data-dexevo]').forEach(b=>b.onclick=()=>dexShow(+b.dataset.dexevo));
document.getElementById('dexDetail').querySelectorAll('[data-dexmove],[data-dexmagic]').forEach(b=>b.onclick=()=>{
const atk=document.getElementById('dexAtk'),tgt=document.getElementById('dexTgt');if(!atk||!tgt)return;
let ev;
if(b.dataset.dexmagic){const k=magicFxKind(c);const heal=c.no===24||c.no===25||c.no===28||c.no===30;
ev={kind:k.kind,icon:k.icon,local:true,fromEl:atk,hits:[{el:heal?atk:tgt,amount:(c.no===26?1:c.no===32?3:null),label:(c.no===24?'+2':c.no===25||c.no===30?'盾！':c.no===27?'攻-1':c.no===28?'Lv±1':c.no===29?'Lv-1':c.no===31?'位置転換':undefined),color:'#8de0a5'}]};}
else{const m=[...c.levels.flatMap(l=>l.moves)].reverse().find(x=>x.name===b.dataset.dexmove);const k=fxKind(m,c);
ev={kind:k.kind,icon:k.icon,color:k.color,local:true,fromEl:atk,selfBoom:(m.name==='自爆'||m.name==='大爆発'),hits:[{el:tgt,amount:m.power}]};}
pushFx(ev);playFx();
});

}
['summonBtn','attackBtn','magicBtn'].forEach(id=>document.getElementById(id).addEventListener('click',()=>document.getElementById('fieldPanel').scrollIntoView({behavior:'smooth',block:'start'})));
document.getElementById('moveArea').addEventListener('click',e=>{if(e.target.closest('button'))document.getElementById('fieldPanel').scrollIntoView({behavior:'smooth',block:'start'})});
document.getElementById('dexBtn').onclick=()=>{document.getElementById('dex').style.display='block';dexRender();dexShow(1)};{let openRules=()=>$('rulesOverlay').classList.remove('hidden');let rb=$('rulesBtn');if(rb)rb.onclick=openRules;let mb=$('menuRulesBtnTop');if(mb)mb.onclick=openRules;let rc=$('rulesCloseBtn');if(rc)rc.onclick=()=>$('rulesOverlay').classList.add('hidden');$('rulesOverlay').addEventListener('click',e=>{if(e.target.id==='rulesOverlay')$('rulesOverlay').classList.add('hidden')})}
document.getElementById('dexClose').onclick=()=>{fxQueue=fxQueue.filter(e=>!e.local);document.getElementById('dex').style.display='none'};
document.getElementById('dexSearch').oninput=dexRender;
document.getElementById('dexFilters').onclick=e=>{let b=e.target.closest('[data-dexf]');if(b){dexFilter=b.dataset.dexf;dexRender()}};
document.getElementById('dexGrid').onclick=e=>{let b=e.target.closest('[data-dex]');if(b)dexShow(+b.dataset.dex)};
