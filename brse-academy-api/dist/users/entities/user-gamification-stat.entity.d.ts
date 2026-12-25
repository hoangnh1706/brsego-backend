import { User } from './user.entity';
export declare class UserGamificationStat {
    user_id: string;
    user: User;
    total_xp: number;
    streak_count: number;
    longest_streak: number;
    last_active_date: Date;
    updated_at: Date;
}
