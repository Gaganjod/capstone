import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { EditorialPageTemplate } from '../../../components/templates/EditorialPageTemplate';
import { PUBLIC_PAGES } from '../../../lib/publicPagesContent';

const PLATFORM_SLUGS = [
  'adaptive-learning',
  'multimodal-learning',
  'reading-studio',
  'explainable-ai',
  'ai-technology',
];

export const dynamicParams = false;

export function generateStaticParams() {
  return PLATFORM_SLUGS.map((slug) => ({ slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const spec = PUBLIC_PAGES[`platform/${params.slug}`];
  return spec ? { title: spec.title, description: spec.metaDescription } : {};
}

export default function PlatformSubPage({ params }: { params: { slug: string } }) {
  const spec = PUBLIC_PAGES[`platform/${params.slug}`];
  if (!spec) notFound();
  return <EditorialPageTemplate spec={spec} />;
}
