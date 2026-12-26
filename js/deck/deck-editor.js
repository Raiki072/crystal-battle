// デッキ編集画面
// ===== デッキ編集 =====
// まずランダムでデッキ（前衛5+後衛5+マジック枠4）を決め、編集するか確認する。編集時のみモンスター10枚の前衛/後衛内訳は自由、同じキャラは2枚まで。
let deckComp=null,deckEditCb=null,deckEditSel=null,deckEditNote='';
let deckEditRule='current',deckEditFromMenu=false,deckCompFromDraft=false;const deckEditComps={current:null,new:null};
const deckRuleName=r=>r==='new'?'スピードバトル':'オリジナル';
function askDeckEdit(cb){try{bgmSetDeck(true)}catch(e){}resetFx();deckEditFromMenu=false;deckEditRule=ruleMode==='new'?'new':'current';const draft=restoreDeckDraft(deckEditRule);deckCompFromDraft=!!draft;deckComp=draft||deckEditComps[deckEditRule]||genDeckComp(deckEditRule);deckComp=compForRule(deckComp,deckEditRule);deckEditComps[deckEditRule]=deckComp;deckEditCb=cb;deckEditSel=null;deckEditNote=(draft&&draft._repairNote)||'';if(!draft&&ownedOnlyMode())sanitizeDeckComp();if(ownedOnlyMode()&&ownedDeckBad(deckComp))deckEditNote+=' 「所持カードだけ」オンでは未所持・重複カードが入っているためこのまま開始できません。差し替えるか「所持カードだけ」をオフにしてね（編集中デッキ自体はそのまま残ります）。';renderDeckEdit(false);$('deckEditOverlay').classList.remove('hidden')}
function openMenuDeckEdit(rule){if(matchState==='seeking'||matchState==='claiming'||matchState==='matched'){stopMatchmaking();matchStatusSet('デッキ編集を開いたので、対戦相手探しをやめました')}else if(matchConnecting){cleanupOnline();matchStatusSet('デッキ編集を開いたので、相手との接続をやめました');matchUi()}try{bgmSetDeck(true)}catch(e){}resetFx();deckEditFromMenu=true;deckEditRule=rule==='new'?'new':'current';deckEditCb=null;deckEditSel=null;deckEditNote='';const draft=restoreDeckDraft(deckEditRule);deckCompFromDraft=!!draft;const fresh=!draft&&!deckEditComps[deckEditRule];deckComp=draft||deckEditComps[deckEditRule]||genDeckComp(deckEditRule);deckComp=compForRule(deckComp,deckEditRule);deckEditComps[deckEditRule]=deckComp;deckEditNote=(draft&&draft._repairNote)||'';if(fresh&&ownedOnlyMode())sanitizeDeckComp();if(ownedOnlyMode()&&ownedDeckBad(deckComp))deckEditNote+=' 「所持カードだけ」オンでは未所持・重複カードが入っているためこのまま開始・保存できません。差し替えるか「所持カードだけ」をオフにしてね（編集中デッキ自体はそのまま残ります）。';renderDeckEdit(true);$('deckEditOverlay').classList.remove('hidden')}
function switchDeckEditRule(rule){if(!deckEditFromMenu||rule===deckEditRule)return;cacheDeckDraft();deckEditRule=rule;deckEditSel=null;deckEditNote='';const draft=restoreDeckDraft(rule);deckCompFromDraft=!!draft;const fresh=!draft&&!deckEditComps[rule];deckComp=draft||deckEditComps[rule]||genDeckComp(rule);deckComp=compForRule(deckComp,rule);deckEditComps[rule]=deckComp;deckEditNote=(draft&&draft._repairNote)||'';if(fresh&&ownedOnlyMode())sanitizeDeckComp();if(ownedOnlyMode()&&ownedDeckBad(deckComp))deckEditNote+=' 「所持カードだけ」オンでは未所持・重複カードが入っているためこのまま開始・保存できません。差し替えるか「所持カードだけ」をオフにしてね（編集中デッキ自体はそのまま残ります）。';renderDeckEdit(true)}

