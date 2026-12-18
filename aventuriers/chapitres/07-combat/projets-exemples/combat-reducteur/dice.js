// 🎲 Un dé : un entier au hasard entre `min` et `max`, les deux inclus.
// Math.random() donne un nombre entre 0 (inclus) et 1 (exclu).
// Math.floor(...) l'arrondit à l'entier du dessous : d'où le `+ 1`, sinon `max` ne sortirait jamais.
export function rollDice(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}
