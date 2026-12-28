import {
  Body,
  Controller,
  HttpCode,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './login.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(200)
  async login(@Body() { email, password }: LoginDto) {
    const session = await this.authService.login(email, password);
    // El mismo mensaje en todos los casos: no revela qué cuentas existen.
    if (!session) {
      throw new UnauthorizedException('Email o contraseña incorrectos.');
    }
    return { message: 'Sesión iniciada', data: session };
  }
}
