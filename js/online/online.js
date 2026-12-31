// MQTT・オンライン対戦

// --- Online 2P battle (public MQTT broker over WebSocket, state sync) ---
// PeerJS/WebRTC failed with negotiation-failed behind NAT, so messages now go
// through a public MQTT broker: no account, no NAT traversal needed.
// Host stays on the first broker it can reach; the guest cycles through the
// same broker list sending join until the host answers, so both sides end up
// on the same broker even if some brokers are unreachable from one side.
const MQTT_BROKERS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt','wss://mqtt.eclipseprojects.io:443/mqtt'];
let onlineMode=false,onlineStarted=false,onlineComp=null,onlineFirst=null,onlineMyReady=false,onlineOppReady=false,onlineEditPhase=false,onlineRole=null,onlineClient=null,onlineTopicIn=null,onlineTopicOut=null,onlineId=null,onlineGuestId=null,onlineTimers=[],oppHandCount=7,oppDeckCount=7,oppFirstBonusNo=0,applyingRemote=false,myFirstTurn=true,onlineSeq=0,lastRemoteSeq=-1,pendingLogs=[],actionLogBuf=null,logIdSeq=0,lastRemoteLogId=0,onlineFull=false,onlineStartMsg=null,onlineSurrenderedBy=null,onlineRuleOverride=null,onlineStatusId='onlineStatus';
function onlineStatus(t){let e=$(onlineStatusId);if(e)e.textContent=t;let h=$('hostStatus');if(h&&onlineRole==='host'&&onlineStatusId==='onlineStatus')h.textContent=t}
function makeRoomCode(){let c='abcdefghjkmnpqrstuvwxyz23456789',r='';for(let i=0;i<6;i++)r+=c[Math.floor(Math.random()*c.length)];return 'cb-'+r}
function serMonster(m){if(!m)return null;return{no:m.no,lv:m.lv,hp:m.hp,maxHp:m.maxHp,atk:m.atk,shield:!!m.shield,sankai:!!m.sankai,sankaiPower:m.sankaiPower,shieldPower:m.shieldPower,powerDown:!!m.powerDown,powerUp:!!m.powerUp,oathAtk:m.oathAtk||0,oathHp:m.oathHp||0,attacked:!!m.attacked,actionsUsed:m.actionsUsed||0,canLevel:!!m.canLevel,canSuper:!!m.canSuper,levelCredits:m.levelCredits||0,invested:m.invested||0,cost:m.cost,uid:m.uid,traitless:!!m.traitless,movedThisTurn:!!m.movedThisTurn,attackedThisTurn:!!m.attackedThisTurn,dondokoUsed:!!m.dondokoUsed,sealed:!!m.sealed,fanfare:!!m.fanfare,spear:!!m.spear,bunshin:!!m.bunshin,reattackPending:!!m.reattackPending,reattackGranted:!!m.reattackGranted,shadowBound:!!m.shadowBound,charge:m.charge||0,curseUid:m.curseUid||null,growth:m.growth||0,deathMarks:(m.deathMarks||[]).map(mk=>({kind:mk.kind,src:mk.src})),moriAge:m.moriAge||0,moriAura:!!(m.moriAura||m.moriWeak),phoenixRevived:!!m.phoenixRevived}}
function deMonster(o){if(!o)return null;let def=cardForRule(o.no,battleRule());if(!def)return null;let m={...def,...o};if(m.moriWeak&&!m.moriAura)m.moriAura=true;delete m.moriWeak;if(m.traitless){delete m.trait;delete m.traitPower}return m}
function buildOnlineState(){let me=onlineRole,op=me==='host'?'guest':'host';let st={type:'state',seq:++onlineSeq,turnOwner:turn==='you'?me:op,ended:ended,fields:{},stones:{},kills:{},maxes:{},handCount:hand.length,deckCount:youDeck.length,logs:pendingLogs,fx:pendingFx,surrenderedBy:onlineSurrenderedBy};st.fields[me]=you.map(serMonster);st.fields[op]=cpu.map(serMonster);st.stones[me]=youStone;st.stones[op]=cpuStone;st.kills[me]=youKills;st.kills[op]=cpuKills;st.maxes[me]=youMax;st.maxes[op]=cpuMax;st.oath={};st.oath[me]=oathStacks.you||0;st.oath[op]=oathStacks.cpu||0;st.flagSwap={};st.flagSwap[me]=!!(typeof flagSwapUsedTurn!=='undefined'&&flagSwapUsedTurn.you);st.flagSwap[op]=!!(typeof flagSwapUsedTurn!=='undefined'&&flagSwapUsedTurn.cpu);st.playerName=myName();if(typeof lastMagicNo!=='undefined')st.lastMagic=lastMagicNo.you||0;if(typeof origMirrorHistory==='function')st.magicHistory=origMirrorHistory('you');if(typeof fanfareTurn!=='undefined')st.fanfare=!!fanfareTurn.you;if(typeof spearTurn!=='undefined')st.spear=!!spearTurn.you;st.bananaReq=(typeof bananaSealReq!=='undefined'?bananaSealReq:0);st.deathQueue=(typeof pendingDeathQueue!=='undefined'?pendingDeathQueue:[]).map(q=>({no:q.no,kind:q.kind,owner:q.side==='you'?me:op,srcName:q.srcName}));st.firstBonusNo=(hand.find(c=>c.firstBonus)||{}).no||0;st.firstSide=firstSide==='you'?me:(firstSide==='cpu'?op:null);return st}
function sendOnline(obj){if(!onlineClient||!onlineTopicOut)return;obj.from=onlineRole;obj.fromId=onlineId;if(onlineRole==='host'&&onlineGuestId&&!obj.to)obj.to=onlineGuestId;try{onlineClient.publish(onlineTopicOut,JSON.stringify(obj),{qos:1})}catch(e){}}
function sendOnlineState(){if(onlineClient&&onlineClient.connected)sendOnline(buildOnlineState())}
// Capture logs of a successful action only (state changed), so failure messages
// (e.g. holding a super card) never leak to the opponent.
function onlineAction(fn){if(!onlineMode||!onlineStarted||actionLogBuf)return fn();const snap=()=>JSON.stringify([you.map(serMonster),cpu.map(serMonster),youStone,cpuStone,hand.length,youDeck.length,oathStacks,typeof origMirrorHistory==='function'?origMirrorHistory('you'):[],typeof fanfareTurn!=='undefined'?fanfareTurn.you:false,typeof spearTurn!=='undefined'?spearTurn.you:false,typeof bananaSealReq!=='undefined'?bananaSealReq:0,typeof pendingSummonTrait!=='undefined'&&pendingSummonTrait?pendingSummonTrait.no:0,typeof pendingDeathQueue!=='undefined'?pendingDeathQueue.map(q=>q.no+q.kind+q.side).join(','):'',typeof flagSwapUsedTurn!=='undefined'?flagSwapUsedTurn.you:false]);let before=snap();actionLogBuf=[];let r;try{r=fn()}finally{let buf=actionLogBuf;actionLogBuf=null;if(buf.length&&snap()!==before){buf.forEach(t=>pendingLogs.push({id:++logIdSeq,t}));if(pendingLogs.length>50)pendingLogs=pendingLogs.slice(-50);sendOnlineState()}}return r}
function applyOnlineState(st){if(st.seq<=lastRemoteSeq)return;lastRemoteSeq=st.seq;if(st.playerName)setOppPlayerName(st.playerName);let me=onlineRole,op=me==='host'?'guest':'host';let wasMyTurn=turn==='you';applyingRemote=true;
 you=st.fields[me].map(deMonster);cpu=st.fields[op].map(deMonster);
 youStone=st.stones[me];cpuStone=st.stones[op];youKills=st.kills[me];cpuKills=st.kills[op];youMax=st.maxes[me];cpuMax=st.maxes[op];oathStacks=st.oath?{you:st.oath[me]||0,cpu:st.oath[op]||0}:{you:Math.max(0,...you.map(m=>m&&m.no===1?Math.round((m.oathAtk||0)/2):0)),cpu:Math.max(0,...cpu.map(m=>m&&m.no===1?Math.round((m.oathAtk||0)/2):0))};
 if(st.flagSwap&&typeof flagSwapUsedTurn!=='undefined')flagSwapUsedTurn={you:!!st.flagSwap[me],cpu:!!st.flagSwap[op]};oppHandCount=st.handCount;oppDeckCount=st.deckCount;if(st.firstBonusNo!==undefined)oppFirstBonusNo=st.firstBonusNo;if(typeof lastMagicNo!=='undefined'&&st.lastMagic!==undefined)lastMagicNo.cpu=st.lastMagic||0;if(typeof magicHistoryNo!=='undefined'){if(Array.isArray(st.magicHistory))magicHistoryNo.cpu=st.magicHistory.filter(no=>Number.isFinite(+no)&&+no!==49).map(Number);else if(st.lastMagic&&st.lastMagic!==49)magicHistoryNo.cpu=[st.lastMagic]}if(typeof fanfareTurn!=='undefined'&&st.fanfare!==undefined)fanfareTurn.cpu=!!st.fanfare;if(typeof spearTurn!=='undefined'&&st.spear!==undefined)spearTurn.cpu=!!st.spear;ended=st.ended;turn=st.turnOwner===me?'you':'cpu';if(typeof pendingDeathQueue!=='undefined')pendingDeathQueue=(st.deathQueue||[]).map(q=>({no:q.no,kind:q.kind,side:q.owner===me?'you':'cpu',srcName:q.srcName}));
 if(st.surrenderedBy&&st.surrenderedBy!==me&&!resultRecorded){onlineSurrenderedBy=st.surrenderedBy;ended=false;applyingRemote=false;finishSurrender(true);return}
 const needStart=turn==='you'&&!wasMyTurn&&!ended;
 const needOppPush=turn==='cpu'&&wasMyTurn&&!ended&&!cpu[0]&&!!cpu[1];
 if(st.bananaReq!==undefined&&typeof bananaSealHandled!=='undefined'&&st.bananaReq>bananaSealHandled){let _n=st.bananaReq-bananaSealHandled;bananaSealHandled=st.bananaReq;for(let _k=0;_k<_n;_k++){let _sealed=(typeof origBananaSeal==='function')?origBananaSeal(hand):null;sendOnline({type:'banana-reveal',no:_sealed?_sealed.no:0});log(_sealed?'特性【のぞき見】！相手のバナナに手札マジックを1枚封じられた！（このターンは使えない）':'相手のバナナの【のぞき見】は手札にマジックがなくて不発…')}}
 (st.logs||[]).filter(l=>l.id>lastRemoteLogId).sort((a,b)=>a.id-b.id).forEach(l=>{lastRemoteLogId=l.id;log(opponentName()+'：'+l.t)});
let _oppMagic=null;(st.fx||[]).filter(f=>f.id>lastRemoteFxId).sort((a,b)=>a.id-b.id).forEach(f=>{lastRemoteFxId=f.id;let ev=f.ev;ev._gen=fxGen;ev.fromSide=ev.fromSide==='you'?'cpu':'you';ev.hits=(ev.hits||[]).map(h=>({...h,side:h.side==='you'?'cpu':'you'}));if(ev.magic)_oppMagic={name:ev.magic.name,cost:ev.magic.cost,hits:ev.hits};fxQueue.push(ev)});
if(fxQueue.length||fxPlaying)fxBusy=true;
checkWin();if(_oppMagic){showMagicBanner('cpu',_oppMagic.name,_oppMagic.cost,opponentName());logMagic('cpu','✦ '+opponentName()+'のマジック「'+_oppMagic.name+'」！ ◆'+_oppMagic.cost)}let _dqBefore=(typeof pendingDeathQueue!=='undefined'?pendingDeathQueue.length:0);if(typeof origProcessDeathQueue==='function')origProcessDeathQueue();render();if(_oppMagic)glowMagicTargets('cpu',_oppMagic.hits);applyingRemote=false;playFx();if(_dqBefore&&typeof pendingDeathQueue!=='undefined'&&pendingDeathQueue.length<_dqBefore)sendOnlineState();
 if(needStart)waitForFx(()=>{if(ended)return;startOnlineTurn();render();sendOnlineState()});
 else if(needOppPush)waitForFx(()=>{if(ended)return;if(!cpu[0]&&cpu[1]){cpu[0]=cpu[1];cpu[1]=null;render()}});}
