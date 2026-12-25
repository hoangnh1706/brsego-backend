"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var AiService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiService = void 0;
const common_1 = require("@nestjs/common");
const genai_1 = require("@google/genai");
let AiService = AiService_1 = class AiService {
    logger = new common_1.Logger(AiService_1.name);
    model = process.env.GEMINI_MODEL?.trim() || 'gemini-flash-lite-latest';
    ai = null;
    constructor() {
        const apiKey = process.env.GEMINI_API_KEY;
        if (apiKey) {
            this.ai = new genai_1.GoogleGenAI({ apiKey });
            this.logger.log('Gemini API initialized successfully.');
        }
        else {
            this.logger.warn('GEMINI_API_KEY is not set. AI features are unavailable.');
        }
    }
    async tutor(question, locale = 'vi') {
        const language = locale === 'ja' ? '日本語' : locale === 'en' ? 'English' : 'Tiếng Việt';
        if (typeof question !== 'string' ||
            !question.trim() ||
            question.length > 800)
            throw new common_1.BadRequestException();
        if (!this.ai)
            throw new common_1.ServiceUnavailableException('AI chưa được cấu hình');
        const answer = await this.ai.models
            .generateContent({
            model: this.model,
            contents: question,
            config: {
                systemInstruction: `You are the BrSEgo Japanese tutor. Answer only questions about Japanese and project communication. Respond concisely in ${language}. Include Japanese examples with readings and explain their meaning in ${language}. No HTML.`,
            },
        })
            .catch(() => {
            throw new common_1.ServiceUnavailableException('Tutor unavailable');
        });
        if (!answer.text?.trim())
            throw new common_1.ServiceUnavailableException('Empty answer');
        return { text: answer.text };
    }
    async explainSpecTerm(term, contextSentence, locale = 'vi') {
        if (typeof term !== 'string' ||
            !term.trim() ||
            term.length > 255 ||
            typeof contextSentence !== 'string' ||
            contextSentence.length > 1400)
            throw new common_1.BadRequestException();
        if (!this.ai)
            throw new common_1.ServiceUnavailableException('AI unavailable');
        const language = locale === 'ja'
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
            if (![
                'meaning_vi',
                'meaning_en',
                'romaji',
                'grammar_structure',
                'technical_context',
                'example_usage',
            ].every((k) => typeof explanation?.[k] === 'string'))
                throw new Error('Incomplete explanation');
            return {
                term,
                context: contextSentence,
                explanation,
            };
        }
        catch {
            throw new common_1.ServiceUnavailableException('Explanation unavailable');
        }
    }
};
exports.AiService = AiService;
exports.AiService = AiService = AiService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], AiService);
//# sourceMappingURL=ai.service.js.map