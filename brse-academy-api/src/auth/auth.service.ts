import {
  Injectable,
  OnModuleInit,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { OAuth2Client } from 'google-auth-library';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { User, UserRole } from '../users/entities/user.entity';
import { UserGamificationStat } from '../users/entities/user-gamification-stat.entity';

@Injectable()
export class AuthService implements OnModuleInit {
  constructor(
    private readonly jwtService: JwtService,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(UserGamificationStat)
    private readonly statRepository: Repository<UserGamificationStat>,
  ) {}

  async onModuleInit() {
    const seedUser = process.env.ADMIN_SEED_USER?.trim();
    const seedPass = process.env.ADMIN_SEED_PASS?.trim();
    if (!seedUser || !seedPass) return;

    try {
      const existing = await this.userRepository.findOne({
        where: { email: seedUser },
      });
      if (!existing) {
        const password_hash = await bcrypt.hash(seedPass, 10);
        const admin = this.userRepository.create({
          email: seedUser,
          display_name: 'Admin',
          password_hash,
          role: UserRole.ADMIN,
          auth_provider: 'local',
        });
        await this.userRepository.save(admin);

        const stat = this.statRepository.create({
          user_id: admin.id,
          total_xp: 0,
          streak_count: 0,
          longest_streak: 0,
        });
        await this.statRepository.save(stat);
      } else {
        const passOk = existing.password_hash
          ? await bcrypt.compare(seedPass, existing.password_hash)
          : false;
        if (
          !passOk ||
          existing.role !== UserRole.ADMIN ||
          existing.status !== 'active'
        ) {
          if (!passOk) {
            existing.password_hash = await bcrypt.hash(seedPass, 10);
          }
          existing.role = UserRole.ADMIN;
          existing.status = 'active';
          await this.userRepository.save(existing);
        }
      }
    } catch {
      // Ignore concurrent cold-start race
    }

    // Auto-tag obvious QA/test accounts as internal so metrics stay accurate
    try {
      await this.userRepository
        .createQueryBuilder()
        .update(User)
        .set({ is_internal: true })
        .where(
          "(LOWER(email) LIKE '%@example.com' OR LOWER(email) LIKE '%@test.local') AND is_internal = false",
        )
        .execute();
    } catch {
      // Ignore if column not ready yet
    }
  }

  private isAdminEmail(email: string): boolean {
    const list = (process.env.ADMIN_EMAILS || '')
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);
    return list.includes(email.toLowerCase());
  }

  async register(registerDto: RegisterDto) {
    const { email, name, password } = registerDto;

    const existingUser = await this.userRepository.findOne({
      where: { email },
    });
    if (existingUser) {
      throw new BadRequestException('Email đã được sử dụng');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = this.userRepository.create({
      email,
      display_name: name,
      password_hash: hashedPassword,
      role: this.isAdminEmail(email) ? UserRole.ADMIN : UserRole.STUDENT,
    });
    await this.userRepository.save(user);

    const stat = this.statRepository.create({
      user_id: user.id,
      total_xp: 0,
      streak_count: 0,
      longest_streak: 0,
    });
    await this.statRepository.save(stat);

    const payload = { sub: user.id, email: user.email, role: user.role };
    const token = this.jwtService.sign(payload);

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.display_name,
        role: user.role,
        xp: stat.total_xp,
        streak: stat.streak_count,
      },
      token,
    };
  }

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    const user = await this.userRepository.findOne({
      where: { email },
      relations: { gamification_stat: true },
    });
    if (!user) {
      throw new UnauthorizedException('Email hoặc mật khẩu không đúng');
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      throw new UnauthorizedException('Email hoặc mật khẩu không đúng');
    }

    if (user.status === 'suspended') {
      throw new UnauthorizedException('Tài khoản đã bị tạm khóa');
    }

    if (user.status === 'inactive') {
      throw new UnauthorizedException('Tài khoản chưa được kích hoạt');
    }

    if (this.isAdminEmail(email) && user.role !== UserRole.ADMIN) {
      user.role = UserRole.ADMIN;
    }

    user.last_login_at = new Date();
    await this.userRepository.save(user);

    const payload = { sub: user.id, email: user.email, role: user.role };
    const token = this.jwtService.sign(payload);

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.display_name,
        role: user.role,
        xp: user.gamification_stat ? user.gamification_stat.total_xp : 0,
        streak: user.gamification_stat
          ? user.gamification_stat.streak_count
          : 0,
      },
      token,
    };
  }

  async googleLogin(credential: string) {
    if (!credential) {
      throw new BadRequestException('Thiếu mã xác thực Google');
    }
    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId) {
      throw new BadRequestException(
        'Máy chủ chưa cấu hình GOOGLE_CLIENT_ID',
      );
    }

    const client = new OAuth2Client(clientId);
    let payloadData: {
      email?: string;
      email_verified?: boolean;
      name?: string;
    };
    try {
      const ticket = await client.verifyIdToken({
        idToken: credential,
        audience: clientId,
      });
      payloadData = ticket.getPayload() || {};
    } catch {
      throw new UnauthorizedException('Token Google không hợp lệ hoặc đã hết hạn');
    }

    if (!payloadData.email || !payloadData.email_verified) {
      throw new UnauthorizedException('Email Google chưa được xác thực');
    }

    const email = payloadData.email.toLowerCase();
    let user = await this.userRepository.findOne({
      where: { email },
      relations: { gamification_stat: true },
    });

    if (!user) {
      user = this.userRepository.create({
        email,
        display_name: payloadData.name || email.split('@')[0],
        role: this.isAdminEmail(email) ? UserRole.ADMIN : UserRole.STUDENT,
        auth_provider: 'google',
        last_login_at: new Date(),
      });
      await this.userRepository.save(user);

      const stat = this.statRepository.create({
        user_id: user.id,
        total_xp: 0,
        streak_count: 0,
        longest_streak: 0,
      });
      await this.statRepository.save(stat);
      user.gamification_stat = stat;
    } else {
      if (user.status === 'suspended') {
        throw new UnauthorizedException('Tài khoản đã bị tạm khóa');
      }
      if (user.status === 'inactive') {
        throw new UnauthorizedException('Tài khoản chưa được kích hoạt');
      }
      if (this.isAdminEmail(email) && user.role !== UserRole.ADMIN) {
        user.role = UserRole.ADMIN;
      }
      user.last_login_at = new Date();
      await this.userRepository.save(user);
    }

    const jwtPayload = { sub: user.id, email: user.email, role: user.role };
    const token = this.jwtService.sign(jwtPayload);

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.display_name,
        role: user.role,
        xp: user.gamification_stat ? user.gamification_stat.total_xp : 0,
        streak: user.gamification_stat
          ? user.gamification_stat.streak_count
          : 0,
      },
      token,
    };
  }
}
