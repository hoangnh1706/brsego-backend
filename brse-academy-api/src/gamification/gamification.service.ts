import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserGamificationStat } from '../users/entities/user-gamification-stat.entity';

@Injectable()
export class GamificationService {
  constructor(
    @InjectRepository(UserGamificationStat)
    private readonly statRepository: Repository<UserGamificationStat>,
  ) {}

  async getStats(userId: string): Promise<UserGamificationStat> {
    let stat = await this.statRepository.findOne({
      where: { user_id: userId },
    });
    if (!stat) {
      stat = this.statRepository.create({
        user_id: userId,
        total_xp: 0,
        streak_count: 0,
        longest_streak: 0,
      });
      await this.statRepository.save(stat);
    }
    return stat;
  }

  async ranking(userId: string) {
    const rows = await this.statRepository.find({
      relations: { user: true },
      select: {
        user_id: true,
        total_xp: true,
        streak_count: true,
        user: { display_name: true },
      },
      order: { total_xp: 'DESC', streak_count: 'DESC' },
      take: 20,
    });
    return rows.map((r) => ({
      me: r.user_id === userId,
      name: r.user?.display_name || 'Học viên',
      xp: r.total_xp,
      streak: r.streak_count,
    }));
  }
  async addXp(userId: string, xpToAdd: number): Promise<UserGamificationStat> {
    const stat = await this.getStats(userId);
    const xp = Number.isInteger(xpToAdd)
      ? Math.max(0, Math.min(100, xpToAdd))
      : 0;
    if (!xp) return stat;
    const day = new Date().toLocaleDateString('sv-SE', {
      timeZone: 'Asia/Ho_Chi_Minh',
    });
    const streak =
      'CASE WHEN last_active_date = :day THEN streak_count WHEN last_active_date = CAST(:day AS date)-1 THEN streak_count + 1 ELSE 1 END';
    await this.statRepository
      .createQueryBuilder()
      .update()
      .set({
        total_xp: () => 'total_xp + :xp',
        streak_count: () => streak,
        longest_streak: () => 'GREATEST(longest_streak,' + streak + ')',
        last_active_date: () => ':day',
      })
      .where('user_id = :userId', { userId })
      .setParameters({ day, xp })
      .execute();
    return this.getStats(userId);
  }
}
