import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AlternativeComparisonPage } from "@/components/AlternativeComparisonPage";
import { COMPETITOR_SLUGS, getCompetitorBySlug } from "@/lib/competitors";

export const dynamicParams = false;

export function generateStaticParams() {
  return COMPETITOR_SLUGS.map((competitor) => ({ competitor }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ competitor: string }>;
}): Promise<Metadata> {
  const { competitor } = await params;
  const profile = getCompetitorBySlug(competitor);
  if (!profile) {
    return {};
  }

  return {
    title: profile.meta.title,
    description: profile.meta.description,
    alternates: {
      canonical: `/alternatives/${profile.slug}`,
    },
    openGraph: {
      title: profile.meta.title,
      description: profile.meta.description,
      url: `/alternatives/${profile.slug}`,
      type: "article",
    },
  };
}

export default async function CompetitorAlternativeRoute({
  params,
}: {
  params: Promise<{ competitor: string }>;
}) {
  const { competitor } = await params;
  const profile = getCompetitorBySlug(competitor);
  if (!profile) {
    notFound();
  }

  return <AlternativeComparisonPage profile={profile} />;
}
