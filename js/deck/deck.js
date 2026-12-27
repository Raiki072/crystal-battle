// デッキ管理（生成・保存デッキ・編集中デッキのキャッシュ）
const shuf=a=>[...a].sort(()=>Math.random()-.5);
function deck(rule){const sh=shuf;const cards=cardsForRule(rule||battleRule());const monsters=[...sh(cards.filter(c=>c.cat==='前衛')).slice(0,5),...sh(cards.filter(c=>c.cat==='後衛')).slice(0,5)];return sh(monsters)}
const OATH_NO=39,BALDO_NO=1;function deckOathBad(comp){return !!(comp&&([...comp.magic,comp.choice].some(c=>c&&c.no===OATH_NO))&&![...comp.front,...comp.back].some(c=>c.no===BALDO_NO))}
// 先攻チョイス枠：デッキのマジック枠4枚とは別に1枚選んでおき、先攻の時だけ開始手札に入る（後攻の時は入らない）。通常マジックのみ・マジック枠と重複なし。
function randomChoiceMagic(rule,monsters,usedNos){const hasBaldo=!!monsters&&monsters.some(c=>c.no===BALDO_NO);const used=new Set(usedNos||[]);const pool=cardsForRule(rule).filter(c=>c.type==='magic'&&!used.has(c.no)&&(hasBaldo||c.no!==OATH_NO));return pool.length?pool[Math.floor(Math.random()*pool.length)]:null}const OATH_DECK_MSG='「聖盾の誓い」は盾騎士バルド専用だよ。バルドが入っていないデッキには入れられないので、バルドを入れるか「聖盾の誓い」を差し替えてね。';
function genDeckComp(rule){const r=normalizeCardRule(rule||(typeof deckEditRule!=='undefined'?deckEditRule:battleRule()));const cards=cardsForRule(r);const front=shuf(cards.filter(c=>c.cat==='前衛')).slice(0,5);const back=shuf(cards.filter(c=>c.cat==='後衛')).slice(0,5);const sup=superFor([...front,...back],r);const magic=magicSet(sup?3:4,r,[...front,...back]);if(sup)magic.push(sup);const choice=randomChoiceMagic(r,[...front,...back],magic.map(c=>c.no));return{front,back,magic,choice}}
const validSavedDeck=d=>d&&typeof d.name==='string'&&Array.isArray(d.front)&&Array.isArray(d.back)&&Array.isArray(d.magic);
function loadSavedDecksByRule(){try{let raw=localStorage.getItem('cb-saved-decks-by-rule');let o=JSON.parse(raw);if(raw&&!(o&&typeof o==='object'&&!Array.isArray(o))){lsBackup('cb-saved-decks-by-rule')}if(o&&typeof o==='object'&&!Array.isArray(o)){const _c=Array.isArray(o.current)?o.current.filter(validSavedDeck):null,_n=Array.isArray(o.new)?o.new.filter(validSavedDeck):null;if(!_c||!_n||_c.length!==o.current.length||_n.length!==o.new.length||_c.length>20||_n.length>20)lsBackup('cb-saved-decks-by-rule');return{current:(Array.isArray(o.current)?o.current.filter(validSavedDeck):[]).slice(0,20),new:(Array.isArray(o.new)?o.new.filter(validSavedDeck):[]).slice(0,20)}}}catch(e){lsBackup('cb-saved-decks-by-rule')}
 let legacy=[];try{let _lr=localStorage.getItem('cb-saved-decks');let a=JSON.parse(_lr);if(Array.isArray(a)){legacy=a.filter(validSavedDeck).slice(0,20);if(legacy.length!==a.length||a.length>20)lsBackup('cb-saved-decks')}else if(_lr!==null)lsBackup('cb-saved-decks')}catch(e){lsBackup('cb-saved-decks')}
 const migrated={current:legacy.slice(),new:legacy.slice()};let rawExists=false;try{rawExists=localStorage.getItem('cb-saved-decks-by-rule')!==null}catch(e){}if(!rawExists){try{localStorage.setItem('cb-saved-decks-by-rule',JSON.stringify(migrated))}catch(e){}}return migrated}
