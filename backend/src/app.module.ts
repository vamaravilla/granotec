import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { CommonModule } from './common/common.module';
import { getDatabaseConfig } from './config/database.config';
import { DashboardModule } from './dashboard/dashboard.module';
import { FacilitiesModule } from './facilities/facilities.module';
import { DatabaseModule } from './database/database.module';
import { DispatchModule } from './dispatch/dispatch.module';
import { InventoryModule } from './inventory/inventory.module';
import { ScaleModule } from './scale/scale.module';
import { WithdrawalModule } from './withdrawal/withdrawal.module';

@Module({
  imports: [
    TypeOrmModule.forRoot(getDatabaseConfig()),
    CommonModule,
    DatabaseModule,
    AuthModule,
    InventoryModule,
    WithdrawalModule,
    ScaleModule,
    DispatchModule,
    DashboardModule,
    FacilitiesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
