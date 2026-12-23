// セーブ・データ保存（localStorageキーは従来通り）
function lsSet(k,v){try{localStorage.setItem(k,v);return localStorage.getItem(k)===v}catch(e){return false}}
function lsBackup(k){try{const raw=localStorage.getItem(k);if(raw!==null&&localStorage.getItem(k+'-backup')===null)localStorage.setItem(k+'-backup',raw)}catch(e){}}
function ownedOnlyMode(){try{return localStorage.getItem('cb-owned-only')==='1'}catch(e){return false}}
function setOwnedOnlyMode(on){const ok=lsSet('cb-owned-only',on?'1':'0');syncOwnedOnlyChecks();return ok}
function syncOwnedOnlyChecks(){const on=ownedOnlyMode();['ownedOnlyChk','ownedOnlyMenu'].forEach(id=>{const el=$(id);if(el)el.checked=on})}
function ownedCount(no){return loadCollection()[no]||0}
// ===== 戦績・コイン・コレクション・難易度 =====
let cpuLevel='normal';try{cpuLevel=localStorage.getItem('cb-cpu-level')||'normal'}catch(e){}if(!['weak','normal','strong','master'].includes(cpuLevel))cpuLevel='normal';
let resultRecorded=false;
function loadRecord(){try{let raw=localStorage.getItem('cb-record');if(raw===null)return{win:0,lose:0,history:[]};let r=JSON.parse(raw);if(r&&typeof r==='object'&&!Array.isArray(r))return{win:Math.max(0,Math.floor(r.win)||0),lose:Math.max(0,Math.floor(r.lose)||0),history:Array.isArray(r.history)?r.history.filter(h=>h&&typeof h==='object'&&typeof h.win==='boolean').slice(0,30):[]};lsBackup('cb-record')}catch(e){lsBackup('cb-record')}return{win:0,lose:0,history:[]}}
function loadCoins(){try{let v=localStorage.getItem('cb-coins');if(v===null)return 300;let n=parseInt(v,10);if(isNaN(n)){lsBackup('cb-coins');return 300}return Math.max(0,n)}catch(e){return 300}}
function saveCoins(n){const ok=lsSet('cb-coins',String(Math.max(0,Math.floor(n))));renderMenuInfo();return ok}
function loadCollection(){try{let raw=localStorage.getItem('cb-collection');if(raw===null)return{};let c=JSON.parse(raw);if(c&&typeof c==='object'&&!Array.isArray(c)){let out={};for(let k in c){let no=+k,v=Math.floor(c[k]);if(no>=1&&no<=Math.max(38,cardDefs.length)&&v>0)out[no]=v}return out}lsBackup('cb-collection')}catch(e){lsBackup('cb-collection')}return{}}
function recordResult(win){if(resultRecorded)return;resultRecorded=true;if(typeof cpuLearnResult==='function')cpuLearnResult(win);let r=loadRecord();if(win)r.win++;else r.lose++;r.history.unshift({win:!!win,rule:ruleMode,online:!!onlineMode,at:Date.now()});r.history=r.history.slice(0,30);const _rok=lsSet('cb-record',JSON.stringify(r));const _cok=saveCoins(loadCoins()+(win?100:30));let rr=$('resultRecord');if(rr)rr.textContent=(_rok&&_cok)?`戦績 ${r.win}勝 ${r.lose}敗 ／ 🪙+${win?100:30}コイン`:'戦績・コインの保存に失敗しました（ブラウザの保存容量やプライベートモードを確認してね）';renderMenuInfo()}
