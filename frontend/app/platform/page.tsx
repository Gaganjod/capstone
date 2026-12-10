import type { Metadata } from 'next';
import { EditorialPageTemplate } from '../../components/templates/EditorialPageTemplate';
import { PUBLIC_PAGES } from '../../lib/publicPagesContent';

const spec = PUBLIC_PAGES.platform;

export const metadata: Metadata = {
  title: spec.title,
  description: spec.metaDescription,
};

export default function PlatformOverviewPage() {
  return <EditorialPageTemplate spec={spec} />;
}
