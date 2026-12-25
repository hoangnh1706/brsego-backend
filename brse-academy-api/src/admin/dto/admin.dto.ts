import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
  MinLength,
} from 'class-validator';
import { UserRole } from '../../users/entities/user.entity';

export class UpdateAdminUserDto {
  @IsOptional()
  @IsEnum(UserRole, { message: 'Vai trò không hợp lệ' })
  role?: UserRole;

  @IsOptional()
  @IsIn(['active', 'suspended', 'inactive'], {
    message: 'Trạng thái không hợp lệ',
  })
  status?: 'active' | 'suspended' | 'inactive';

  @IsOptional()
  @IsIn(['N5', 'N4', 'N3', 'N2', 'N1', 'BrSE'], {
    message: 'Mục tiêu học không hợp lệ',
  })
  target_goal?: string;

  @IsOptional()
  @IsBoolean()
  is_internal?: boolean;
}

export class AdjustUserStatsDto {
  @IsOptional()
  @IsInt()
  @Min(0)
  total_xp?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  streak_count?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  longest_streak?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  kaiwa_minutes?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  quiz_attempts?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  quiz_avg_score?: number;
}

export class ResetUserPasswordDto {
  @IsOptional()
  @IsString()
  @MinLength(6, { message: 'Mật khẩu mới tối thiểu 6 ký tự' })
  new_password?: string;
}

export class SendReminderDto {
  @IsArray()
  @ArrayMinSize(1, { message: 'Cần chọn ít nhất 1 học viên' })
  @IsString({ each: true })
  user_ids: string[];

  @IsString()
  @IsNotEmpty({ message: 'Tiêu đề thông báo không được để trống' })
  title: string;

  @IsString()
  @IsNotEmpty({ message: 'Nội dung thông báo không được để trống' })
  message: string;
}

export class UpsertVocabularyDto {
  @IsString()
  @IsNotEmpty({ message: 'Từ vựng không được để trống' })
  word: string;

  @IsString()
  @IsNotEmpty({ message: 'Nghĩa tiếng Việt không được để trống' })
  meaning_vi: string;

  @IsOptional()
  @IsString()
  language?: string;

  @IsOptional()
  @IsString()
  meaning_en?: string;

  @IsOptional()
  @IsString()
  meaning_ja?: string;

  @IsOptional()
  @IsString()
  pronunciation?: string;

  @IsOptional()
  @IsString()
  part_of_speech?: string;

  @IsOptional()
  @IsString()
  example?: string;

  @IsOptional()
  @IsString()
  example_translation?: string;

  @IsOptional()
  @IsBoolean()
  is_it_term?: boolean;

  @IsOptional()
  @IsString()
  category?: string;
}

export class UpdateVocabularyDto {
  @IsOptional()
  @IsString()
  word?: string;

  @IsOptional()
  @IsString()
  meaning_vi?: string;

  @IsOptional()
  @IsString()
  language?: string;

  @IsOptional()
  @IsString()
  meaning_en?: string;

  @IsOptional()
  @IsString()
  meaning_ja?: string;

  @IsOptional()
  @IsString()
  pronunciation?: string;

  @IsOptional()
  @IsString()
  part_of_speech?: string;

  @IsOptional()
  @IsString()
  example?: string;

  @IsOptional()
  @IsString()
  example_translation?: string;

  @IsOptional()
  @IsBoolean()
  is_it_term?: boolean;

  @IsOptional()
  @IsString()
  category?: string;
}

export class UpsertQuizDto {
  @IsString()
  @IsNotEmpty({ message: 'Câu hỏi không được để trống' })
  question: string;

  @IsArray()
  @ArrayMinSize(2, { message: 'Cần ít nhất 2 lựa chọn' })
  @IsString({ each: true })
  options: string[];

  @IsString()
  @IsNotEmpty({ message: 'Đáp án đúng không được để trống' })
  correct_answer: string;

  @IsOptional()
  @IsString()
  explanation?: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsString()
  lesson_id?: string;
}

export class UpdateQuizDto {
  @IsOptional()
  @IsString()
  question?: string;

  @IsOptional()
  @IsArray()
  @ArrayMinSize(2, { message: 'Cần ít nhất 2 lựa chọn' })
  @IsString({ each: true })
  options?: string[];

  @IsOptional()
  @IsString()
  correct_answer?: string;

  @IsOptional()
  @IsString()
  explanation?: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsString()
  lesson_id?: string;
}

export class UpsertSpecDto {
  @IsString()
  @IsNotEmpty({ message: 'Tiêu đề không được để trống' })
  title: string;

  @IsString()
  @IsNotEmpty({ message: 'Nội dung tiếng Nhật không được để trống' })
  content_jp: string;

  @IsString()
  @IsNotEmpty({ message: 'Nội dung tiếng Việt không được để trống' })
  content_vi: string;

  @IsOptional()
  @IsString()
  project_type?: string;

  @IsOptional()
  @IsString()
  difficulty?: string;
}

export class UpdateSpecDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  content_jp?: string;

  @IsOptional()
  @IsString()
  content_vi?: string;

  @IsOptional()
  @IsString()
  project_type?: string;

  @IsOptional()
  @IsString()
  difficulty?: string;
}
