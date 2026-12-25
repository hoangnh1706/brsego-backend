import { VocabService } from './vocab.service';
import { FindVocabDto } from './dto/find-vocab.dto';
export declare class VocabController {
    private readonly vocabService;
    constructor(vocabService: VocabService);
    findAll(query: FindVocabDto): Promise<import("./entities/vocabulary.entity").Vocabulary[]>;
    findOne(id: string): Promise<import("./entities/vocabulary.entity").Vocabulary | null>;
    saveFromSpec(req: any, body: {
        word: string;
        meaning_vi: string;
        example: string;
    }): Promise<any>;
}
