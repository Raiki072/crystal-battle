// 2.5Dビルボード表示（本家寄せステージ）
// 戻し方: 下の STAGE25D_ENABLED を false にするだけで旧表示に戻る。
// 画面の「🎭 2.5D表示」ボタンでも ON/OFF でき、設定は端末に保存される。
const STAGE25D_ENABLED=true;
let stage25dOn=STAGE25D_ENABLED;
try{if(localStorage.getItem('cb-stage25d')==='0')stage25dOn=false}catch(e){}
function stage25dApply(){
 document.body.classList.toggle('stage25d',STAGE25D_ENABLED&&stage25dOn);
 const b=document.getElementById('stageBtn');
 if(b)b.textContent=(STAGE25D_ENABLED&&stage25dOn)?'🎭 2.5D表示 ON':'🎭 2.5D表示 OFF';
}
{const b=document.getElementById('stageBtn');
 if(b)b.onclick=()=>{stage25dOn=!stage25dOn;try{localStorage.setItem('cb-stage25d',stage25dOn?'1':'0')}catch(e){}stage25dApply()};}
stage25dApply();
