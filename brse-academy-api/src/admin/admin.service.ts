import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';
import { DataSource, In, Repository } from 'typeorm';
import { User, UserRole } from '../users/entities/user.entity';
import { UserGamificationStat } from '../users/entities/user-gamification-stat.entity';
import { UserVocabProgress } from '../flashcards/entities/user-vocab-progress.entity';
import { Vocabulary } from '../vocabularies/entities/vocabulary.entity';
import { Quiz } from '../quiz/entities/quiz.entity';
import { SpecDocument } from '../specs/entities/spec-document.entity';
import { AdminAuditLog } from './entities/admin-audit-log.entity';
import {
  AdjustUserStatsDto,
  ResetUserPasswordDto,
  SendReminderDto,
  UpdateAdminUserDto,
  UpdateQuizDto,
  UpdateSpecDto,
  UpdateVocabularyDto,
  UpsertQuizDto,
  UpsertSpecDto,
  UpsertVocabularyDto,
} from './dto/admin.dto';

export interface UserFilterQuery {
  search?: string;
  status?: string;
  role?: string;
  goal?: string;
  engagement?: string;
  includeInternal?: string;
  page?: string;
  limit?: string;
}

export interface FormattedAdminUser {
  id: string;
  email: string;
  display_name: string;
  role: UserRole;
  status: string;
  target_goal: string;
  is_internal: boolean;
  auth_provider: string;
  created_at: Date;
  last_login_at: Date | null;
  total_xp: number;
  streak_count: number;
  longest_streak: number;
  last_active_date: string | null;
  vocab_count: number;
  kaiwa_minutes: number;
  quiz_attempts: number;
  quiz_avg_score: number;
  days_since_active: number | null;
}