function startOnlineTurn(){if(typeof origFlagTurnStart==='function')origFlagTurnStart('you');let _back=(!you[0]&&you[1])?you[1]:null;if(pushForward(you,'')&&_back){pendingLogs.push({id:++logIdSeq,t:dn(_back)+'が後衛から前衛に押し出された！'});if(pendingLogs.length>50)pendingLogs=pendingLogs.slice(-50)}you.forEach(m=>{if(m){m.attacked=false;m.actionsUsed=0;m.shield=false;m.sankai=false;m.dondokoUsed=false;m.movedThisTurn=false;m.attackedThisTurn=false}});if(typeof origTurnStartMagic==='function')origTurnStartMagic('you',you,cpu,hand,youDeck);if(typeof origMintTurnStart==='function')origMintTurnStart(you);usedMagic=false;selected=null;pendingMove=null;pendingMagic=null;pendingSummonTrait=null;
 youStone=youMax;
 if(!myFirstTurn)draw('you');myFirstTurn=false;
 log(myName()+'のターン！ダイヤが上限まで回復。');showBanner(myName()+'のターン！')}
function endOnlineTurn(){if(typeof deathChoiceBlocking==='function'&&deathChoiceBlocking()){log('先に呪う相手を選んでね');return}you.forEach(m=>{if(m&&m.powerDown){m.powerDown=false;if(typeof origRecalcAtk==='function')origRecalcAtk(m);else m.atk=m.levels[m.lv].atk+(m.oathAtk||0)+(m.growth||0)}});hand.forEach(c=>{if(c)delete c.bananaSealed});selected=null;pendingMove=null;pendingMagic=null;pendingSummonTrait=null;turn='cpu';render();sendOnlineState();log(opponentName()+'のターン…')}
function initOnline(first,comp){if(typeof pendingDeathQueue!=='undefined')pendingDeathQueue=[];if(typeof cpuTurnGen!=='undefined'){cpuTurnGen=null;cpuTurnYielded=false}bgmSetBattle(true);hideCpuSpeech();spectateMode=false;$('specBar').classList.add('hidden');applyPlayerName();setResultButtons('もう一度遊ぶ');battleGen++;$('log').innerHTML='';you=[null,null];cpu=[null,null];hand=[];cpuHand=[];comp=comp?compForRule(comp,ruleMode):comp;youDeck=comp?shuf([...comp.front,...comp.back]):deck(ruleMode);cpuDeck=[];youStone=1;cpuStone=1;youMax=1;cpuMax=1;oathStacks={you:0,cpu:0};youKills=0;cpuKills=0;selected=null;pendingMove=null;pendingMagic=null;pendingSummonTrait=null;bananaSealReq=0;bananaSealHandled=0;if(typeof origFlagReset==='function')origFlagReset();ended=false;usedMagic=false;resultRecorded=false;myFirstTurn=true;onlineSeq=0;lastRemoteSeq=-1;onlineSurrenderedBy=null;pendingLogs=[];actionLogBuf=null;logIdSeq=0;lastRemoteLogId=0;pendingFx=[];fxIdSeq=0;lastRemoteFxId=0;resetFx();oppHandCount=first?7:8;oppDeckCount=7;onlineFull=false;firstSide=first?'you':'cpu';oppFirstBonusNo=0;
if(typeof origResetMagicState==='function')origResetMagicState();
 for(let i=0;i<3;i++)draw('you');if(comp)hand.push(...comp.magic);else{let ys=superFor([...youDeck,...hand],ruleMode);hand.push(...magicSet(ys?3:4,ruleMode,[...youDeck,...hand]));if(ys)hand.push(ys)}
 let _bonus=first?addFirstBonusMagic('you',comp?comp.choice:null):null;$('roundLabel').textContent=ruleMode==='new'?'スピードバトル':'オリジナル';turn=first?'you':'cpu';onlineStarted=true;$('oppName').textContent=opponentName();$('oppFieldTitle').textContent=opponentName()+'のフィールド';
 $('startOverlay').classList.add('hidden');$('resultOverlay').classList.add('hidden');render();
 showBanner(first?myName()+'が先攻！':opponentName()+'が先攻！');if(_bonus)log(firstBonusLogText(myName(),_bonus));else log('先攻チョイス枠！'+opponentName()+'の先攻チョイス枠のカードが開始手札に入った（手札上限8枚）。');log(first?'オンライン対戦開始！'+myName()+'が先攻。モンスターを召喚しよう。':'オンライン対戦開始！'+opponentName()+'が先攻。');
 if(first){myFirstTurn=false;sendOnlineState()}else sendOnline({type:'hello',handCount:hand.length,deckCount:youDeck.length,playerName:myName(),firstBonusNo:(hand.find(c=>c.firstBonus)||{}).no||0})}
