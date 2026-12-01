import { describe, expect, it } from "vitest";

import { sortRegistrations, type SortableRegistration } from "./registration-sort";

const reg = (
  id: string,
  brandName: string | null,
  companyName: string,
  createdAt: string
): SortableRegistration & { id: string } => ({
  id,
  producer: { brandName, companyName },
  createdAt: new Date(createdAt),
});

const ids = (list: { id: string }[]) => list.map((r) => r.id);

describe("sortRegistrations", () => {
  const list = [
    reg("b", "zéphyr", "Ferme B", "2026-11-02"),
    reg("a", "Équinoxe", "Ferme A", "2026-11-03"),
    reg("c", "alpine", "Ferme C", "2026-11-01"),
  ];

  it("trie par nom de A à Z sans tenir compte des accents ni de la casse", () => {
    expect(ids(sortRegistrations(list, "name_asc"))).toEqual(["c", "a", "b"]);
  });

  it("trie par nom de Z à A", () => {
    expect(ids(sortRegistrations(list, "name_desc"))).toEqual(["b", "a", "c"]);
  });

  it("garde par défaut les plus récentes en premier", () => {
    expect(ids(sortRegistrations(list, "date_desc"))).toEqual(["a", "b", "c"]);
  });

  it("trie les plus anciennes en premier", () => {
    expect(ids(sortRegistrations(list, "date_asc"))).toEqual(["c", "b", "a"]);
  });

  it("se rabat sur la raison sociale quand la marque est vide", () => {
    const sansMarque = [
      reg("x", null, "Zeta SAS", "2026-11-01"),
      reg("y", "  ", "Beta SARL", "2026-11-01"),
      reg("z", "Gamma", "Alpha EURL", "2026-11-01"),
    ];
    expect(ids(sortRegistrations(sansMarque, "name_asc"))).toEqual(["y", "z", "x"]);
  });

  it("compare les nombres dans l'ordre naturel", () => {
    const numeros = [
      reg("dix", "Ferme 10", "", "2026-11-01"),
      reg("deux", "Ferme 2", "", "2026-11-01"),
    ];
    expect(ids(sortRegistrations(numeros, "name_asc"))).toEqual(["deux", "dix"]);
  });

  it("ne modifie pas la liste reçue", () => {
    const copie = [...list];
    sortRegistrations(list, "name_asc");
    expect(list).toEqual(copie);
  });
});
