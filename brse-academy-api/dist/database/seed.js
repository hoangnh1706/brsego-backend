"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const typeorm_1 = require("typeorm");
const vocabulary_entity_1 = require("../vocabularies/entities/vocabulary.entity");
const user_entity_1 = require("../users/entities/user.entity");
const user_gamification_stat_entity_1 = require("../users/entities/user-gamification-stat.entity");
const user_vocab_progress_entity_1 = require("../flashcards/entities/user-vocab-progress.entity");
const quiz_entity_1 = require("../quiz/entities/quiz.entity");
const spec_document_entity_1 = require("../specs/entities/spec-document.entity");
const dotenv = __importStar(require("dotenv"));
dotenv.config();
const AppDataSource = new typeorm_1.DataSource({
    type: 'postgres',
    url: process.env.DATABASE_URL,
    entities: [user_entity_1.User, user_gamification_stat_entity_1.UserGamificationStat, vocabulary_entity_1.Vocabulary, user_vocab_progress_entity_1.UserVocabProgress, quiz_entity_1.Quiz, spec_document_entity_1.SpecDocument],
    synchronize: false,
});
const seed = async () => {
    await AppDataSource.initialize();
    console.log('Connected to DB. Seeding data...');
    const vocabRepository = AppDataSource.getRepository(vocabulary_entity_1.Vocabulary);
    await AppDataSource.query('TRUNCATE vocabularies CASCADE');
    await AppDataSource.query('TRUNCATE quizzes CASCADE');
    const itTerms = [
        { word: '要件定義', language: 'ja', pronunciation: 'ようけんていぎ', meaning_vi: 'Định nghĩa yêu cầu', is_it_term: true },
        { word: '仕様書', language: 'ja', pronunciation: 'しようしょ', meaning_vi: 'Tài liệu đặc tả (Spec)', is_it_term: true },
        { word: '実装', language: 'ja', pronunciation: 'じっそう', meaning_vi: 'Implement (Triển khai code)', is_it_term: true },
        { word: 'テスト', language: 'ja', pronunciation: 'てすと', meaning_vi: 'Kiểm thử (Test)', is_it_term: true },
        { word: 'バグ', language: 'ja', pronunciation: 'ばぐ', meaning_vi: 'Lỗi phần mềm (Bug)', is_it_term: true },
        { word: '納期', language: 'ja', pronunciation: 'のうき', meaning_vi: 'Deadline (Hạn chót)', is_it_term: true },
        { word: '設計', language: 'ja', pronunciation: 'せっけい', meaning_vi: 'Thiết kế (Design)', is_it_term: true },
        { word: '開発', language: 'ja', pronunciation: 'かいはつ', meaning_vi: 'Phát triển (Development)', is_it_term: true },
        { word: '保守', language: 'ja', pronunciation: 'ほしゅ', meaning_vi: 'Bảo trì (Maintenance)', is_it_term: true },
        { word: '運用', language: 'ja', pronunciation: 'うんよう', meaning_vi: 'Vận hành (Operation)', is_it_term: true },
        { word: '見積もり', language: 'ja', pronunciation: 'みつもり', meaning_vi: 'Báo giá, ước lượng', is_it_term: true },
        { word: '進捗', language: 'ja', pronunciation: 'しんちょく', meaning_vi: 'Tiến độ', is_it_term: true },
        { word: '修正', language: 'ja', pronunciation: 'しゅうせい', meaning_vi: 'Chỉnh sửa, fix bug', is_it_term: true },
        { word: '移行', language: 'ja', pronunciation: 'いこう', meaning_vi: 'Migration (Chuyển đổi dữ liệu)', is_it_term: true },
        { word: '納品', language: 'ja', pronunciation: 'のうひん', meaning_vi: 'Giao hàng, release', is_it_term: true },
    ];
    const n5Words = [
        { word: '食べる', language: 'ja', pronunciation: 'たべる', meaning_vi: 'Ăn', is_it_term: false },
        { word: '飲む', language: 'ja', pronunciation: 'のむ', meaning_vi: 'Uống', is_it_term: false },
        { word: '行く', language: 'ja', pronunciation: 'いく', meaning_vi: 'Đi', is_it_term: false },
        { word: '来る', language: 'ja', pronunciation: 'くる', meaning_vi: 'Đến', is_it_term: false },
        { word: '見る', language: 'ja', pronunciation: 'みる', meaning_vi: 'Nhìn, xem', is_it_term: false },
        { word: '寝る', language: 'ja', pronunciation: 'ねる', meaning_vi: 'Ngủ', is_it_term: false },
        { word: '起きる', language: 'ja', pronunciation: 'おきる', meaning_vi: 'Thức dậy', is_it_term: false },
        { word: '話す', language: 'ja', pronunciation: 'はなす', meaning_vi: 'Nói chuyện', is_it_term: false },
        { word: '聞く', language: 'ja', pronunciation: 'きく', meaning_vi: 'Nghe, hỏi', is_it_term: false },
        { word: '読む', language: 'ja', pronunciation: 'よむ', meaning_vi: 'Đọc', is_it_term: false },
        { word: '書く', language: 'ja', pronunciation: 'かく', meaning_vi: 'Viết', is_it_term: false },
        { word: '買う', language: 'ja', pronunciation: 'かう', meaning_vi: 'Mua', is_it_term: false },
        { word: '教える', language: 'ja', pronunciation: 'おしえる', meaning_vi: 'Dạy', is_it_term: false },
        { word: '待つ', language: 'ja', pronunciation: 'まつ', meaning_vi: 'Đợi', is_it_term: false },
        { word: '立つ', language: 'ja', pronunciation: 'たつ', meaning_vi: 'Đứng', is_it_term: false },
        { word: '座る', language: 'ja', pronunciation: 'すわる', meaning_vi: 'Ngồi', is_it_term: false },
        { word: '入る', language: 'ja', pronunciation: 'はいる', meaning_vi: 'Vào', is_it_term: false },
        { word: '出る', language: 'ja', pronunciation: 'でる', meaning_vi: 'Ra', is_it_term: false },
        { word: '休む', language: 'ja', pronunciation: 'やすむ', meaning_vi: 'Nghỉ ngơi', is_it_term: false },
        { word: '働く', language: 'ja', pronunciation: 'はたらく', meaning_vi: 'Làm việc', is_it_term: false },
    ];
    await vocabRepository.save([...itTerms, ...n5Words]);
    const quizRepository = AppDataSource.getRepository(quiz_entity_1.Quiz);
    const quizzes = [
        { question: 'Từ nào mang nghĩa "Định nghĩa yêu cầu"?', options: ['仕様書', '実装', '要件定義', '保守'], correct_answer: '要件定義', category: 'vocabulary' },
        { question: 'Từ "バグ" có nghĩa là gì?', options: ['Tính năng', 'Lỗi phần mềm', 'Giao diện', 'Cơ sở dữ liệu'], correct_answer: 'Lỗi phần mềm', category: 'vocabulary' },
        { question: 'Khi muốn nói "Chỉnh sửa, fix bug" dùng từ nào?', options: ['修正', '開発', '移行', '運用'], correct_answer: '修正', category: 'vocabulary' },
        { question: 'Từ "納期" có nghĩa là gì?', options: ['Nộp phạt', 'Hạn chót', 'Thanh toán', 'Ký hợp đồng'], correct_answer: 'Hạn chót', category: 'vocabulary' },
        { question: 'Từ nào mang nghĩa "Tài liệu đặc tả (Spec)"?', options: ['要件定義', '仕様書', '見積もり', '納品'], correct_answer: '仕様書', category: 'vocabulary' },
        { question: 'Nghĩa của "食べる" là gì?', options: ['Ăn', 'Uống', 'Chạy', 'Nhảy'], correct_answer: 'Ăn', category: 'vocabulary' },
        { question: 'Nghĩa của "行く" là gì?', options: ['Đến', 'Đi', 'Ngủ', 'Thức dậy'], correct_answer: 'Đi', category: 'vocabulary' },
        { question: 'Từ nào mang nghĩa "Nhìn, xem"?', options: ['聞く', '話す', '見る', '読む'], correct_answer: '見る', category: 'vocabulary' },
        { question: 'Nghĩa của "教える" là gì?', options: ['Học', 'Dạy', 'Nghe', 'Viết'], correct_answer: 'Dạy', category: 'vocabulary' },
        { question: 'Từ nào mang nghĩa "Làm việc"?', options: ['休む', '働く', '待つ', '立つ'], correct_answer: '働く', category: 'vocabulary' },
    ];
    await quizRepository.save(quizzes);
    const specRepository = AppDataSource.getRepository(spec_document_entity_1.SpecDocument);
    await AppDataSource.query('TRUNCATE spec_documents CASCADE');
    const sampleSpec = {
        title: 'SPEC-2026-AUTH (Hệ thống đăng nhập)',
        content_jp: `// 要件定義 (Functional Requirement)
1. ユーザーはメールアドレスとパスワードでログインできること。
2. 認証に失敗した場合、適切なエラーメッセージを表示する。
3. パスワードは暗号化して保存すること。`,
        content_vi: `// Định nghĩa yêu cầu (Functional Requirement)
1. Người dùng có thể đăng nhập bằng địa chỉ email và mật khẩu.
2. Trường hợp xác thực thất bại, hiển thị thông báo lỗi phù hợp.
3. Mật khẩu phải được mã hóa khi lưu trữ.`,
        project_type: 'EC',
        difficulty: 'Easy',
    };
    await specRepository.save(sampleSpec);
    console.log(`Seeded ${itTerms.length + n5Words.length} words, 10 quizzes, and 1 Spec!`);
    await AppDataSource.destroy();
};
seed().catch((error) => console.error('Seeding failed:', error));
//# sourceMappingURL=seed.js.map