import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import {ValidationPipe} from "@nestjs/common";
import * as compression from 'compression';
import helmet from 'helmet';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { cors: true });

  app.use(compression())

  app.use(helmet())

  app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      })
  );

  const config = new DocumentBuilder()
    .setTitle('SIE API')
    .setDescription('System Information Employee')
    .setVersion('1.0')
    .addTag('sie')
    .build();
  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('doc', app, documentFactory(), {
      jsonDocumentUrl: '/doc/json',
  });

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
