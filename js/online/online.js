// MQTT・オンライン対戦

// --- Online 2P battle (public MQTT broker over WebSocket, state sync) ---
// PeerJS/WebRTC failed with negotiation-failed behind NAT, so messages now go
// through a public MQTT broker: no account, no NAT traversal needed.
// Host stays on the first broker it can reach; the guest cycles through the
// same broker list sending join until the host answers, so both sides end up
// on the same broker even if some brokers are unreachable from one side.
const MQTT_BROKERS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt','wss://mqtt.eclipseprojects.io:443/mqtt'];
let onlineMode=false,onlineStarted=false,onlineComp=null,onlineFirst=null,onlineMyReady=false,onlineOppReady=false,onlineEditPhase=false,onlineRole=null,onlineClient=null,onlineTopicIn=null,onlineTopicOut=null,onlineId=null,onlineGuestId=null,onlineTimers=[],oppHandCount=7,oppDeckCount=7,applyingRemote=false,myFirstTurn=true,onlineSeq=0,lastRemoteSeq=-1,pendingLogs=[],actionLogBuf=null,logIdSeq=0,lastRemoteLogId=0,onlineFull=false,onlineStartMsg=null,onlineSurrenderedBy=null;
function onlineStatus(t){let e=$('onlineStatus');if(e)e.textContent=t;let h=$('hostStatus');if(h&&onlineRole==='host')h.textContent=t}
function makeRoomCode(){let c='abcdefghjkmnpqrstuvwxyz23456789',r='';for(let i=0;i<6;i++)r+=c[Math.floor(Math.random()*c.length)];return 'cb-'+r}
function serMonster(m){if(!m)return null;return{no:m.no,lv:m.lv,hp:m.hp,maxHp:m.maxHp,atk:m.atk,shield:!!m.shield,powerDown:!!m.powerDown,powerUp:!!m.powerUp,attacked:!!m.attacked,actionsUsed:m.actionsUsed||0,canLevel:!!m.canLevel,canSuper:!!m.canSuper,invested:m.invested||0,cost:m.cost,uid:m.uid}}
function deMonster(o){if(!o)return null;let def=cardDefs.find(c=>c.no===o.no);if(!def)return null;return{...def,...o}}
function buildOnlineState(){let me=onlineRole,op=me==='host'?'guest':'host';let st={type:'state',seq:++onlineSeq,turnOwner:turn==='you'?me:op,ended:ended,fields:{},stones:{},kills:{},maxes:{},handCount:hand.length,deckCount:youDeck.length,logs:pendingLogs,fx:pendingFx,surrenderedBy:onlineSurrenderedBy};st.fields[me]=you.map(serMonster);st.fields[op]=cpu.map(serMonster);st.stones[me]=youStone;st.stones[op]=cpuStone;st.kills[me]=youKills;st.kills[op]=cpuKills;st.maxes[me]=youMax;st.maxes[op]=cpuMax;return st}
function sendOnline(obj){if(!onlineClient||!onlineTopicOut)return;obj.from=onlineRole;obj.fromId=onlineId;if(onlineRole==='host'&&onlineGuestId&&!obj.to)obj.to=onlineGuestId;try{onlineClient.publish(onlineTopicOut,JSON.stringify(obj),{qos:1})}catch(e){}}
function sendOnlineState(){if(onlineClient&&onlineClient.connected)sendOnline(buildOnlineState())}
// Capture logs of a successful action only (state changed), so failure messages
// (e.g. holding a super card) never leak to the opponent.
function onlineAction(fn){if(!onlineMode||!onlineStarted||actionLogBuf)return fn();const snap=()=>JSON.stringify([you.map(serMonster),cpu.map(serMonster),youStone,cpuStone,hand.length]);let before=snap();actionLogBuf=[];let r;try{r=fn()}finally{let buf=actionLogBuf;actionLogBuf=null;if(buf.length&&snap()!==before){buf.forEach(t=>pendingLogs.push({id:++logIdSeq,t}));if(pendingLogs.length>50)pendingLogs=pendingLogs.slice(-50);sendOnlineState()}}return r}
function applyOnlineState(st){if(st.seq<=lastRemoteSeq)return;lastRemoteSeq=st.seq;let me=onlineRole,op=me==='host'?'guest':'host';let wasMyTurn=turn==='you';applyingRemote=true;
 you=st.fields[me].map(deMonster);cpu=st.fields[op].map(deMonster);
 youStone=st.stones[me];cpuStone=st.stones[op];youKills=st.kills[me];cpuKills=st.kills[op];youMax=st.maxes[me];cpuMax=st.maxes[op];
 oppHandCount=st.handCount;oppDeckCount=st.deckCount;ended=st.ended;turn=st.turnOwner===me?'you':'cpu';
 if(st.surrenderedBy&&st.surrenderedBy!==me&&!resultRecorded){onlineSurrenderedBy=st.surrenderedBy;ended=false;applyingRemote=false;finishSurrender(true);return}
 const needStart=turn==='you'&&!wasMyTurn&&!ended;
 const needOppPush=turn==='cpu'&&wasMyTurn&&!ended&&!cpu[0]&&!!cpu[1];
 (st.logs||[]).filter(l=>l.id>lastRemoteLogId).sort((a,b)=>a.id-b.id).forEach(l=>{lastRemoteLogId=l.id;log('相手：'+l.t)});
(st.fx||[]).filter(f=>f.id>lastRemoteFxId).sort((a,b)=>a.id-b.id).forEach(f=>{lastRemoteFxId=f.id;let ev=f.ev;ev._gen=fxGen;ev.fromSide=ev.fromSide==='you'?'cpu':'you';ev.hits=(ev.hits||[]).map(h=>({...h,side:h.side==='you'?'cpu':'you'}));fxQueue.push(ev)});
if(fxQueue.length||fxPlaying)fxBusy=true;
checkWin();render();applyingRemote=false;playFx();
 if(needStart)waitForFx(()=>{if(ended)return;startOnlineTurn();render();sendOnlineState()});
 else if(needOppPush)waitForFx(()=>{if(ended)return;if(!cpu[0]&&cpu[1]){cpu[0]=cpu[1];cpu[1]=null;render()}});}
