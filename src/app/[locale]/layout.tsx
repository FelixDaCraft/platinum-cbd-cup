import type { ReactNode } from "react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "~/i18n/routing";
import { ORGANIZATION_NAME } from "~/lib/organization";
import { ogLocale, locales, type Locale } from "~/i18n/locales";
import { alternatesFor, OG_IMAGE_PAR_DEFAUT } from "./(portal)/_lib/seo";

type Props = {
  children: ReactNode;
  params: Promise<{ locale: string }>;
};

/**
 * Métadonnées communes à toutes les pages traduites : description dans la
 * langue, `og:locale`, et balises hreflang de la page courante (le
 * middleware transmet son chemin sans préfixe dans `x-pathname`). Une page
 * qui déclare ses propres `alternates` les remplace.
 *
 * Next ne fusionne ni `openGraph` ni `twitter` avec le layout racine : sans
 * image ici, l'accueil, la connexion et l'espace producteur étaient partagés
 * avec le favicon étiré.
 */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "meta" });
  const path = (await headers()).get("x-pathname") ?? "/";
  const description = t("description");
  return {
    description,
    alternates: alternatesFor(path, locale),
    openGraph: {
      locale: ogLocale(locale),
      alternateLocale: locales.filter((l) => l !== locale).map((l) => ogLocale(l)),
      type: "website",
      siteName: ORGANIZATION_NAME,
      description,
      images: [OG_IMAGE_PAR_DEFAUT],
    },
    twitter: {
      card: "summary_large_image",
      description,
      images: [OG_IMAGE_PAR_DEFAUT.url],
    },
  };
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale as Locale);

  // Le NextIntlClientProvider est posé par le layout racine, qui lit la même
  // langue (en-tête du middleware) : il couvre aussi le back-office et la 404.
  return children;
}
