import { Body, Controller, Get, Post, Query, Request, Res, UseGuards } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { AuthGuard } from '@nestjs/passport';
import { Response } from 'express';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { Public } from './public.decorator';
import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

class SignupDto {
  @IsEmail()
  email: string;
  @IsString()
  @MinLength(8)
  password: string;
  @IsOptional()
  @IsString()
  displayName?: string;
}

class LoginDto {
  @IsEmail()
  email: string;
  @IsString()
  password: string;
}

class RefreshDto {
  @IsString()
  refreshToken: string;
}

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly config: ConfigService,
  ) {}

  @Public()
  @Post('signup')
  @ApiOperation({ summary: 'Register' })
  @ApiBody({ type: SignupDto })
  @ApiResponse({ status: 201 })
  async signup(@Body() body: SignupDto) {
    return this.auth.signup(body.email, body.password, body.displayName);
  }

  @Public()
  @Post('login')
  @ApiOperation({ summary: 'Login' })
  @ApiBody({ type: LoginDto })
  @ApiResponse({ status: 200 })
  async login(@Body() body: LoginDto) {
    return this.auth.login(body.email, body.password);
  }

  @Public()
  @Get('verify-email')
  @ApiOperation({ summary: 'Verify email and get tokens' })
  @ApiQuery({ name: 'token', required: true })
  @ApiResponse({ status: 200 })
  async verifyEmail(@Query('token') token: string) {
    return this.auth.verifyEmail(token);
  }

  @Public()
  @Get('google')
  @UseGuards(AuthGuard('google'))
  @ApiOperation({ summary: 'Redirect to Google OAuth' })
  async googleAuth() {}

  @Public()
  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  @ApiOperation({ summary: 'Google OAuth callback' })
  async googleCallback(
    @Request() req: { user: { id: string; email: string; roles?: { role: { code: string } }[] } },
    @Res() res: Response,
  ) {
    const payload = await this.auth.issueTokensForUser(req.user);
    const frontendUrl = this.config.get<string>('FRONTEND_URL') || 'http://localhost:5173';
    const redirect = `${frontendUrl}/login?oauth=1&token=${encodeURIComponent(payload.accessToken)}&refresh=${encodeURIComponent(payload.refreshToken)}`;
    res.redirect(302, redirect);
  }

  @Public()
  @Post('refresh')
  @ApiOperation({ summary: 'Refresh token' })
  @ApiBody({ type: RefreshDto })
  @ApiResponse({ status: 200 })
  async refresh(@Body() body: RefreshDto) {
    return this.auth.refresh(body.refreshToken);
  }

  @Public()
  @Post('logout')
  @ApiOperation({ summary: 'Logout' })
  @ApiBody({ type: RefreshDto })
  @ApiResponse({ status: 200 })
  async logout(@Body() body: RefreshDto) {
    await this.auth.logout(body.refreshToken);
    return { message: 'Logged out successfully' };
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  @ApiOperation({ summary: 'Current user' })
  @ApiResponse({ status: 200 })
  async me(@Request() req: { user: unknown }) {
    return { user: req.user };
  }
}
