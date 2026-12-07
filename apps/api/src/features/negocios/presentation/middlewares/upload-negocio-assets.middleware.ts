import path from 'node:path';
import type { NextFunction, Request, Response } from 'express';
import multer, { MulterError } from 'multer';
import { resError } from '@core/presentation/utils/resError.js';
import { detectarMimeImagen, normalizarMime } from '../../domain/services/firma-imagen.js';

export const MAX_ASSET_SIZE_BYTES = 2 * 1024 * 1024; // 2MB
const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);

class InvalidAssetFormatError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'INVALID_FILE_TYPE';
  }
}

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: MAX_ASSET_SIZE_BYTES,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const mime = file.mimetype.toLowerCase();

    if (!ALLOWED_EXTENSIONS.has(ext) || !ALLOWED_MIME_TYPES.has(mime)) {
      cb(
        new InvalidAssetFormatError(
          'Formato de archivo no permitido. Solo se aceptan imágenes .jpg, .jpeg, .png o .webp',
        ),
      );
      return;
    }

    cb(null, true);
  },
}).fields([
  { name: 'logo', maxCount: 1 },
  { name: 'banner', maxCount: 1 },
]);

const coerceMultipartBooleans = (body: Record<string, unknown>): void => {
  const booleanFields = ['atiendeADomicilio', 'haceEnvios', 'aceptaCuotas'];
  for (const field of booleanFields) {
    if (body[field] === 'true') body[field] = true;
    else if (body[field] === 'false') body[field] = false;
  }
};

export const uploadNegocioAssets = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const contentType = req.headers['content-type'] ?? '';
  if (!contentType.includes('multipart/form-data')) {
    next();
    return;
  }

  upload(req, res, (err: unknown) => {
    if (err) {
      if (err instanceof MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          resError(
            res,
            400,
            'El archivo supera el límite máximo permitido de 2MB',
            'FILE_TOO_LARGE',
          );
          return;
        }
        resError(res, 400, `Error al procesar archivo: ${err.message}`, 'UPLOAD_ERROR');
        return;
      }

      if (err instanceof InvalidAssetFormatError) {
        resError(res, 400, err.message, err.name);
        return;
      }

      next(err);
      return;
    }

    const files = req.files as Record<string, Express.Multer.File[]> | undefined;
    if (!req.body || typeof req.body !== 'object') {
      req.body = {};
    }

    coerceMultipartBooleans(req.body as Record<string, unknown>);

    // The extension and Content-Type come from the client: the file signature decides.
    for (const file of Object.values(files ?? {}).flat()) {
      const detectado = detectarMimeImagen(file.buffer);
      if (!detectado || detectado !== normalizarMime(file.mimetype)) {
        resError(
          res,
          400,
          'El archivo no es una imagen válida. Solo se aceptan imágenes .jpg, .jpeg, .png o .webp',
          'INVALID_FILE_TYPE',
        );
        return;
      }
      file.mimetype = detectado;
    }

    // Files stay in `req.files`; the controller stores them and sets the asset URLs.
    next();
  });
};
