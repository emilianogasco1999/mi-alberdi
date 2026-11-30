export type MimeImagenPermitido = 'image/jpeg' | 'image/png' | 'image/webp';

const empiezaCon = (buffer: Buffer, bytes: number[], offset = 0): boolean =>
  buffer.length >= offset + bytes.length && bytes.every((byte, i) => buffer[offset + i] === byte);

/**
 * Detects the real image type from the file signature (magic bytes). The extension and the
 * Content-Type sent by the client are untrusted, so only the content decides.
 */
export const detectarMimeImagen = (buffer: Buffer): MimeImagenPermitido | null => {
  if (empiezaCon(buffer, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return 'image/png';
  if (empiezaCon(buffer, [0xff, 0xd8, 0xff])) return 'image/jpeg';
  // WebP: "RIFF" <size> "WEBP"
  if (empiezaCon(buffer, [0x52, 0x49, 0x46, 0x46]) && empiezaCon(buffer, [0x57, 0x45, 0x42, 0x50], 8)) {
    return 'image/webp';
  }
  return null;
};

/** `image/jpg` is a common non-standard alias of `image/jpeg`. */
export const normalizarMime = (mime: string): string => {
  const limpio = mime.toLowerCase();
  return limpio === 'image/jpg' ? 'image/jpeg' : limpio;
};
