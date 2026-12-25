import { UserVocabProgress } from '../../flashcards/entities/user-vocab-progress.entity';
export declare class Vocabulary {
    id: string;
    word: string;
    language: string;
    meaning_vi: string;
    meaning_en: string;
    meaning_ja: string;
    pronunciation: string;
    part_of_speech: string;
    example: string;
    example_translation: string;
    is_it_term: boolean;
    category: string;
    created_at: Date;
    vocab_progress: UserVocabProgress[];
}
