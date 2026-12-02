import { app } from './app.js';
import { envs } from '@config/environment.js';
import { S3StorageServiceImpl } from '@features/storage/infrastructure/services/s3-storage.service.impl.js';

const storageService = new S3StorageServiceImpl();
void storageService
  .ensureBucketPublicReadPolicy()
  .then(() => {
    console.log(`🪣 [Storage] Bucket "${envs.S3_BUCKET}" listo con política pública por prefijo`);
  })
  .catch((error: unknown) => {
    console.warn(
      `⚠️ [Storage] No se pudo aplicar la política del bucket "${envs.S3_BUCKET}":`,
      error,
    );
  });

app.listen(envs.PORT_API, () => {
  console.log(`🚀 [Mi Alberdi API] corriendo en http://localhost:${envs.PORT_API}`);
  console.log(`📚 [Swagger Docs] disponible en http://localhost:${envs.PORT_API}/api-docs`);
});
