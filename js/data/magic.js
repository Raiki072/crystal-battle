// マジック情報（マジック枠の生成）
function magicSet(n,rule,monsters){const sh=a=>[...a].sort(()=>Math.random()-.5);const hasBaldo=!!monsters&&monsters.some(c=>c.no===1);return sh(cardsForRule(rule||battleRule()).filter(c=>c.type==='magic'&&(hasBaldo||c.no!==39))).slice(0,n)}
