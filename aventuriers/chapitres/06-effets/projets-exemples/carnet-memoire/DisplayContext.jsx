import { createContext } from "react";

// 🎛️ Un second contexte, pour une donnée très différente : le mode d'affichage.
// Valeurs possibles : "normal" ou "compact".
// Ici la valeur par défaut est UTILE : sans Provider, on affiche en mode "normal".
// (Pour QuestsContext, `null` servait à détecter un oubli. Ici, rien à détecter.)
export const DisplayContext = createContext("normal");
