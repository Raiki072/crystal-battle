// レベルアップ・進化の基礎処理
// 撃破で得た段階数（倒した敵のレベル分）。各段階◆1、撃破したターンの間だけ使える。
function syncLevelRights(m){if(!m)return;let cr=m.levelCredits||0;m.canLevel=cr>0&&m.lv<m.levels.length-1;m.canSuper=cr>0&&!!BASE2SUPER[m.name]&&(m.lv>=1||cr>=2)}
function grantLevelCredits(m,defeatedLv){m.levelCredits=Math.max(m.levelCredits||0,(defeatedLv||0)+1);syncLevelRights(m)}
function clearLevelRights(m){if(m){m.levelCredits=0;m.canLevel=false;m.canSuper=false}}
function levelButtons(m){let cr=m.levelCredits||0;if(!cr)return'';let out='';let ec=m.lv>=1?1:2;if(BASE2SUPER[m.name]&&cr>=ec&&hand.some(c=>c.cat==='スーパー'&&BASE2SUPER[m.name]===c.name))out+=`<button data-evolve="${ec}" ${fxBusy||youStone<ec?'disabled':''}>${ec>1?'Lv2→進化':'進化'} ◆${ec}（${dnByName(BASE2SUPER[m.name])}）</button>`;let maxSteps=Math.min(cr,m.levels.length-1-m.lv);for(let s=1;s<=maxSteps;s++)out+=`<button data-levelup="${s}" ${fxBusy||youStone<s?'disabled':''}>レベルアップ${s>1?s+'段階':''} ◆${s}（Lv${m.lv+1}→${m.lv+1+s}・HP全回復）</button>`;return out}
function setLevel(m,lv){lv=Math.max(0,Math.min(m.levels.length-1,lv));let diff=m.levels[lv].hp-m.levels[m.lv].hp;m.lv=lv;m.maxHp=m.levels[lv].hp+(m.oathHp||0)+(m.growth||0);m.hp=Math.max(1,Math.min(m.maxHp,m.hp+diff));if(typeof origRecalcAtk==='function')origRecalcAtk(m);else m.atk=Math.max(0,m.levels[lv].atk+(m.oathAtk||0)+(m.growth||0)-(m.powerDown?1:0));syncLevelRights(m)}
