export interface Vocab {
    id: string;
    word: string;
    language: string;
    pronunciation?: string;
    meaning_vi: string;
    meaning_en?: string;
    part_of_speech?: string;
    example?: string;
    example_translation?: string;
    is_it_term: boolean;
}
