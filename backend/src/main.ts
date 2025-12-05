import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import * as fs from 'fs';
import * as path from 'path';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const configService = app.get(ConfigService);

  const apiPrefix = configService.get<string>('app.apiPrefix') || 'api';
  app.setGlobalPrefix(apiPrefix);

  const corsOrigin =
    configService.get<string>('app.corsOrigin') || 'http://localhost:3001';
  app.enableCors({
    origin: [corsOrigin, 'http://13.233.82.131:3001', 'http://localhost:3001'],
    credentials: true,
  });

  app.use((req: any, res: any, next: any) => {
    console.log(`[REQUEST] ${req.method} ${req.originalUrl}`);
    next();
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  const port = configService.get<number>('app.port') || 3000;
  await app.listen(port);

  const server = app.getHttpAdapter().getInstance();
  const router = server._router;
  console.log('='.repeat(60));
  console.log('🔍 EXPRESS ROUTER STACK INTROSPECTION');
  console.log('='.repeat(60));
  if (router && router.stack) {
    const routes = router.stack
      .filter((layer: any) => layer.route)
      .map((layer: any) => ({
        method: Object.keys(layer.route.methods)[0]?.toUpperCase(),
        path: layer.route.path,
      }));
    console.log('Registered Express routes:');
    routes.forEach((route: any) => {
      console.log(`  ${route.method} ${route.path}`);
    });
    console.log(`Total routes: ${routes.length}`);
  } else {
    console.log('Could not access router stack');
  }
  console.log('='.repeat(60));

  let buildInfo = 'unknown';
  try {
    const buildInfoPath = path.join(__dirname, '../BUILD_INFO.txt');
    if (fs.existsSync(buildInfoPath)) {
      buildInfo = fs.readFileSync(buildInfoPath, 'utf-8').trim();
    }
  } catch (error) {
    console.warn('Could not read BUILD_INFO.txt');
  }

  console.log('='.repeat(60));
  console.log('🚀 CRM Backend Server Started');
  console.log('='.repeat(60));
  console.log(`📍 API URL: http://localhost:${port}/${apiPrefix}`);
  console.log(`🔧 Build Info: ${buildInfo}`);
  console.log('='.repeat(60));
}

bootstrap();
