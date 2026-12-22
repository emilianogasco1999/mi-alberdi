import { ErrorPageTemplate } from '@/components/errors/ErrorPageTemplate';

export default function ComercioNoEncontrado() {
  return (
    <ErrorPageTemplate
      code={404}
      title="Comercio no encontrado"
      description="El comercio u oficio que buscás no existe o ya no está disponible."
    />
  );
}
