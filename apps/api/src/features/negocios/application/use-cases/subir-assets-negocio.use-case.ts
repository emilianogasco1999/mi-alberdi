import type { IStorageService } from '../../../storage/domain/services/IStorageService.js';

export interface ArchivoImagen {
  buffer: Buffer;
  /** Already validated against the file signature by the upload middleware. */
  mimetype: string;
}

export interface ArchivosNegocio {
  logo?: ArchivoImagen;
  banner?: ArchivoImagen;
}

export interface AssetsSubidos {
  logoUrl?: string;
  bannerUrl?: string;
}

export class SubirAssetsNegocioUseCase {
  constructor(private readonly storage: IStorageService) {}

  /** Stores the provided images and returns the public URLs to persist on the business. */
  async execute(scopeId: string, archivos: ArchivosNegocio): Promise<AssetsSubidos> {
    const asignar = async (
      tipoDestino: 'logo' | 'banner',
      archivo: ArchivoImagen | undefined,
    ): Promise<string | undefined> => {
      if (!archivo) return undefined;
      const { publicUrl } = await this.storage.uploadObject({
        tipoDestino,
        scopeId,
        body: archivo.buffer,
        contentType: archivo.mimetype,
      });
      return publicUrl;
    };

    const [logoUrl, bannerUrl] = await Promise.all([
      asignar('logo', archivos.logo),
      asignar('banner', archivos.banner),
    ]);

    return {
      ...(logoUrl ? { logoUrl } : {}),
      ...(bannerUrl ? { bannerUrl } : {}),
    };
  }
}
