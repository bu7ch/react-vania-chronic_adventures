import { useEffect } from "react";

// 📖 LIRE un tiroir du registre. Aucun hook dedans : c'est une simple fonction, sans préfixe `use`.
// Elle rend `start` si la clé manque ou si le texte est illisible. Elle ne vérifie pas
// ce qu'elle a lu : c'est le travail de celui qui l'appelle, lui seul sait ce qu'il attend.
export function readSave(key, start) {
  try {
    const text = localStorage.getItem(key);
    return text === null ? start : JSON.parse(text);
  } catch {
    return start;
  }
}

// ✍️ ÉCRIRE un tiroir à chaque changement. Il y a un effet dedans : c'est un hook.
// Il ne renvoie rien : celui qui l'appelle a déjà la valeur.
export function useSave(key, value) {
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
}
