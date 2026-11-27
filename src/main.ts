import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // Browsers send the session cookie automatically, so refuse POST/PUT/DELETE
  // started by another site's page (CSRF).
  app.enableCsrfProtection();

  const config = new DocumentBuilder()
    .setTitle('nest-demo API')
    .setDescription('NestJS 12 with cookie session authentication')
    .setVersion('1.0')
    .addCookieAuth('__Host-sid')
    .build();
  // Swagger UI at /docs, raw spec at /docs-json.
  SwaggerModule.setup('docs', app, () => SwaggerModule.createDocument(app, config), {
    swaggerOptions: { persistAuthorization: true },
  });

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
