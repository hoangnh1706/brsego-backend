import { FlashcardsService } from './flashcards.service';
import { ReviewVocabDto } from './dto/review-vocab.dto';
export declare class FlashcardsController {
    private readonly flashcardsService;
    constructor(flashcardsService: FlashcardsService);
    getTodayFlashcards(req: any): Promise<import("./entities/user-vocab-progress.entity").UserVocabProgress[]>;
    reviewFlashcard(req: any, dto: ReviewVocabDto): Promise<import("./entities/user-vocab-progress.entity").UserVocabProgress>;
}