function startOnlineTurn(){let _back=(!you[0]&&you[1])?you[1]:null;if(pushForward(you,'')&&_back){pendingLogs.push({id:++logIdSeq,t:dn(_back)+'が後衛から前衛に押し出された！'});if(pendingLogs.length>50)pendingLogs=pendingLogs.slice(-50)}you.forEach(m=>{if(m){m.attacked=false;m.actionsUsed=0;m.shield=false}});usedMagic=false;selected=null;pendingMove=null;pendingMagic=null;
 if(ruleMode==='new')youStone=youMax;else if(!myFirstTurn)youStone=Math.min(100,youStone+1);
 if(!myFirstTurn)draw('you');myFirstTurn=false;
 log(ruleMode==='new'?'あなたのターン！ダイヤが上限まで回復。':'あなたのターン！');showBanner('あなたのターン！')}
function endOnlineTurn(){you.forEach(m=>{if(m&&m.powerDown){m.atk=m.levels[m.lv].atk;m.powerDown=false}});selected=null;pendingMove=null;pendingMagic=null;turn='cpu';render();sendOnlineState();log('相手のターン…')}
function initOnline(first,comp){bgmSetBattle(true);hideCpuSpeech();spectateMode=false;$('specBar').classList.add('hidden');$('youFieldTitle').textContent='YOUR FIELD';$('handTitle').textContent='YOUR HAND';$('againBtn').textContent='もう一度遊ぶ';battleGen++;$('log').innerHTML='';you=[null,null];cpu=[null,null];hand=[];cpuHand=[];youDeck=comp?shuf([...comp.front,...comp.back]):deck();cpuDeck=[];youStone=ruleMode==='new'?1:3;cpuStone=ruleMode==='new'?1:3;youMax=1;cpuMax=1;youKills=0;cpuKills=0;selected=null;pendingMove=null;pendingMagic=null;ended=false;usedMagic=false;resultRecorded=false;myFirstTurn=true;onlineSeq=0;lastRemoteSeq=-1;onlineSurrenderedBy=null;pendingLogs=[];actionLogBuf=null;logIdSeq=0;lastRemoteLogId=0;pendingFx=[];fxIdSeq=0;lastRemoteFxId=0;resetFx();oppHandCount=7;oppDeckCount=7;onlineFull=false;
 for(let i=0;i<3;i++)draw('you');if(comp)hand.push(...comp.magic);else{let ys=superFor([...youDeck,...hand]);hand.push(...magicSet(ys?3:4));if(ys)hand.push(ys)}
 $('roundLabel').textContent=ruleMode==='new'?'スピードバトル':'オリジナル';turn=first?'you':'cpu';onlineStarted=true;$('oppName').textContent='相手';$('oppFieldTitle').textContent='OPPONENT FIELD';
 $('startOverlay').classList.add('hidden');$('resultOverlay').classList.add('hidden');render();
 showBanner(first?'あなたが先行！':'相手が先行！');log(first?'オンライン対戦開始！あなたが先行。モンスターを召喚しよう。':'オンライン対戦開始！相手が先行。');
 if(first){myFirstTurn=false;sendOnlineState()}else sendOnline({type:'hello',handCount:hand.length,deckCount:youDeck.length})}
