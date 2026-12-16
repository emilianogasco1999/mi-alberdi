import { MapPin, MessageCircle, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ComercioAccionesProps {
  nombre: string;
  whatsappUrl: string | null;
  telUrl: string | null;
  mapsUrl: string | null;
}

/** Primary contact actions. Full-width stacked on mobile, inline pills from `sm` up. */
export function ComercioAcciones({ nombre, whatsappUrl, telUrl, mapsUrl }: ComercioAccionesProps) {
  if (!whatsappUrl && !telUrl && !mapsUrl) return null;

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
      {whatsappUrl && (
        <Button
          asChild
          className="w-full bg-success hover:bg-success/90 sm:w-auto"
        >
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Escribir por WhatsApp a ${nombre}`}
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            WhatsApp
          </a>
        </Button>
      )}

      {telUrl && (
        <Button asChild variant="outline" className="w-full sm:w-auto">
          <a href={telUrl} aria-label={`Llamar a ${nombre}`}>
            <Phone className="h-4 w-4" aria-hidden="true" />
            Llamar
          </a>
        </Button>
      )}

      {mapsUrl && (
        <Button asChild variant="outline" className="w-full sm:w-auto">
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Cómo llegar a ${nombre}`}
          >
            <MapPin className="h-4 w-4" aria-hidden="true" />
            Cómo llegar
          </a>
        </Button>
      )}
    </div>
  );
}
