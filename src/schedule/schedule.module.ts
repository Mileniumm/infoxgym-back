import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { SupabaseModule } from '../supabase/supabase.module';
import { ScheduleController } from './schedule.controller';
import { ScheduleRepository } from './schedule.repository';
import { ScheduleService } from './schedule.service';
import { SupabaseScheduleRepository } from './supabase-schedule.repository';

@Module({
  imports: [AuthModule, SupabaseModule],
  controllers: [ScheduleController],
  providers: [
    ScheduleService,
    { provide: ScheduleRepository, useClass: SupabaseScheduleRepository },
  ],
})
export class ScheduleModule {}
