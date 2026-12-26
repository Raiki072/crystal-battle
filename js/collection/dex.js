// カード図鑑
let dexFilter='全部';let dexSelected=1;let dexRule='current';let dexPopupOpen=false;
function dexRender(){
 if(!cardForRule(dexSelected,dexRule))dexSelected=1;const _dt=document.getElementById('dexTitle');if(_dt)_dt.textContent='カード図鑑（全'+cardsForRule(dexRule).length+'枚）';
 const cats=['全部','前衛','後衛','スーパー','マジック'];
 document.getElementById('dexFilters').innerHTML=cats.map(c=>`<button class="secondary" data-dexf="${c}" style="${dexFilter===c?'outline:2px solid #ffd54d':''}">${c}</button>`).join('');
 const q=document.getElementById('dexSearch').value.trim();
 const list=cardsForRule(dexRule).filter(c=>(dexFilter==='全部'||c.cat===dexFilter)&&(!q||dn(c).includes(q)));
 const _sel=cardForRule(dexSelected,dexRule);const _selHidden=_sel&&!list.some(c=>c.no===dexSelected)?`<div style="grid-column:1/-1"><span class="dexSelectedBadge">✓ 選択中</span> No.${String(_sel.no).padStart(3,'0')} ${dn(_sel)}（絞り込みで一覧に表示されていません）</div>`:'';
 document.getElementById('dexGrid').innerHTML=_selHidden+(list.map(c=>`<button class="secondary${dexSelected===c.no?' dexSelected':''}" data-dex="${c.no}" aria-pressed="${dexSelected===c.no}" style="text-align:left;padding:10px">${dexSelected===c.no?'<div><span class="dexSelectedBadge">✓ 選択中</span></div>':''}<div><img class="cardArt" style="width:64px;height:64px" src="${ART[c.no]}" alt=""></div><div>No.${String(c.no).padStart(3,'0')} ${dn(c)}</div><div class="small">${c.cat} R${c.rarity}${c.type==='monster'?' HP'+c.hp:''}</div><div class="small" style="color:#ffd54d">${c.type==='magic'?(typeof origMagicCostLabel==='function'?origMagicCostLabel(c):'◆'+c.cost):c.levels[0].moves.map(m=>dmn(m.name)+' 威力'+m.power+(m.cost?' ◆'+m.cost:'')+(m.range?' 【'+m.range+'】':' 【前衛→敵前衛】')).join('／')}</div></button>`).join('')||'<div>該当なし</div>');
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
function dexClosePopup(){dexPopupOpen=false;const ov=document.getElementById('dexDetailOverlay');if(ov)ov.classList.add('hidden');const card=document.querySelector('[data-dex="'+dexSelected+'"]');if(card&&document.getElementById('dex').style.display!=='none')card.focus({preventScroll:true})}
function dexShow(no,popup){
 fxQueue=fxQueue.filter(e=>!e.local);
 const c=cardForRule(no,dexRule);if(!c)return;dexSelected=no;dexRender();
 let h=`<div style="display:flex;gap:12px;align-items:center"><img class="cardArt" style="width:84px;height:84px;flex:0 0 auto" src="${ART[c.no]}" alt=""><h3>${c.emoji} No.${String(c.no).padStart(3,'0')} ${dn(c)} <span class="dexSelectedBadge">✓ 選択中</span></h3></div><div class="small">${c.cat}／レアリティ${c.rarity}／${c.type==='magic'?(typeof origMagicCostLabel==='function'?origMagicCostLabel(c):'◆'+c.cost):(c.cat==='スーパー'?'直接召喚不可・進化のみ':'召喚◆不要')}</div>`;
 h+=dexEvoHtml(c);
 if(c.type==='magic')h+=`<p>${c.desc}</p>`;
 else{h+='<div style="margin-top:8px;padding:8px 10px;border:1px solid #ffd54d;border-radius:10px;background:#141833"><b>技・射程</b><br>'+c.levels.map((l,i)=>'Lv'+(i+1)+' HP'+l.hp+'：'+l.moves.map(m=>dmn(m.name)+' 威力'+m.power+(m.cost?' ◆'+m.cost:'')+(m.range?' 【'+m.range+'】':' 【前衛→敵前衛のみ】')).join('／')).join('<br>')+'</div>';if(c.no===15)h+='<p><b>特技：</b>「剛角突進」を受けたモンスターは、次の攻撃1回だけパワーが1上がる（レベルは上がらない）。</p>';h+=c.levels.map((l,i)=>`<div style="margin-top:8px"><b>Lv${i+1}</b> HP${l.hp}<br>${l.moves.map(m=>`・${dmn(m.name)} 威力${m.power}${m.cost?' ◆'+m.cost:''}${m.range?' 【'+m.range+'】':' 【前衛→敵前衛のみ】'}`).join('<br>')}</div>`).join('')}
 if(typeof origTraitHtml==='function')h+=origTraitHtml(c); // ORIGINAL_HOOK
document.getElementById('dexDetail').innerHTML=h;
document.getElementById('dexDetail').querySelectorAll('[data-dexevo]').forEach(b=>b.onclick=()=>dexShow(+b.dataset.dexevo,true));
 if(popup){dexPopupOpen=true;const ov=document.getElementById('dexDetailOverlay');ov.classList.remove('hidden');document.getElementById('dexDetailBox').scrollTop=0;document.getElementById('dexDetailCloseX').focus({preventScroll:true})}
}
['summonBtn','attackBtn','magicBtn'].forEach(id=>document.getElementById(id).addEventListener('click',()=>document.getElementById('fieldPanel').scrollIntoView({behavior:'smooth',block:'start'})));
document.getElementById('moveArea').addEventListener('click',e=>{if(e.target.closest('button'))document.getElementById('fieldPanel').scrollIntoView({behavior:'smooth',block:'start'})});
document.getElementById('dexBtn').onclick=()=>{document.getElementById('dex').style.display='block';dexPopupOpen=false;document.getElementById('dexDetailOverlay').classList.add('hidden');dexRender();dexShow(1)};{let openRules=()=>$('rulesOverlay').classList.remove('hidden');let rb=$('rulesBtn');if(rb)rb.onclick=openRules;let mb=$('menuRulesBtnTop');if(mb)mb.onclick=openRules;let rc=$('rulesCloseBtn');if(rc)rc.onclick=()=>$('rulesOverlay').classList.add('hidden');$('rulesOverlay').addEventListener('click',e=>{if(e.target.id==='rulesOverlay')$('rulesOverlay').classList.add('hidden')})}
document.getElementById('dexClose').onclick=()=>{fxQueue=fxQueue.filter(e=>!e.local);dexPopupOpen=false;document.getElementById('dexDetailOverlay').classList.add('hidden');document.getElementById('dex').style.display='none'};
document.getElementById('dexDetailCloseX').onclick=dexClosePopup;
document.getElementById('dexDetailCloseBtn').onclick=dexClosePopup;
document.getElementById('dexDetailOverlay').addEventListener('click',e=>{if(e.target.id==='dexDetailOverlay')dexClosePopup()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&dexPopupOpen)dexClosePopup()});
document.getElementById('dexSearch').oninput=dexRender;
document.getElementById('dexFilters').onclick=e=>{let b=e.target.closest('[data-dexf]');if(b){dexFilter=b.dataset.dexf;dexRender()}};
document.getElementById('dexGrid').onclick=e=>{let b=e.target.closest('[data-dex]');if(b)dexShow(+b.dataset.dex,true)};