function clearOnlineTimers(){onlineTimers.forEach(t=>{clearTimeout(t);clearInterval(t)});onlineTimers=[]}
function beginOnlineDeckEdit(){onlineEditPhase=true;onlineMyReady=false;onlineOppReady=false;askDeckEdit(comp=>{onlineComp=comp;onlineMyReady=true;sendOnline({type:'ready'});onlineStatus('相手の準備を待っています…');maybeStartOnline()})}
function maybeStartOnline(){if(onlineMyReady&&onlineOppReady&&!onlineStarted){onlineEditPhase=false;initOnline(onlineFirst,onlineComp)}}
function cleanupOnline(){resetFx();clearOnlineTimers();if(onlineClient){if(onlineStarted||onlineEditPhase)sendOnline({type:'leave'});try{onlineClient.end(true)}catch(e){}onlineClient=null}onlineStarted=false;onlineMode=false;onlineGuestId=null;onlineEditPhase=false;onlineMyReady=false;onlineOppReady=false;onlineComp=null;onlineSurrenderedBy=null;onlineFull=false;onlineFirst=null;deckEditCb=null;try{bgmSetDeck(false)}catch(e){}$('deckEditOverlay').classList.add('hidden');$('oppName').textContent='CPU';$('oppFieldTitle').textContent='CPU FIELD';$('roomCodeArea').classList.add('hidden')}
function onOpponentLeave(){if(onlineEditPhase&&!onlineStarted){onlineEditPhase=false;deckEditCb=null;cleanupOnline();onlineStatus('相手との接続が切れました');return}if(onlineStarted&&!ended){ended=true;bgmSetBattle(false);showBanner('相手が退出しました');log('相手が退出しました。対戦を終了します。');$('resultEmoji').textContent='💫';$('resultTitle').textContent='対戦終了';$('resultText').textContent='相手との接続が切れました。';$('resultRecord').textContent='';$('againBtn').textContent='メニューへ';let _m=$('resultOverlay').querySelector('.modal');_m.classList.remove('resultWin','resultLose');updateSurrenderBtn();$('resultOverlay').classList.remove('hidden');render()}if(!onlineFull)onlineStatus('相手との接続が切れました')}
function onOnlineData(d){if(!onlineMode||!d||!d.type||d.from===onlineRole)return;
 if(onlineRole==='guest'&&d.to&&d.to!==onlineId)return;
 if(onlineRole==='host'&&onlineGuestId&&d.fromId&&d.fromId!==onlineGuestId){if(d.type==='join')sendOnline({type:'full',to:d.fromId});return}
 if(d.type==='join'&&onlineRole==='host'){if(onlineStarted||onlineEditPhase){if(onlineStartMsg)sendOnline(onlineStartMsg);return}onlineGuestId=d.fromId;ruleMode=$('onlineRule').value;let hostFirst=Math.random()<0.5;onlineFirst=hostFirst;onlineStartMsg={type:'start',rule:ruleMode,hostFirst:hostFirst,to:d.fromId};sendOnline(onlineStartMsg);onlineStatus('相手が参加しました。デッキを確認してね');beginOnlineDeckEdit()}
 else if(d.type==='start'&&onlineRole==='guest'&&!onlineStarted&&!onlineEditPhase){clearOnlineTimers();if(onlineClient)onlineClient.options.reconnectPeriod=2000;ruleMode=d.rule;onlineFirst=!d.hostFirst;onlineStatus('接続しました。デッキを確認してね');beginOnlineDeckEdit()}
 else if(d.type==='ready'&&onlineEditPhase){onlineOppReady=true;maybeStartOnline()}
 else if(d.type==='full'&&onlineRole==='guest'&&!onlineStarted){clearOnlineTimers();onlineFull=true;onlineStatus('その部屋は対戦中です。別のコードを入力してね')}
 else if(d.type==='hello'&&onlineStarted){oppHandCount=d.handCount;oppDeckCount=d.deckCount;applyingRemote=true;render();applyingRemote=false}
 else if(d.type==='state'&&onlineStarted){applyOnlineState(d)}
 else if(d.type==='surrender'&&onlineStarted){onlineSurrenderedBy=d.from;finishSurrender(true)}
 else if(d.type==='leave'){onOpponentLeave()}}
