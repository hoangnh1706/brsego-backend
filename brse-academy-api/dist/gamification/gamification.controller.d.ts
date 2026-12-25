import { GamificationService } from './gamification.service';
export declare class GamificationController {
    private readonly gamificationService;
    constructor(gamificationService: GamificationService);
    ranking(req: any): Promise<{
        me: boolean;
        name: string;
        xp: number;
        streak: number;
    }[]>;
    getStats(req: any): Promise<import("../users/entities/user-gamification-stat.entity").UserGamificationStat>;
    addXp(req: any, xp: number): Promise<import("../users/entities/user-gamification-stat.entity").UserGamificationStat>;
}
