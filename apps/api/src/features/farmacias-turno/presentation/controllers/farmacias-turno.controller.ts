import type { Request, Response } from 'express';
import {
  ConsultarFarmaciasTurnoQuerySchema,
  SincronizarFarmaciasTurnoBodySchema,
} from '@mi-alberdi/shared';
import { response } from '@core/presentation/utils/response.js';
import { farmaciasTurnoMessages } from '../../domain/constants/farmacias-turno.messages.js';
import { FarmaciasTurnoRepositoryImpl } from '../../infrastructure/repositories/farmacias-turno.repository.impl.js';
import { CofatucScraperService } from '../../infrastructure/services/cofatuc-scraper.service.js';
import { ObtenerFarmaciasTurnoUseCase } from '../../application/use-cases/obtener-farmacias-turno.use-case.js';
import { SincronizarFarmaciasTurnoUseCase } from '../../application/use-cases/sincronizar-farmacias-turno.use-case.js';

export class FarmaciasTurnoController {
  private readonly repository = new FarmaciasTurnoRepositoryImpl();
  private readonly scraper = new CofatucScraperService();
  private readonly obtenerUseCase = new ObtenerFarmaciasTurnoUseCase(
    this.repository,
    this.scraper,
  );
  private readonly sincronizarUseCase = new SincronizarFarmaciasTurnoUseCase(
    this.repository,
    this.scraper,
  );

  obtener = async (req: Request, res: Response): Promise<void> => {
    const query = ConsultarFarmaciasTurnoQuerySchema.parse(req.query);
    const data = await this.obtenerUseCase.execute(query.fecha);

    response(
      res,
      farmaciasTurnoMessages.obtenerSuccess.statusCode,
      farmaciasTurnoMessages.obtenerSuccess.message,
      data,
    );
  };

  sincronizar = async (req: Request, res: Response): Promise<void> => {
    const body = SincronizarFarmaciasTurnoBodySchema.parse(req.body ?? {});
    const data = await this.sincronizarUseCase.execute(body);

    response(
      res,
      farmaciasTurnoMessages.sincronizarSuccess.statusCode,
      farmaciasTurnoMessages.sincronizarSuccess.message,
      data,
    );
  };
}
