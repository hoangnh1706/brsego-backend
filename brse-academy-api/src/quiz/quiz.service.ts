import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThanOrEqual } from 'typeorm';
import { Quiz } from './entities/quiz.entity';
import { UserVocabProgress } from '../flashcards/entities/user-vocab-progress.entity';
import { Vocabulary } from '../vocabularies/entities/vocabulary.entity';

@Injectable()
export class QuizService {
  constructor(
    @InjectRepository(Quiz)
    private readonly quizRepository: Repository<Quiz>,
    @InjectRepository(UserVocabProgress)
    private readonly progressRepository: Repository<UserVocabProgress>,
    @InjectRepository(Vocabulary)
    private readonly vocabRepository: Repository<Vocabulary>,
  ) {}

  async getRandomQuizzes(limit: number = 5): Promise<Quiz[]> {
    const questions = await this.quizRepository
      .createQueryBuilder('quiz')
      .orderBy('RANDOM()')
      .limit(limit)
      .getMany();
    if (questions.length >= limit) return questions;
    // Quick practice also works before a new learner has any scheduled reviews.
    const entries = await this.vocabRepository
      .createQueryBuilder('vocab')
      .where("vocab.pronunciation IS NOT NULL AND vocab.pronunciation <> ''")
      .orderBy('RANDOM()')
      .limit(80)
      .getMany();
    const readings = [...new Set(entries.map((v) => v.pronunciation))];
    if (readings.length >= 4)
      for (const v of entries) {
        if (questions.length >= limit) break;
        const options = readings
          .filter((r) => r !== v.pronunciation)
          .sort(() => Math.random() - 0.5)
          .slice(0, 3);
        options.splice(Math.floor(Math.random() * 4), 0, v.pronunciation);
        questions.push(
          this.quizRepository.create({
            id: v.id,
            question: '「' + v.word + '」の読み方は？',
            options,
            correct_answer: v.pronunciation,
            category: 'reading',
          }),
        );
      }
    return questions;
  }

  async getQuizzesByCategory(
    category: string,
    limit: number = 5,
  ): Promise<Quiz[]> {
    return this.quizRepository
      .createQueryBuilder('quiz')
      .where('quiz.category = :category', { category })
      .orderBy('RANDOM()')
      .limit(limit)
      .getMany();
  }

  /**
   * HARNESS API 2: Vocab -> Quiz
   * Lấy các từ vựng đã đến hạn ôn tập (SM-2) và biến chúng thành dạng bài Quiz.
   */
  async getHarnessReviewQuizzes(userId: string, limit: number = 10) {
    // 1. Fetch due flashcards
    const dueProgresses = await this.progressRepository.find({
      where: {
        user_id: userId,
        next_review_date: LessThanOrEqual(new Date()),
      },
      relations: { vocabulary: true },
      take: limit,
      order: { next_review_date: 'ASC' },
    });

    if (dueProgresses.length === 0) return [];

    // 2. Fetch random wrong distractors (options)
    const allVocab = await this.vocabRepository
      .createQueryBuilder('vocab')
      .orderBy('RANDOM()')
      .limit(50)
      .getMany();

    // 3. Transform into Quiz format
    return dueProgresses.map((p) => {
      const vocab = p.vocabulary;

      // Select 3 random wrong meanings
      const distractors = [...new Set(allVocab.map((v) => v.meaning_vi))]
        .filter((m) => m && m !== vocab.meaning_vi)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);

      // Mix options
      const options = [vocab.meaning_vi, ...distractors].sort(
        () => 0.5 - Math.random(),
      );

      return {
        id: `harness_${p.id}`,
        vocab_id: vocab.id,
        progress_id: p.id,
        question: `Nghĩa của từ "${vocab.word}" ${vocab.pronunciation ? '(' + vocab.pronunciation + ')' : ''} là gì?`,
        options: options,
        correct_answer: vocab.meaning_vi,
        type: 'multiple_choice',
      };
    });
  }

  /**
   * HARNESS API 3: Quiz -> SM-2 Update
   * Xử lý kết quả làm Quiz và cập nhật lại tiến độ Flashcard (SM-2)
   */
  async submitHarnessQuiz(
    userId: string,
    results: { progress_id: string; isCorrect: boolean }[],
  ) {
    const updates = [];

    for (const result of results) {
      const progress = await this.progressRepository.findOne({
        where: { id: result.progress_id, user_id: userId },
      });
      if (!progress) continue;

      // Simple SM-2 implementation
      let ef = Number(progress.easiness_factor);
      let interval = progress.interval_days;
      let rep = progress.repetition_count;

      if (result.isCorrect) {
        if (rep === 0) interval = 1;
        else if (rep === 1) interval = 6;
        else interval = Math.round(interval * ef);
        rep += 1;
        ef = ef + 0.1; // Increase EF slightly on correct
      } else {
        rep = 0;
        interval = 1;
        ef = Math.max(1.3, ef - 0.2); // Penalty for incorrect
      }

      progress.repetition_count = rep;
      progress.interval_days = interval;
      progress.easiness_factor = ef;

      const nextReview = new Date();
      nextReview.setDate(nextReview.getDate() + interval);
      progress.next_review_date = nextReview;
      progress.last_reviewed_at = new Date();

      updates.push(this.progressRepository.save(progress));
    }

    await Promise.all(updates);
    return { success: true, updatedCount: updates.length };
  }
}
