// MQTT・オンライン対戦

// --- Online 2P battle (public MQTT broker over WebSocket, state sync) ---
// PeerJS/WebRTC failed with negotiation-failed behind NAT, so messages now go
// through a public MQTT broker: no account, no NAT traversal needed.
// Host stays on the first broker it can reach; the guest cycles through the
// same broker list sending join until the host answers, so both sides end up
// on the same broker even if some brokers are unreachable from one side.
const MQTT_BROKERS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt','wss://mqtt.eclipseprojects.io:443/mqtt'];
let onlineMode=false,onlineStarted=false,onlineComp=null,onlineFirst=null,onlineMyReady=false,onlineOppReady=false,onlineEditPhase=false,onlineRole=null,onlineClient=null,onlineTopicIn=null,onlineTopicOut=null,onlineId=null,onlineGuestId=null,onlineTimers=[],oppHandCount=7,oppDeckCount=7,applyingRemote=false,myFirstTurn=true,onlineSeq=0,lastRemoteSeq=-1,pendingLogs=[],actionLogBuf=null,logIdSeq=0,lastRemoteLogId=0,onlineFull=false,onlineStartMsg=null,onlineSurrenderedBy=null,onlineRuleOverride=null,onlineStatusId='onlineStatus';
function onlineStatus(t){let e=$(onlineStatusId);if(e)e.textContent=t;let h=$('hostStatus');if(h&&onlineRole==='host'&&onlineStatusId==='onlineStatus')h.textContent=t}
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
function initOnline(first,comp){bgmSetBattle(true);hideCpuSpeech();spectateMode=false;$('specBar').classList.add('hidden');$('youFieldTitle').textContent='YOUR FIELD';$('handTitle').textContent='YOUR HAND';setResultButtons('もう一度遊ぶ');battleGen++;$('log').innerHTML='';you=[null,null];cpu=[null,null];hand=[];cpuHand=[];youDeck=comp?shuf([...comp.front,...comp.back]):deck();cpuDeck=[];youStone=ruleMode==='new'?1:3;cpuStone=ruleMode==='new'?1:3;youMax=1;cpuMax=1;youKills=0;cpuKills=0;selected=null;pendingMove=null;pendingMagic=null;ended=false;usedMagic=false;resultRecorded=false;myFirstTurn=true;onlineSeq=0;lastRemoteSeq=-1;onlineSurrenderedBy=null;pendingLogs=[];actionLogBuf=null;logIdSeq=0;lastRemoteLogId=0;pendingFx=[];fxIdSeq=0;lastRemoteFxId=0;resetFx();oppHandCount=7;oppDeckCount=7;onlineFull=false;
 for(let i=0;i<3;i++)draw('you');if(comp)hand.push(...comp.magic);else{let ys=superFor([...youDeck,...hand]);hand.push(...magicSet(ys?3:4));if(ys)hand.push(ys)}
 $('roundLabel').textContent=ruleMode==='new'?'スピードバトル':'オリジナル';turn=first?'you':'cpu';onlineStarted=true;$('oppName').textContent='相手';$('oppFieldTitle').textContent='OPPONENT FIELD';
 $('startOverlay').classList.add('hidden');$('resultOverlay').classList.add('hidden');render();
 showBanner(first?'あなたが先行！':'相手が先行！');log(first?'オンライン対戦開始！あなたが先行。モンスターを召喚しよう。':'オンライン対戦開始！相手が先行。');
 if(first){myFirstTurn=false;sendOnlineState()}else sendOnline({type:'hello',handCount:hand.length,deckCount:youDeck.length})}
