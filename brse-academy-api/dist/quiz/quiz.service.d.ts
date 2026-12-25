import { Repository } from 'typeorm';
import { Quiz } from './entities/quiz.entity';
import { UserVocabProgress } from '../flashcards/entities/user-vocab-progress.entity';
import { Vocabulary } from '../vocabularies/entities/vocabulary.entity';
export declare class QuizService {
    private readonly quizRepository;
    private readonly progressRepository;
    private readonly vocabRepository;
    constructor(quizRepository: Repository<Quiz>, progressRepository: Repository<UserVocabProgress>, vocabRepository: Repository<Vocabulary>);
    getRandomQuizzes(limit?: number): Promise<Quiz[]>;
    getQuizzesByCategory(category: string, limit?: number): Promise<Quiz[]>;
    getHarnessReviewQuizzes(userId: string, limit?: number): Promise<{
        id: string;
        vocab_id: string;
        progress_id: string;
        question: string;
        options: string[];
        correct_answer: string;
        type: string;
    }[]>;
    submitHarnessQuiz(userId: string, results: {
        progress_id: string;
        isCorrect: boolean;
    }[]): Promise<{
        success: boolean;
        updatedCount: number;
    }>;
}