function csvCell(val: unknown): string {
  const s = val === null || val === undefined ? '' : String(val);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function dateKeyVn(d: Date | string | null | undefined): string | null {
  if (!d) return null;
  const dateObj = typeof d === 'string' ? new Date(d) : d;
  if (Number.isNaN(dateObj.getTime())) return null;
  return dateObj.toLocaleDateString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' });
}

function diffDays(fromDateKey: string, toDateKey: string): number {
  const a = Date.parse(`${fromDateKey}T00:00:00Z`);
  const b = Date.parse(`${toDateKey}T00:00:00Z`);
  return Math.floor((b - a) / 86400000);
}

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(UserGamificationStat)
    private readonly statRepository: Repository<UserGamificationStat>,
    @InjectRepository(UserVocabProgress)
    private readonly vocabProgressRepository: Repository<UserVocabProgress>,
    @InjectRepository(Vocabulary)
    private readonly vocabularyRepository: Repository<Vocabulary>,
    @InjectRepository(Quiz)
    private readonly quizRepository: Repository<Quiz>,
    @InjectRepository(SpecDocument)
    private readonly specRepository: Repository<SpecDocument>,
    @InjectRepository(AdminAuditLog)
    private readonly auditLogRepository: Repository<AdminAuditLog>,
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  private async logAction(
    actorId: string,
    actorEmail: string,
    action: string,
    targetType: string,
    targetLabel: string,
    details?: string,
  ) {
    try {
      const entry = this.auditLogRepository.create({
        actor_id: actorId,
        actor_email: actorEmail,
        action,
        target_type: targetType,
        target_label: targetLabel,
        details: details ?? null,
      });
      await this.auditLogRepository.save(entry);
    } catch {
      // Never block primary action if audit write fails
    }
  }

  private getTodayVietnam(): string {
    return new Date().toLocaleDateString('sv-SE', {
      timeZone: 'Asia/Ho_Chi_Minh',
    });
  }

  private async getAllFormattedUsers(): Promise<FormattedAdminUser[]> {
    const [users, progressCountsRaw] = await Promise.all([
      this.userRepository.find({
        relations: { gamification_stat: true },
        order: { created_at: 'DESC' },
      }),
      this.vocabProgressRepository
        .createQueryBuilder('vp')
        .select('vp.user_id', 'user_id')
        .addSelect('COUNT(*)', 'cnt')
        .groupBy('vp.user_id')
        .getRawMany<{ user_id: string; cnt: string }>(),
    ]);

    const progressMap = new Map<string, number>();
    for (const row of progressCountsRaw) {
      progressMap.set(row.user_id, Number(row.cnt) || 0);
    }

    const todayStr = this.getTodayVietnam();

    return users.map((u) => {
      const stat = u.gamification_stat;
      const lastActive = stat?.last_active_date
        ? String(stat.last_active_date).slice(0, 10)
        : null;
      const lastLoginKey = dateKeyVn(u.last_login_at);
      const latestActivity =
        lastActive && lastLoginKey
          ? lastActive >= lastLoginKey
            ? lastActive
            : lastLoginKey
          : lastActive || lastLoginKey;
      const daysSince = latestActivity
        ? Math.max(0, diffDays(latestActivity, todayStr))
        : null;

      return {
        id: u.id,
        email: u.email,
        display_name: u.display_name,
        role: u.role,
        status: u.status,
        target_goal: u.target_goal || 'N3',
        is_internal: Boolean(u.is_internal),
        auth_provider: u.auth_provider,
        created_at: u.created_at,
        last_login_at: u.last_login_at ?? null,
        total_xp: stat?.total_xp ?? 0,
        streak_count: stat?.streak_count ?? 0,
        longest_streak: stat?.longest_streak ?? 0,
        last_active_date: lastActive,
        vocab_count: progressMap.get(u.id) ?? 0,
        kaiwa_minutes: u.kaiwa_minutes ?? 0,
        quiz_attempts: u.quiz_attempts ?? 0,
        quiz_avg_score: u.quiz_avg_score ?? 0,
        days_since_active: daysSince,
      };
    });
  }

  private filterFormattedUsers(
    allUsers: FormattedAdminUser[],
    query: UserFilterQuery,
  ): FormattedAdminUser[] {
    const todayStr = this.getTodayVietnam();
    const includeInternal = query.includeInternal === 'true';
    const q = (query.search || '').trim().toLowerCase();

    return allUsers.filter((u) => {
      if (!includeInternal && u.is_internal) return false;
      if (query.status && query.status !== 'all' && u.status !== query.status) {
        return false;
      }
      if (query.role && query.role !== 'all' && u.role !== query.role) {
        return false;
      }
      if (query.goal && query.goal !== 'all' && u.target_goal !== query.goal) {
        return false;
      }
      if (query.engagement && query.engagement !== 'all') {
        if (query.engagement === 'active_today') {
          const loginKey = dateKeyVn(u.last_login_at);
          if (u.last_active_date !== todayStr && loginKey !== todayStr) {
            return false;
          }
        } else if (query.engagement === 'inactive_7d') {
          if (u.days_since_active !== null && u.days_since_active < 7) {
            return false;
          }
        } else if (query.engagement === 'inactive_30d') {
          if (u.days_since_active !== null && u.days_since_active < 30) {
            return false;
          }
        } else if (query.engagement === 'never_studied') {
          if (
            u.last_active_date ||
            u.total_xp > 0 ||
            u.vocab_count > 0 ||
            u.kaiwa_minutes > 0
          ) {
            return false;
          }
        }
      }
      if (q) {
        const hit =
          u.email.toLowerCase().includes(q) ||
          u.display_name.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }

  private computeSummary(users: FormattedAdminUser[], allCount: FormattedAdminUser[]) {
    const todayStr = this.getTodayVietnam();
    return {
      totalUsers: users.length,
      activeToday: users.filter((u) => {
        const loginKey = dateKeyVn(u.last_login_at);
        return u.last_active_date === todayStr || loginKey === todayStr;
      }).length,
      totalXp: users.reduce((sum, u) => sum + u.total_xp, 0),
      adminCount: users.filter((u) => u.role === UserRole.ADMIN).length,
      suspendedCount: users.filter((u) => u.status === 'suspended').length,
      inactiveCount: users.filter((u) => u.status === 'inactive').length,
      internalCount: allCount.filter((u) => u.is_internal).length,
    };
  }

  private computeRetention(users: FormattedAdminUser[]) {
    const todayStr = this.getTodayVietnam();
    const calc = (days: number) => {
      let eligible = 0;
      let retained = 0;
      for (const u of users) {
        const createdKey = dateKeyVn(u.created_at);
        if (!createdKey) continue;
        const ageDays = diffDays(createdKey, todayStr);
        if (ageDays < days) continue;
        eligible++;
        const loginKey = dateKeyVn(u.last_login_at);
        const latest =
          u.last_active_date && loginKey
            ? u.last_active_date >= loginKey
              ? u.last_active_date
              : loginKey
            : u.last_active_date || loginKey;
        if (latest && diffDays(createdKey, latest) >= days) {
          retained++;
        }
      }
      const rate = eligible > 0 ? Math.round((retained / eligible) * 100) : 0;
      return { eligible, retained, rate };
    };

    return {
      d1: calc(1),
      d7: calc(7),
      d30: calc(30),
    };
  }

  async getOverview(includeInternal?: string) {
    const [
      allUsers,
      totalVocabularies,
      totalQuizzes,
      totalSpecs,
      totalVocabReviews,
    ] = await Promise.all([
      this.getAllFormattedUsers(),
      this.vocabularyRepository.count(),
      this.quizRepository.count(),
      this.specRepository.count(),
      this.vocabProgressRepository.count(),
    ]);

    const scopedUsers =
      includeInternal === 'true'
        ? allUsers
        : allUsers.filter((u) => !u.is_internal);

    const summary = {
      ...this.computeSummary(scopedUsers, allUsers),
      totalVocabularies,
      totalQuizzes,
      totalSpecs,
      totalVocabReviews,
    };

    const retention = this.computeRetention(scopedUsers);

    const topLearners = [...scopedUsers]
      .sort(
        (a, b) =>
          b.total_xp - a.total_xp ||
          b.streak_count - a.streak_count ||
          b.vocab_count - a.vocab_count,
      )
      .slice(0, 6);

    const atRiskLearners = scopedUsers
      .filter((u) => {
        if (u.status === 'suspended' || u.role === UserRole.ADMIN) return false;
        const hadProgress =
          u.streak_count >= 1 || u.total_xp >= 10 || u.vocab_count >= 1;
        if (!hadProgress) return false;
        return u.days_since_active === null || u.days_since_active >= 3;
      })
      .sort(
        (a, b) =>
          b.streak_count - a.streak_count ||
          b.total_xp - a.total_xp ||
          (b.days_since_active ?? 999) - (a.days_since_active ?? 999),
      )
      .slice(0, 8);

    const recentUsers = scopedUsers.slice(0, 6);

    return { summary, retention, topLearners, atRiskLearners, recentUsers };
  }

  async getUsersPaginated(query: UserFilterQuery) {
    const allUsers = await this.getAllFormattedUsers();
    const scopedForSummary =
      query.includeInternal === 'true'
        ? allUsers
        : allUsers.filter((u) => !u.is_internal);
    const filtered = this.filterFormattedUsers(allUsers, query);

    const page = Math.max(1, Number.parseInt(query.page || '1', 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(query.limit || '15', 10) || 15),
    );
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * limit;

    return {
      summary: this.computeSummary(scopedForSummary, allUsers),
      pagination: {
        page: safePage,
        limit,
        total,
        totalPages,
      },
      users: filtered.slice(start, start + limit),
    };
  }

  async exportUsersCsv(query: UserFilterQuery): Promise<string> {
    const allUsers = await this.getAllFormattedUsers();
    const filtered = this.filterFormattedUsers(allUsers, query);

    const header = [
      'ID',
      'Display Name',
      'Email',
      'Role',
      'Status',
      'Internal/QA',
      'Target Goal',
      'Auth Provider',
      'Total XP',
      'Streak',
      'Longest Streak',
      'Vocab Learned',
      'Kaiwa Minutes',
      'Quiz Avg',
      'Last Active',
      'Last Login',
      'Created At',
    ];

    const lines = [header.map(csvCell).join(',')];
    for (const u of filtered) {
      lines.push(
        [
          u.id,
          u.display_name,
          u.email,
          u.role,
          u.status,
          u.is_internal ? 'Yes' : 'No',
          u.target_goal,
          u.auth_provider,
          u.total_xp,
          u.streak_count,
          u.longest_streak,
          u.vocab_count,
          u.kaiwa_minutes,
          u.quiz_avg_score,
          u.last_active_date || '',
          u.last_login_at ? new Date(u.last_login_at).toISOString() : '',
          u.created_at ? new Date(u.created_at).toISOString() : '',
        ]
          .map(csvCell)
          .join(','),
      );
    }
    return '\uFEFF' + lines.join('\r\n');
  }

  async getUserDetail(id: string) {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: { gamification_stat: true },
    });
    if (!user) {
      throw new NotFoundException('Không tìm thấy người dùng');
    }

    const [
      recentProgressRows,
      allProgressCount,
      totalVocabPool,
      totalItVocabPool,
      itLearnedRaw,
    ] = await Promise.all([
      this.vocabProgressRepository.find({
        where: { user_id: id },
        relations: { vocabulary: true },
        order: { last_reviewed_at: 'DESC', created_at: 'DESC' },
        take: 25,
      }),
      this.vocabProgressRepository.count({ where: { user_id: id } }),
      this.vocabularyRepository.count(),
      this.vocabularyRepository.count({ where: { is_it_term: true } }),
      this.vocabProgressRepository
        .createQueryBuilder('vp')
        .innerJoin('vp.vocabulary', 'v')
        .where('vp.user_id = :id AND v.is_it_term = true', { id })
        .getCount(),
    ]);

    const todayStr = this.getTodayVietnam();
    const counts = await this.vocabProgressRepository
      .createQueryBuilder('vp')
      .select(
        'SUM(CASE WHEN vp.repetition_count >= 3 OR vp.interval_days >= 14 THEN 1 ELSE 0 END)',
        'mastered',
      )
      .addSelect(
        'SUM(CASE WHEN vp.next_review_date <= :today THEN 1 ELSE 0 END)',
        'due',
      )
      .where('vp.user_id = :id', { id })
      .setParameter('today', todayStr)
      .getRawOne<{ mastered: string; due: string }>();

    const masteredCount = Number(counts?.mastered) || 0;
    const dueTodayCount = Number(counts?.due) || 0;

    const stat = user.gamification_stat;
    const lastActive = stat?.last_active_date
      ? String(stat.last_active_date).slice(0, 10)
      : null;
    const lastLoginKey = dateKeyVn(user.last_login_at);
    const latestActivityKey =
      lastActive && lastLoginKey
        ? lastActive >= lastLoginKey
          ? lastActive
          : lastLoginKey
        : lastActive || lastLoginKey;

    const formattedUser: FormattedAdminUser = {
      id: user.id,
      email: user.email,
      display_name: user.display_name,
      role: user.role,
      status: user.status,
      target_goal: user.target_goal || 'N3',
      is_internal: Boolean(user.is_internal),
      auth_provider: user.auth_provider,
      created_at: user.created_at,
      last_login_at: user.last_login_at ?? null,
      total_xp: stat?.total_xp ?? 0,
      streak_count: stat?.streak_count ?? 0,
      longest_streak: stat?.longest_streak ?? 0,
      last_active_date: lastActive,
      vocab_count: allProgressCount,
      kaiwa_minutes: user.kaiwa_minutes ?? 0,
      quiz_attempts: user.quiz_attempts ?? 0,
      quiz_avg_score: user.quiz_avg_score ?? 0,
      days_since_active: latestActivityKey
        ? Math.max(0, diffDays(latestActivityKey, todayStr))
        : null,
    };

    const jlptPercent =
      totalVocabPool > 0
        ? Math.min(100, Math.round((allProgressCount / totalVocabPool) * 100))
        : 0;
    const brsePercent =
      totalItVocabPool > 0
        ? Math.min(100, Math.round((itLearnedRaw / totalItVocabPool) * 100))
        : 0;

    const recentProgress = recentProgressRows.map((p) => ({
      id: p.id,
      vocabulary_id: p.vocabulary_id,
      word: p.vocabulary?.word ?? '',
      pronunciation: p.vocabulary?.pronunciation ?? '',
      meaning_vi: p.vocabulary?.meaning_vi ?? '',
      category: p.vocabulary?.category ?? '',
      repetition_count: p.repetition_count,
      interval_days: p.interval_days,
      next_review_date: p.next_review_date
        ? String(p.next_review_date).slice(0, 10)
        : null,
      last_reviewed_at: p.last_reviewed_at,
    }));

    const activityEvents: Array<{
      id: string;
      type: 'vocab_review' | 'login';
      timestamp: string;
      title: string;
      meta: string;
    }> = [];

    if (user.last_login_at) {
      activityEvents.push({
        id: `login-${user.id}`,
        type: 'login',
        timestamp: new Date(user.last_login_at).toISOString(),
        title: 'Đăng nhập hệ thống',
        meta: `Phương thức: ${user.auth_provider === 'google' ? 'Google OAuth' : 'Mật khẩu'}`,
      });
    }

    for (const p of recentProgress.slice(0, 10)) {
      const ts = p.last_reviewed_at || new Date().toISOString();
      if (!p.last_reviewed_at) continue;
      activityEvents.push({
        id: `vp-${p.id}`,
        type: 'vocab_review',
        timestamp: new Date(ts).toISOString(),
        title: `Ôn từ vựng: ${p.word}`,
        meta: `${p.meaning_vi} · Lặp ${p.repetition_count} lần · Chu kỳ ${p.interval_days} ngày`,
      });
    }

    activityEvents.sort(
      (a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp),
    );

    return {
      user: formattedUser,
      skillProgress: {
        vocabLearned: allProgressCount,
        vocabMastered: masteredCount,
        vocabDueToday: dueTodayCount,
        totalVocabPool,
        itVocabLearned: itLearnedRaw,
        totalItVocabPool,
        quizAttempts: user.quiz_attempts ?? 0,
        quizAvgScore: user.quiz_avg_score ?? 0,
        kaiwaMinutes: user.kaiwa_minutes ?? 0,
        jlptPercent,
        brsePercent,
      },
      recentActivities: activityEvents.slice(0, 10),
      recentProgress,
    };
  }

  async updateUser(
    adminId: string,
    adminEmail: string,
    targetId: string,
    dto: UpdateAdminUserDto,
  ) {
    const user = await this.userRepository.findOne({ where: { id: targetId } });
    if (!user) {
      throw new NotFoundException('Không tìm thấy người dùng');
    }

    if (adminId === targetId) {
      if (dto.role && dto.role !== UserRole.ADMIN) {
        throw new BadRequestException(
          'Không thể tự hạ quyền Admin của chính mình',
        );
      }
      if (dto.status && dto.status !== 'active') {
        throw new BadRequestException(
          'Không thể tự khóa hoặc vô hiệu hóa tài khoản của chính mình',
        );
      }
    }

    const changes: string[] = [];
    if (dto.role !== undefined && dto.role !== user.role) {
      user.role = dto.role;
      changes.push(`vai trò=${dto.role}`);
    }
    if (dto.status !== undefined && dto.status !== user.status) {
      user.status = dto.status;
      changes.push(`trạng thái=${dto.status}`);
    }
    if (
      dto.target_goal !== undefined &&
      dto.target_goal !== user.target_goal
    ) {
      user.target_goal = dto.target_goal;
      changes.push(`mục tiêu=${dto.target_goal}`);
    }
    if (
      dto.is_internal !== undefined &&
      dto.is_internal !== user.is_internal
    ) {
      user.is_internal = dto.is_internal;
      changes.push(dto.is_internal ? 'đánh dấu QA/Nội bộ' : 'bỏ đánh dấu QA');
    }

    await this.userRepository.save(user);
    if (changes.length > 0) {
      await this.logAction(
        adminId,
        adminEmail,
        'Cập nhật người dùng',
        'user',
        user.email,
        changes.join(', '),
      );
    }

    return {
      id: user.id,
      email: user.email,
      display_name: user.display_name,
      role: user.role,
      status: user.status,
      target_goal: user.target_goal,
      is_internal: user.is_internal,
    };
  }

  async adjustUserStats(
    adminId: string,
    adminEmail: string,
    targetId: string,
    dto: AdjustUserStatsDto,
  ) {
    const user = await this.userRepository.findOne({
      where: { id: targetId },
      relations: { gamification_stat: true },
    });
    if (!user) {
      throw new NotFoundException('Không tìm thấy người dùng');
    }

    let stat = user.gamification_stat;
    if (!stat) {
      stat = this.statRepository.create({
        user_id: user.id,
        total_xp: 0,
        streak_count: 0,
        longest_streak: 0,
      });
    }

    const changes: string[] = [];
    if (dto.total_xp !== undefined) {
      changes.push(`XP: ${stat.total_xp} -> ${dto.total_xp}`);
      stat.total_xp = dto.total_xp;
    }
    if (dto.streak_count !== undefined) {
      changes.push(`Streak: ${stat.streak_count} -> ${dto.streak_count}`);
      stat.streak_count = dto.streak_count;
      if (dto.streak_count > stat.longest_streak) {
        stat.longest_streak = dto.streak_count;
      }
    }
    if (dto.longest_streak !== undefined) {
      changes.push(`Kỷ lục: ${stat.longest_streak} -> ${dto.longest_streak}`);
      stat.longest_streak = dto.longest_streak;
    }
    await this.statRepository.save(stat);

    if (dto.kaiwa_minutes !== undefined) {
      changes.push(`Kaiwa: ${user.kaiwa_minutes} -> ${dto.kaiwa_minutes}m`);
      user.kaiwa_minutes = dto.kaiwa_minutes;
    }
    if (dto.quiz_attempts !== undefined) {
      changes.push(`Quiz lượt: ${user.quiz_attempts} -> ${dto.quiz_attempts}`);
      user.quiz_attempts = dto.quiz_attempts;
    }
    if (dto.quiz_avg_score !== undefined) {
      changes.push(`Quiz TB: ${user.quiz_avg_score}% -> ${dto.quiz_avg_score}%`);
      user.quiz_avg_score = dto.quiz_avg_score;
    }
    await this.userRepository.save(user);

    await this.logAction(
      adminId,
      adminEmail,
      'Điều chỉnh chỉ số học tập',
      'user',
      user.email,
      changes.join(', ') || 'Không có thay đổi',
    );

    return {
      user_id: user.id,
      total_xp: stat.total_xp,
      streak_count: stat.streak_count,
      longest_streak: stat.longest_streak,
      kaiwa_minutes: user.kaiwa_minutes,
      quiz_attempts: user.quiz_attempts,
      quiz_avg_score: user.quiz_avg_score,
    };
  }

  async resetUserPassword(
    adminId: string,
    adminEmail: string,
    targetId: string,
    dto: ResetUserPasswordDto,
  ) {
    const user = await this.userRepository.findOne({ where: { id: targetId } });
    if (!user) {
      throw new NotFoundException('Không tìm thấy người dùng');
    }

    const tempPassword =
      dto.new_password?.trim() ||
      `BrSE${randomBytes(4).toString('hex').slice(0, 6)}`;
    user.password_hash = await bcrypt.hash(tempPassword, 10);
    await this.userRepository.save(user);

    await this.logAction(
      adminId,
      adminEmail,
      'Đặt lại mật khẩu',
      'user',
      user.email,
      'Đã cấp mật khẩu tạm thời qua Admin Console',
    );

    return {
      email: user.email,
      temporaryPassword: tempPassword,
    };
  }

  async deleteUser(adminId: string, adminEmail: string, targetId: string) {
    if (adminId === targetId) {
      throw new BadRequestException('Không thể tự xóa tài khoản của chính mình');
    }
    const user = await this.userRepository.findOne({ where: { id: targetId } });
    if (!user) {
      throw new NotFoundException('Không tìm thấy người dùng');
    }
    if (user.role === UserRole.ADMIN) {
      throw new BadRequestException(
        'Vui lòng hạ quyền Admin trước khi xóa tài khoản này',
      );
    }

    await this.userRepository.remove(user);
    await this.logAction(
      adminId,
      adminEmail,
      'Xóa tài khoản',
      'user',
      user.email,
      user.is_internal ? 'Tài khoản QA/Nội bộ' : 'Tài khoản học viên',
    );

    return { deleted: true, id: targetId, email: user.email };
  }

  async sendBulkReminder(
    adminId: string,
    adminEmail: string,
    dto: SendReminderDto,
  ) {
    const recipients = await this.userRepository.find({
      where: { id: In(dto.user_ids) },
      select: { id: true, email: true, display_name: true },
    });
    if (recipients.length === 0) {
      throw new BadRequestException('Không tìm thấy học viên hợp lệ để gửi');
    }

    await this.logAction(
      adminId,
      adminEmail,
      'Gửi nhắc nhở hàng loạt',
      'reminder',
      `${recipients.length} học viên`,
      `Tiêu đề: ${dto.title.trim()}`,
    );

    return {
      sentCount: recipients.length,
      title: dto.title.trim(),
      message: dto.message.trim(),
      recipients,
    };
  }

  async getAuditLogs(pageRaw?: string, limitRaw?: string, search?: string) {
    const page = Math.max(1, Number.parseInt(pageRaw || '1', 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(limitRaw || '20', 10) || 20),
    );

    const qb = this.auditLogRepository
      .createQueryBuilder('log')
      .orderBy('log.created_at', 'DESC');

    const q = (search || '').trim().toLowerCase();
    if (q) {
      qb.where(
        "LOWER(log.actor_email) LIKE :q OR LOWER(log.action) LIKE :q OR LOWER(log.target_label) LIKE :q OR LOWER(COALESCE(log.details, '')) LIKE :q",
        { q: `%${q}%` },
      );
    }

    const [items, total] = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
      items,
    };
  }

  // ===== Vocabularies CRUD =====
  async listVocabularies(search?: string) {
    const qb = this.vocabularyRepository
      .createQueryBuilder('v')
      .orderBy('v.created_at', 'DESC')
      .take(200);

    const q = (search || '').trim();
    if (q) {
      qb.where(
        "LOWER(v.word) LIKE :q OR LOWER(v.meaning_vi) LIKE :q OR LOWER(COALESCE(v.category, '')) LIKE :q OR LOWER(COALESCE(v.pronunciation, '')) LIKE :q",
        { q: `%${q.toLowerCase()}%` },
      );
    }
    return qb.getMany();
  }

  async createVocabulary(
    actorId: string,
    actorEmail: string,
    dto: UpsertVocabularyDto,
  ) {
    const entity = this.vocabularyRepository.create({
      word: dto.word.trim(),
      meaning_vi: dto.meaning_vi.trim(),
      language: dto.language?.trim() || 'ja',
      meaning_en: dto.meaning_en?.trim(),
      meaning_ja: dto.meaning_ja?.trim(),
      pronunciation: dto.pronunciation?.trim(),
      part_of_speech: dto.part_of_speech?.trim(),
      example: dto.example?.trim(),
      example_translation: dto.example_translation?.trim(),
      is_it_term: Boolean(dto.is_it_term),
      category: dto.category?.trim(),
    });
    const saved = await this.vocabularyRepository.save(entity);
    await this.logAction(actorId, actorEmail, 'Thêm từ vựng', 'vocabulary', saved.word);
    return saved;
  }

  async updateVocabulary(
    actorId: string,
    actorEmail: string,
    id: string,
    dto: UpdateVocabularyDto,
  ) {
    const existing = await this.vocabularyRepository.findOne({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Không tìm thấy từ vựng');
    }
    Object.assign(existing, {
      ...(dto.word !== undefined ? { word: dto.word.trim() } : {}),
      ...(dto.meaning_vi !== undefined
        ? { meaning_vi: dto.meaning_vi.trim() }
        : {}),
      ...(dto.language !== undefined
        ? { language: dto.language.trim() || 'ja' }
        : {}),
      ...(dto.meaning_en !== undefined
        ? { meaning_en: dto.meaning_en.trim() }
        : {}),
      ...(dto.meaning_ja !== undefined
        ? { meaning_ja: dto.meaning_ja.trim() }
        : {}),
      ...(dto.pronunciation !== undefined
        ? { pronunciation: dto.pronunciation.trim() }
        : {}),
      ...(dto.part_of_speech !== undefined
        ? { part_of_speech: dto.part_of_speech.trim() }
        : {}),
      ...(dto.example !== undefined ? { example: dto.example.trim() } : {}),
      ...(dto.example_translation !== undefined
        ? { example_translation: dto.example_translation.trim() }
        : {}),
      ...(dto.is_it_term !== undefined ? { is_it_term: dto.is_it_term } : {}),
      ...(dto.category !== undefined ? { category: dto.category.trim() } : {}),
    });
    const saved = await this.vocabularyRepository.save(existing);
    await this.logAction(actorId, actorEmail, 'Sửa từ vựng', 'vocabulary', saved.word);
    return saved;
  }

  async deleteVocabulary(actorId: string, actorEmail: string, id: string) {
    const existing = await this.vocabularyRepository.findOne({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Không tìm thấy từ vựng');
    }
    await this.vocabularyRepository.remove(existing);
    await this.logAction(actorId, actorEmail, 'Xóa từ vựng', 'vocabulary', existing.word);
    return { deleted: true, id };
  }

  // ===== Quizzes CRUD =====
  async listQuizzes(search?: string) {
    const qb = this.quizRepository
      .createQueryBuilder('q')
      .orderBy('q.created_at', 'DESC')
      .take(200);

    const q = (search || '').trim();
    if (q) {
      qb.where(
        "LOWER(q.question) LIKE :q OR LOWER(COALESCE(q.category, '')) LIKE :q OR LOWER(COALESCE(q.correct_answer, '')) LIKE :q",
        { q: `%${q.toLowerCase()}%` },
      );
    }
    return qb.getMany();
  }

  async createQuiz(actorId: string, actorEmail: string, dto: UpsertQuizDto) {
    const entity = this.quizRepository.create({
      question: dto.question.trim(),
      options: dto.options.map((o) => o.trim()).filter(Boolean),
      correct_answer: dto.correct_answer.trim(),
      explanation: dto.explanation?.trim(),
      category: dto.category?.trim() || 'vocabulary',
      lesson_id: dto.lesson_id?.trim(),
    });
    const saved = await this.quizRepository.save(entity);
    await this.logAction(
      actorId,
      actorEmail,
      'Thêm câu Quiz',
      'quiz',
      saved.question.slice(0, 60),
    );
    return saved;
  }

  async updateQuiz(
    actorId: string,
    actorEmail: string,
    id: string,
    dto: UpdateQuizDto,
  ) {
    const existing = await this.quizRepository.findOne({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Không tìm thấy câu hỏi Quiz');
    }
    Object.assign(existing, {
      ...(dto.question !== undefined ? { question: dto.question.trim() } : {}),
      ...(dto.options !== undefined
        ? { options: dto.options.map((o) => o.trim()).filter(Boolean) }
        : {}),
      ...(dto.correct_answer !== undefined
        ? { correct_answer: dto.correct_answer.trim() }
        : {}),
      ...(dto.explanation !== undefined
        ? { explanation: dto.explanation.trim() }
        : {}),
      ...(dto.category !== undefined ? { category: dto.category.trim() } : {}),
      ...(dto.lesson_id !== undefined
        ? { lesson_id: dto.lesson_id.trim() }
        : {}),
    });
    const saved = await this.quizRepository.save(existing);
    await this.logAction(
      actorId,
      actorEmail,
      'Sửa câu Quiz',
      'quiz',
      saved.question.slice(0, 60),
    );
    return saved;
  }

  async deleteQuiz(actorId: string, actorEmail: string, id: string) {
    const existing = await this.quizRepository.findOne({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Không tìm thấy câu hỏi Quiz');
    }
    await this.quizRepository.remove(existing);
    await this.logAction(
      actorId,
      actorEmail,
      'Xóa câu Quiz',
      'quiz',
      existing.question.slice(0, 60),
    );
    return { deleted: true, id };
  }

  // ===== Spec Documents CRUD =====
  async listSpecs(search?: string) {
    const qb = this.specRepository
      .createQueryBuilder('s')
      .orderBy('s.updated_at', 'DESC')
      .take(200);

    const q = (search || '').trim();
    if (q) {
      qb.where(
        "LOWER(s.title) LIKE :q OR LOWER(COALESCE(s.project_type, '')) LIKE :q OR LOWER(COALESCE(s.difficulty, '')) LIKE :q",
        { q: `%${q.toLowerCase()}%` },
      );
    }
    return qb.getMany();
  }

  async createSpec(actorId: string, actorEmail: string, dto: UpsertSpecDto) {
    const entity = this.specRepository.create({
      title: dto.title.trim(),
      content_jp: dto.content_jp,
      content_vi: dto.content_vi,
      project_type: dto.project_type?.trim() || 'EC',
      difficulty: dto.difficulty?.trim() || 'Medium',
    });
    const saved = await this.specRepository.save(entity);
    await this.logAction(actorId, actorEmail, 'Thêm tài liệu Spec', 'spec', saved.title);
    return saved;
  }

  async updateSpec(
    actorId: string,
    actorEmail: string,
    id: string,
    dto: UpdateSpecDto,
  ) {
    const existing = await this.specRepository.findOne({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Không tìm thấy tài liệu Spec');
    }
    Object.assign(existing, {
      ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
      ...(dto.content_jp !== undefined ? { content_jp: dto.content_jp } : {}),
      ...(dto.content_vi !== undefined ? { content_vi: dto.content_vi } : {}),
      ...(dto.project_type !== undefined
        ? { project_type: dto.project_type.trim() }
        : {}),
      ...(dto.difficulty !== undefined
        ? { difficulty: dto.difficulty.trim() }
        : {}),
    });
    const saved = await this.specRepository.save(existing);
    await this.logAction(actorId, actorEmail, 'Sửa tài liệu Spec', 'spec', saved.title);
    return saved;
  }

  async deleteSpec(actorId: string, actorEmail: string, id: string) {
    const existing = await this.specRepository.findOne({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Không tìm thấy tài liệu Spec');
    }
    await this.specRepository.remove(existing);
    await this.logAction(actorId, actorEmail, 'Xóa tài liệu Spec', 'spec', existing.title);
    return { deleted: true, id };
  }

  // ===== System Status & Config =====
  async getSystemStatus() {
    let dbStatus: 'connected' | 'error' = 'connected';
    let dbLatencyMs = 0;
    const t0 = Date.now();
    try {
      await this.dataSource.query('SELECT 1');
      dbLatencyMs = Date.now() - t0;
    } catch {
      dbStatus = 'error';
      dbLatencyMs = Date.now() - t0;
    }

    const [
      users,
      vocabularies,
      quizzes,
      specs,
      vocabProgress,
      auditLogsCount,
      recentAuditLogs,
    ] = await Promise.all([
      this.userRepository.count().catch(() => 0),
      this.vocabularyRepository.count().catch(() => 0),
      this.quizRepository.count().catch(() => 0),
      this.specRepository.count().catch(() => 0),
      this.vocabProgressRepository.count().catch(() => 0),
      this.auditLogRepository.count().catch(() => 0),
      this.auditLogRepository
        .find({ order: { created_at: 'DESC' }, take: 20 })
        .catch(() => []),
    ]);

    const adminEmails = (process.env.ADMIN_EMAILS || '')
      .split(',')
      .map((e) => e.trim())
      .filter(Boolean);

    return {
      dbStatus,
      dbLatencyMs,
      runtime: {
        nodeVersion: process.version,
        platform: process.env.VERCEL ? 'Vercel Serverless' : 'Local Node.js',
        uptimeSeconds: Math.floor(process.uptime()),
      },
      config: {
        adminEmails,
        googleAuthConfigured: Boolean(process.env.GOOGLE_CLIENT_ID),
        geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
        corsOrigin: process.env.CORS_ORIGIN || '*',
      },
      tableCounts: {
        users,
        vocabularies,
        quizzes,
        specs,
        vocabProgress,
        auditLogs: auditLogsCount,
      },
      auditLogs: recentAuditLogs,
    };
  }
}
