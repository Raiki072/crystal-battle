// マジック情報（マジック枠の生成）
function magicSet(n){const sh=a=>[...a].sort(()=>Math.random()-.5);return sh(cardDefs.filter(c=>c.type==='magic')).slice(0,n)}