function deckCardDetailHtml(c){
 if(!c)return '';
 let h='<div style="text-align:left;border:1px solid #ffd54d;border-radius:10px;padding:8px 10px;margin:0 0 8px;background:#141833">'
 +'<div style="display:flex;gap:10px;align-items:center"><img class="cardArt" style="width:56px;height:56px" src="'+ART[c.no]+'" alt=""><div><b>No.'+String(c.no).padStart(3,'0')+' '+dn(c)+'</b><div class="small">'+c.cat+'／★'+c.rarity+(c.type==='magic'?'／'+(typeof origMagicCostLabel==='function'?origMagicCostLabel(c):'◆'+c.cost):(c.cat==='スーパー'?'／直接召喚不可・進化のみ':'／召喚◆不要'))+(c.original?'／オリジナルカード':'')+'／'+cardRuleName(deckEditRule)+'の能力'+(cardRuleDiffers(c.no)?'（※ルールで能力が違う）':'')+'</div></div></div>';
 if(c.trait)h+='<div class="small" style="margin-top:6px"><b>特性：</b>'+c.trait+'</div>';
 if(c.type==='magic')h+='<div class="small" style="margin-top:6px">'+(c.desc||'')+'</div>';
 else h+=c.levels.map((l,i)=>'<div class="small" style="margin-top:6px"><b>Lv'+(i+1)+'</b> HP'+l.hp+' 攻'+l.atk+'<br>'+l.moves.map(m=>'・'+dmn(m.name)+' 威力'+m.power+(m.cost?' ◆'+m.cost:'')+(m.range?' 【'+m.range+'】':'')).join('<br>')+'</div>').join('');
 const supName=BASE2SUPER[c.name];
 if(supName){const sup=cardByNameForRule(supName,deckEditRule);if(sup)h+='<div class="small" style="margin-top:6px">🌟 進化先：'+dn(sup)+'</div>'}
 const baseName=Object.keys(BASE2SUPER).find(k=>BASE2SUPER[k]===c.name);
 if(baseName){const base=cardByNameForRule(baseName,deckEditRule);if(base)h+='<div class="small" style="margin-top:6px">🌟 進化元：'+dn(base)+'</div>'}
 return h+'</div>';
}
function deckCardBtn(c,group,key,sel){return `<button class="secondary" data-deck="${group}:${key}" style="padding:6px 2px;${sel?'outline:3px solid var(--cyan);':''}"><div><img class="cardArt" style="width:48px;height:48px" src="${ART[c.no]}" alt=""></div><div style="font-size:11px;line-height:1.3">${dn(c)}</div><div class="small">${c.cat}${c.type==='monster'?' HP'+c.hp+' 攻'+c.atk:' '+(typeof origMagicCostLabel==='function'?origMagicCostLabel(c):'◆'+c.cost)}</div>${group==='pool'&&c.type==='monster'?'<div class="small" style="font-size:10px;line-height:1.25">'+c.levels.map((l,i)=>'Lv'+(i+1)+' HP'+l.hp+'/'+l.moves.map(m=>dmn(m.name)+m.power).join('・')).join('<br>')+'</div>':''}${group==='pool'&&c.trait?'<div class="small" style="font-size:10px;line-height:1.25">特性あり</div>':''}</button>`}

