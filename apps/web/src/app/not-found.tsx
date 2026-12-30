import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { ErrorPageTemplate } from '@/components/errors/ErrorPageTemplate';

export default function RootNotFound() {
  return (
    <>
      <Navbar />
      <div className="flex flex-1 flex-col">
        <ErrorPageTemplate code={404} />
      </div>
      <Footer />
    </>
  );
}
