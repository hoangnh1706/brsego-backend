import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { VocabService } from './vocab.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { FindVocabDto } from './dto/find-vocab.dto';

@Controller('vocab')
@UseGuards(JwtAuthGuard)
export class VocabController {
  constructor(private readonly vocabService: VocabService) {}

  /**
   * GET /vocab?search=要件&lesson_id=1
   * Returns all vocabularies, optionally filtered by search keyword
   */
  @Get()
  findAll(@Query() query: FindVocabDto) {
    return this.vocabService.findAll(query.search, query.lesson_id);
  }

  /**
   * GET /vocab/:id
   */
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.vocabService.findOne(id);
  }

  /**
   * HARNESSING FEATURE: POST /vocab/save-from-spec
   * Saves a word selected from a Spec document directly to the user's flashcards.
   */
  @Post('save-from-spec')
  saveFromSpec(
    @Request() req: any,
    @Body() body: { word: string; meaning_vi: string; example: string },
  ) {
    return this.vocabService.saveFromSpec(req.user.userId, body);
  }
}
