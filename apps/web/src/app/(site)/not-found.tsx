import { ErrorPageTemplate } from '@/components/errors/ErrorPageTemplate';

export default function SiteNotFound() {
  return <ErrorPageTemplate code={404} />;
}
