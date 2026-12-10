import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { EditorialPageTemplate } from '../../../components/templates/EditorialPageTemplate';
import { PUBLIC_PAGES } from '../../../lib/publicPagesContent';

const MARKETING_SLUGS = [
  'educators',
  'accessibility',
  'about',
  'contact',
  'faq',
  'privacy',
  'terms',
  'accessibility-statement',
  'changelog',
];

export const dynamicParams = false;

export function generateStaticParams() {
  return MARKETING_SLUGS.map((slug) => ({ slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const spec = PUBLIC_PAGES[params.slug];
  return spec ? { title: spec.title, description: spec.metaDescription } : {};
}

export default function MarketingSubPage({ params }: { params: { slug: string } }) {
  const spec = PUBLIC_PAGES[params.slug];
  if (!spec) notFound();
  return <EditorialPageTemplate spec={spec} />;
}
