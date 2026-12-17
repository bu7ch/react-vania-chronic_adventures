// 🌐 Ce fichier contient le CANAL (le contexte) et le hook pour l'écouter. Aucun composant ici.
import { createContext, useContext } from "react";

// Le CONTEXTE : un « canal » que n'importe quel descendant peut écouter.
// `null` est la valeur par défaut : elle veut dire « personne n'a fourni le canal ».
export const QuestsContext = createContext(null);

// 🪝 Un petit hook maison : les composants écrivent `useQuests()` au lieu de `useContext(...)`.
// Et si on oublie le Provider, tu as un message clair au lieu d'un obscur TypeError sur `null`.
export function useQuests() {
  const value = useContext(QuestsContext);
  if (value === null) {
    throw new Error("useQuests() doit être utilisé à l'intérieur de <QuestsProvider>.");
  }
  return value;
}
