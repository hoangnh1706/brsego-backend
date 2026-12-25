import { Repository } from 'typeorm';
import { UserGamificationStat } from '../users/entities/user-gamification-stat.entity';
export declare class GamificationService {
    private readonly statRepository;
    constructor(statRepository: Repository<UserGamificationStat>);
    getStats(userId: string): Promise<UserGamificationStat>;
    ranking(userId: string): Promise<{
        me: boolean;
        name: string;
        xp: number;
        streak: number;
    }[]>;
    addXp(userId: string, xpToAdd: number): Promise<UserGamificationStat>;
}