function clearOnlineTimers(){onlineTimers.forEach(t=>{clearTimeout(t);clearInterval(t)});onlineTimers=[]}
function beginOnlineDeckEdit(){onlineEditPhase=true;onlineMyReady=false;onlineOppReady=false;askDeckEdit(comp=>{onlineComp=comp;onlineMyReady=true;sendOnline({type:'ready'});onlineStatus('相手の準備を待っています…');maybeStartOnline()})}
function maybeStartOnline(){if(onlineMyReady&&onlineOppReady&&!onlineStarted){onlineEditPhase=false;initOnline(onlineFirst,onlineComp)}}
function cleanupOnline(){stopMatchmaking();onlineRuleOverride=null;onlineStatusId='onlineStatus';resetFx();clearOnlineTimers();if(onlineClient){if(onlineStarted||onlineEditPhase)sendOnline({type:'leave'});try{onlineClient.end(true)}catch(e){}onlineClient=null}onlineStarted=false;onlineMode=false;onlineGuestId=null;onlineEditPhase=false;onlineMyReady=false;onlineOppReady=false;onlineComp=null;onlineSurrenderedBy=null;onlineFull=false;onlineFirst=null;deckEditCb=null;try{bgmSetDeck(false)}catch(e){}$('deckEditOverlay').classList.add('hidden');$('oppName').textContent='CPU';$('oppFieldTitle').textContent='CPU FIELD';$('roomCodeArea').classList.add('hidden')}
function onOpponentLeave(){if(onlineEditPhase&&!onlineStarted){onlineEditPhase=false;deckEditCb=null;cleanupOnline();onlineStatus('相手との接続が切れました');return}if(onlineStarted&&!ended){ended=true;bgmSetBattle(false);showBanner('相手が退出しました');log('相手が退出しました。対戦を終了します。');$('resultEmoji').textContent='💫';$('resultTitle').textContent='対戦終了';$('resultText').textContent='相手との接続が切れました。';$('resultRecord').textContent='';setResultButtons('メニューへ');let _m=$('resultOverlay').querySelector('.modal');_m.classList.remove('resultWin','resultLose');updateSurrenderBtn();$('resultOverlay').classList.remove('hidden');render()}if(!onlineFull)onlineStatus('相手との接続が切れました')}
function onOnlineData(d){if(!onlineMode||!d||!d.type||d.from===onlineRole)return;
 if(onlineRole==='guest'&&d.to&&d.to!==onlineId)return;
 if(onlineRole==='host'&&onlineGuestId&&d.fromId&&d.fromId!==onlineGuestId){if(d.type==='join')sendOnline({type:'full',to:d.fromId});return}
 if(d.type==='join'&&onlineRole==='host'){if(onlineStarted||onlineEditPhase){if(onlineStartMsg)sendOnline(onlineStartMsg);return}onlineGuestId=d.fromId;ruleMode=onlineRuleOverride||$('onlineRule').value;let hostFirst=Math.random()<0.5;onlineFirst=hostFirst;onlineStartMsg={type:'start',rule:ruleMode,hostFirst:hostFirst,to:d.fromId};sendOnline(onlineStartMsg);onlineStatus('相手が参加しました。デッキを確認してね');beginOnlineDeckEdit()}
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
function startOnlineHost(code,ruleOverride,statusId,showCode,initialStatus){
 cleanupOnline();onlineMode=true;onlineRole='host';onlineId=Math.random().toString(36).slice(2,10);
 onlineRuleOverride=ruleOverride||null;onlineStatusId=statusId||'onlineStatus';
 onlineStatus(initialStatus||'部屋を作成中…');
 let tryBroker=i=>{if(!onlineMode||onlineRole!=='host')return;
  if(i>=MQTT_BROKERS.length){onlineStatus(showCode?'接続できませんでした。通信環境を確認して、もう一度試してね':'相手と接続できませんでした。もう一度探してね');return}
  connectBroker(MQTT_BROKERS[i],code,client=>{client.options.reconnectPeriod=2000;
   if(showCode){$('roomCode').textContent=code;$('roomCodeArea').classList.remove('hidden');onlineStatus('相手の参加を待っています…コードを相手に伝えてね')}
   else onlineStatus('相手と接続中…')},()=>tryBroker(i+1))};
 tryBroker(0)}
function startOnlineGuest(code,statusId,maxRounds,initialStatus){
 cleanupOnline();onlineMode=true;onlineRole='guest';onlineId=Math.random().toString(36).slice(2,10);
 onlineStatusId=statusId||'onlineStatus';onlineStatus(initialStatus||'接続中…');
 // Cycle brokers: the host sits on the first broker it could reach, so keep
 // sending join on each broker in turn until the host answers.
 let attempt=(i,round)=>{if(!onlineMode||onlineRole!=='guest'||onlineStarted||onlineFull||onlineEditPhase)return;
  if(i>=MQTT_BROKERS.length){if(round<(maxRounds||1))attempt(0,round+1);
   else onlineStatus(onlineStatusId==='matchStatus'?'相手と接続できませんでした。もう一度探してね':'そのコードの部屋が見つかりません。コードを確認してね');return}
  connectBroker(MQTT_BROKERS[i],code,client=>{
   onlineStatus(onlineStatusId==='matchStatus'?'相手と接続中…':'ホストを探しています…');
   sendOnline({type:'join'});
   let joinTimer=setInterval(()=>{if(!onlineStarted&&!onlineEditPhase)sendOnline({type:'join'})},2500);
   onlineTimers.push(joinTimer);
   let nextTimer=setTimeout(()=>{clearInterval(joinTimer);if(!onlineStarted&&!onlineEditPhase&&!onlineFull){try{client.end(true)}catch(e){}if(onlineClient===client)onlineClient=null;attempt(i+1,round)}},7000);
   onlineTimers.push(nextTimer);
  },()=>attempt(i+1,round))};
 attempt(0,0)}
$('hostBtn').onclick=()=>{if(mqttUnavailable())return;startBGM();startOnlineHost(makeRoomCode(),null,'onlineStatus',true)};
$('copyCodeBtn').onclick=()=>{let code=$('roomCode').textContent;if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(code).then(()=>onlineStatus('コードをコピーしました: '+code)).catch(()=>onlineStatus('コピーできませんでした。コードを手で伝えてね: '+code));else onlineStatus('コピーできませんでした。コードを手で伝えてね: '+code)};
$('joinBtn').onclick=()=>{if(mqttUnavailable())return;let code=$('joinCode').value.trim().toLowerCase();if(!code){onlineStatus('ルームコードを入力してね');return}if(!code.startsWith('cb-'))code='cb-'+code;startBGM();startOnlineGuest(code,'onlineStatus',1)};
// --- Random matchmaking (separate menu section, lobby topic on same MQTT brokers) ---
// Seekers announce their rule preference on a shared lobby topic. The first
// compatible pair claims each other, then reuses the room-code battle flow
// with a generated code (claimer = host). Rule: same preference only;
// 'any' follows the opponent, both 'any' picks a rule at random.
const MATCH_LOBBY='crystal-battle/v1/random-lobby',MATCH_TIMEOUT_MS=120000;
let matchState='idle',matchClient=null,matchId=null,matchRulePref='any',matchPeerId=null,matchRoomCode=null,matchAgreedRule=null,matchTimers=[],matchClaimTimer=null,matchStartedAt=0,matchIgnore={},matchConnected=false;
function matchStatusSet(t){let e=$('matchStatus');if(e)e.textContent=t}
function matchUi(){let b=$('matchBtn'),c=$('matchCancelBtn');if(!b||!c)return;
 let searching=matchState==='seeking'||matchState==='claiming';
 b.disabled=searching;b.textContent=searching?'対戦相手を探しています…':'対戦相手を探す';
 c.classList.toggle('hidden',!searching)}
function matchRuleName(r){return r==='new'?'スピードバトル':'オリジナル'}
function matchPublish(obj){if(!matchClient||!matchConnected)return;obj.fromId=matchId;
 try{matchClient.publish(MATCH_LOBBY,JSON.stringify(obj),{qos:1})}catch(e){}}
function matchSeek(){if(matchState==='seeking')matchPublish({type:'match-seek',rule:matchRulePref})}
function matchSearchingStatus(){if(matchState!=='seeking'||!matchConnected)return;
 let sec=Math.floor((Date.now()-matchStartedAt)/1000);
 matchStatusSet('対戦相手を探しています…（'+sec+'秒）同じ希望の相手が来るまで待ってね')}
function stopMatchmaking(){matchTimers.forEach(t=>{clearTimeout(t);clearInterval(t)});matchTimers=[];
 if(matchClaimTimer){clearTimeout(matchClaimTimer);matchClaimTimer=null}
 if(matchClient){if(matchState==='claiming'&&matchPeerId)matchPublish({type:'match-cancel',toId:matchPeerId});
  let client=matchClient;matchClient=null;try{client.end(true)}catch(e){}}
 matchState='idle';matchPeerId=null;matchRoomCode=null;matchAgreedRule=null;matchConnected=false;matchUi()}
function matchResume(peerId){if(matchClaimTimer){clearTimeout(matchClaimTimer);matchClaimTimer=null}
 if(peerId)matchIgnore[peerId]=Date.now()+8000;
 matchState='seeking';matchPeerId=null;matchRoomCode=null;matchAgreedRule=null;matchUi();
 matchSearchingStatus();matchSeek()}
function matchTransition(role,code,rule){
 matchState='matched';matchTimers.forEach(t=>{clearTimeout(t);clearInterval(t)});matchTimers=[];
 if(matchClaimTimer){clearTimeout(matchClaimTimer);matchClaimTimer=null}
 let client=matchClient;matchClient=null;matchConnected=false;
 if(client)setTimeout(()=>{try{client.end(true)}catch(e){}},300);
 let msg='相手が見つかりました！'+matchRuleName(rule)+'で対戦します。接続中…';
 if(role==='host')startOnlineHost(code,rule,'matchStatus',false,msg);
 else startOnlineGuest(code,'matchStatus',2,msg);
 matchState='idle';matchUi()}
function matchAcceptClaim(d){matchState='matched';matchPeerId=d.fromId;matchRoomCode=d.code;matchAgreedRule=d.rule;
 matchUi();matchStatusSet('相手が見つかりました！'+matchRuleName(d.rule)+'で対戦します。接続中…');
 matchPublish({type:'match-accept',toId:d.fromId,code:d.code});
 let t=setTimeout(()=>matchTransition('guest',d.code,d.rule),400);matchTimers.push(t)}
function matchAgreedFor(theirPref){
 if(matchRulePref!=='any'&&theirPref!=='any')return matchRulePref===theirPref?matchRulePref:null;
 if(matchRulePref!=='any')return matchRulePref;
 if(theirPref!=='any')return theirPref;
 return Math.random()<0.5?'current':'new'}
function onMatchData(d){if(!d||!d.type||!d.fromId||d.fromId===matchId)return;
 if(d.type==='match-seek'){
  if(matchState!=='seeking')return;
  if(matchIgnore[d.fromId]&&matchIgnore[d.fromId]>Date.now())return;
  if(!['any','current','new'].includes(d.rule))return;
  let rule=matchAgreedFor(d.rule);if(!rule)return;
  matchState='claiming';matchPeerId=d.fromId;matchRoomCode=makeRoomCode();matchAgreedRule=rule;matchUi();
  matchStatusSet('相手が見つかりました！接続を確認しています…');
  matchPublish({type:'match-claim',toId:d.fromId,code:matchRoomCode,rule:rule});
  matchClaimTimer=setTimeout(()=>{if(matchState==='claiming')matchResume(matchPeerId)},6000);
 }else if(d.type==='match-claim'){
  if(d.toId!==matchId||typeof d.code!=='string'||!d.code.startsWith('cb-'))return;
  if(!['current','new'].includes(d.rule))return;
  if(matchRulePref!=='any'&&matchRulePref!==d.rule)return;
  if(matchState==='seeking')matchAcceptClaim(d);
  else if(matchState==='claiming'&&d.fromId<matchId){
   // Both claimed each other: the smaller id's claim wins, accept theirs.
   if(matchClaimTimer){clearTimeout(matchClaimTimer);matchClaimTimer=null}
   matchAcceptClaim(d)}
 }else if(d.type==='match-accept'){
  if(matchState==='claiming'&&d.fromId===matchPeerId&&d.code===matchRoomCode)
   matchTransition('host',matchRoomCode,matchAgreedRule);
 }else if(d.type==='match-cancel'||d.type==='match-leave'){
  if(matchState==='claiming'&&d.fromId===matchPeerId)matchResume(d.fromId);
 }}
function matchConnectBroker(i){
 if(matchState!=='seeking')return;
 if(i>=MQTT_BROKERS.length){stopMatchmaking();matchStatusSet('接続できませんでした。通信環境を確認して、もう一度探してね');return}
 let client;
 try{client=mqtt.connect(MQTT_BROKERS[i],{clientId:'cb-match-'+matchId,connectTimeout:7000,reconnectPeriod:0,keepalive:30,clean:true,
  will:{topic:MATCH_LOBBY,payload:JSON.stringify({type:'match-leave',fromId:matchId}),qos:1,retain:false}})}
 catch(e){matchConnectBroker(i+1);return}
 matchClient=client;let settled=false;
 let failTimer=setTimeout(()=>{if(!settled){settled=true;try{client.end(true)}catch(e){}
  if(matchClient===client){matchClient=null;matchConnectBroker(i+1)}}},9000);
 matchTimers.push(failTimer);
 client.on('connect',()=>{client.subscribe(MATCH_LOBBY,{qos:1},err=>{
   if(client!==matchClient)return;
   if(err){if(!settled){settled=true;clearTimeout(failTimer);try{client.end(true)}catch(e){}matchClient=null;matchConnectBroker(i+1)}return}
   settled=true;clearTimeout(failTimer);client.options.reconnectPeriod=2000;matchConnected=true;
   matchSearchingStatus();matchSeek()})});
 client.on('message',(topic,payload)=>{if(client!==matchClient)return;
  try{onMatchData(JSON.parse(payload.toString()))}catch(e){}});
 client.on('error',e=>{if(client!==matchClient)return;
  if(!settled){settled=true;clearTimeout(failTimer);try{client.end(true)}catch(x){}matchClient=null;matchConnectBroker(i+1)}
  else if(matchState==='seeking')matchStatusSet('接続が切れました。再接続中…')});
 client.on('close',()=>{if(client===matchClient){matchConnected=false;
  if(matchState==='seeking')matchStatusSet('接続が切れました。再接続中…')}});
 client.on('reconnect',()=>{if(client===matchClient&&matchState==='seeking')matchStatusSet('再接続中…')})}
function startMatchmaking(){
 if(typeof mqtt==='undefined'){matchStatusSet('オンライン機能を読み込めませんでした。通信環境を確認してね');return}
 startBGM();cleanupOnline();
 matchId=Math.random().toString(36).slice(2,10);
 matchRulePref=$('matchRule').value;
 try{localStorage.setItem('cb-match-rule',matchRulePref)}catch(e){}
 matchState='seeking';matchPeerId=null;matchRoomCode=null;matchAgreedRule=null;matchIgnore={};
 matchStartedAt=Date.now();matchConnected=false;matchUi();matchStatusSet('接続中…');
 matchTimers.push(setInterval(matchSeek,2000));
 matchTimers.push(setInterval(matchSearchingStatus,1000));
 matchTimers.push(setTimeout(()=>{if(matchState==='seeking'||matchState==='claiming'){
   stopMatchmaking();matchStatusSet('相手が見つかりませんでした。もう一度探してみてね')}},MATCH_TIMEOUT_MS));
 matchConnectBroker(0)}
try{let savedMatchRule=localStorage.getItem('cb-match-rule');
 if(['any','current','new'].includes(savedMatchRule))$('matchRule').value=savedMatchRule}catch(e){}
$('matchBtn').onclick=startMatchmaking;
$('matchCancelBtn').onclick=()=>{if(matchState==='seeking'||matchState==='claiming'){
 stopMatchmaking();matchStatusSet('探すのをやめました')}};
window.addEventListener('pagehide',()=>{if(matchClient&&(matchState==='seeking'||matchState==='claiming'))matchPublish({type:'match-leave'});
 if(onlineClient&&onlineStarted)sendOnline({type:'leave'})});