function loadSavedDecks(rule){return loadSavedDecksByRule()[rule==='new'?'new':'current']}
function storeSavedDecks(a,rule){const all=loadSavedDecksByRule();all[rule==='new'?'new':'current']=a.slice(0,20);try{localStorage.setItem('cb-saved-decks-by-rule',JSON.stringify(all));const back=JSON.parse(localStorage.getItem('cb-saved-decks-by-rule'));return JSON.stringify(back)===JSON.stringify(all)}catch(e){return false}}
function compToSaved(name){return{name:name,front:deckComp.front.map(c=>c.no),back:deckComp.back.map(c=>c.no),magic:deckComp.magic.map(c=>c.no),choice:deckComp.choice?deckComp.choice.no:null,ts:Date.now()}}
function savedDeckHasOriginalOnly(d){return !!d&&[...(d.front||[]),...(d.back||[]),...(d.magic||[]),d.choice].some(no=>{const c=cardDefs.find(x=>x.no===no);return c&&c.originalOnly})}
function savedToComp(d,rule){const r=normalizeCardRule(rule||(typeof deckEditRule!=='undefined'?deckEditRule:battleRule()));const byNo=no=>cardForRule(no,r);const front=d.front.map(byNo),back=d.back.map(byNo),magic=d.magic.map(byNo);const choice=(d.choice===null||d.choice===undefined)?null:byNo(d.choice);
 if(front.length!==5||back.length!==5||magic.length!==4)return null;
 if([...front,...back].some(c=>!c||c.type!=='monster'||c.cat==='スーパー'))return null;
 const cnt={};for(const c of[...front,...back]){cnt[c.no]=(cnt[c.no]||0)+1;if(cnt[c.no]>2)return null}
 if(magic.some(c=>!c||(c.type!=='magic'&&c.cat!=='スーパー')))return null;
 if(new Set(magic.map(c=>c.no)).size!==4)return null;
 const supers=magic.filter(c=>c.cat==='スーパー');if(supers.length>1)return null;
 if(supers.length){const bases=new Set([...front,...back].map(c=>BASE2SUPER[c.name]).filter(Boolean));if(!bases.has(supers[0].name))return null}
 if(choice!==null&&(!choice||choice.type!=='magic'||magic.some(c=>c.no===choice.no)))return null;
 return{front,back,magic,choice}}
