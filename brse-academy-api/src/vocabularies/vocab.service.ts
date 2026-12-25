import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Vocabulary } from './entities/vocabulary.entity';
import { UserVocabProgress } from '../flashcards/entities/user-vocab-progress.entity';

@Injectable()
export class VocabService {
  constructor(
    @InjectRepository(Vocabulary)
    private vocabRepository: Repository<Vocabulary>,
    @InjectRepository(UserVocabProgress)
    private userVocabProgressRepository: Repository<UserVocabProgress>,
  ) {}

  async findAll(search?: string, lesson_id?: string): Promise<Vocabulary[]> {
    const query = this.vocabRepository.createQueryBuilder('vocab');

    if (search) {
      query.where(
        'vocab.word ILIKE :search OR vocab.pronunciation ILIKE :search OR vocab.meaning_vi ILIKE :search',
        { search: `%${search}%` },
      );
    }

    if (lesson_id) {
      query.andWhere('vocab.lesson_id = :lesson_id', { lesson_id });
    }

    return query.getMany();
  }

  async findOne(id: string): Promise<Vocabulary | null> {
    return this.vocabRepository.findOne({ where: { id } });
  }

  /**
   * HARNESSING FEATURE: Spec -> Vocab -> Flashcard
   * Extracts a word from a Spec, saves it to Vocab, and links it to the user's Flashcards.
   */
  async saveFromSpec(
    userId: string,
    data: { word: string; meaning_vi: string; example: string },
  ): Promise<any> {
    if (
      typeof data.word !== 'string' ||
      !data.word.trim() ||
      data.word.length > 255
    )
      throw new BadRequestException();
    // Never create a shared vocabulary row without a meaning.
    let vocab = await this.vocabRepository.findOne({
      where: { word: data.word },
    });
    if (!vocab) {
      if (typeof data.meaning_vi !== 'string' || !data.meaning_vi.trim())
        throw new BadRequestException('Missing meaning');
      vocab = this.vocabRepository.create({
        word: data.word,
        meaning_vi: data.meaning_vi,
        example: data.example,
        is_it_term: true,
      });
      await this.vocabRepository.save(vocab);
    }

    // 2. Add to User's Flashcards (UserVocabProgress) if not already exists
    let progress = await this.userVocabProgressRepository.findOne({
      where: { user_id: userId, vocabulary_id: vocab.id },
    });

    if (!progress) {
      progress = this.userVocabProgressRepository.create({
        user_id: userId,
        vocabulary_id: vocab.id,
        easiness_factor: 2.5,
        interval_days: 0,
        repetition_count: 0,
        next_review_date: new Date(), // Due immediately
      });
      await this.userVocabProgressRepository.save(progress);
    }

    return {
      message: 'Vocab saved and harnessed to flashcards!',
      vocab,
      progress,
    };
  }
}
