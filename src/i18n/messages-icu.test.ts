import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const DOSSIER = path.resolve(__dirname, "../../messages");

// En ICU, une apostrophe droite collée à { } # < ou | ouvre une citation :
// le texte devient invalide (la clé brute s'affiche) ou ses balises restent
// littérales. Écrire l'apostrophe typographique ’ à la place.
const APOSTROPHE_ICU = /'[{}#<|]/;

function textesFautifs(noeud: unknown, chemin: string): string[] {
  if (typeof noeud === "string") return APOSTROPHE_ICU.test(noeud) ? [chemin] : [];
  if (noeud === null || typeof noeud !== "object") return [];
  return Object.entries(noeud).flatMap(([cle, valeur]) => textesFautifs(valeur, `${chemin}.${cle}`));
}

describe("traductions", () => {
  it.each(readdirSync(DOSSIER).filter((f) => f.endsWith(".json")))(
    "%s : aucune apostrophe droite devant un caractère ICU",
    (fichier) => {
      const contenu: unknown = JSON.parse(readFileSync(path.join(DOSSIER, fichier), "utf8"));
      expect(textesFautifs(contenu, fichier)).toEqual([]);
    },
  );
});