function clearOnlineTimers(){onlineTimers.forEach(t=>{clearTimeout(t);clearInterval(t)});onlineTimers=[]}
function beginOnlineDeckEdit(){clearMatchConnect();matchUi();onlineEditPhase=true;onlineMyReady=false;onlineOppReady=false;askDeckEdit(comp=>{onlineComp=comp;onlineMyReady=true;sendOnline({type:'ready',playerName:myName()});onlineStatus(opponentName()+'の準備を待っています…');maybeStartOnline()})}
function maybeStartOnline(){if(onlineMyReady&&onlineOppReady&&!onlineStarted){onlineEditPhase=false;initOnline(onlineFirst,onlineComp)}}
function cleanupOnline(){stopMatchmaking();clearMatchConnect();matchUi();onlineRuleOverride=null;onlineStatusId='onlineStatus';{let _os=$('onlineStatus');if(_os)_os.textContent='';let _hs=$('hostStatus');if(_hs)_hs.textContent=''}resetFx();clearOnlineTimers();if(onlineClient){if(onlineStarted||onlineEditPhase)sendOnline({type:'leave'});try{onlineClient.end(true)}catch(e){}onlineClient=null}onlineStarted=false;onlineMode=false;onlineGuestId=null;onlineEditPhase=false;onlineMyReady=false;onlineOppReady=false;onlineComp=null;onlineSurrenderedBy=null;onlineFull=false;onlineFirst=null;deckEditCb=null;oppPlayerName='';applyPlayerName();try{bgmSetDeck(false);bgmSetBattle(false)}catch(e){}$('deckEditOverlay').classList.add('hidden');$('oppName').textContent='CPU';$('oppFieldTitle').textContent='CPU FIELD';$('roomCodeArea').classList.add('hidden')}
function onOpponentLeave(){let sid=onlineStatusId;if(onlineEditPhase&&!onlineStarted){onlineEditPhase=false;deckEditCb=null;cleanupOnline();onlineStatusId=sid;onlineStatus('相手との接続が切れました');matchUi();return}if(!onlineStarted&&(onlineRole==='guest'||sid==='matchStatus')){cleanupOnline();onlineStatusId=sid;onlineStatus(sid==='matchStatus'?'相手と接続できませんでした。もう一度探してね':'相手との接続が切れました');matchUi();return}if(!onlineStarted&&onlineRole==='host'){onlineStatus('相手の参加を待っています…コードを相手に伝えてね');return}if(onlineStarted&&!ended){ended=true;bgmSetBattle(false);showBanner(opponentName()+'が退出しました');log(opponentName()+'が退出しました。対戦を終了します。');$('resultEmoji').textContent='💫';$('resultTitle').textContent='対戦終了';$('resultText').textContent=opponentName()+'との接続が切れました。';$('resultRecord').textContent='';setResultButtons('メニューへ');let _m=$('resultOverlay').querySelector('.modal');_m.classList.remove('resultWin','resultLose');updateSurrenderBtn();$('resultOverlay').classList.remove('hidden');render()}if(!onlineFull)onlineStatus('相手との接続が切れました')}
function onOnlineData(d){if(!onlineMode||!d||!d.type||d.from===onlineRole)return;
 if(onlineRole==='guest'&&d.to&&d.to!==onlineId)return;
 if(onlineRole==='host'&&onlineGuestId&&d.fromId&&d.fromId!==onlineGuestId){if(d.type==='join')sendOnline({type:'full',to:d.fromId});return}
 if(d.type==='join'&&onlineRole==='host'){if(onlineStarted||onlineEditPhase){if(onlineStartMsg)sendOnline(onlineStartMsg);return}onlineGuestId=d.fromId;setOppPlayerName(d.playerName);ruleMode=onlineRuleOverride||$('onlineRule').value;let hostFirst=Math.random()<0.5;onlineFirst=hostFirst;battlePlacementRequired=placementRequired;onlineStartMsg={type:'start',rule:ruleMode,hostFirst:hostFirst,to:d.fromId,playerName:myName(),placementRequired:placementRequired};sendOnline(onlineStartMsg);onlineStatus(opponentName()+'が参加しました。デッキを確認してね');beginOnlineDeckEdit()}
 else if(d.type==='start'&&onlineRole==='guest'&&!onlineStarted&&!onlineEditPhase){clearOnlineTimers();if(onlineClient)onlineClient.options.reconnectPeriod=2000;setOppPlayerName(d.playerName);ruleMode=d.rule;onlineFirst=!d.hostFirst;battlePlacementRequired=d.placementRequired!==false;onlineStatus(opponentName()+'と接続しました。デッキを確認してね');beginOnlineDeckEdit()}
 else if(d.type==='ready'&&onlineEditPhase){setOppPlayerName(d.playerName);onlineOppReady=true;maybeStartOnline()}
 else if(d.type==='full'&&onlineRole==='guest'&&!onlineStarted){clearOnlineTimers();onlineFull=true;onlineStatus('その部屋は対戦中です。別のコードを入力してね')}
 else if(d.type==='hello'&&onlineStarted){setOppPlayerName(d.playerName);oppHandCount=d.handCount;oppDeckCount=d.deckCount;if(d.firstBonusNo!==undefined)oppFirstBonusNo=d.firstBonusNo;applyingRemote=true;render();applyingRemote=false}
 else if(d.type==='state'&&onlineStarted){applyOnlineState(d)}
 else if(d.type==='banana-reveal'&&onlineStarted){if(d.no){let _c=cardForRule(d.no,battleRule());log('特性【のぞき見】！相手の「'+(_c?dn(_c):'マジック')+'」を確認！次の相手ターン中は使えない！')}else log('特性【のぞき見】は相手の手札にマジックがなくて不発…');render()}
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
function startOnlineHost(code,ruleOverride,statusId,showCode,initialStatus,brokerUrl){
 cleanupOnline();onlineMode=true;onlineRole='host';onlineId=Math.random().toString(36).slice(2,10);
 onlineRuleOverride=ruleOverride||null;onlineStatusId=statusId||'onlineStatus';
 onlineStatus(initialStatus||'部屋を作成中…');
 let brokers=brokerUrl&&MQTT_BROKERS.includes(brokerUrl)?[brokerUrl,...MQTT_BROKERS.filter(u=>u!==brokerUrl)]:MQTT_BROKERS;
 let tryBroker=i=>{if(!onlineMode||onlineRole!=='host')return;
  if(i>=brokers.length){onlineStatus(showCode?'接続できませんでした。通信環境を確認して、もう一度試してね':'相手と接続できませんでした。もう一度探してね');if(onlineStatusId==='matchStatus'){clearMatchConnect();matchUi()}return}
  connectBroker(brokers[i],code,client=>{client.options.reconnectPeriod=2000;
   if(showCode){$('roomCode').textContent=code;$('roomCodeArea').classList.remove('hidden');onlineStatus('相手の参加を待っています…コードを相手に伝えてね')}
   else onlineStatus('相手と接続中…')},()=>tryBroker(i+1))};
 tryBroker(0)}
function startOnlineGuest(code,statusId,maxRounds,initialStatus,brokerUrl){
 cleanupOnline();onlineMode=true;onlineRole='guest';onlineId=Math.random().toString(36).slice(2,10);
 onlineStatusId=statusId||'onlineStatus';onlineStatus(initialStatus||'接続中…');
 let brokers=brokerUrl&&MQTT_BROKERS.includes(brokerUrl)?[brokerUrl,...MQTT_BROKERS.filter(u=>u!==brokerUrl)]:MQTT_BROKERS;
 // Cycle brokers: the host sits on the first broker it could reach, so keep
 // sending join on each broker in turn until the host answers.
 let attempt=(i,round)=>{if(!onlineMode||onlineRole!=='guest'||onlineStarted||onlineFull||onlineEditPhase)return;
  if(i>=brokers.length){if(round<(maxRounds||1))attempt(0,round+1);
   else{onlineStatus(onlineStatusId==='matchStatus'?'相手と接続できませんでした。もう一度探してね':'そのコードの部屋が見つかりません。コードを確認してね');if(onlineStatusId==='matchStatus'){clearMatchConnect();matchUi()}}return}
  connectBroker(brokers[i],code,client=>{
   onlineStatus(onlineStatusId==='matchStatus'?'相手と接続中…':'ホストを探しています…');
   sendOnline({type:'join',playerName:myName()});
   let joinTimer=setInterval(()=>{if(!onlineStarted&&!onlineEditPhase)sendOnline({type:'join',playerName:myName()})},2500);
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
const MATCH_LOBBY='crystal-battle/v1/random-lobby',MATCH_TIMEOUT_MS=120000,MATCH_CONNECT_TIMEOUT_MS=45000;
let matchState='idle',matchClients=[],matchId=null,matchRulePref='any',matchPeerId=null,matchRoomCode=null,matchAgreedRule=null,matchTimers=[],matchClaimTimer=null,matchAcceptTimer=null,matchConnectTimer=null,matchConnecting=false,matchBrokerUrl=null,matchStartedAt=0,matchIgnore={};
function matchStatusSet(t){let e=$('matchStatus');if(e)e.textContent=t}
function matchUi(){let b=$('matchBtn'),c=$('matchCancelBtn'),s=$('matchRule');if(!b||!c)return;
 let searching=matchState==='seeking'||matchState==='claiming';
 let busy=searching||matchState==='matched'||matchConnecting;
 b.disabled=busy;b.textContent=searching?'対戦相手を探しています…':busy?'相手と接続中…':'対戦相手を探す';
 c.classList.toggle('hidden',!busy);if(s)s.disabled=busy}
function matchAnyConnected(){return matchClients.some(e=>e.connected&&!e.dead)}
function clearMatchConnect(){matchConnecting=false;if(matchConnectTimer){clearTimeout(matchConnectTimer);matchConnectTimer=null}}
function closeMatchOverlays(){try{let d=document.getElementById('dex');if(d)d.style.display='none';let s=document.getElementById('simOverlay');if(s)s.style.display='none';$('rulesOverlay').classList.add('hidden')}catch(e){}}
function matchRuleName(r){return r==='new'?'スピードバトル':'オリジナル'}
function matchPublish(obj){if(!matchAnyConnected())return;obj.fromId=matchId;let payload=JSON.stringify(obj);
 matchClients.forEach(e=>{if(e.connected&&!e.dead)try{e.client.publish(MATCH_LOBBY,payload,{qos:1})}catch(x){}})}
function matchSeek(){if(matchState==='seeking')matchPublish({type:'match-seek',rule:matchRulePref})}
function matchSearchingStatus(){if(matchState!=='seeking'||!matchAnyConnected())return;
 let sec=Math.floor((Date.now()-matchStartedAt)/1000);
 matchStatusSet('対戦相手を探しています…（'+sec+'秒）同じ希望の相手が来るまで待ってね')}
function stopMatchmaking(){let wasActive=matchState==='seeking'||matchState==='claiming'||matchState==='matched';
 matchTimers.forEach(t=>{clearTimeout(t);clearInterval(t)});matchTimers=[];
 if(matchClaimTimer){clearTimeout(matchClaimTimer);matchClaimTimer=null}
 if(matchAcceptTimer){clearTimeout(matchAcceptTimer);matchAcceptTimer=null}
 if(matchClients.length){if((matchState==='claiming'||matchState==='matched')&&matchPeerId)matchPublish({type:'match-cancel',toId:matchPeerId});
  if(wasActive)matchPublish({type:'match-leave'});
  let entries=matchClients;matchClients=[];entries.forEach(e=>{e.dead=true;try{e.client.end(true)}catch(x){}})}
 matchState='idle';matchPeerId=null;matchRoomCode=null;matchAgreedRule=null;matchUi();
 if(wasActive)matchStatusSet('')}
function matchResume(peerId){if(matchClaimTimer){clearTimeout(matchClaimTimer);matchClaimTimer=null}
 if(matchAcceptTimer){clearTimeout(matchAcceptTimer);matchAcceptTimer=null}
 if(peerId)matchIgnore[peerId]=Date.now()+8000;
 matchState='seeking';matchPeerId=null;matchRoomCode=null;matchAgreedRule=null;matchBrokerUrl=null;matchUi();
 if(matchAnyConnected()){matchSearchingStatus();matchSeek()}
 else matchStatusSet('接続が切れました。再接続中…')}
function matchTransition(role,code,rule){
 matchState='matched';matchTimers.forEach(t=>{clearTimeout(t);clearInterval(t)});matchTimers=[];
 if(matchClaimTimer){clearTimeout(matchClaimTimer);matchClaimTimer=null}
 if(matchAcceptTimer){clearTimeout(matchAcceptTimer);matchAcceptTimer=null}
 let entries=matchClients;matchClients=[];
 if(entries.length)setTimeout(()=>entries.forEach(e=>{e.dead=true;try{e.client.end(true)}catch(x){}}),300);
 closeMatchOverlays();
 let msg='相手が見つかりました！'+matchRuleName(rule)+'で対戦します。接続中…';
 if(role==='host')startOnlineHost(code,rule,'matchStatus',false,msg,matchBrokerUrl);
 else startOnlineGuest(code,'matchStatus',2,msg,matchBrokerUrl);
 matchState='idle';matchConnecting=true;matchUi();
 matchConnectTimer=setTimeout(()=>{matchConnectTimer=null;
  if(matchConnecting&&onlineMode&&!onlineEditPhase&&!onlineStarted){cleanupOnline();matchStatusSet('相手と接続できませんでした。もう一度探してね');matchUi()}
  else{matchConnecting=false;matchUi()}},MATCH_CONNECT_TIMEOUT_MS)}
function matchAcceptClaim(d,url){matchState='matched';matchPeerId=d.fromId;matchRoomCode=d.code;matchAgreedRule=d.rule;matchBrokerUrl=url||null;
 matchUi();matchStatusSet('相手が見つかりました！'+matchRuleName(d.rule)+'で対戦します。接続中…');
 closeMatchOverlays();
 matchPublish({type:'match-accept',toId:d.fromId,code:d.code});
 matchAcceptTimer=setTimeout(()=>{matchAcceptTimer=null;if(matchState==='matched')matchTransition('guest',d.code,d.rule)},400)}
function matchAgreedFor(theirPref){
 if(matchRulePref!=='any'&&theirPref!=='any')return matchRulePref===theirPref?matchRulePref:null;
 if(matchRulePref!=='any')return matchRulePref;
 if(theirPref!=='any')return theirPref;
 return Math.random()<0.5?'current':'new'}
function onMatchData(d,url){if(!d||!d.type||!d.fromId||d.fromId===matchId)return;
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
  if(matchState==='seeking')matchAcceptClaim(d,url);
  else if(matchState==='claiming'&&d.fromId===matchPeerId&&d.fromId<matchId){
   // Both claimed each other: the smaller id's claim wins, accept theirs.
   if(matchClaimTimer){clearTimeout(matchClaimTimer);matchClaimTimer=null}
   matchAcceptClaim(d,url)}
  else if((matchState==='claiming'||matchState==='matched')&&d.fromId!==matchPeerId)
   matchPublish({type:'match-cancel',toId:d.fromId});
 }else if(d.type==='match-accept'){
  if(d.toId!==matchId)return;
  if(matchState==='claiming'&&d.fromId===matchPeerId&&d.code===matchRoomCode){
   matchBrokerUrl=url||matchBrokerUrl;
   matchTransition('host',matchRoomCode,matchAgreedRule)}
 }else if(d.type==='match-cancel'||d.type==='match-leave'){
  if(d.type==='match-cancel'&&d.toId!==matchId)return;
  if((matchState==='claiming'||matchState==='matched')&&d.fromId===matchPeerId)matchResume(d.fromId);
 }}
function matchBrokerFailed(){if(matchState!=='seeking'&&matchState!=='claiming')return;
 if(matchClients.length&&matchClients.every(e=>e.dead)){stopMatchmaking();matchStatusSet('接続できませんでした。通信環境を確認して、もう一度探してね')}}
// Connect to every broker at once: seekers whose reachable brokers differ
// still meet in the lobby. Duplicate copies are absorbed by the state machine.
function matchConnectBrokers(){
 MQTT_BROKERS.forEach(url=>{
  let client;
  try{client=mqtt.connect(url,{clientId:'cb-match-'+matchId,connectTimeout:7000,reconnectPeriod:0,keepalive:30,clean:true,
   will:{topic:MATCH_LOBBY,payload:JSON.stringify({type:'match-leave',fromId:matchId}),qos:1,retain:false}})}
  catch(e){return}
  let entry={client:client,connected:false,settled:false,dead:false};matchClients.push(entry);
  let failTimer=setTimeout(()=>{if(!entry.settled&&!entry.dead){entry.dead=true;try{client.end(true)}catch(e){}matchBrokerFailed()}},9000);
  matchTimers.push(failTimer);
  client.on('connect',()=>{client.subscribe(MATCH_LOBBY,{qos:1},err=>{
    if(entry.dead||!matchClients.includes(entry))return;
    if(err){entry.connected=false;if(!entry.settled){entry.settled=true;entry.dead=true;clearTimeout(failTimer);try{client.end(true)}catch(e){}matchBrokerFailed()}return}
    let first=!matchAnyConnected();entry.settled=true;entry.connected=true;clearTimeout(failTimer);
    client.options.reconnectPeriod=2000;
    if(first){if(matchState==='seeking'){matchSearchingStatus();matchSeek()}
     else if(matchState==='claiming')matchStatusSet('相手が見つかりました！接続を確認しています…')}})});
  client.on('message',(topic,payload)=>{if(entry.dead||!matchClients.includes(entry))return;
   try{onMatchData(JSON.parse(payload.toString()),url)}catch(e){}});
  client.on('error',e=>{if(entry.dead||!matchClients.includes(entry))return;
   if(!entry.settled){entry.settled=true;entry.dead=true;clearTimeout(failTimer);try{client.end(true)}catch(x){}matchBrokerFailed()}
   else{entry.connected=false;if(!matchAnyConnected()&&(matchState==='seeking'||matchState==='claiming'))matchStatusSet('接続が切れました。再接続中…')}});
  client.on('close',()=>{if(entry.dead||!matchClients.includes(entry))return;entry.connected=false;
   if(!matchAnyConnected()&&(matchState==='seeking'||matchState==='claiming'))matchStatusSet('接続が切れました。再接続中…')});
  client.on('reconnect',()=>{if(!entry.dead&&matchClients.includes(entry)&&!matchAnyConnected()&&(matchState==='seeking'||matchState==='claiming'))matchStatusSet('再接続中…')});
 });
 if(!matchClients.length){stopMatchmaking();matchStatusSet('接続できませんでした。通信環境を確認して、もう一度探してね')}}
function startMatchmaking(){
 if(matchState==='seeking'||matchState==='claiming'||matchState==='matched'||matchConnecting)return;
 if(typeof mqtt==='undefined'){matchStatusSet('オンライン機能を読み込めませんでした。通信環境を確認してね');return}
 startBGM();cleanupOnline();
 matchId=Math.random().toString(36).slice(2,10);
 matchRulePref=$('matchRule').value;
 try{localStorage.setItem('cb-match-rule',matchRulePref)}catch(e){}
 matchState='seeking';matchPeerId=null;matchRoomCode=null;matchAgreedRule=null;matchIgnore={};
 matchStartedAt=Date.now();matchUi();matchStatusSet('接続中…');
 matchTimers.push(setInterval(matchSeek,2000));
 matchTimers.push(setInterval(matchSearchingStatus,1000));
 matchTimers.push(setTimeout(()=>{if(matchState==='seeking'||matchState==='claiming'){
   stopMatchmaking();matchStatusSet('相手が見つかりませんでした。もう一度探してみてね')}},MATCH_TIMEOUT_MS));
 matchConnectBrokers()}
try{let savedMatchRule=localStorage.getItem('cb-match-rule');
 if(['any','current','new'].includes(savedMatchRule))$('matchRule').value=savedMatchRule}catch(e){}
$('matchRule').onchange=()=>{try{localStorage.setItem('cb-match-rule',$('matchRule').value)}catch(e){}};
$('matchBtn').onclick=startMatchmaking;
$('matchCancelBtn').onclick=()=>{if(matchState==='seeking'||matchState==='claiming'||matchState==='matched'){
 stopMatchmaking();matchStatusSet('探すのをやめました')}
 else if(matchConnecting){cleanupOnline();matchStatusSet('探すのをやめました');matchUi()}};
window.addEventListener('pagehide',()=>{if(matchClients.length&&(matchState==='seeking'||matchState==='claiming'||matchState==='matched'))matchPublish({type:'match-leave'});
 if(onlineClient&&onlineStarted)sendOnline({type:'leave'})});

