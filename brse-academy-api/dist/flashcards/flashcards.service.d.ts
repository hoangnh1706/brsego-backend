import { Repository } from 'typeorm';
import { UserVocabProgress } from './entities/user-vocab-progress.entity';
import { ReviewVocabDto } from './dto/review-vocab.dto';
export declare class FlashcardsService {
    private progressRepo;
    constructor(progressRepo: Repository<UserVocabProgress>);
    getTodayFlashcards(userId: string): Promise<UserVocabProgress[]>;
    reviewFlashcard(userId: string, dto: ReviewVocabDto): Promise<UserVocabProgress>;
}