// ===== 保存デッキ =====
let deckEditEditing=false;
function escHtml(t){return String(t).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))}
let savedDeckNameRule=null;
function renderSavedDecks(){const el=$('savedDeckArea');if(!el)return;const decks=loadSavedDecks(deckEditRule);const _prevNameEl=$('savedDeckName');const _keepName=(_prevNameEl&&savedDeckNameRule===deckEditRule)?_prevNameEl.value:'';savedDeckNameRule=deckEditRule;
 el.innerHTML=`<div class="savedDeckBox"><p class="small" style="margin:0 0 6px"><b>💾 保存デッキ（${deckRuleName(deckEditRule)}用・${decks.length}/20件）</b></p>`
 +`<div style="border:2px solid #ffd54d;border-radius:12px;padding:8px;margin:0 0 10px;background:#141833"><p style="margin:0 0 6px;font-weight:800">📤📥 デッキのファイル書き出し／取り込み</p><div style="display:grid;grid-template-columns:1fr;gap:6px"><button id="deckExportCurrentBtn" title="今表示しているデッキをJSONファイルに書き出す" style="padding:12px 10px;font-size:15px">📤 今のデッキを書き出し</button><button class="secondary" id="deckExportAllBtn" title="両ルールの保存デッキ全部を1つのJSONファイルに書き出す" style="padding:12px 10px;font-size:15px">📤 保存デッキ全部を書き出し</button><button class="secondary" id="deckImportBtn" title="書き出したJSONファイルを取り込む" style="padding:12px 10px;font-size:15px">📥 ファイルから取り込み</button></div><input type="file" id="deckImportFile" accept=".json,application/json,text/plain" style="display:none"><p class="small" style="margin:6px 0 0">書き出しはJSONファイルのダウンロード。取り込みは既存デッキを上書きせず追加するよ（同じ名前で中身が違うものは「（取り込み）」付きの別名、同じ中身・上限20件超え・成立していないデッキは飛ばして理由を表示）。</p></div>`
 +(decks.length?decks.map((d,i)=>`<div class="savedDeckRow"><div class="sdNameRow"><span class="sdName">${d.locked?'🔒 ':''}${escHtml(d.name)}</span>${deletedCardsIn(d).length?'<div class="small" style="color:#ffb74d">⚠️ 削除されたカード'+deletedCardsIn(d).map(deletedCardLabel).join('、')+'が入っています。「使う」で該当枠だけ差し替えて編集できます（元の保存デッキは保存し直すまで変わりません）</div>':''}<button class="secondary sdRenameBtn" data-sd-rename="${i}" title="デッキ名を変更する" ${d.locked?'disabled style="opacity:.45"':''}>✏️ 名前変更</button></div><div class="sdBtns" style="grid-template-columns:repeat(5,minmax(0,1fr))"><button data-sd-use="${i}">使う</button><button class="secondary" data-sd-export="${i}" title="このデッキをファイルに書き出す">📤 書出</button><button class="secondary" data-sd-copy="${i}" title="このデッキを複製する">📋 コピー</button><button class="secondary" data-sd-lock="${i}" title="${d.locked?'ロック解除':'ロックする'}">${d.locked?'🔒 解除':'🔓 ロック'}</button><button class="secondary" data-sd-del="${i}" ${d.locked?'disabled style="opacity:.45"':''}>削除</button></div></div>`).join(''):'<p class="small" style="margin:0 0 6px">保存したデッキはまだないよ</p>')
 +`<div class="savedDeckSaveRow"><input id="savedDeckName" maxlength="20" placeholder="デッキ名（空欄なら自動）"><button class="secondary" id="savedDeckSaveBtn">今のデッキを保存</button></div></div>`;
 const _nameEl=$('savedDeckName');if(_nameEl&&_keepName)_nameEl.value=_keepName;
 el.querySelectorAll('[data-sd-use]').forEach(b=>b.onclick=()=>{const d=loadSavedDecks(deckEditRule)[+b.dataset.sdUse];const comp=d&&savedToComp(d,deckEditRule);if(!comp){const rep=d&&repairDeletedDeck(d,deckEditRule);if(rep){deckComp=rep.comp;if(deckEditFromMenu)deckEditComps[deckEditRule]=rep.comp;deckEditSel=null;deckEditNote=' 保存デッキ「'+d.name+'」には削除されたカード'+deletedRepairText(rep.replaced)+'が入っていたので、その枠だけ差し替えて編集画面に読み込みました。元の保存デッキは、保存し直すまで変わりません。差し替え先を変えたいときはカードをタップしてね。'+((ownedOnlyMode()&&ownedDeckBad(rep.comp))?'ただし「所持カードだけ」オンでは未所持・重複カードが入っているためこのまま開始・保存できません。差し替えるか「所持カードだけ」をオフにしてね。':'');renderDeckEdit(true);return}const _del=d?deletedCardsIn(d):[];deckEditNote=_del.length?' この保存デッキには削除されたカード'+_del.map(deletedCardLabel).join('、')+'が入っていて、差し替え先が見つからないかほかの問題もあるため読み込めませんでした。デッキ自体は残っています。':(deckEditRule==='new'&&savedDeckHasOriginalOnly(d))?' この保存デッキにはオリジナルカード（オリジナルモードのみ）が入っているため、スピードバトルでは使えません。デッキ自体は残っています。':' 保存デッキを読み込めませんでした。';renderDeckEdit(deckEditEditing);return}deckComp=comp;if(deckEditFromMenu)deckEditComps[deckEditRule]=comp;deckEditSel=null;deckEditNote=' 保存デッキ「'+d.name+'」を読み込みました。'+((ownedOnlyMode()&&ownedDeckBad(comp))?'ただし「所持カードだけ」オンでは未所持・重複カードが入っているためこのまま開始・保存できません。差し替えるか「所持カードだけ」をオフにしてね。':'')+((ownedOnlyMode()&&ownedDeckBad(comp))?'':(deckEditFromMenu?'このまま対戦で使うなら保存済みなのでそのままでOK。変えたら保存し直してね。':'そのまま開始か、編集してね。'));renderDeckEdit(true)});
 el.querySelectorAll('[data-sd-copy]').forEach(b=>b.onclick=()=>{const decks2=loadSavedDecks(deckEditRule);const idx=+b.dataset.sdCopy;const d=decks2[idx];if(!d)return;if(decks2.length>=20){deckEditNote=' 保存デッキは'+deckRuleName(deckEditRule)+'用で上限20件だよ。コピーする前にどれか削除してね。';renderDeckEdit(deckEditEditing);return}if(!savedToComp(d,deckEditRule)){const _delC=deletedCardsIn(d);deckEditNote=_delC.length?' この保存デッキには削除されたカード'+_delC.map(deletedCardLabel).join('、')+'が入っているためコピーできません。「使う」で該当枠を差し替えて直してから保存してね。':(deckEditRule==='new'&&savedDeckHasOriginalOnly(d))?' この保存デッキにはオリジナルカード（オリジナルモードのみ）が入っているため、スピードバトル用にはコピーできません。':' この保存デッキは壊れているためコピーできません。';renderDeckEdit(deckEditEditing);return}let name='';for(let n=1;;n++){const suffix=n===1?'のコピー':'のコピー'+n;name=d.name.slice(0,Math.max(1,20-suffix.length))+suffix;if(!decks2.some(x=>x.name===name))break}const copy={name:name,front:d.front.slice(),back:d.back.slice(),magic:d.magic.slice(),ts:Date.now()};decks2.splice(idx+1,0,copy);deckEditNote=storeSavedDecks(decks2,deckEditRule)?' 保存デッキ「'+d.name+'」を「'+name+'」としてコピーしました（ロックは引き継いでいません）。':' コピーを保存できませんでした。ブラウザの保存容量やプライベートモードを確認してね。';renderDeckEdit(deckEditEditing)});
 el.querySelectorAll('[data-sd-rename]').forEach(b=>b.onclick=()=>{const decks2=loadSavedDecks(deckEditRule);const idx=+b.dataset.sdRename;const d=decks2[idx];if(!d)return;if(d.locked){deckEditNote=' 「'+d.name+'」はロック中なので名前を変更できません。先に🔒解除してね。';renderDeckEdit(deckEditEditing);return}const r=renameSavedDeck(decks2,idx,prompt('新しいデッキ名を入力してね（20文字まで）',d.name));if(r.ok&&!storeSavedDecks(decks2,deckEditRule))deckEditNote=' 名前変更を保存できませんでした。ブラウザの保存容量やプライベートモードを確認してね。';else if(r.msg)deckEditNote=r.msg;if(r.ok||r.msg)renderDeckEdit(deckEditEditing)});
 el.querySelectorAll('[data-sd-lock]').forEach(b=>b.onclick=()=>{const decks2=loadSavedDecks(deckEditRule);const d=decks2[+b.dataset.sdLock];if(!d)return;const _was=d.locked;d.locked=!d.locked;deckEditNote=storeSavedDecks(decks2,deckEditRule)?' 保存デッキ「'+d.name+'」を'+(d.locked?'ロックしました。削除・上書きできなくなります。':'ロック解除しました。'):' ロック状態を保存できませんでした（'+(_was?'ロック中':'未ロック')+'のままです）。ブラウザの保存容量やプライベートモードを確認してね。';renderDeckEdit(deckEditEditing)});
  el.querySelectorAll('[data-sd-del]').forEach(b=>b.onclick=()=>{const decks2=loadSavedDecks(deckEditRule);const d=decks2[+b.dataset.sdDel];if(!d)return;if(d.locked){deckEditNote=' 「'+d.name+'」はロック中なので削除できません。先に🔒解除してね。';renderDeckEdit(deckEditEditing);return}if(!confirm('保存デッキ「'+d.name+'」を削除しますか？'))return;decks2.splice(+b.dataset.sdDel,1);deckEditNote=storeSavedDecks(decks2,deckEditRule)?' 保存デッキ「'+d.name+'」を削除しました。':' 削除を保存できませんでした。ブラウザの保存容量やプライベートモードを確認してね。';renderDeckEdit(deckEditEditing)});
 el.querySelectorAll('[data-sd-export]').forEach(b=>b.onclick=()=>{const d=loadSavedDecks(deckEditRule)[+b.dataset.sdExport];if(!d)return;try{downloadDeckFile('crystal-battle-deck-'+deckFileNamePart(d.name)+'-'+deckFileStamp()+'.json',deckExportSingle(d,deckEditRule));deckEditNote=' 保存デッキ「'+d.name+'」（'+deckRuleName(deckEditRule)+'用）をファイルに書き出しました。'}catch(e){deckEditNote=' 書き出しに失敗しました。ブラウザのダウンロード設定を確認してね。'}renderDeckEdit(deckEditEditing)});
 const _expCur=$('deckExportCurrentBtn');if(_expCur)_expCur.onclick=()=>{if(!deckComp){deckEditNote=' 書き出すデッキがありません。';renderDeckEdit(deckEditEditing);return}const _nm=($('savedDeckName')&&$('savedDeckName').value.trim())||'今のデッキ';const entry=compToSaved(_nm.slice(0,20));if(!savedToComp(entry,deckEditRule)){deckEditNote=' このデッキは成立していないため書き出せません。マジック枠は重複なしで、スーパーは進化元と紐づく1枚までだよ。';renderDeckEdit(deckEditEditing);return}if(deckOathBad(deckComp)){deckEditNote=' 書き出せません。'+OATH_DECK_MSG;renderDeckEdit(deckEditEditing);return}try{downloadDeckFile('crystal-battle-deck-'+deckFileNamePart(entry.name)+'-'+deckFileStamp()+'.json',deckExportSingle(entry,deckEditRule));deckEditNote=' 今のデッキ「'+entry.name+'」（'+deckRuleName(deckEditRule)+'用）をファイルに書き出しました。'}catch(e){deckEditNote=' 書き出しに失敗しました。ブラウザのダウンロード設定を確認してね。'}renderDeckEdit(deckEditEditing)};
 const _expAll=$('deckExportAllBtn');if(_expAll)_expAll.onclick=()=>{const all=loadSavedDecksByRule();const total=all.current.length+all.new.length;if(!total){deckEditNote=' 保存デッキがまだないので書き出すものがありません。先に「今のデッキを保存」するか、「今のデッキを書き出し」を使ってね。';renderDeckEdit(deckEditEditing);return}try{downloadDeckFile('crystal-battle-decks-'+deckFileStamp()+'.json',deckExportBundle(all));deckEditNote=' 保存デッキ全部（オリジナル用'+all.current.length+'件・スピードバトル用'+all.new.length+'件）を1ファイルに書き出しました。'}catch(e){deckEditNote=' 書き出しに失敗しました。ブラウザのダウンロード設定を確認してね。'}renderDeckEdit(deckEditEditing)};
 const _impBtn=$('deckImportBtn'),_impFile=$('deckImportFile');
 if(_impBtn&&_impFile){_impBtn.onclick=()=>{_impFile.value='';_impFile.click()};
  _impFile.onchange=()=>{const f=_impFile.files&&_impFile.files[0];if(!f)return;
   if(f.size>1024*1024){deckEditNote=' ファイルが大きすぎます（1MBまで）。デッキの書き出しファイルを選んでね。';renderDeckEdit(deckEditEditing);return}
   const reader=new FileReader();
   reader.onerror=()=>{deckEditNote=' ファイルを読み込めませんでした。もう一度選んでね。';renderDeckEdit(deckEditEditing)};
   reader.onload=()=>{const items=parseDeckImport(String(reader.result||''),deckEditRule);
    if(!items){deckEditNote=' このファイルはデッキの書き出しファイルとして読めませんでした。中身は変更していません。';renderDeckEdit(deckEditEditing);return}
    const res=mergeImportedDecks(loadSavedDecksByRule(),items);
    if(res.added&&!storeSavedDecksByRule(res.all)){deckEditNote=' 取り込みを保存できませんでした。ブラウザの保存容量やプライベートモードを確認してね（既存デッキはそのままです）。';renderDeckEdit(deckEditEditing);return}
    deckEditNote=' ファイルから'+res.added+'件取り込みました'+(res.renamed?'（うち'+res.renamed+'件は名前が重なったので「（取り込み）」付きの別名）':'')+'。'+(res.skipped.length?'飛ばしたもの：'+res.skipped.join('／')+'。':'')+(res.added?'「使う」で呼び出せるよ。':'');
    renderDeckEdit(deckEditEditing)};
   reader.readAsText(f)}}
 const sb=$('savedDeckSaveBtn');if(sb)sb.onclick=()=>{const decks2=loadSavedDecks(deckEditRule);let name=($('savedDeckName').value||'').trim().slice(0,20);if(!name){let n=1;while(decks2.some(d=>d.name==='デッキ'+n))n++;name='デッキ'+n}if(deckOathBad(deckComp)){deckEditNote=' 保存できません。'+OATH_DECK_MSG;renderDeckEdit(deckEditEditing);return}const entry=compToSaved(name);if(!savedToComp(entry,deckEditRule)){deckEditNote=' このデッキは保存できません。マジック枠は重複なしで、スーパーは進化元と紐づく1枚までだよ。進化元を入れるか、マジック枠を差し替えてね。';renderDeckEdit(deckEditEditing);return}if(ownedOnlyMode()&&ownedDeckBad(deckComp)){deckEditNote=' 所持カードが足りないため保存できません。未所持カードを差し替えるか、「所持カードだけ」をオフにしてね。';renderDeckEdit(deckEditEditing);return}const ix=decks2.findIndex(d=>d.name===name);if(ix>=0&&decks2[ix].locked){deckEditNote=' 「'+name+'」はロック中なので上書きできません。先に🔒解除するか、別の名前で保存してね。';renderDeckEdit(deckEditEditing);return}if(ix>=0&&!confirm('保存デッキ「'+name+'」を上書きしますか？'))return;if(ix<0&&decks2.length>=20){deckEditNote=' 保存デッキは'+deckRuleName(deckEditRule)+'用で上限20件だよ。どれか削除するか、同じ名前で上書きしてね。';renderDeckEdit(deckEditEditing);return}if(ix>=0)decks2[ix]=entry;else decks2.push(entry);if(!storeSavedDecks(decks2,deckEditRule)){deckEditNote=' 保存できませんでした。ブラウザの保存容量やプライベートモードを確認してね（編集中デッキ自体はこの画面に残ります）。';renderDeckEdit(deckEditEditing);return}const _sn=$('savedDeckName');if(_sn)_sn.value='';deckEditNote=' デッキ「'+name+'」を'+deckRuleName(deckEditRule)+'用に保存しました。対戦開始時の画面で「使う」で呼び出せるよ。';renderDeckEdit(deckEditEditing)}}
