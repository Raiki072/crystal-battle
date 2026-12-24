// モンスター情報（進化関係・生成）
const BASE2SUPER={"ボムゾウ": "ボムキング", "神斬丸": "牙王バサラ", "ポリスピナー": "Ｔ３－００", "ラッフィー": "聖獣ラフィオー", "ガンタス": "メガンタス", "マナトット": "パパトット"};
function baseOnField(field,superCard){return field.some(m=>m&&BASE2SUPER[m.name]===superCard.name)}
function superFor(monsters,rule){const cands=monsters.filter(m=>BASE2SUPER[m.name]).map(m=>cardByNameForRule(BASE2SUPER[m.name],rule||battleRule())).filter(Boolean);return cands.length?cands[Math.floor(Math.random()*cands.length)]:null}
let oathStacks={you:0,cpu:0};function applyOath(m,side){if(!m||m.no!==1)return m;let st=oathStacks[side]||0,wa=st*2,wh=st*2,da=wa-(m.oathAtk||0),dh=wh-(m.oathHp||0);if(da||dh){m.oathAtk=wa;m.oathHp=wh;m.atk+=da;m.hp+=dh;m.maxHp+=dh}return m}function castOath(side,field){oathStacks[side]=(oathStacks[side]||0)+1;field.forEach(m=>applyOath(m,side));return oathStacks[side]}function clone(c,side){let m={...c,hp:c.hp,maxHp:c.hp,atk:c.atk,lv:0,uid:Math.random().toString(36).slice(2)};
 // ノワール（最強）のボス補正: モンスター全員 HP+2・攻/技威力+1（観戦・オンラインでは付かない）
 if(side==='cpu'&&typeof cpuLevel!=='undefined'&&cpuLevel==='master'&&!(typeof spectateMode!=='undefined'&&spectateMode)&&!(typeof onlineMode!=='undefined'&&onlineMode)){m.bossAtk=1;m.bossHp=2;m.hp+=2;m.maxHp+=2;m.atk+=1}
 return side?applyOath(m,side):m}
