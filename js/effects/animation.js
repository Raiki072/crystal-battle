// 攻撃・召喚演出
let fxQueue=[],fxPlaying=false,fxBusy=false,currentFx=null,pendingFx=[],fxIdSeq=0,lastRemoteFxId=0,fxWaiters=[],fxGen=0;

// ===== 攻撃アニメーション =====
const FX_FLY=['フェニックス','キラービ','ビヨンド','ゲイラ','ルージュ'];
function fxKind(move,m){
const n=move.name;
if(n==='自爆'||n==='大爆発')return{kind:'boom',icon:'💥'};
if(n==='スマートビーム')return{kind:'beam',color:'#6ee7ff',icon:'💥'};
if(n==='衝撃波')return{kind:'beam',color:'#ffe08b',icon:'💥'};
if(n==='フレイムスピア')return{kind:'beam',color:'#ff8c42',icon:'🔥'};
if(n==='ダークブレス')return{kind:'beam',color:'#b388ff',icon:'💜'};
if(n==='ソニックフレア')return{kind:'beam',color:'#ff6b6b',icon:'🔥'};
if(n==='ラブフラッシュ')return{kind:'beam',color:'#ff9ed2',icon:'💖'};
if(n==='ストームボム'||n==='トルネードボム')return{kind:'proj',icon:'💣'};
if(n==='ボーンショット')return{kind:'proj',icon:'🦴'};
if(n==='エアロシュート')return{kind:'proj',icon:'🌀'};
if(n==='ワイルドクロウ')return{kind:'proj',icon:'🪶'};
if(n==='バズーカ'||n==='メガバスター')return{kind:'proj',icon:'🚀'};
if(n==='キラーニードル')return{kind:'proj',icon:'📌'};
if(m&&FX_FLY.includes(m.name))return{kind:'fly',icon:'💥'};
return{kind:'dash',icon:n==='牙王斬'?'🗡️':n==='ソニックパンチ'||n==='虎皇拳'?'👊':n==='パワーホーン'?'💥':'💥'};
}
function magicFxKind(c){
if(c.no===26)return{kind:'bolt',icon:'⚡'};
if(c.no===32)return{kind:'bolt',icon:'🌩️'};
if(c.no===24)return{kind:'pop',icon:'✨'};
if(c.no===25||c.no===30||c.no===39)return{kind:'pop',icon:'🛡️'};
if(c.no===27)return{kind:'pop',icon:'⬇️'};
if(c.no===31)return{kind:'pop',icon:'🌀'};
if(c.no===45)return{kind:'pop',icon:'🎺'};
if(c.no===47)return{kind:'pop',icon:'🪶'};
if(c.no===48)return{kind:'pop',icon:'🔒'};
if(c.no===49)return{kind:'pop',icon:'🪞'};
if(c.no===50)return{kind:'pop',icon:'⚖️'};
if(c.no===59)return{kind:'pop',icon:'🔱'};
if(c.no===60)return{kind:'pop',icon:'📯'};
if(c.no===61)return{kind:'pop',icon:'🥷'};
return{kind:'pop',icon:'🔮'};
}
function pushFx(ev){
ev._gen=fxGen;
if(ev.local)fxQueue=fxQueue.filter(e=>!e.local);
fxQueue.push(ev);
if(onlineMode&&onlineStarted&&actionLogBuf&&!ev.local){
pendingFx.push({id:++fxIdSeq,ev:{kind:ev.kind,icon:ev.icon,color:ev.color,fromSide:ev.fromSide,fromPos:ev.fromPos,moveName:ev.moveName,selfBoom:!!ev.selfBoom,hits:ev.hits,magic:ev.magic||null}});
if(pendingFx.length>20)pendingFx=pendingFx.slice(-20);
}
}
function resetFx(){fxGen++;fxQueue=[];fxWaiters=[];currentFx=null;fxPlaying=false;fxBusy=false;const l=$('fxLayer');if(l)l.innerHTML=''}
function fxSlotEl(side,pos){return document.querySelector('[data-slot="'+side+'-'+pos+'"]')}
function fxCenter(el){if(!el)return null;const art=el.querySelector?el.querySelector('.cardArt'):null;let r=(art||el).getBoundingClientRect();if(!r.width&&!r.height)return null;return{x:r.left+r.width/2,y:r.top+r.height/2}}
function fxHitFx(hit,icon){
const layer=$('fxLayer');if(!layer)return;
const slot=hit.el?null:fxSlotEl(hit.side,hit.pos);
const mon=hit.el||(slot?slot.querySelector('.monster'):null);
const c=fxCenter(mon||slot);if(!c)return;
if(mon){const _se=cancelSummonFx(mon);mon.classList.remove('fxShake');void mon.offsetWidth;mon.classList.add('fxShake');setTimeout(()=>mon.classList.remove('fxShake'),480);resumeSummonFx(mon,_se,490)}
if(icon){let d=document.createElement('div');d.className='fx fxHit';d.textContent=icon;d.style.left=c.x+'px';d.style.top=c.y+'px';layer.appendChild(d);setTimeout(()=>d.remove(),540)}
let label=hit.label!==undefined?hit.label:(hit.amount!==undefined&&hit.amount!==null?(hit.amount===0?'0':'-'+hit.amount):null);
if(label!==null){let d=document.createElement('div');d.className=hit.label!==undefined?'fx fxLbl':'fx fxDmg';d.textContent=label;if(hit.color)d.style.color=hit.color;d.style.left=c.x+'px';d.style.top=(c.y-34)+'px';layer.appendChild(d);setTimeout(()=>d.remove(),880)}
if(hit.died){let d=document.createElement('div');d.className='fx fxLbl';d.textContent='撃破！';d.style.color='#ffd36a';d.style.left=c.x+'px';d.style.top=(c.y+30)+'px';layer.appendChild(d);setTimeout(()=>d.remove(),880)}
}
function playOneFx(ev,done){
try{seFx(ev)}catch(e){}
const layer=$('fxLayer');
if(!layer||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)){done();return}
const fromSlot=ev.fromEl?null:fxSlotEl(ev.fromSide,ev.fromPos);
const fromMon=ev.fromEl||(fromSlot?fromSlot.querySelector('.monster'):null);
const fromC=fxCenter(fromMon||fromSlot);
const hits=ev.hits||[];
const impact=()=>{if(ev._gen!==undefined&&ev._gen!==fxGen)return;hits.forEach(h=>fxHitFx(h,ev.kind==='pop'?ev.icon:(ev.icon||'💥')))};
const finish=ms=>setTimeout(done,ms);
if(ev.kind==='dash'||ev.kind==='fly'){
const h0=hits[0];const tSlot=h0&&!h0.el?fxSlotEl(h0.side,h0.pos):null;
const tC=h0?fxCenter(h0.el||(tSlot?tSlot.querySelector('.monster'):null)||tSlot):null;
if(fromMon&&fromC&&tC){
const dx=(tC.x-fromC.x)*0.55,dy=(tC.y-fromC.y)*0.55;
const _se=cancelSummonFx(fromMon);fromMon.classList.add('fxLunge');
if(ev.kind==='fly'){fromMon.style.transform='translate('+(dx*0.45)+'px,'+(dy*0.45-52)+'px) rotate('+(dx>=0?12:-12)+'deg) scale(1.07)';
setTimeout(()=>{fromMon.style.transform='translate('+dx+'px,'+dy+'px) rotate('+(dx>=0?-7:7)+'deg) scale(1.05)'},190);
setTimeout(impact,370);setTimeout(()=>{fromMon.style.transform=''},430);
setTimeout(()=>fromMon.classList.remove('fxLunge'),640);resumeSummonFx(fromMon,_se,470);finish(760);return}
fromMon.style.transform='translate('+dx+'px,'+dy+'px) scale(1.06)';
setTimeout(impact,190);setTimeout(()=>{fromMon.style.transform=''},300);
setTimeout(()=>fromMon.classList.remove('fxLunge'),500);resumeSummonFx(fromMon,_se,340);finish(700);return;
}
impact();finish(650);return;
}
if(ev.kind==='proj'&&ev.moveName==='ボーンショット'&&fromC){
/* 骨投げ専用モーション: 溜め→骨が回転しながら放物線→着弾 */
const _t0=hits[0];const _ts0=_t0&&!_t0.el?fxSlotEl(_t0.side,_t0.pos):null;
const _tc0=_t0?fxCenter(_t0.el||(_ts0?_ts0.querySelector('.monster'):null)||_ts0):null;
if(fromMon&&_tc0){
const _dir=_tc0.x>=fromC.x?1:-1,_se=cancelSummonFx(fromMon);
fromMon.classList.add('fxLunge');
fromMon.style.transform='translate('+(-14*_dir)+'px,5px) rotate('+(-9*_dir)+'deg) scale(.94,1.05)';
setTimeout(()=>{fromMon.style.transform='translate('+(16*_dir)+'px,-12px) rotate('+(11*_dir)+'deg) scale(1.06,.96)'},190);
setTimeout(()=>{fromMon.style.transform=''},340);
setTimeout(()=>fromMon.classList.remove('fxLunge'),560);resumeSummonFx(fromMon,_se,380);
}
hits.forEach(h=>{const tSlot=h.el?null:fxSlotEl(h.side,h.pos);const tC=fxCenter(h.el||(tSlot?tSlot.querySelector('.monster'):null)||tSlot);if(!tC)return;
let d=document.createElement('div');d.className='fx fxBone';d.textContent='🦴';d.style.left=fromC.x+'px';d.style.top=(fromC.y-18)+'px';layer.appendChild(d);
const dx=tC.x-fromC.x,dy=(tC.y-6)-(fromC.y-18),arc=Math.max(56,Math.min(120,Math.hypot(dx,dy)*.38));
const frames=[];for(let i=0;i<=10;i++){const t=i/10;frames.push({transform:'translate(-50%,-50%) translate('+(dx*t)+'px,'+(dy*t-Math.sin(Math.PI*t)*arc)+'px) rotate('+(720*t)+'deg) scale('+(.8+.35*Math.sin(Math.PI*t))+')',offset:t})}
if(d.animate)d.animate(frames,{duration:470,delay:180,easing:'cubic-bezier(.3,.7,.4,1)',fill:'forwards'});
else{requestAnimationFrame(()=>requestAnimationFrame(()=>{d.style.left=tC.x+'px';d.style.top=tC.y+'px'}))}
for(let i=1;i<=4;i++){const t=i/5;let sp=document.createElement('div');sp.className='fx fxBoneTrail';sp.textContent='✨';sp.style.left=(fromC.x+dx*t)+'px';sp.style.top=(fromC.y-18+dy*t-Math.sin(Math.PI*t)*arc)+'px';sp.style.animationDelay=(180+470*t)+'ms';layer.appendChild(sp);setTimeout(()=>sp.remove(),1250)}
setTimeout(()=>d.remove(),720)});
setTimeout(impact,650);finish(1000);return;
}
if(ev.kind==='proj'&&fromC){
hits.forEach(h=>{const tSlot=h.el?null:fxSlotEl(h.side,h.pos);const tC=fxCenter(h.el||(tSlot?tSlot.querySelector('.monster'):null)||tSlot);if(!tC)return;
let d=document.createElement('div');d.className='fx fxProj';d.textContent=ev.icon||'🔥';d.style.left=fromC.x+'px';d.style.top=fromC.y+'px';layer.appendChild(d);
requestAnimationFrame(()=>requestAnimationFrame(()=>{d.style.left=tC.x+'px';d.style.top=tC.y+'px'}));
setTimeout(()=>d.remove(),380)});
setTimeout(impact,350);finish(800);return;
}
if(ev.kind==='beam'&&fromC){
hits.forEach(h=>{const tSlot=h.el?null:fxSlotEl(h.side,h.pos);const tC=fxCenter(h.el||(tSlot?tSlot.querySelector('.monster'):null)||tSlot);if(!tC)return;
const dx=tC.x-fromC.x,dy=tC.y-fromC.y,len=Math.hypot(dx,dy),ang=Math.atan2(dy,dx)*180/Math.PI;
let d=document.createElement('div');d.className='fx fxBeam';d.style.left=fromC.x+'px';d.style.top=fromC.y+'px';d.style.width=len+'px';
d.style.transform='translateY(-50%) rotate('+ang+'deg)';d.style.background='linear-gradient(90deg,'+(ev.color||'#6ee7ff')+',#fff)';
d.style.boxShadow='0 0 16px '+(ev.color||'#6ee7ff');layer.appendChild(d);
setTimeout(()=>{d.style.opacity='0'},300);setTimeout(()=>d.remove(),640)});
setTimeout(impact,170);finish(700);return;
}
if(ev.kind==='boom'){
if(ev.selfBoom&&fromC){let d=document.createElement('div');d.className='fx fxHit';d.textContent='💥';d.style.fontSize='84px';d.style.left=fromC.x+'px';d.style.top=fromC.y+'px';layer.appendChild(d);setTimeout(()=>d.remove(),560)}
setTimeout(impact,ev.selfBoom?140:60);finish(820);return;
}
if(ev.kind==='bolt'){
hits.forEach(h=>{const tSlot=h.el?null:fxSlotEl(h.side,h.pos);const tC=fxCenter(h.el||(tSlot?tSlot.querySelector('.monster'):null)||tSlot);if(!tC)return;
let d=document.createElement('div');d.className='fx fxProj';d.textContent=ev.icon||'⚡';d.style.fontSize='44px';d.style.left=tC.x+'px';d.style.top=(tC.y-150)+'px';layer.appendChild(d);
requestAnimationFrame(()=>requestAnimationFrame(()=>{d.style.top=tC.y+'px'}));
setTimeout(()=>d.remove(),400)});
setTimeout(impact,340);finish(800);return;
}
impact();finish(700);
}
function playFx(){
if(fxPlaying)return;
const ev=fxQueue.shift();
if(!ev){fxBusy=false;const w=fxWaiters;fxWaiters=[];w.forEach(cb=>{try{cb()}catch(e){}});if(!ended)render();return}
fxPlaying=true;fxBusy=true;
const gen=fxGen;let finished=false;
const done=()=>{if(finished||gen!==fxGen)return;finished=true;fxPlaying=false;playFx()};
try{playOneFx(ev,done)}catch(e){done()}
}
function waitForFx(cb){if(!fxPlaying&&!fxQueue.length)cb();else fxWaiters.push(cb)}
let prevUnits={you:{},cpu:{}},summonFxAt={};
// 召喚演出は「その側に初めて現れた個体(uid)」と「レベルアップ」だけ。押し出し・移動・ワープ・レベルダウンでは再生しない。
// 再描画でDOMが作り直されても、開始時刻から負のanimation-delayで途中から再開する。
function applySummonFx(){const now=Date.now();[['you',you],['cpu',cpu]].forEach(([side,field])=>{const prev=prevUnits[side],cur={};field.forEach((m,i)=>{if(!m)return;const key=m.uid||('no'+m.no);cur[key]=m.lv;if(!(key in prev)||m.lv>prev[key]){summonFxAt[side+':'+key]=now;try{sePlay(!(key in prev)?(m.cat==='スーパー'?'evolve':'summon'):'levelup')}catch(e){}}const t=summonFxAt[side+':'+key];if(t&&now-t<900){const el=document.querySelector(`[data-unit="${side}-${i}"] .monster`);if(el){el.classList.add('summon3d');el.style.animationDelay='-'+(now-t)+'ms'}}});prevUnits[side]=cur});for(const k in summonFxAt)if(now-summonFxAt[k]>=900)delete summonFxAt[k]}
function cancelSummonFx(mon){if(!mon)return -1;const _had=mon.classList.contains('summon3d');const _elapsed=_had?Math.max(0,-(parseFloat(mon.style.animationDelay)||0)):-1;mon.classList.remove('summon3d');mon.style.animationDelay='';const slot=mon.closest?mon.closest('[data-unit]'):null;if(slot){const parts=slot.dataset.unit.split('-'),m=(parts[0]==='you'?you:cpu)[+parts[1]];if(m)delete summonFxAt[parts[0]+':'+(m.uid||('no'+m.no))]}return _elapsed} function resumeSummonFx(mon,elapsed,delay){if(!mon||elapsed<0||elapsed>500)return;setTimeout(()=>{if(!document.contains(mon))return;mon.classList.remove('summon3d');void mon.offsetWidth;mon.classList.add('summon3d');mon.style.animationDelay='0ms';const slot=mon.closest?mon.closest('[data-unit]'):null;if(slot){const parts=slot.dataset.unit.split('-'),m=(parts[0]==='you'?you:cpu)[+parts[1]];if(m)summonFxAt[parts[0]+':'+(m.uid||('no'+m.no))]=Date.now()}},delay)}
