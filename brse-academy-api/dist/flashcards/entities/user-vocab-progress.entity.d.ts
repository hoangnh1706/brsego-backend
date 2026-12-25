import { User } from '../../users/entities/user.entity';
import { Vocabulary } from '../../vocabularies/entities/vocabulary.entity';
export declare class UserVocabProgress {
    id: string;
    user_id: string;
    vocabulary_id: string;
    user: User;
    vocabulary: Vocabulary;
    easiness_factor: number;
    interval_days: number;
    repetition_count: number;
    next_review_date: Date;
    last_reviewed_at: Date;
    last_quality: number;
    created_at: Date;
}
