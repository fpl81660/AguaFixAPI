import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Report } from './entities/report.entity.js';
import { CreateReportDto } from './dtos/create-report.dto.js';
import { EmailService } from '../email/email.service.js';
import { generateReportTemplate } from './templates/report.template.js';
import { envs } from '../config/envs.js';
import { StorageService } from '../storage/storage.service.js';
import type { SessionUser } from '../auth/session.service.js';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Report)
    private readonly reportRepository: Repository<Report>,
    private readonly emailsService: EmailService,
    private readonly storageService: StorageService,
  ) {}

  async create(
    createReportDto: CreateReportDto,
    photo: Express.Multer.File,
    sessionUser?: SessionUser,
  ) {
    const photoUrl = await this.storageService.uploadFile(photo, 'reports/');
    const report = this.reportRepository.create({
      ...createReportDto,
      ...(sessionUser && { createdBy: sessionUser.id }),
      photoUrl,
      repairPhotoUrl: null,
    });

    try {
      await this.reportRepository.save(report);
    } catch (error) {
      if (envs.storage.privateBucket) {
        await this.storageService.deleteFile(photoUrl).catch(() => undefined);
      }
      throw error;
    }

    const contentId = 'report-photo';
    const htmlTemplate = generateReportTemplate(
      createReportDto,
      envs.storage.privateBucket ? `cid:${contentId}` : photoUrl,
    );
    const attachments = envs.storage.privateBucket
      ? [{
          filename: photo.mimetype === 'image/png' ? 'reporte.png' : 'reporte.jpg',
          content: photo.buffer,
          contentType: photo.mimetype,
          cid: contentId,
        }]
      : undefined;
    await this.emailsService.sendEmail(
      envs.reports.notificationEmail || envs.mailer.user,
      'Nuevo Reporte de Fuga de Agua',
      htmlTemplate,
      attachments,
    );

    return this.toResponse(report);
  }

  async findAll(sessionUser?: SessionUser) {
    const reports = await this.reportRepository.find({
      order: { createdAt: 'DESC' },
      ...this.ownershipFilter(sessionUser),
    });
    return reports.map((report) => this.toResponse(report));
  }

  async getPhoto(id: number, kind: string, sessionUser?: SessionUser) {
    if (kind !== 'report' && kind !== 'repair') {
      throw new NotFoundException('Foto no encontrada');
    }
    const { where } = this.ownershipFilter(sessionUser);
    const report = await this.reportRepository.findOneBy({ id, ...where });
    const photoUrl = kind === 'report' ? report?.photoUrl : report?.repairPhotoUrl;
    if (!envs.storage.privateBucket || !photoUrl) {
      throw new NotFoundException('Foto no encontrada');
    }
    return this.storageService.readFile(photoUrl);
  }

  private ownershipFilter(sessionUser?: SessionUser) {
    return sessionUser && !sessionUser.isMunicipal
      ? { where: { createdBy: sessionUser.id } }
      : {};
  }

  private toResponse(report: Report) {
    const { createdBy, ...result } = report;
    return {
      ...result,
      photoUrl: this.photoLink(report.photoUrl, report.id, 'report'),
      repairPhotoUrl: this.photoLink(report.repairPhotoUrl, report.id, 'repair'),
    };
  }

  private photoLink(url: string | null, id: number, kind: string) {
    if (!url || !envs.storage.privateBucket || !this.storageService.keyFromUrl(url)) {
      return url;
    }
    const path = `/api/reports/${id}/photos/${kind}`;
    return envs.publicApiUrl ? new URL(path, envs.publicApiUrl).href : path;
  }
}
