// 召喚処理
function selectCard(i){if(pendingMagic&&i!==pendingMagic.i)pendingMagic=null;pendingMove=null;selected=i;render()}
function summon(i,pos){return onlineAction(()=>summonInner(i,pos))}
function summonInner(i,pos){if(turn!=='you'||ended||fxBusy)return;let c=hand[i];if(!c||c.type!=='monster')return;if(c.cat==='スーパー'){log('スーパーは直接召喚できない。進化元で敵を倒したターンに進化ボタンで進化してね（Lv1でもLv2以上の敵を倒せば◆2で一気に進化できる）！');return}if(pos===undefined)pos=canPlace(c,0)&&!you[0]?0:1;if(you[pos]){log(ROW[pos]+'は埋まっている！');return}if(!canPlace(c,pos)){log(dn(c)+'は'+c.cat+'なので'+ROW[pos]+'には置けない！');return}you[pos]=clone(c,'you');hand.splice(i,1);if(typeof cpuLearnObserve==='function')cpuLearnObserve('summon',{no:c.no,pos});poyoSummonTrait('you',pos);selected=null;log(`${dn(c)}を${ROW[pos]}に召喚！`);checkWin();render()}
