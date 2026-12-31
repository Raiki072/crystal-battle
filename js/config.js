// 共通設定・定数
const APP_VERSION='v1.4.144';
// バージョン表示は APP_VERSION から自動反映（index.html に直書きしない）
document.querySelectorAll('.app-version').forEach(el=>el.textContent=APP_VERSION);
const $=id=>document.getElementById(id);
function setResultButtons(text){$('againBtn').textContent=text;let rm=$('resultMenuBtn');if(rm)rm.classList.toggle('hidden',text==='メニューへ')}
// 対戦・観戦からメニューへ戻る時はメニューを先頭から表示（デッキ編集から戻る時は対象外）
function resetMenuScroll(){let _m=document.querySelector('#startOverlay .modal');if(_m)_m.scrollTop=0}
const ROW=['前衛','後衛'];
const alive=f=>f.filter(Boolean);
const frontTarget=f=>f[0]||f[1]||null;
