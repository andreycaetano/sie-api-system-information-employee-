import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config'
import { ScheduleModule } from '@nestjs/schedule';
import { DatabaseModule } from './database/database.module';
import {validate} from "./config/env.config";

@Module({
  imports: [
    ConfigModule.forRoot({
    isGlobal: true, validate
    }),
    DatabaseModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
