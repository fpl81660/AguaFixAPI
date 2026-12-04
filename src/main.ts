import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { RequestMethod, ValidationPipe } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import type { NextFunction, Request, Response } from 'express';
import { existsSync } from 'node:fs';
import { extname, join } from 'node:path';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const frontend = join(import.meta.dirname, '..', 'public', 'app');
  const index = join(frontend, 'index.html');

  if (existsSync(index)) {
    app.useStaticAssets(frontend, { prefix: '/app/', index: false });
    app.use('/app', (request: Request, response: Response, next: NextFunction) => {
      if ((request.method !== 'GET' && request.method !== 'HEAD') || extname(request.path)) {
        return next();
      }

      response.setHeader('Cache-Control', 'no-cache');
      response.sendFile(index, { cacheControl: false }, (error) => {
        if (error) next(error);
      });
    });
  }

  app.setGlobalPrefix('api', {
    exclude: [{ path: '/', method: RequestMethod.GET }],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  await app.listen(3000);
}

void bootstrap();
