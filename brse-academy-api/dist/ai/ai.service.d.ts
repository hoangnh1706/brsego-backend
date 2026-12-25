export declare class AiService {
    private readonly logger;
    private readonly model;
    private ai;
    constructor();
    tutor(question: string, locale?: string): Promise<{
        text: string;
    }>;
    explainSpecTerm(term: string, contextSentence: string, locale?: string): Promise<{
        term: string;
        context: string;
        explanation: any;
    }>;
}
