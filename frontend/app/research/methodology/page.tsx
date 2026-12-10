import type { Metadata } from 'next';
import { EditorialPageTemplate } from '../../../components/templates/EditorialPageTemplate';
import { PUBLIC_PAGES } from '../../../lib/publicPagesContent';

const spec = PUBLIC_PAGES['research/methodology'];

export const metadata: Metadata = {
  title: spec.title,
  description: spec.metaDescription,
};

export default function ResearchMethodologyPage() {
  return <EditorialPageTemplate spec={spec} />;
}
