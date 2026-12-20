// ターン管理
$('endBtn').onclick=()=>{if(spectateMode||fxBusy)return;if(turn==='you'&&!ended&&!you[0]&&!you[1]&&hand.some(c=>c.type==='monster'&&c.cat!=='スーパー'&&(ruleMode==='new'||youStone>=c.cost))){log('モンスターが設定されていません、セットしてください');return}if(turn==='you'&&!ended){pendingMove=null;you.forEach(m=>{if(m){m.canLevel=false;m.canSuper=false}});if(onlineMode)endOnlineTurn();else cpuTurn()}};
