import { INestApplication, ValidationPipe } from '@nestjs/common';

/** Lo que comparten la app real y los tests de punta a punta. */
export function configureApp(app: INestApplication): void {
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.enableCors({
    origin: (process.env.FRONTEND_URL ?? 'http://localhost:3000').split(','),
  });
}
