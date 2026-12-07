'use client';

import { useState, type FormEvent } from 'react';
import { CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CONTACTO_INFO } from '../../domain/constants/home-sections';

export function ContactoSection() {
  const [contacto, setContacto] = useState('');
  const [nombre, setNombre] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [enviado, setEnviado] = useState(false);

  const handleSubmit = (evento: FormEvent) => {
    evento.preventDefault();
    if (!contacto.trim() || !nombre.trim() || !mensaje.trim()) return;
    setEnviado(true);
    setContacto('');
    setNombre('');
    setMensaje('');
  };

  return (
    <section
      id="contacto"
      aria-labelledby="contacto-titulo"
      className="mx-auto max-w-6xl scroll-mt-20 px-4 py-10 sm:px-6 sm:py-14"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
        <div className="space-y-5 lg:col-span-5">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-primary">Atención a vecinos y comercios</p>
            <h2
              id="contacto-titulo"
              className="font-display text-2xl font-bold leading-[1.2] text-ink sm:text-[30px]"
            >
              ¿Tenés alguna consulta o sugerencia?
            </h2>
            <p className="text-sm leading-relaxed text-muted sm:text-base">
              Si querés sumar un comercio, actualizar un horario desactualizado o consultar sobre
              los planes para tu negocio, escribinos directo.
            </p>
          </div>

          <ul className="space-y-3 text-sm text-ink-soft">
            <li className="flex items-center gap-3">
              <Phone className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <a href={CONTACTO_INFO.telefonoHref} className="hover:text-primary hover:underline">
                {CONTACTO_INFO.telefono}
              </a>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <a
                href={`mailto:${CONTACTO_INFO.email}`}
                className="hover:text-primary hover:underline"
              >
                {CONTACTO_INFO.email}
              </a>
            </li>
            <li className="flex items-center gap-3">
              <MapPin className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <span>{CONTACTO_INFO.ubicacion}</span>
            </li>
          </ul>
        </div>

        <div className="rounded-panel border border-hairline bg-white p-5 sm:p-7 lg:col-span-7">
          {enviado ? (
            <div
              role="status"
              className="flex flex-col items-center justify-center gap-3 py-8 text-center"
            >
              <CheckCircle2 className="h-10 w-10 text-success" aria-hidden="true" />
              <h3 className="font-display text-xl font-semibold text-ink">
                ¡Recibimos tu mensaje!
              </h3>
              <p className="max-w-sm text-sm text-muted">
                Gracias por escribirnos. Te vamos a responder a la brevedad.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setEnviado(false)}
                className="mt-2"
              >
                Enviar otra consulta
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="contacto-medio" className="text-xs font-medium text-muted">
                    WhatsApp o Correo
                  </label>
                  <input
                    id="contacto-medio"
                    type="text"
                    required
                    value={contacto}
                    onChange={(e) => setContacto(e.target.value)}
                    placeholder="Ej. 3865 400000"
                    className="min-h-[44px] w-full rounded-input border border-hairline bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-primary"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="contacto-nombre" className="text-xs font-medium text-muted">
                    Tu nombre
                  </label>
                  <input
                    id="contacto-nombre"
                    type="text"
                    required
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Ej. Martín Gómez"
                    className="min-h-[44px] w-full rounded-input border border-hairline bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-primary"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="contacto-mensaje" className="text-xs font-medium text-muted">
                  Mensaje
                </label>
                <textarea
                  id="contacto-mensaje"
                  required
                  rows={3}
                  value={mensaje}
                  onChange={(e) => setMensaje(e.target.value)}
                  placeholder="Contanos en qué te podemos ayudar..."
                  className="w-full resize-y rounded-input border border-hairline bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-primary"
                />
              </div>

              <Button type="submit" className="min-h-[44px] w-full">
                Enviar mensaje
              </Button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
