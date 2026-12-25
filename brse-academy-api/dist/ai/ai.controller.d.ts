import { AiService } from './ai.service';
export declare class AiController {
    private readonly aiService;
    constructor(aiService: AiService);
    tutor(question: string, locale?: string): Promise<{
        text: string;
    }>;
    explainSpecTerm(body: {
        term: string;
        contextSentence: string;
        locale?: string;
    }): Promise<{
        term: string;
        context: string;
        explanation: any;
    }>;
}
