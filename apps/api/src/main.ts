import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import * as cookieParser from 'cookie-parser';
import { AppModule } from './app.module';
import { validationExceptionFactory } from './common/validation/validation-exception.factory';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const clientOrigin = process.env.CLIENT_ORIGIN ?? 'http://localhost:5173';

  // Credentials are enabled because auth is transported through an HttpOnly
  // cookie between the Vite frontend and Nest API.
  app.enableCors({ origin: clientOrigin, credentials: true });
  app.use(cookieParser());
  app.useGlobalPipes(
    new ValidationPipe({
      // Whitelisting prevents unexpected request fields from reaching services,
      // which matters for tenant-sensitive DTOs.
      whitelist: true,
      transform: true,
      exceptionFactory: validationExceptionFactory,
    }),
  );

  await app.listen(process.env.PORT ?? 3000);
}

bootstrap();
