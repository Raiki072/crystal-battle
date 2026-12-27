// 共通設定・定数
const APP_VERSION='v1.4.107';
const $=id=>document.getElementById(id);
function setResultButtons(text){$('againBtn').textContent=text;let rm=$('resultMenuBtn');if(rm)rm.classList.toggle('hidden',text==='メニューへ')}
const ROW=['前衛','後衛'];
const alive=f=>f.filter(Boolean);
const frontTarget=f=>f[0]||f[1]||null;