// 削除されたカード（No.046 星屑の補給／No.051 手札リシャッフル）。所持データは残るが、デッキには入れられない。
const DELETED_CARDS={46:'星屑の補給',51:'手札リシャッフル'};
function deletedCardLabel(no){return '「'+(DELETED_CARDS[no]||('No.'+no))+'」(No.'+String(no).padStart(3,'0')+')'}
function deletedCardsIn(d){if(!d)return[];const seen=new Set(),out=[];['front','back','magic'].forEach(g=>{(d[g]||[]).forEach(no=>{if(DELETED_CARDS[no]&&!seen.has(no)){seen.add(no);out.push(no)}})});if(d.choice&&DELETED_CARDS[d.choice]&&!seen.has(d.choice))out.push(d.choice);return out}
// 削除カードの枠だけ有効なカードに差し替えて残りを保持する。成立しなければ null。
// 元の保存デッキ／ドラフト自体はここでは書き換えない（呼び出し側が保存するまで不変）。
function repairDeletedDeck(d,rule){
 if(!d||!Array.isArray(d.front)||!Array.isArray(d.back)||!Array.isArray(d.magic))return null;
 const r=normalizeCardRule(rule||(typeof deckEditRule!=='undefined'?deckEditRule:battleRule()));
 const work={front:d.front.slice(),back:d.back.slice(),magic:d.magic.slice(),choice:(d.choice===undefined?null:d.choice)};
 const replaced=[];
 for(const g of['front','back','magic']){
  for(let i=0;i<work[g].length;i++){
   const no=work[g][i];if(!DELETED_CARDS[no])continue;
   const monCounts={};[...work.front,...work.back].forEach(n=>{if(!DELETED_CARDS[n])monCounts[n]=(monCounts[n]||0)+1});
   const usedMagic=new Set(work.magic.filter(n=>!DELETED_CARDS[n]));
   const hasBaldo=[...work.front,...work.back].some(n=>n===BALDO_NO);
   let pool=cardsForRule(r).filter(c=>g==='magic'
    ?(c.type==='magic'&&!usedMagic.has(c.no)&&(c.no!==OATH_NO||hasBaldo))
    :(c.type==='monster'&&c.cat!=='スーパー'&&(monCounts[c.no]||0)<2));
   if(!pool.length)return null;
   const cand=shuf(pool)[0];work[g][i]=cand.no;
   replaced.push({group:g,i:i,no:no,to:cand.no,toName:dn(cand)});
  }
 }
 if(work.choice&&DELETED_CARDS[work.choice]){const usedMagic=new Set(work.magic.filter(n=>!DELETED_CARDS[n]));const hasBaldo=[...work.front,...work.back].some(n=>n===BALDO_NO);const pool=cardsForRule(r).filter(c=>c.type==='magic'&&!usedMagic.has(c.no)&&(c.no!==OATH_NO||hasBaldo));if(!pool.length)return null;const cand=shuf(pool)[0];replaced.push({group:'choice',i:0,no:work.choice,to:cand.no,toName:dn(cand)});work.choice=cand.no}
 if(!replaced.length)return null;
 const comp=savedToComp({name:d.name,front:work.front,back:work.back,magic:work.magic,choice:work.choice},r);
 if(!comp)return null;
 return{comp:comp,replaced:replaced,front:work.front,back:work.back,magic:work.magic,choice:work.choice};
}
function deletedRepairText(replaced){return replaced.map(x=>deletedCardLabel(x.no)+'→「'+x.toName+'」').join('、')}
function loadDeckDrafts(){try{const raw=localStorage.getItem('cb-deck-draft-by-rule');if(raw===null)return{};const o=JSON.parse(raw);if(o&&typeof o==='object'&&!Array.isArray(o))return o;lsBackup('cb-deck-draft-by-rule')}catch(e){lsBackup('cb-deck-draft-by-rule')}return{}}
function cacheDeckDraft(){if(!deckComp)return false;deckEditComps[deckEditRule]=deckComp;const all=loadDeckDrafts();all[deckEditRule]={front:deckComp.front.map(c=>c.no),back:deckComp.back.map(c=>c.no),magic:deckComp.magic.map(c=>c.no),choice:deckComp.choice?deckComp.choice.no:null,ts:Date.now()};return lsSet('cb-deck-draft-by-rule',JSON.stringify(all))}
function restoreDeckDraft(rule){const d=loadDeckDrafts()[rule==='new'?'new':'current'];if(!d)return null;if(!Array.isArray(d.front)||!Array.isArray(d.back)||!Array.isArray(d.magic)){lsBackup('cb-deck-draft-by-rule');return null}const comp=savedToComp({name:'編集中デッキ',front:d.front,back:d.back,magic:d.magic,choice:(d.choice===undefined?null:d.choice)},rule);if(comp)return comp;const rep=repairDeletedDeck(d,rule);if(rep){lsBackup('cb-deck-draft-by-rule');rep.comp._repairNote=' 削除されたカード'+deletedRepairText(rep.replaced)+'の枠だけ差し替えて編集中デッキを読み込みました（ほかのカードはそのままです。元のドラフトはバックアップに退避済み）。';return rep.comp}lsBackup('cb-deck-draft-by-rule');return null}
function randomizeDeckComp(){deckComp=genDeckComp(deckEditRule);deckCompFromDraft=false;deckEditSel=null;deckEditNote=cacheDeckDraft()?' ランダムなデッキにしました（編集中デッキとしてキャッシュ済み）。':' ランダムなデッキにしました。ただしキャッシュ保存に失敗したので、閉じると残らないかもしれません。';renderDeckEdit(deckEditEditing)}
function renameSavedDeck(decks,idx,input){const d=decks[idx];if(!d)return{ok:false,msg:''};if(d.locked)return{ok:false,msg:' 「'+d.name+'」はロック中なので名前を変更できません。先に🔒解除してね。'};if(input===null||input===undefined)return{ok:false,msg:''};const name=String(input).trim().slice(0,20);if(!name)return{ok:false,msg:' 名前が空欄なので変更しませんでした。'};if(name===d.name)return{ok:false,msg:' 名前は今と同じなので変更しませんでした。'};if(decks.some((x,j)=>j!==idx&&x.name===name))return{ok:false,msg:' 「'+name+'」という名前の保存デッキが既にあるよ。別の名前にしてね。'};const old=d.name;d.name=name;return{ok:true,msg:' 保存デッキ「'+old+'」の名前を「'+name+'」に変更しました。'}}

