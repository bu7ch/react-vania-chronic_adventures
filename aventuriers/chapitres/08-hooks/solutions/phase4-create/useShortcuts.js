import { useEffect } from "react";

// ⌨️ Chaque touche de `shortcuts` appelle son geste : { a: attack, d: defend }.
export function useShortcuts(shortcuts) {
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.repeat) return; // touche maintenue : un seul coup
      if (event.ctrlKey || event.metaKey || event.altKey) return; // Ctrl+D reste au navigateur
      if (event.target.tagName === "SELECT") return; // une lettre y choisit un rythme
      const action = shortcuts[event.key.toLowerCase()];
      if (action) action();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [shortcuts]);
}
