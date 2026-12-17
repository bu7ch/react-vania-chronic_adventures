// 🏆 Phase 4 Solution — CREATE libre (Défi) : le Bestiaire des héros
//
// Solution de référence, pas la seule bonne réponse.
// Elle n'utilise que les chapitres 1 et 2 : des objets, des fonctions, du JSX.
// Pas de props, pas d'état, pas de .map().
//
// Elle fait aussi le bonus : un fichier par composant (approche C)
// et une 4e fiche pour un monstre (Gollum).
// À copier dans src/ (avec code-demo/index.css dans src/index.css).

import Header from "./Header.jsx";
import AragornSheet from "./AragornSheet.jsx";
import GandalfSheet from "./GandalfSheet.jsx";
import LegolasSheet from "./LegolasSheet.jsx";
import GollumSheet from "./GollumSheet.jsx";
import Footer from "./Footer.jsx";

// App ne contient aucun détail : il assemble les autres composants.
// Le Fragment <>...</> est le parent unique exigé par le JSX,
// sans ajouter de <div> inutile dans la page.
function App() {
  return (
    <>
      <Header />
      <AragornSheet />
      <GandalfSheet />
      <LegolasSheet />
      <GollumSheet />
      <Footer />
    </>
  );
}

export default App;
