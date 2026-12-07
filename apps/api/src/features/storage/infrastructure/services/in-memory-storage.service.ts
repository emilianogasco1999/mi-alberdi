import crypto from 'node:crypto';
import type { PresignedUrlResponseDTO, SolicitarPresignedUrlInput } from '@mi-alberdi/shared';
import type {
  IStorageService,
  UploadedObjectDTO,
  UploadObjectInput,
} from '../../domain/services/IStorageService.js';

const EXTENSIONS: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

/** Test double: records uploads instead of talking to S3. */
export class InMemoryStorageService implements IStorageService {
  readonly uploads: Array<UploadObjectInput & { fileKey: string }> = [];

  async uploadObject(input: UploadObjectInput): Promise<UploadedObjectDTO> {
    const fileKey = `${input.tipoDestino}/${input.scopeId}/${crypto.randomUUID()}${EXTENSIONS[input.contentType] ?? ''}`;
    this.uploads.push({ ...input, fileKey });
    return { fileKey, publicUrl: this.getPublicUrl(fileKey) };
  }

  async generatePresignedUploadUrl(
    input: SolicitarPresignedUrlInput,
    userId: string,
  ): Promise<PresignedUrlResponseDTO> {
    const fileKey = `${input.tipoDestino}/${userId}/${crypto.randomUUID()}`;
    return {
      uploadUrl: `https://storage.test/upload/${fileKey}`,
      fileKey,
      publicUrl: this.getPublicUrl(fileKey),
      expiresInSeconds: 900,
    };
  }

  getPublicUrl(fileKey: string): string {
    return `https://storage.test/${fileKey}`;
  }
}
