import { Controller, Get, Post, Body, Response, Param, Delete } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthLoginDto } from './dto/login.dto';
import { AuthRegisterDto } from './dto/register.dto';
import { Validate } from 'class-validator';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  @Post('register')
  async register(@Response() res, @Body() registerDto: AuthRegisterDto) {
    try {
      const { error, data } = await this.authService.register(registerDto);

      if (error) {
        return res.status(error.code || 400).send(error)
      }

      return res.status(201).send(data);
    } catch (error) {
      return res.status(500).send(error);
    }
  }

  @Post('login')
  async login(@Response() res,@Body() loginDto: AuthLoginDto) {
    try {
      const { error, data } = await this.authService.login(loginDto);

      if (error) {
        return res.status(error.code || 400).json(error);
      }

      return res.status(200).json(data);
    } catch (error) {
      return res.status(500).json({ message: 'Internal server error' });
    }
  }

  // TODO: Implement logout, forgot password, reset password
  // @Post('logout')
  // logout(@Body() logoutDto: LogoutDto) {
  //   return this.authService.logout(logoutDto);
  // }

  // @Post('forgot-password')
  // forgotPassword(@Body() forgotPasswordDto: ForgotPasswordDto) {
  //   return this.authService.forgotPassword(forgotPasswordDto);
  // }

  // @Post('reset-password')
  // resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
  //   return this.authService.resetPassword(resetPasswordDto);
  // }
}
