import {
  Injectable,
  Logger,
  BadRequestException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { GoogleGenAI } from '@google/genai';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private readonly model =
    process.env.GEMINI_MODEL?.trim() || 'gemini-flash-lite-latest';
  private ai: GoogleGenAI | null = null;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      this.ai = new GoogleGenAI({ apiKey });
      this.logger.log('Gemini API initialized successfully.');
    } else {
      this.logger.warn(
        'GEMINI_API_KEY is not set. AI features are unavailable.',
      );
    }
  }

  async tutor(question: string, locale = 'vi') {
    const language =
      locale === 'ja' ? '日本語' : locale === 'en' ? 'English' : 'Tiếng Việt';
    if (
      typeof question !== 'string' ||
      !question.trim() ||
      question.length > 800
    )
      throw new BadRequestException();
    if (!this.ai)
      throw new ServiceUnavailableException('AI chưa được cấu hình');
    const answer = await this.ai.models
      .generateContent({
        model: this.model,
        contents: question,
        config: {
          systemInstruction: `You are the BrSEgo Japanese tutor. Answer only questions about Japanese and project communication. Respond concisely in ${language}. Include Japanese examples with readings and explain their meaning in ${language}. No HTML.`,
        },
      })
      .catch(() => {
        throw new ServiceUnavailableException('Tutor unavailable');
      });
    if (!answer.text?.trim())
      throw new ServiceUnavailableException('Empty answer');
    return { text: answer.text };
  }
  async explainSpecTerm(term: string, contextSentence: string, locale = 'vi') {
    if (
      typeof term !== 'string' ||
      !term.trim() ||
      term.length > 255 ||
      typeof contextSentence !== 'string' ||
      contextSentence.length > 1400
    )
      throw new BadRequestException();
    if (!this.ai) throw new ServiceUnavailableException('AI unavailable');
    const language =
      locale === 'ja'
        ? 'tiếng Nhật'
        : locale === 'en'
          ? 'tiếng Anh'
          : 'tiếng Việt';
    try {
      const prompt = `Bạn là một trợ lý BrSE (Bridge Software Engineer) chuyên nghiệp.
Người dùng đang đọc một tài liệu Spec IT tiếng Nhật và bôi đen một từ/cụm từ để nhờ bạn giải thích.
Từ/Cụm từ được chọn: "${term}"
Câu ngữ cảnh chứa từ đó: "${contextSentence}"

Hãy giải thích ý nghĩa của từ này trong ngữ cảnh IT. Dùng ${language} cho grammar_structure, technical_context và phần dịch trong example_usage. Định dạng kết quả là JSON tuân thủ chính xác cấu trúc sau:
{
  "meaning_vi": "Nghĩa tiếng Việt ngắn gọn",
  "meaning_en": "Nghĩa tiếng Anh (IT term)",
  "romaji": "Cách đọc romaji",
  "grammar_structure": "Từ loại hoặc cấu trúc ngữ pháp",
  "technical_context": "Giải thích chi tiết cách dùng từ này trong ngữ cảnh dự án IT thực tế",
  "example_usage": "Một ví dụ tiếng Nhật ngắn có chứa từ này (kèm nghĩa bằng ${language})"
}`;

      const response = await this.ai.models.generateContent({
        model: this.model,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.2,
        },
      });

      const responseText = response.text || '{}';
      const explanation = JSON.parse(responseText);
      if (
        ![
          'meaning_vi',
          'meaning_en',
          'romaji',
          'grammar_structure',
          'technical_context',
          'example_usage',
        ].every((k) => typeof explanation?.[k] === 'string')
      )
        throw new Error('Incomplete explanation');

      return {
        term,
        context: contextSentence,
        explanation,
      };
    } catch {
      throw new ServiceUnavailableException('Explanation unavailable');
    }
  }
}
