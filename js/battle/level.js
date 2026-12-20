// レベルアップ・進化の基礎処理
function setLevel(m,lv){lv=Math.max(0,Math.min(m.levels.length-1,lv));let diff=m.levels[lv].hp-m.levels[m.lv].hp;m.lv=lv;m.maxHp=m.levels[lv].hp;m.hp=Math.max(1,Math.min(m.maxHp,m.hp+diff));m.atk=m.levels[lv].atk;m.powerDown=false}
