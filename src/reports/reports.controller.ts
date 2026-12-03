import {
  Controller,
  Get,
  Post,
  Body,
  UploadedFile,
  UseInterceptors,
  ParseFilePipe,
  FileTypeValidator,
  BadRequestException,
  Header,
  Param,
  ParseIntPipe,
  Req,
  StreamableFile,
  UseGuards,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ReportsService } from './reports.service.js';
import { CreateReportDto } from './dtos/create-report.dto.js';
import { SessionGuard, type SessionRequest } from '../auth/session.guard.js';

@Controller('reports')
@UseGuards(SessionGuard)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('photo', {
      limits: { fileSize: 5 * 1024 * 1024 + 1, files: 1, fields: 4 },
    }),
  )
  create(
    @Body() createReportDto: CreateReportDto,
    @UploadedFile(
      new ParseFilePipe({
        fileIsRequired: true,
        validators: [
          new FileTypeValidator({
            fileType: /^image\/(jpeg|png)$/,
            overrideMimeType: true,
          }),
        ],
        exceptionFactory: () =>
          new BadRequestException(
            'Adjunta una foto JPEG o PNG válida en el campo photo',
          ),
      }),
    )
    photo: Express.Multer.File,
    @Req() request: SessionRequest,
  ) {
    return this.reportsService.create(createReportDto, photo, request.sessionUser);
  }

  @Get()
  @Header('Cache-Control', 'private, no-store')
  findAll(@Req() request: SessionRequest) {
    return this.reportsService.findAll(request.sessionUser);
  }

  @Get(':id/photos/:kind')
  @Header('Cache-Control', 'private, no-store')
  @Header('X-Content-Type-Options', 'nosniff')
  async getPhoto(
    @Param('id', ParseIntPipe) id: number,
    @Param('kind') kind: string,
    @Req() request: SessionRequest,
  ) {
    const photo = await this.reportsService.getPhoto(id, kind, request.sessionUser);
    return new StreamableFile(photo.body, { type: photo.type });
  }
}
