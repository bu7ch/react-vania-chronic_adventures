// 🛡️ Le canal de l'AVENTURIER ACTIF, et le hook pour l'écouter. Aucun composant ici.
import { createContext, useContext } from "react";

// Pourquoi un contexte, et pas une prop ?
// Qui le lit ? QuestActions, pour le bouton « Prendre » / « Rendre ».
// À quelle distance ? Il est choisi dans l'en-tête de Carnet, trois niveaux plus haut.
// En prop, il traverserait QuestColumn et QuestCard, qui n'en font rien : du prop drilling.
// La composition ne suffit pas sans tout déplacer : QuestColumn fabrique les cartes dans
// son .map(), et chaque QuestCard fabrique ses QuestActions. Pour s'en passer, Carnet
// devrait fabriquer lui-même chaque carte et ses boutons.
// Valeur par défaut `null` : il n'y a pas d'aventurier actif « raisonnable » sans Provider,
// et `null` permet à useAdventurer() de signaler l'oubli.
export const AdventurerContext = createContext(null);

export function useAdventurer() {
  const value = useContext(AdventurerContext);
  if (value === null) {
    throw new Error("useAdventurer() doit être utilisé à l'intérieur de <AdventurerContext>.");
  }
  return value;
}
