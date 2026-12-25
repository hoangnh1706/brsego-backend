import { GamificationService } from './gamification.service';
type Actor = {
    user: {
        userId: string;
    };
};
export declare class ArenaController {
    private readonly stats;
    constructor(stats: GamificationService);
    private games;
    join(req: Actor, body: {
        level: string;
        solo?: boolean;
    }): {
        status: string;
    } | {
        status: string;
        me: number;
        rival: number;
        bot: boolean;
    } | {
        status: string;
        idx: number;
        question: string;
        choices: string[];
        left: number;
        correct: string | undefined;
        me: number;
        rival: number;
        bot: boolean;
    };
    state(req: Actor): {
        status: string;
    } | {
        status: string;
        me: number;
        rival: number;
        bot: boolean;
    } | {
        status: string;
        idx: number;
        question: string;
        choices: string[];
        left: number;
        correct: string | undefined;
        me: number;
        rival: number;
        bot: boolean;
    };
    answer(req: Actor, data: {
        idx: number;
        value: string;
    }): Promise<{
        status: string;
    } | {
        status: string;
        me: number;
        rival: number;
        bot: boolean;
    } | {
        status: string;
        idx: number;
        question: string;
        choices: string[];
        left: number;
        correct: string | undefined;
        me: number;
        rival: number;
        bot: boolean;
    }>;
    leave(req: Actor): {
        ok: boolean;
    };
}
export {};
