/**
 * Tri de la liste des inscriptions côté organisateur.
 *
 * Le serveur renvoie les inscriptions les plus récentes en premier ; le tri
 * se fait ensuite dans le navigateur, sur la liste déjà filtrée.
 */

export type RegistrationSort = "date_desc" | "date_asc" | "name_asc" | "name_desc";

export const registrationSortOptions: { value: RegistrationSort; label: string }[] = [
  { value: "date_desc", label: "Plus récentes d'abord" },
  { value: "date_asc", label: "Plus anciennes d'abord" },
  { value: "name_asc", label: "Nom de A à Z" },
  { value: "name_desc", label: "Nom de Z à A" },
];

export type SortableRegistration = {
  producer: { brandName: string | null; companyName: string | null };
  createdAt: Date | string;
};

// Insensible aux accents et à la casse, nombres dans l'ordre naturel
// (« Ferme 2 » avant « Ferme 10 »).
const collator = new Intl.Collator("fr", { sensitivity: "base", numeric: true });

/** Nom affiché dans la liste : la marque, sinon la raison sociale. */
function displayName(r: SortableRegistration): string {
  const brand = r.producer.brandName?.trim();
  return brand || r.producer.companyName?.trim() || "";
}

function time(r: SortableRegistration): number {
  return new Date(r.createdAt).getTime();
}

export function sortRegistrations<T extends SortableRegistration>(
  registrations: readonly T[],
  sort: RegistrationSort
): T[] {
  const sorted = [...registrations];
  switch (sort) {
    case "name_asc":
      return sorted.sort((a, b) => collator.compare(displayName(a), displayName(b)));
    case "name_desc":
      return sorted.sort((a, b) => collator.compare(displayName(b), displayName(a)));
    case "date_asc":
      return sorted.sort((a, b) => time(a) - time(b));
    case "date_desc":
      return sorted.sort((a, b) => time(b) - time(a));
  }
}
