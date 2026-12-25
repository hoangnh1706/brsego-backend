import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThanOrEqual } from 'typeorm';
import { UserVocabProgress } from './entities/user-vocab-progress.entity';
import { ReviewVocabDto } from './dto/review-vocab.dto';

@Injectable()
export class FlashcardsService {
  constructor(
    @InjectRepository(UserVocabProgress)
    private progressRepo: Repository<UserVocabProgress>,
  ) {}

  async getTodayFlashcards(userId: string): Promise<UserVocabProgress[]> {
    const today = new Date();

    // Get flashcards that are due for review (next_review_date <= today)
    // Also include new cards that haven't been reviewed yet?
    // For MVP, we will assume user clicks a lesson and we initialize progress if it doesn't exist.
    // Here we just fetch due cards.
    return this.progressRepo.find({
      where: {
        user_id: userId,
        next_review_date: LessThanOrEqual(today),
      },
      relations: { vocabulary: true },
      order: {
        next_review_date: 'ASC',
      },
    });
  }

  async reviewFlashcard(
    userId: string,
    dto: ReviewVocabDto,
  ): Promise<UserVocabProgress> {
    const { vocabId, quality } = dto;

    let progress = await this.progressRepo.findOne({
      where: { user_id: userId, vocabulary_id: vocabId },
    });

    if (!progress) {
      progress = this.progressRepo.create({
        user_id: userId,
        vocabulary_id: vocabId,
        repetition_count: 0,
        interval_days: 0,
        easiness_factor: 2.5,
        next_review_date: new Date(),
      });
    }

    // SuperMemo 2 Algorithm Logic
    let { repetition_count, interval_days, easiness_factor } = progress;

    if (quality >= 3) {
      if (repetition_count === 0) {
        interval_days = 1;
      } else if (repetition_count === 1) {
        interval_days = 6;
      } else {
        interval_days = Math.round(interval_days * easiness_factor);
      }
      repetition_count += 1;
    } else {
      repetition_count = 0;
      interval_days = 1;
    }

    easiness_factor =
      Number(easiness_factor) +
      (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
    if (easiness_factor < 1.3) easiness_factor = 1.3;

    progress.repetition_count = repetition_count;
    progress.interval_days = interval_days;
    progress.easiness_factor = easiness_factor;
    progress.last_quality = quality;
    progress.last_reviewed_at = new Date();

    const nextReviewDate = new Date();
    nextReviewDate.setDate(nextReviewDate.getDate() + interval_days);
    progress.next_review_date = nextReviewDate;

    return this.progressRepo.save(progress);
  }
}
