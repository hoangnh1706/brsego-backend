import { Repository } from 'typeorm';
import { Vocabulary } from './entities/vocabulary.entity';
import { UserVocabProgress } from '../flashcards/entities/user-vocab-progress.entity';
export declare class VocabService {
    private vocabRepository;
    private userVocabProgressRepository;
    constructor(vocabRepository: Repository<Vocabulary>, userVocabProgressRepository: Repository<UserVocabProgress>);
    findAll(search?: string, lesson_id?: string): Promise<Vocabulary[]>;
    findOne(id: string): Promise<Vocabulary | null>;
    saveFromSpec(userId: string, data: {
        word: string;
        meaning_vi: string;
        example: string;
    }): Promise<any>;
}
