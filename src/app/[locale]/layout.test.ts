import { beforeEach, describe, expect, it, vi } from "vitest";
import { OG_IMAGE_PAR_DEFAUT } from "./(portal)/_lib/seo";

vi.mock("next/headers", () => ({ headers: async () => new Headers({ "x-pathname": "/login" }) }));
vi.mock("next/navigation", () => ({ notFound: vi.fn() }));
vi.mock("next-intl", () => ({ hasLocale: () => true }));
vi.mock("next-intl/server", () => ({
  getTranslations: async () => (key: string) => key,
  setRequestLocale: vi.fn(),
}));
vi.mock("~/i18n/routing", () => ({ routing: { locales: ["fr", "en"] } }));

describe("métadonnées du layout traduit", () => {
  beforeEach(() => vi.clearAllMocks());

  it("fournit l'image de partage aux pages qui n'ont pas la leur (accueil, connexion)", async () => {
    const { generateMetadata } = await import("./layout");
    const meta = await generateMetadata({ children: null, params: Promise.resolve({ locale: "fr" }) });

    expect(meta.openGraph?.images).toEqual([OG_IMAGE_PAR_DEFAUT]);
    expect(meta.twitter).toMatchObject({
      card: "summary_large_image",
      images: [OG_IMAGE_PAR_DEFAUT.url],
    });
  });
});