function mqttUnavailable(){if(typeof mqtt==='undefined'){onlineStatus('オンライン機能を読み込めませんでした。通信環境を確認してね');return true}return false}
function connectBroker(url,code,onReady,onFail){
 let base='crystal-battle/v1/'+code;
 onlineTopicIn=base+(onlineRole==='host'?'/to-host':'/to-guest');
 onlineTopicOut=base+(onlineRole==='host'?'/to-guest':'/to-host');
 let client;
 try{client=mqtt.connect(url,{clientId:'cb-'+onlineRole+'-'+onlineId,connectTimeout:7000,reconnectPeriod:0,keepalive:30,clean:true,
  will:{topic:onlineTopicOut,payload:JSON.stringify({type:'leave',from:onlineRole,fromId:onlineId}),qos:1,retain:false}})}
 catch(e){onFail(e);return null}
 onlineClient=client;let settled=false;
 let failTimer=setTimeout(()=>{if(!settled){settled=true;try{client.end(true)}catch(e){}if(onlineClient===client)onlineClient=null;onFail(new Error('timeout'))}},9000);
 onlineTimers.push(failTimer);
 client.on('connect',()=>{client.subscribe(onlineTopicIn,{qos:1},err=>{if(settled)return;settled=true;clearTimeout(failTimer);if(err){try{client.end(true)}catch(e){}onFail(err);return}onReady(client)})});
 client.on('message',(topic,payload)=>{if(client!==onlineClient)return;try{onOnlineData(JSON.parse(payload.toString()))}catch(e){}});
 client.on('error',e=>{if(!settled){settled=true;clearTimeout(failTimer);try{client.end(true)}catch(x){}if(onlineClient===client)onlineClient=null;onFail(e)}});
 client.on('close',()=>{if(client===onlineClient&&(onlineStarted||onlineRole==='host')&&onlineMode)onlineStatus('接続が切れました。再接続中…')});
 client.on('reconnect',()=>onlineStatus('再接続中…'));
 return client}
$('hostBtn').onclick=()=>{if(mqttUnavailable())return;startBGM();cleanupOnline();onlineMode=true;onlineRole='host';onlineId=Math.random().toString(36).slice(2,10);let code=makeRoomCode();onlineStatus('部屋を作成中…');
 let tryBroker=i=>{if(!onlineMode||onlineRole!=='host')return;
  if(i>=MQTT_BROKERS.length){onlineStatus('接続できませんでした。通信環境を確認して、もう一度試してね');return}
  connectBroker(MQTT_BROKERS[i],code,client=>{client.options.reconnectPeriod=2000;$('roomCode').textContent=code;$('roomCodeArea').classList.remove('hidden');onlineStatus('相手の参加を待っています…コードを相手に伝えてね')},()=>tryBroker(i+1))};
 tryBroker(0)};
$('copyCodeBtn').onclick=()=>{let code=$('roomCode').textContent;if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(code).then(()=>onlineStatus('コードをコピーしました: '+code)).catch(()=>onlineStatus('コピーできませんでした。コードを手で伝えてね: '+code));else onlineStatus('コピーできませんでした。コードを手で伝えてね: '+code)};
$('joinBtn').onclick=()=>{if(mqttUnavailable())return;let code=$('joinCode').value.trim().toLowerCase();if(!code){onlineStatus('ルームコードを入力してね');return}if(!code.startsWith('cb-'))code='cb-'+code;startBGM();cleanupOnline();onlineMode=true;onlineRole='guest';onlineId=Math.random().toString(36).slice(2,10);onlineStatus('接続中…');
 // Cycle brokers: the host sits on the first broker it could reach, so keep
 // sending join on each broker in turn until the host answers.
 let attempt=(i,round)=>{if(!onlineMode||onlineRole!=='guest'||onlineStarted||onlineFull)return;
  if(i>=MQTT_BROKERS.length){if(round<1)attempt(0,round+1);else onlineStatus('そのコードの部屋が見つかりません。コードを確認してね');return}
  connectBroker(MQTT_BROKERS[i],code,client=>{
   onlineStatus('ホストを探しています…');
   sendOnline({type:'join'});
   let joinTimer=setInterval(()=>{if(!onlineStarted)sendOnline({type:'join'})},2500);
   onlineTimers.push(joinTimer);
   let nextTimer=setTimeout(()=>{clearInterval(joinTimer);if(!onlineStarted&&!onlineFull){try{client.end(true)}catch(e){}if(onlineClient===client)onlineClient=null;attempt(i+1,round)}},7000);
   onlineTimers.push(nextTimer);
  },()=>attempt(i+1,round))};
 attempt(0,0)};
window.addEventListener('pagehide',()=>{if(onlineClient&&onlineStarted)sendOnline({type:'leave'})});

