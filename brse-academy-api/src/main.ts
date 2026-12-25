import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

let cachedServer: ((req: any, res: any) => void) | null = null;

async function createNestApp() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  return app;
}

async function getServerlessHandler(): Promise<(req: any, res: any) => void> {
  if (!cachedServer) {
    const app = await createNestApp();
    await app.init();
    cachedServer = app.getHttpAdapter().getInstance() as (
      req: any,
      res: any,
    ) => void;
  }
  return cachedServer;
}

export default async function handler(req: any, res: any) {
  const server = await getServerlessHandler();
  return server(req, res);
}

if (!process.env.VERCEL) {
  void (async () => {
    const app = await createNestApp();
    const port = process.env.PORT || 3001;
    await app.listen(port);
    console.log(`Backend is running on: http://localhost:${port}`);
  })();
}
