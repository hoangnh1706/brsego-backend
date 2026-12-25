import { QuizService } from './quiz.service';
export declare class QuizController {
    private readonly quizService;
    constructor(quizService: QuizService);
    getRandomQuizzes(limit?: number): Promise<import("./entities/quiz.entity").Quiz[]>;
    getQuizzesByCategory(type: string, limit?: number): Promise<import("./entities/quiz.entity").Quiz[]>;
    getHarnessReviewQuizzes(req: any, limit?: number): Promise<{
        id: string;
        vocab_id: string;
        progress_id: string;
        question: string;
        options: string[];
        correct_answer: string;
        type: string;
    }[]>;
    submitHarnessQuiz(req: any, body: {
        results: {
            progress_id: string;
            isCorrect: boolean;
        }[];
    }): Promise<{
        success: boolean;
        updatedCount: number;
    }>;
}
