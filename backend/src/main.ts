import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { config } from 'dotenv';
import { resolve } from 'path';
import { AppModule } from './app.module';
import {
  JWT_AUTH_SCHEME,
  SCALE_API_KEY_SCHEME,
} from './common/constants/swagger.constants';

config({ path: resolve(process.cwd(), '../.env') });
config({ path: resolve(process.cwd(), '.env') });

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('GRANOTEC Dispatch API')
    .setDescription(
      [
        'REST API for the GRANOTEC dispatch management system.',
        '',
        '**Authentication:** Use `POST /auth/login` to obtain a JWT, then click **Authorize** and enter `Bearer <token>`.',
        '',
        '**Scale integration:** `POST /scale/weight` is public; set `x-api-key` when `SCALE_API_KEY` is configured.',
        '',
        '**Seed users** (password `Password123!`):',
        '- client@granotec.local (CLIENT)',
        '- coordinator@granotec.local (COORDINATOR)',
        '- weigher@granotec.local (WEIGHER)',
        '- supervisor@granotec.local (SUPERVISOR)',
      ].join('\n'),
    )
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'JWT from POST /auth/login',
      },
      JWT_AUTH_SCHEME,
    )
    .addApiKey(
      {
        type: 'apiKey',
        name: 'x-api-key',
        in: 'header',
        description: 'Scale system API key (when SCALE_API_KEY env is set)',
      },
      SCALE_API_KEY_SCHEME,
    )
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig, {
    operationIdFactory: (controllerKey, methodKey) =>
      `${controllerKey}_${methodKey}`,
  });

  SwaggerModule.setup('api', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      docExpansion: 'list',
      filter: true,
      showRequestDuration: true,
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
    },
    customSiteTitle: 'GRANOTEC API Docs',
  });

  const port = process.env.PORT ?? 3000;
  await app.listen(port, '0.0.0.0');
}
bootstrap();