function renderDeckEdit(editing){deckEditEditing=editing;if(editing&&!cacheDeckDraft()&&deckEditNote.indexOf('キャッシュ保存に失敗')<0)deckEditNote+=' 編集中デッキのキャッシュ保存に失敗しました。閉じると残らないかもしれません。';syncOwnedOnlyChecks();renderSavedDecks();
 $('deckEditTitle').textContent=editing?('デッキ編集（'+deckRuleName(deckEditRule)+'）'):('デッキが決まりました（'+deckRuleName(deckEditRule)+'）');
 const tabC=$('deckTabCurrent'),tabN=$('deckTabNew');
 if(tabC&&tabN){tabC.classList.toggle('on',deckEditRule==='current');tabN.classList.toggle('on',deckEditRule==='new');tabC.disabled=!deckEditFromMenu&&deckEditRule!=='current';tabN.disabled=!deckEditFromMenu&&deckEditRule!=='new';tabC.onclick=()=>switchDeckEditRule('current');tabN.onclick=()=>switchDeckEditRule('new')}
 $('deckEditDone').textContent=deckEditFromMenu?'編集完了してメニューへ':'編集完了して開始';
 const fc=[...deckComp.front,...deckComp.back].filter(c=>c.cat==='前衛').length,bc=10-fc;
 $('deckEditMsg').textContent=editing?('カードをタップ→候補から差し替え。モンスター10枚（前衛'+fc+'・後衛'+bc+'、同じキャラ2枚まで）＋マジック枠4。'+(ownedOnlyMode()?'（所持カードだけ）':'')+(deckEditFromMenu?' 編集中デッキは自動でキャッシュされるよ。複数残すなら名前を付けて保存してね。':'') ):(deckCompFromDraft?'前回の編集中デッキです。編集しますか？ 保存デッキは「使う」から、ランダムにしたいときは🎲ボタンから。':'ランダムで選びました。編集しますか？ 保存デッキは「使う」から。');
 const sec=(title,group,arr)=>`<p class="small" style="text-align:left;margin:10px 0 4px">${title}</p><div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px">${arr.map((c,i)=>deckCardBtn(c,group,i,deckEditSel&&deckEditSel.group===group&&deckEditSel.i===i)).join('')}</div>`;
 if(editing){
  const monBtns=[...deckComp.front.map((c,i)=>deckCardBtn(c,'front',i,deckEditSel&&deckEditSel.group==='front'&&deckEditSel.i===i)),...deckComp.back.map((c,i)=>deckCardBtn(c,'back',i,deckEditSel&&deckEditSel.group==='back'&&deckEditSel.i===i))].join('');
  $('deckEditList').innerHTML=`<p class="small" style="text-align:left;margin:10px 0 4px">モンスター（10枚・前衛${fc}／後衛${bc}）</p><div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px">${monBtns}</div>`+sec('マジック枠（4枚）','magic',deckComp.magic);
 }else{
  $('deckEditList').innerHTML=sec('前衛（5枚）','front',deckComp.front)+sec('後衛（5枚）','back',deckComp.back)+sec('マジック枠（4枚）','magic',deckComp.magic);
 }
 const show=(id,on)=>{if(on)$(id).classList.remove('hidden');else $(id).classList.add('hidden')};
 show('deckEditYes',!editing);show('deckEditNo',!editing);show('deckEditDone',editing);
 const nb=$('deckEditNoteBar');if(nb){const _oathWarn=deckOathBad(deckComp)?OATH_DECK_MSG:'';const _note=(deckEditNote.trim()+' '+_oathWarn).trim();nb.textContent=_note;nb.classList.toggle('hidden',!_note)}
 const ob=$('deckEditOwnedOffBtn');if(ob)ob.classList.toggle('hidden',deckEditFromMenu||deckEditNote.indexOf('所持カードが足りないため開始できません')<0);
 renderDeckPool(editing);
 document.querySelectorAll('[data-deck]').forEach(b=>{if(b.dataset.deck.startsWith('pool:'))return;b.onclick=()=>{let[g,i]=b.dataset.deck.split(':');deckEditSel={group:g,i:+i};if(editing)deckEditNote='';renderDeckEdit(editing)}});
}
function deckPoolFor(group){
 const selNo=deckEditSel?deckComp[deckEditSel.group][deckEditSel.i].no:null;
 if(group==='front'||group==='back'){
  const counts={};
  [...deckComp.front,...deckComp.back].forEach(c=>counts[c.no]=(counts[c.no]||0)+1);
  if(selNo!=null)counts[selNo]--;
  return cardsForRule(deckEditRule).filter(c=>c.type==='monster'&&c.cat!=='スーパー'&&(counts[c.no]||0)<2&&(!ownedOnlyMode()||(counts[c.no]||0)<Math.min(2,ownedCount(c.no))));
 }
 const used=new Set(deckComp.magic.map(c=>c.no));
 if(deckEditSel&&deckEditSel.group==='magic')used.delete(selNo);
 const hasSuper=deckComp.magic.some((c,i)=>c.cat==='スーパー'&&!(deckEditSel&&deckEditSel.group==='magic'&&deckEditSel.i===i));
 const bases=new Set([...deckComp.front,...deckComp.back].map(c=>BASE2SUPER[c.name]).filter(Boolean));
 return cardsForRule(deckEditRule).filter(c=>!used.has(c.no)&&(!ownedOnlyMode()||ownedCount(c.no)>0)&&(c.no!==39||[...deckComp.front,...deckComp.back].some(x=>x.no===1))&&(c.type==='magic'||(!hasSuper&&c.cat==='スーパー'&&bases.has(c.name))));
}
function renderDeckPool(editing){
 const el=$('deckEditPool');
 if(!deckEditSel){el.innerHTML=editing?'<p class="small" style="margin:0">上のカードをタップするとステータスと候補が出ます。</p>':'<p class="small" style="margin:0">カードをタップするとステータスが見られます。</p>';return}
 if(!editing){el.innerHTML=deckCardDetailHtml(deckComp[deckEditSel.group][deckEditSel.i]);return}
 const pool=deckPoolFor(deckEditSel.group);
 el.innerHTML=deckCardDetailHtml(deckComp[deckEditSel.group][deckEditSel.i])+`<p class="small" style="text-align:left;margin:0 0 4px">${dn(deckComp[deckEditSel.group][deckEditSel.i])} → 差し替え候補（タップで差し替え、ステータスは各カード下）</p><div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px">${pool.map(c=>deckCardBtn(c,'pool',c.no,false)).join('')||'<p class="small">候補なし</p>'}</div>`;
 el.querySelectorAll('[data-deck]').forEach(b=>b.onclick=()=>swapDeckCard(+b.dataset.deck.split(':')[1]));
}
function fixDeckSuper(){
 const bases=new Set([...deckComp.front,...deckComp.back].map(c=>BASE2SUPER[c.name]).filter(Boolean));
 deckComp.magic=deckComp.magic.map(c=>{
  if(c.cat==='スーパー'&&!bases.has(c.name)){
   const used=new Set([...deckComp.front,...deckComp.back,...deckComp.magic].map(x=>x.no));
   const cand=cardsForRule(deckEditRule).filter(x=>x.type==='magic'&&!used.has(x.no)&&(x.no!==39||[...deckComp.front,...deckComp.back].some(y=>y.no===1))&&(!ownedOnlyMode()||ownedCount(x.no)>0));
   if(cand.length){deckEditNote=' 進化元がいなくなった'+dn(c)+'はマジックに差し替えました。';return cand[Math.floor(Math.random()*cand.length)]}deckEditNote=' 進化元がいなくなった'+dn(c)+'の差し替え候補（所持マジック）がないよ。このままでは開始・保存できないので、進化元を戻すかマジック枠を差し替えてね。';
  }
  return c});
}
function swapDeckCard(no){
 const c=cardForRule(no,deckEditRule);if(!c||!deckEditSel)return;if(ownedOnlyMode()&&ownedCount(c.no)<=0){deckEditNote=' 未所持のカードは選べません。';renderDeckEdit(true);return}
 if(deckEditSel.group==='magic'){if(c.type==='monster'&&c.cat!=='スーパー')return;if(c.no===39&&![...deckComp.front,...deckComp.back].some(x=>x.no===1)){deckEditNote=' '+OATH_DECK_MSG;renderDeckEdit(true);return}}
 else{
  if(c.type!=='monster'||c.cat==='スーパー')return;
  let cnt=0;['front','back'].forEach(g=>deckComp[g].forEach((x,i)=>{if(!(g===deckEditSel.group&&i===deckEditSel.i)&&x.no===c.no)cnt++}));
  if(cnt>=2){deckEditNote=' 同じキャラは2枚までです。';renderDeckEdit(true);return}
 }
 deckEditNote='';
 deckComp[deckEditSel.group][deckEditSel.i]=c;
 fixDeckSuper();
 if(deckOathBad(deckComp))deckEditNote=' '+OATH_DECK_MSG;
 renderDeckEdit(true);
}
function sanitizeDeckComp(){
if(ownedOnlyMode()){
const col=loadCollection(),usedCnt={};
const takeOwned=(pred,limit)=>{const cand=shuf(cardsForRule(deckEditRule).filter(x=>pred(x)&&(usedCnt[x.no]||0)<Math.min(limit,col[x.no]||0)));if(!cand.length)return null;usedCnt[cand[0].no]=(usedCnt[cand[0].no]||0)+1;return cand[0]};
['front','back'].forEach(g=>{deckComp[g]=deckComp[g].map(c=>{
if(c.type==='monster'&&c.cat!=='スーパー'&&(usedCnt[c.no]||0)<Math.min(2,col[c.no]||0)){usedCnt[c.no]=(usedCnt[c.no]||0)+1;return c}
return takeOwned(x=>x.type==='monster'&&x.cat!=='スーパー',2)||c})});
const bases0=new Set([...deckComp.front,...deckComp.back].map(c=>BASE2SUPER[c.name]).filter(Boolean));
let supUsed=false;
deckComp.magic=deckComp.magic.map(c=>{
const okMagic=c.type==='magic'&&(col[c.no]||0)>0&&!(usedCnt['m'+c.no]);
const okSuper=c.cat==='スーパー'&&bases0.has(c.name)&&(col[c.no]||0)>0&&!supUsed;
if(okMagic){usedCnt['m'+c.no]=1;return c}
if(okSuper){supUsed=true;return c}
const cand=shuf(cardsForRule(deckEditRule).filter(x=>x.type==='magic'&&(x.no!==39||[...deckComp.front,...deckComp.back].some(y=>y.no===1))&&(col[x.no]||0)>0&&!usedCnt['m'+x.no]));
if(cand.length){usedCnt['m'+cand[0].no]=1;return cand[0]}
const supCand=shuf(cardsForRule(deckEditRule).filter(x=>x.cat==='スーパー'&&bases0.has(x.name)&&(col[x.no]||0)>0&&!supUsed));
if(supCand.length){supUsed=true;return supCand[0]}
return c});
}
const counts={};['front','back'].forEach(g=>{deckComp[g]=deckComp[g].map(c=>{if(c.type==='monster'&&c.cat!=='スーパー'&&(counts[c.no]||0)<2){counts[c.no]=(counts[c.no]||0)+1;return c}const cand=shuf(cardsForRule(deckEditRule).filter(x=>x.type==='monster'&&x.cat!=='スーパー'&&(counts[x.no]||0)<2));const r=cand[0];counts[r.no]=(counts[r.no]||0)+1;return r})});fixDeckSuper();let supSeen=false;deckComp.magic=deckComp.magic.map(c=>{if(c.cat==='スーパー'){if(supSeen){const used=new Set([...deckComp.front,...deckComp.back,...deckComp.magic].map(x=>x.no));const cand=cardsForRule(deckEditRule).filter(x=>x.type==='magic'&&!used.has(x.no)&&(x.no!==39||[...deckComp.front,...deckComp.back].some(y=>y.no===1))&&(!ownedOnlyMode()||ownedCount(x.no)>0));if(cand.length)return cand[Math.floor(Math.random()*cand.length)]}supSeen=true}return c})}
function finishDeckEdit(){if(deckEditFromMenu){cacheDeckDraft();$('deckEditOverlay').classList.add('hidden');try{bgmSetDeck(false)}catch(e){}$('startOverlay').classList.remove('hidden');renderMenuInfo();return}
 if(deckOathBad(deckComp)){deckEditNote=' '+OATH_DECK_MSG;renderDeckEdit(true);return}
 const blockNote=' 所持カードが足りないため開始できません。未所持・重複カードや、進化元のいないスーパーが入っていないか確認してね。パックで集めるか「所持カードだけ」をオフにしてね。';
 if(ownedOnlyMode()&&ownedDeckBad(deckComp)){deckEditNote=blockNote;renderDeckEdit(true);return}
 sanitizeDeckComp();
 if(ownedOnlyMode()&&ownedDeckBad(deckComp)){deckEditNote=blockNote;renderDeckEdit(true);return}
 cacheDeckDraft();$('deckEditOverlay').classList.add('hidden');try{bgmSetDeck(false)}catch(e){}const cb=deckEditCb,comp=deckComp;deckEditCb=null;if(cb)cb(comp)}
function closeDeckEdit(){cacheDeckDraft();deckEditCb=null;$('deckEditOverlay').classList.add('hidden');try{bgmSetDeck(false);bgmSetBattle(false)}catch(e){}if(typeof onlineMode!=='undefined'&&onlineMode)cleanupOnline();resetFx();battleGen++;ended=true;try{updateSurrenderBtn()}catch(e){}$('resultOverlay').classList.add('hidden');$('startOverlay').classList.remove('hidden');renderMenuInfo()}
{const cb=$('deckEditCloseBtn');if(cb)cb.onclick=closeDeckEdit}
$('deckEditYes').onclick=()=>renderDeckEdit(true);{const rb=$('deckRandomBtn');if(rb)rb.onclick=()=>randomizeDeckComp()}
$('deckEditNo').onclick=finishDeckEdit;
$('deckEditDone').onclick=finishDeckEdit;
{const ob=$('deckEditOwnedOffBtn');if(ob)ob.onclick=()=>{setOwnedOnlyMode(false);deckEditNote='';finishDeckEdit()}}

