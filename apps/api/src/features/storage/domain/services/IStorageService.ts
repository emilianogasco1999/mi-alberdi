import type {
  PresignedUrlResponseDTO,
  SolicitarPresignedUrlInput,
  TipoDestinoStorage,
} from '@mi-alberdi/shared';

export interface UploadObjectInput {
  tipoDestino: TipoDestinoStorage;
  /** Folder the object lives under: a business id when known, otherwise the owner's user id. */
  scopeId: string;
  body: Buffer;
  /** Content type detected from the file signature (never taken from the client). */
  contentType: string;
}

export interface UploadedObjectDTO {
  fileKey: string;
  publicUrl: string;
}

export interface IStorageService {
  generatePresignedUploadUrl(
    input: SolicitarPresignedUrlInput,
    userId: string,
  ): Promise<PresignedUrlResponseDTO>;
  /** Server-side upload: the API receives the bytes and stores them. */
  uploadObject(input: UploadObjectInput): Promise<UploadedObjectDTO>;
  getPublicUrl(fileKey: string): string;
}
