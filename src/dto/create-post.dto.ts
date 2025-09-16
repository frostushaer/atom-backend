import { IsString, IsOptional, IsArray, IsNumber, IsEnum, IsObject, ValidateNested, IsDate } from 'class-validator';
import { Type, Transform } from 'class-transformer';

class ContentBlockDto {
  @IsString()
  @IsEnum(['paragraph', 'headingH1', 'headingH2', 'headingH3', 'code', 'image', 'quiz', 'newsItem', 'video', 'table'])
  type: string;

  @IsObject()
  data: any;
}

class AuthorDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  authorId?: string;

  @IsOptional()
  @IsString()
  bioSnippet?: string;
}

class SchemaMarkupDto {
  @IsOptional()
  @IsString()
  articleType?: string;

  @IsOptional()
  mainEntityOfPage?: boolean;
}

class InternalLinkDto {
  @IsString()
  text: string;

  @IsString()
  targetSlug: string;
}

class NavigationDto {
  @IsOptional()
  @IsString()
  nextTopicSlug?: string;

  @IsOptional()
  @IsString()
  nextTopicTitle?: string;

  @IsOptional()
  @IsString()
  previousTopicSlug?: string;

  @IsOptional()
  @IsString()
  previousTopicTitle?: string;
}

class AssessmentDto {
  @IsString()
  questionText: string;

  @IsArray()
  @IsString({ each: true })
  options: string[];

  @IsNumber()
  correctAnswer: number;

  @IsOptional()
  @IsString()
  explanation?: string;
}

class AdditionalResourceDto {
  @IsString()
  resourceUrl: string;

  @IsString()
  resourceTitle: string;

  @IsString()
  @IsEnum(['video', 'document', 'link', 'download'])
  resourceType: string;
}

class CourseMetadataDto {
  @IsOptional()
  @IsNumber()
  totalLessons?: number;

  @IsOptional()
  @IsString()
  estimatedDuration?: string;

  @IsOptional()
  @IsString()
  completionCriteria?: string;
}

export class CreatePostDto {
  @IsString()
  slug: string;

  @IsString()
  title: string;

  @IsString()
  metaDescription: string;

  @IsOptional()
  @IsString()
  canonicalUrl?: string;

  @IsOptional()
  @IsString()
  focusKeyword?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  secondaryKeywords?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  searchKeywords?: string[];

  @IsOptional()
  @IsNumber()
  searchBoost?: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ContentBlockDto)
  content: ContentBlockDto[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  categories?: string[];

  @IsOptional()
  @IsNumber()
  wordCount?: number;

  @IsOptional()
  @IsNumber()
  readabilityScore?: number;

  @ValidateNested()
  @Type(() => AuthorDto)
  author: AuthorDto;

  @IsOptional()
  @Transform(({ value }) => new Date(value))
  @IsDate()
  publishedAt?: Date;

  @IsOptional()
  @IsEnum(['draft', 'published', 'archived'])
  status?: string;

  @IsOptional()
  @IsNumber()
  viewCount?: number;

  @IsOptional()
  @IsNumber()
  avgTimeOnPage?: number;

  @IsOptional()
  @IsNumber()
  bounceRate?: number;

  @IsOptional()
  @ValidateNested()
  @Type(() => SchemaMarkupDto)
  schemaMarkup?: SchemaMarkupDto;

  @IsOptional()
  @IsString()
  socialImage?: string;

  @IsOptional()
  @IsString()
  socialDescription?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => InternalLinkDto)
  internalLinks?: InternalLinkDto[];

  @IsOptional()
  @Transform(({ value }) => new Date(value))
  @IsDate()
  lastReviewed?: Date;

  @IsOptional()
  @IsNumber()
  freshnessScore?: number;

  // Course and Learning Path Fields
  @IsOptional()
  @IsEnum(['standalone', 'course_overview', 'course_topic', 'course_module'])
  postType?: string;

  @IsOptional()
  @IsString()
  courseId?: string;

  @IsOptional()
  @IsString()
  courseTitle?: string;

  @IsOptional()
  @IsString()
  courseDescription?: string;

  @IsOptional()
  @IsString()
  courseDuration?: string;

  @IsOptional()
  @IsEnum(['beginner', 'intermediate', 'advanced'])
  courseLevel?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  courseTopics?: string[];

  @IsOptional()
  @IsNumber()
  topicOrder?: number;

  @IsOptional()
  @IsNumber()
  moduleNumber?: number;

  @IsOptional()
  @IsString()
  moduleTitle?: string;

  @IsOptional()
  @IsNumber()
  estimatedReadTime?: number;

  @IsOptional()
  @IsEnum(['easy', 'medium', 'hard'])
  difficulty?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  prerequisites?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  learningObjectives?: string[];

  @IsOptional()
  @ValidateNested()
  @Type(() => NavigationDto)
  navigation?: NavigationDto;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AssessmentDto)
  assessments?: AssessmentDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AdditionalResourceDto)
  additionalResources?: AdditionalResourceDto[];

  @IsOptional()
  @IsString()
  practiceExercise?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => CourseMetadataDto)
  courseMetadata?: CourseMetadataDto;
}