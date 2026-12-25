import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { AiService } from './ai.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('ai')
@UseGuards(JwtAuthGuard, ThrottlerGuard)
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('tutor')
  tutor(@Body('question') question: string, @Body('locale') locale?: string) {
    return this.aiService.tutor(question, locale);
  }
  @Post('explain-spec')
  async explainSpecTerm(
    @Body() body: { term: string; contextSentence: string; locale?: string },
  ) {
    return this.aiService.explainSpecTerm(
      body.term,
      body.contextSentence,
      body.locale,
    );
  }
}
