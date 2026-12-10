import type { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '@core/infrastructure/database/prisma.service.js';
import { EmailNotificadorNegocio } from '@core/infrastructure/notifications/email-notificador-negocio.js';
import { response } from '@core/presentation/utils/response.js';
import { NotFoundError, UnauthorizedError } from '@core/domain/errors/appErrors.js';
import type { IStorageService } from '../../../storage/domain/services/IStorageService.js';
import { S3StorageServiceImpl } from '../../../storage/infrastructure/services/s3-storage.service.impl.js';
import { negociosMessages } from '../../domain/constants/negocios.messages.js';
import type { INegociosRepository } from '../../domain/repositories/INegociosRepository.js';
import { NegociosRepositoryImpl } from '../../infrastructure/repositories/negocios.repository.impl.js';
import { AltaNegocioWizardUseCase } from '../../application/use-cases/alta-negocio-wizard.use-case.js';
import { GetNegocioDetalleUseCase } from '../../application/use-cases/get-negocio-detalle.use-case.js';
import { GetNegocioPublicoUseCase } from '../../application/use-cases/get-negocio-publico.use-case.js';
import { CrearNegocioUseCase } from '../../application/use-cases/crear-negocio.use-case.js';
import { ListarMisNegociosUseCase } from '../../application/use-cases/listar-mis-negocios.use-case.js';
import { ActualizarNegocioUseCase } from '../../application/use-cases/actualizar-negocio.use-case.js';
import { CreateSucursalUseCase } from '../../application/use-cases/create-sucursal.use-case.js';
import { UpdateSucursalUseCase } from '../../application/use-cases/update-sucursal.use-case.js';
import { DeleteSucursalUseCase } from '../../application/use-cases/delete-sucursal.use-case.js';
import { ConfigurarHorariosUseCase } from '../../application/use-cases/configurar-horarios.use-case.js';
import { VincularMetodosPagoUseCase } from '../../application/use-cases/vincular-metodos-pago.use-case.js';
import {
  SubirAssetsNegocioUseCase,
  type ArchivosNegocio,
} from '../../application/use-cases/subir-assets-negocio.use-case.js';
import type { IRolUsuarioService } from '../../domain/ports/rol-usuario.service.port.js';
import { PrismaRolUsuarioService } from '../../infrastructure/services/prisma-rol-usuario.service.js';

export class NegociosController {
  private readonly repository: INegociosRepository;
  private readonly altaWizardUseCase: AltaNegocioWizardUseCase;
  private readonly getDetalleUseCase: GetNegocioDetalleUseCase;
  private readonly getPublicoUseCase: GetNegocioPublicoUseCase;
  private readonly crearNegocioUseCase: CrearNegocioUseCase;
  private readonly listarMisNegociosUseCase: ListarMisNegociosUseCase;
  private readonly actualizarNegocioUseCase: ActualizarNegocioUseCase;
  private readonly createSucursalUseCase: CreateSucursalUseCase;
  private readonly updateSucursalUseCase: UpdateSucursalUseCase;
  private readonly deleteSucursalUseCase: DeleteSucursalUseCase;
  private readonly configurarHorariosUseCase: ConfigurarHorariosUseCase;
  private readonly vincularMetodosPagoUseCase: VincularMetodosPagoUseCase;
  private readonly subirAssetsUseCase: SubirAssetsNegocioUseCase;

  constructor(
    repository?: INegociosRepository,
    storage?: IStorageService,
    rolUsuarioService?: IRolUsuarioService,
  ) {
    this.repository = repository ?? new NegociosRepositoryImpl();
    const roles = rolUsuarioService ?? new PrismaRolUsuarioService();
    this.subirAssetsUseCase = new SubirAssetsNegocioUseCase(storage ?? new S3StorageServiceImpl());
    const notificador = new EmailNotificadorNegocio();
    this.altaWizardUseCase = new AltaNegocioWizardUseCase(this.repository, roles, notificador);
    this.getDetalleUseCase = new GetNegocioDetalleUseCase(this.repository);
    this.getPublicoUseCase = new GetNegocioPublicoUseCase(this.repository);
    this.crearNegocioUseCase = new CrearNegocioUseCase(this.repository, roles, notificador);
    this.listarMisNegociosUseCase = new ListarMisNegociosUseCase(this.repository);
    this.actualizarNegocioUseCase = new ActualizarNegocioUseCase(this.repository);
    this.createSucursalUseCase = new CreateSucursalUseCase(this.repository);
    this.updateSucursalUseCase = new UpdateSucursalUseCase(this.repository);
    this.deleteSucursalUseCase = new DeleteSucursalUseCase(this.repository);
    this.configurarHorariosUseCase = new ConfigurarHorariosUseCase(this.repository);
    this.vincularMetodosPagoUseCase = new VincularMetodosPagoUseCase(this.repository);
  }

  /** Images validated by the upload middleware (multipart requests only). */
  private getArchivos(req: Request): ArchivosNegocio {
    const files = req.files as Record<string, Express.Multer.File[]> | undefined;
    return { logo: files?.logo?.[0], banner: files?.banner?.[0] };
  }

  altaWizard = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw UnauthorizedError();
    const result = await this.altaWizardUseCase.execute(req.user.id, req.body, req.user.rol);
    response(
      res,
      negociosMessages.altaSuccess.statusCode,
      negociosMessages.altaSuccess.message,
      result,
    );
  };

  altaSimple = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw UnauthorizedError();

    let targetOwnerId = req.user.id;
    const requestedOwnerId =
      req.user.rol === 'admin' && typeof req.body.propietarioId === 'string'
        ? req.body.propietarioId.trim()
        : '';

    if (requestedOwnerId) {
      const owner = await prisma.user.findUnique({
        where: { id: requestedOwnerId },
        select: { id: true },
      });
      if (!owner) throw NotFoundError('Usuario propietario');
      targetOwnerId = owner.id;
    }

    // Images are stored only after the body passed validation; the URLs come from the storage.
    const assets = await this.subirAssetsUseCase.execute(targetOwnerId, this.getArchivos(req));
    // The creator's role (not the owner's) decides the initial state: admin => activo (HU-12).
    const result = await this.crearNegocioUseCase.execute(
      targetOwnerId,
      { ...req.body, ...assets },
      req.user.rol,
    );
    response(
      res,
      negociosMessages.altaSuccess.statusCode,
      negociosMessages.altaSuccess.message,
      result,
    );
  };

  getMisComercios = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw UnauthorizedError();
    const result = await this.listarMisNegociosUseCase.execute(req.user.id);
    response(
      res,
      negociosMessages.getMisNegociosSuccess.statusCode,
      negociosMessages.getMisNegociosSuccess.message,
      result,
    );
  };

  getListadoAdmin = async (req: Request, res: Response): Promise<void> => {
    const query = z
      .object({
        pagina: z.coerce.number().int().min(1).default(1),
        limite: z.coerce.number().int().min(1).max(50).default(10),
        q: z.string().trim().optional(),
      })
      .parse(req.query);

    const skip = (query.pagina - 1) * query.limite;
    const where = {
      estado: 'activo' as const,
      ...(query.q
        ? {
            OR: [
              { nombreComercial: { contains: query.q, mode: 'insensitive' as const } },
              { propietario: { name: { contains: query.q, mode: 'insensitive' as const } } },
              { propietario: { email: { contains: query.q, mode: 'insensitive' as const } } },
            ],
          }
        : {}),
    };

    const [total, rows] = await Promise.all([
      prisma.negocio.count({ where }),
      prisma.negocio.findMany({
        where,
        skip,
        take: query.limite,
        orderBy: { creadoEn: 'desc' },
        select: {
          id: true,
          slug: true,
          nombreComercial: true,
          tipoPerfil: true,
          estado: true,
          verificacion: true,
          creadoEn: true,
          rubroPrincipal: { select: { nombre: true } },
          propietario: { select: { name: true, email: true } },
        },
      }),
    ]);

    const items = rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      nombreComercial: row.nombreComercial,
      tipoPerfil: row.tipoPerfil,
      estado: row.estado,
      verificacion: row.verificacion,
      rubroNombre: row.rubroPrincipal.nombre,
      propietarioNombre: row.propietario.name,
      propietarioEmail: row.propietario.email,
      creadoEn: row.creadoEn.toISOString(),
    }));

    response(
      res,
      negociosMessages.getMisNegociosSuccess.statusCode,
      negociosMessages.getMisNegociosSuccess.message,
      {
        items,
        paginacion: {
          pagina: query.pagina,
          limite: query.limite,
          total,
          totalPaginas: Math.ceil(total / query.limite) || 1,
        },
      },
    );
  };

  getDetalle = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw UnauthorizedError();
    const param = req.params.negocioId;
    const negocioId = Array.isArray(param) ? param[0] : param;
    const result = await this.getDetalleUseCase.execute(negocioId, req.user.id, req.user.rol);
    response(
      res,
      negociosMessages.getDetalleSuccess.statusCode,
      negociosMessages.getDetalleSuccess.message,
      result,
    );
  };

  getPublico = async (req: Request, res: Response): Promise<void> => {
    const param = req.params.identificador;
    const identificador = Array.isArray(param) ? param[0] : param;
    const result = await this.getPublicoUseCase.execute(identificador);
    response(
      res,
      negociosMessages.getPublicoSuccess.statusCode,
      negociosMessages.getPublicoSuccess.message,
      result,
    );
  };

  update = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw UnauthorizedError();
    const param = req.params.negocioId ?? req.params.id;
    const negocioId = Array.isArray(param) ? param[0] : param;
    const archivos = this.getArchivos(req);
    const result = await this.actualizarNegocioUseCase.execute(
      negocioId,
      req.user.id,
      req.body,
      () => this.subirAssetsUseCase.execute(negocioId, archivos),
    );
    response(
      res,
      negociosMessages.updateSuccess.statusCode,
      negociosMessages.updateSuccess.message,
      result,
    );
  };

  createSucursal = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw UnauthorizedError();
    const param = req.params.negocioId;
    const negocioId = Array.isArray(param) ? param[0] : param;
    const result = await this.createSucursalUseCase.execute(
      negocioId,
      req.user.id,
      req.user.rol,
      req.body,
    );
    response(
      res,
      negociosMessages.createSucursalSuccess.statusCode,
      negociosMessages.createSucursalSuccess.message,
      result,
    );
  };

  updateSucursal = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw UnauthorizedError();
    const nParam = req.params.negocioId;
    const negocioId = Array.isArray(nParam) ? nParam[0] : nParam;
    const sParam = req.params.sucursalId;
    const sucursalId = Array.isArray(sParam) ? sParam[0] : sParam;

    const result = await this.updateSucursalUseCase.execute(
      negocioId,
      sucursalId,
      req.user.id,
      req.user.rol,
      req.body,
    );
    response(
      res,
      negociosMessages.updateSucursalSuccess.statusCode,
      negociosMessages.updateSucursalSuccess.message,
      result,
    );
  };

  deleteSucursal = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw UnauthorizedError();
    const nParam = req.params.negocioId;
    const negocioId = Array.isArray(nParam) ? nParam[0] : nParam;
    const sParam = req.params.sucursalId;
    const sucursalId = Array.isArray(sParam) ? sParam[0] : sParam;

    await this.deleteSucursalUseCase.execute(negocioId, sucursalId, req.user.id, req.user.rol);
    response(
      res,
      negociosMessages.deleteSucursalSuccess.statusCode,
      negociosMessages.deleteSucursalSuccess.message,
      null,
    );
  };

  configurarHorarios = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw UnauthorizedError();
    const param = req.params.negocioId;
    const negocioId = Array.isArray(param) ? param[0] : param;

    const result = await this.configurarHorariosUseCase.execute(
      negocioId,
      req.user.id,
      req.user.rol,
      req.body,
    );
    response(
      res,
      negociosMessages.configurarHorariosSuccess.statusCode,
      negociosMessages.configurarHorariosSuccess.message,
      result,
    );
  };

  vincularMetodosPago = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw UnauthorizedError();
    const param = req.params.negocioId;
    const negocioId = Array.isArray(param) ? param[0] : param;

    const result = await this.vincularMetodosPagoUseCase.execute(
      negocioId,
      req.user.id,
      req.user.rol,
      req.body,
    );
    response(
      res,
      negociosMessages.vincularMetodosPagoSuccess.statusCode,
      negociosMessages.vincularMetodosPagoSuccess.message,
      result,
    );
  };
}
