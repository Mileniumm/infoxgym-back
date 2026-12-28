import { Module } from '@nestjs/common';
import { SupabaseModule } from '../supabase/supabase.module';
import { AdminGuard } from './admin.guard';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { SupabaseAuthService } from './supabase-auth.service';

@Module({
  imports: [SupabaseModule],
  controllers: [AuthController],
  providers: [
    AdminGuard,
    { provide: AuthService, useClass: SupabaseAuthService },
  ],
  exports: [AdminGuard, AuthService],
})
export class AuthModule {}
