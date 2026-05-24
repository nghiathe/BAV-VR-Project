import { BadRequestException, ConflictException, Injectable, OnModuleInit, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../common/services/audit.service';
import { MailService } from './mail.service';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';

@Injectable()
export class AuthService implements OnModuleInit {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly auditService: AuditService,
    private readonly mailService: MailService,
  ) {}

  async onModuleInit() {
    await this.ensureRolesExist();
  }

  private async ensureRolesExist() {
    await this.prisma.role.upsert({
      where: { code: 'USER' },
      update: {},
      create: { code: 'USER', name: 'User' },
    });
    await this.prisma.role.upsert({
      where: { code: 'ADMIN' },
      update: {},
      create: { code: 'ADMIN', name: 'Administrator' },
    });
    await this.prisma.role.upsert({
      where: { code: 'VIP' },
      update: {},
      create: { code: 'VIP', name: 'VIP User' },
    });
  }

  async signup(email: string, password: string, displayName?: string) {
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) throw new ConflictException('User already exists');

    const passwordHash = await bcrypt.hash(password, 12);
    const verificationToken = randomBytes(32).toString('hex');
    const verificationTokenExpires = new Date();
    verificationTokenExpires.setHours(verificationTokenExpires.getHours() + 24);

    const user = await this.prisma.user.create({
      data: {
        email,
        passwordHash,
        displayName,
        emailVerified: false,
        verificationToken,
        verificationTokenExpires,
        roles: { create: { role: { connect: { code: 'USER' } } } },
      },
      include: { roles: { include: { role: true } } },
    });

    await this.mailService.sendVerificationEmail(email, verificationToken);

    return {
      message: 'Please check your email and click the confirmation link to activate your account.',
      user: this.sanitizeUser(user),
    };
  }

  async verifyEmail(token: string) {
    const user = await this.prisma.user.findFirst({
      where: {
        verificationToken: token,
        verificationTokenExpires: { gt: new Date() },
      },
      include: { roles: { include: { role: true } } },
    });
    if (!user) throw new BadRequestException('Invalid or expired verification link.');

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: true,
        verificationToken: null,
        verificationTokenExpires: null,
      },
    });

    const tokens = await this.generateTokens(user.id, user.email, this.roleCodes(user));
    return { user: this.sanitizeUser(user), ...tokens };
  }

  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: { roles: { include: { role: true } } },
    });
    if (!user) {
      await this.auditService.logLogin('unknown', 'user_login', { success: false, failureReason: 'Invalid credentials' });
      throw new UnauthorizedException('Invalid credentials');
    }
    if (!user.passwordHash) {
      await this.auditService.logLogin(user.id, 'user_login', { success: false, failureReason: 'Use Google to sign in' });
      throw new UnauthorizedException('This account uses Google sign-in. Please use the Google button.');
    }
    if (!(await bcrypt.compare(password, user.passwordHash))) {
      await this.auditService.logLogin(user.id, 'user_login', { success: false, failureReason: 'Invalid credentials' });
      throw new UnauthorizedException('Invalid credentials');
    }
    if (!user.emailVerified) {
      await this.auditService.logLogin(user.id, 'user_login', { success: false, failureReason: 'Email not verified' });
      throw new UnauthorizedException('Please verify your email first. Check your inbox for the confirmation link.');
    }
    if (user.status !== 'ACTIVE') {
      await this.auditService.logLogin(user.id, 'user_login', { success: false, failureReason: 'Account disabled' });
      throw new UnauthorizedException('Account is disabled');
    }
    await this.auditService.logLogin(user.id, 'user_login', { success: true });
    const tokens = await this.generateTokens(user.id, user.email, this.roleCodes(user));
    return { user: this.sanitizeUser(user), ...tokens };
  }

  async findOrCreateUserFromGoogle(profile: { id: string; emails?: { value: string }[]; displayName?: string }) {
    const googleId = profile.id;
    const email = profile.emails?.[0]?.value;
    if (!email) throw new UnauthorizedException('Google profile has no email');

    let user = await this.prisma.user.findFirst({
      where: { OR: [{ googleId }, { email }] },
      include: { roles: { include: { role: true } } },
    });

    if (user) {
      if (!user.googleId) {
        user = await this.prisma.user.update({
          where: { id: user.id },
          data: { googleId, emailVerified: true },
          include: { roles: { include: { role: true } } },
        });
      }
    } else {
      user = await this.prisma.user.create({
        data: {
          email,
          displayName: profile.displayName ?? email.split('@')[0],
          googleId,
          emailVerified: true,
          roles: { create: { role: { connect: { code: 'USER' } } } },
        },
        include: { roles: { include: { role: true } } },
      });
    }

    if (user.status !== 'ACTIVE') throw new UnauthorizedException('Account is disabled');
    return user;
  }

  async issueTokensForUser(user: { id: string; email: string; roles?: { role: { code: string } }[] }) {
    const roles = this.roleCodes(user);
    const tokens = await this.generateTokens(user.id, user.email, roles);
    return { user: this.sanitizeUser(user as any), ...tokens };
  }

  async refresh(refreshToken: string) {
    const hash = this.hashToken(refreshToken);
    const record = await this.prisma.refreshToken.findFirst({
      where: { tokenHash: hash, revokedAt: null, expiresAt: { gt: new Date() } },
      include: { user: { include: { roles: { include: { role: true } } } } },
    });
    if (!record) throw new UnauthorizedException('Invalid refresh token');
    await this.prisma.refreshToken.update({ where: { id: record.id }, data: { revokedAt: new Date() } });
    const user = record.user;
    const tokens = await this.generateTokens(user.id, user.email, this.roleCodes(user));
    return { user: this.sanitizeUser(user), ...tokens };
  }

  async logout(refreshToken: string) {
    const hash = this.hashToken(refreshToken);
    await this.prisma.refreshToken.updateMany({ where: { tokenHash: hash, revokedAt: null }, data: { revokedAt: new Date() } });
  }

  private async generateTokens(userId: string, email: string, roles: string[]) {
    const accessToken = await this.jwt.signAsync(
      { sub: userId, email, roles },
      { secret: this.config.get('JWT_ACCESS_SECRET'), expiresIn: this.config.get('JWT_ACCESS_EXPIRES_IN', '1h') },
    );
    const refreshToken = randomBytes(32).toString('hex');
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + this.parseRefreshDays(this.config.get('JWT_REFRESH_EXPIRES_IN', '7d')));
    await this.prisma.refreshToken.create({
      data: { userId, tokenHash: this.hashToken(refreshToken), expiresAt },
    });
    return { accessToken, refreshToken };
  }

  private hashToken(t: string) {
    return require('crypto').createHash('sha256').update(t).digest('hex');
  }

  private parseRefreshDays(s: string): number {
    const m = s.match(/^(\d+)([dw])$/);
    if (!m) return 7;
    const v = parseInt(m[1], 10);
    return m[2] === 'd' ? v : v * 7;
  }

  private roleCodes(user: { roles?: { role: { code: string } }[] }): string[] {
    return (user?.roles ?? []).map((r) => r.role.code).filter(Boolean);
  }

  private sanitizeUser(user: { id: string; email: string; displayName: string | null; status: string; createdAt: Date; updatedAt: Date; roles?: { role: { code: string } }[] }) {
    return {
      id: user.id,
      email: user.email,
      displayName: user.displayName ?? null,
      status: user.status,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      roles: this.roleCodes(user),
    };
  }
}