// ===== デッキの書き出し／取り込み（物理ファイル） =====
// 形式: {app:'crystal-battle',type:'saved-decks'|'deck',version:1,exportedAt,rule?,deck?/decks:{current:[],new:[]}}
// 取り込みは既存を上書きしない。同じ名前で中身が違うものは別名で追加し、
// 名前も中身も同じもの・壊れたもの・上限20件を超えるものは理由付きで飛ばす。
function deckExportEntry(d,rule){
 const names=a=>(a||[]).map(no=>{const c=cardDefs.find(x=>x.no===no);return c?dn(c):(DELETED_CARDS[no]?DELETED_CARDS[no]+'（削除済み）':'No.'+no)});
 return{name:String(d.name||'デッキ').slice(0,20),rule:rule==='new'?'new':'current',front:(d.front||[]).slice(),back:(d.back||[]).slice(),magic:(d.magic||[]).slice(),choice:(Number.isInteger(d.choice)?d.choice:null),locked:!!d.locked,cardNames:{front:names(d.front),back:names(d.back),magic:names(d.magic),choice:(Number.isInteger(d.choice)?names([d.choice])[0]:null)}};
}
function deckExportBundle(all){
 return{app:'crystal-battle',type:'saved-decks',version:1,appVersion:(typeof APP_VERSION!=='undefined'?APP_VERSION:''),exportedAt:new Date().toISOString(),
  decks:{current:(all.current||[]).map(d=>deckExportEntry(d,'current')),new:(all.new||[]).map(d=>deckExportEntry(d,'new'))}};
}
function deckExportSingle(d,rule){
 return{app:'crystal-battle',type:'deck',version:1,appVersion:(typeof APP_VERSION!=='undefined'?APP_VERSION:''),exportedAt:new Date().toISOString(),rule:rule==='new'?'new':'current',deck:deckExportEntry(d,rule)};
}
function deckFileStamp(){const d=new Date(),z=n=>String(n).padStart(2,'0');return d.getFullYear()+z(d.getMonth()+1)+z(d.getDate())+'-'+z(d.getHours())+z(d.getMinutes())}
function deckFileNamePart(s){return String(s||'deck').replace(/[\\/:*?"<>|\u0000-\u001f]/g,'_').trim().slice(0,40)||'deck'}
function downloadDeckFile(filename,obj){
 const text=JSON.stringify(obj,null,2);
 const blob=new Blob([text],{type:'application/json'});
 const url=URL.createObjectURL(blob);
 const a=document.createElement('a');a.href=url;a.download=filename;a.style.display='none';
 document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),4000);
 return text.length;
}
function normalizeImportRule(r,fallback){
 if(r==='new'||r==='speed'||r==='スピードバトル')return'new';
 if(r==='current'||r==='original'||r==='オリジナル')return'current';
 return fallback==='new'?'new':'current';
}
// 取り込みファイルの中身を [{rule,deck}] に正規化する。読めなければ null。
// 自前の形式のほか、{current:[],new:[]}・デッキ配列・単体デッキも受け付ける。
function parseDeckImport(text,fallbackRule){
 let o;try{o=JSON.parse(text)}catch(e){return null}
 const out=[];
 const push=(rule,d)=>{if(d&&typeof d==='object'&&!Array.isArray(d))out.push({rule:normalizeImportRule(d.rule||rule,fallbackRule),deck:d})};
 if(Array.isArray(o)){o.forEach(d=>push(fallbackRule,d));return out}
 if(!o||typeof o!=='object')return null;
 if(o.deck)push(o.rule||fallbackRule,o.deck);
 if(o.decks&&typeof o.decks==='object'&&!Array.isArray(o.decks)){
  ['current','new'].forEach(r=>{if(Array.isArray(o.decks[r]))o.decks[r].forEach(d=>push(r,d))});
 }else if(Array.isArray(o.decks)){o.decks.forEach(d=>push(o.rule||fallbackRule,d))}
 if(Array.isArray(o.current)||Array.isArray(o.new)){
  ['current','new'].forEach(r=>{if(Array.isArray(o[r]))o[r].forEach(d=>push(r,d))});
 }
 if(!out.length&&Array.isArray(o.front)&&Array.isArray(o.back)&&Array.isArray(o.magic))push(o.rule||fallbackRule,o);
 return out.length?out:null;
}
function deckCompKey(d){return JSON.stringify([d.front,d.back,d.magic,d.choice||null])}
// existingByRule を壊さず、取り込み結果 {all,added,renamed,skipped:[理由]} を返す。
function mergeImportedDecks(existingByRule,items){
 const all={current:(existingByRule.current||[]).map(d=>({...d,front:d.front.slice(),back:d.back.slice(),magic:d.magic.slice(),choice:(Number.isInteger(d.choice)?d.choice:null)})),
            new:(existingByRule.new||[]).map(d=>({...d,front:d.front.slice(),back:d.back.slice(),magic:d.magic.slice(),choice:(Number.isInteger(d.choice)?d.choice:null)}))};
 let added=0,renamed=0;const skipped=[];
 for(const item of items){
  const rule=item.rule==='new'?'new':'current',src=item.deck||{};
  const rawName=typeof src.name==='string'?src.name.trim().slice(0,20):'';
  const label=rawName||'（名前なし）';
  const nums=a=>Array.isArray(a)&&a.every(n=>Number.isInteger(n));
  if(!nums(src.front)||!nums(src.back)||!nums(src.magic)){skipped.push(label+'：カード番号の形式が違う');continue}
  if(src.choice!==undefined&&src.choice!==null&&!Number.isInteger(src.choice)){skipped.push(label+'：先攻チョイス枠のカード番号の形式が違う');continue}
  const entry={name:rawName||'デッキ',front:src.front.slice(),back:src.back.slice(),magic:src.magic.slice(),choice:(Number.isInteger(src.choice)?src.choice:null),ts:Date.now()};
  if(src.locked)entry.locked=true;
  const comp=savedToComp(entry,rule);
  if(!comp){const _del=deletedCardsIn(entry);skipped.push(label+'：'+(_del.length?'削除されたカード'+_del.map(deletedCardLabel).join('、')+'が入っているため取り込めない':rule==='new'&&savedDeckHasOriginalOnly(entry)?'オリジナルカード入りでスピードバトルでは使えない':'デッキとして成立していない（枚数・重複・進化元の組み合わせ）'));continue}
  if(deckOathBad(comp)){skipped.push(label+'：'+OATH_DECK_MSG);continue}
  const list=all[rule];
  if(list.some(d=>d.name===entry.name&&deckCompKey(d)===deckCompKey(entry))){skipped.push(label+'：同じ名前・同じ中身が既にある');continue}
  if(list.length>=20){skipped.push(label+'：保存デッキ上限20件に達している');continue}
  if(list.some(d=>d.name===entry.name)){
   let name='';
   for(let n=1;;n++){const suffix=n===1?'（取り込み）':'（取り込み'+n+'）';name=entry.name.slice(0,Math.max(1,20-suffix.length))+suffix;if(!list.some(d=>d.name===name))break}
   entry.name=name;renamed++;
  }
  list.push(entry);added++;
 }
 return{all,added,renamed,skipped};
}
function storeSavedDecksByRule(all){
 const clean={current:(all.current||[]).slice(0,20),new:(all.new||[]).slice(0,20)};
 try{localStorage.setItem('cb-saved-decks-by-rule',JSON.stringify(clean));
  return JSON.stringify(JSON.parse(localStorage.getItem('cb-saved-decks-by-rule')))===JSON.stringify(clean)}catch(e){return false}
}
