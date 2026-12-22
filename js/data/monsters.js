// モンスター情報（進化関係・生成）
const BASE2SUPER={"ボムゾウ": "ボムキング", "神斬丸": "牙王バサラ", "ポリスピナー": "Ｔ３－００", "ラッフィー": "聖獣ラフィオー", "ガンタス": "メガンタス"};
function baseOnField(field,superCard){return field.some(m=>m&&BASE2SUPER[m.name]===superCard.name)}
function superFor(monsters,rule){const cands=monsters.filter(m=>BASE2SUPER[m.name]).map(m=>cardByNameForRule(BASE2SUPER[m.name],rule||battleRule()));return cands.length?cands[Math.floor(Math.random()*cands.length)]:null}
function clone(c){return {...c,hp:c.hp,maxHp:c.hp,atk:c.atk,lv:0,uid:Math.random().toString(36).slice(2)}}
