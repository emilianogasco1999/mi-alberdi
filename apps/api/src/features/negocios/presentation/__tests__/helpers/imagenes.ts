/** Minimal buffers that start with the real file signature of each supported image format. */
const rellenar = (cabecera: Buffer, bytes: number): Buffer =>
  Buffer.concat([cabecera, Buffer.alloc(Math.max(bytes - cabecera.length, 0), 0)]);

export const pngBuffer = (bytes = 1024): Buffer =>
  rellenar(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), bytes);

export const jpegBuffer = (bytes = 1024): Buffer =>
  rellenar(Buffer.from([0xff, 0xd8, 0xff, 0xe0]), bytes);

export const webpBuffer = (bytes = 1024): Buffer =>
  rellenar(
    Buffer.concat([Buffer.from('RIFF'), Buffer.from([0, 0, 0, 0]), Buffer.from('WEBP')]),
    bytes,
  );
