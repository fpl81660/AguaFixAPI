import { Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { randomUUID } from 'node:crypto';
import { Readable } from 'node:stream';
import { envs } from '../config/envs.js';

@Injectable()
export class StorageService {
  private readonly s3Client = new S3Client({ region: envs.storage.region });

  async uploadFile(file: Express.Multer.File, folder: string): Promise<string> {
    const bucket = envs.storage.bucket;
    if (!bucket) {
      throw new ServiceUnavailableException(
        'El almacenamiento de fotos no está configurado',
      );
    }

    const extension = file.mimetype === 'image/png' ? 'png' : 'jpg';
    const key = `${folder.replace(/^\/+|\/+$/g, '')}/${randomUUID()}.${extension}`;

    try {
      await this.s3Client.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: key,
          Body: file.buffer,
          ContentType: file.mimetype,
        }),
      );
    } catch {
      throw new ServiceUnavailableException(
        'No se pudo subir la foto. Intenta nuevamente.',
      );
    }

    return `https://${this.bucketHost()}/${key}`;
  }

  keyFromUrl(url: string): string | undefined {
    const prefix = `https://${this.bucketHost()}/`;
    if (!url.startsWith(prefix)) return;
    const key = url.slice(prefix.length);
    return /^reports\/[\w./-]+\.(?:jpe?g|png)$/.test(key) && !key.split('/').includes('..')
      ? key
      : undefined;
  }

  async readFile(url: string) {
    const key = this.keyFromUrl(url);
    if (!key) throw new NotFoundException('Foto no encontrada');

    try {
      const { Body } = await this.s3Client.send(
        new GetObjectCommand({ Bucket: envs.storage.bucket, Key: key }),
      );
      if (Body instanceof Readable) {
        return { body: Body, type: key.endsWith('.png') ? 'image/png' : 'image/jpeg' };
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'NoSuchKey') {
        throw new NotFoundException('Foto no encontrada');
      }
      throw new ServiceUnavailableException('No se pudo consultar la foto');
    }
    throw new ServiceUnavailableException('No se pudo consultar la foto');
  }

  async deleteFile(url: string) {
    const key = this.keyFromUrl(url);
    if (!key) return;
    await this.s3Client.send(
      new DeleteObjectCommand({ Bucket: envs.storage.bucket, Key: key }),
    );
  }

  private bucketHost(): string {
    return `${envs.storage.bucket}.s3.${envs.storage.region}.amazonaws.com`;
  }
}
