import { config } from 'dotenv';
import { resolve } from 'path';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { SeederService } from './seeder.service';

config({ path: resolve(process.cwd(), '../.env') });
config({ path: resolve(process.cwd(), '.env') });

async function bootstrap(): Promise<void> {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['log', 'error', 'warn'],
  });

  try {
    const seeder = app.get(SeederService);
    await seeder.seed();
  } finally {
    await app.close();
  }
}

bootstrap().catch((error: unknown) => {
  console.error('Seed failed:', error);
  process.exit(1);
});
