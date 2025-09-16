import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type PostDocument = Post & Document;

@Schema({ collection: 'posts', timestamps: true })
export class Post {
  @Prop({ required: true, unique: true, index: true })
  slug: string;

  @Prop({ required: true, index: 'text' })
  title: string;

  @Prop({ required: true })
  metaDescription: string;

  @Prop()
  canonicalUrl?: string;

  @Prop()
  focusKeyword?: string;

  @Prop([String])
  secondaryKeywords?: string[];

  @Prop([Number])
  embedding?: number[]; // 1536 dimensions for OpenAI

  @Prop([String])
  searchKeywords?: string[];

  @Prop({ default: 1.0 })
  searchBoost: number;

  @Prop([{
    _id: false,
    type: {
      type: String,
      required: true,
      enum: [
        'paragraph', 'headingH1', 'headingH2', 'headingH3',
        'code', 'image', 'quiz', 'newsItem', 'video', 'table'
      ]
    },
    data: {
      type: Object,
      required: true
    }
  }])
  content: Array<{
    type: string;
    data: any;
  }>;

  @Prop({ type: [String], index: true })
  tags: string[];

  @Prop({ type: [String], index: true })
  categories: string[];

  @Prop()
  wordCount?: number;

  @Prop()
  readabilityScore?: number;

  @Prop({
    type: {
      name: String,
      authorId: { type: Types.ObjectId, ref: 'Author' },
      bioSnippet: String
    }
  })
  author: {
    name: string;
    authorId?: Types.ObjectId;
    bioSnippet?: string;
  };

  @Prop({ index: true, default: Date.now })
  publishedAt: Date;

  @Prop({ default: Date.now })
  updatedAt: Date;

  @Prop({ 
    type: String, 
    enum: ['draft', 'published', 'archived'], 
    default: 'draft' 
  })
  status: string;

  @Prop({ default: 0 })
  viewCount: number;

  @Prop()
  avgTimeOnPage?: number;

  @Prop()
  bounceRate?: number;

  @Prop({
    type: {
      articleType: String,
      mainEntityOfPage: Boolean
    }
  })
  schemaMarkup?: {
    articleType?: string;
    mainEntityOfPage?: boolean;
  };

  @Prop()
  socialImage?: string;

  @Prop()
  socialDescription?: string;

  @Prop([{
    text: String,
    targetSlug: String
  }])
  internalLinks?: Array<{
    text: string;
    targetSlug: string;
  }>;

  @Prop()
  lastReviewed?: Date;

  @Prop()
  freshnessScore?: number;

  // Course and Learning Path Features
  @Prop({
    type: String,
    enum: ['standalone', 'course_overview', 'course_topic', 'course_module'],
    default: 'standalone'
  })
  postType: string;

  @Prop()
  courseId?: string; // Links topics to their parent course

  @Prop()
  courseTitle?: string; // For course overview posts

  @Prop()
  courseDescription?: string;

  @Prop()
  courseDuration?: string; // e.g., "4 weeks", "2 hours"

  @Prop()
  courseLevel?: string; // e.g., "beginner", "intermediate", "advanced"

  @Prop([String])
  courseTopics?: string[]; // Main topics covered in the course

  @Prop()
  topicOrder?: number; // Order within course (1, 2, 3, etc.)

  @Prop()
  moduleNumber?: number; // Module grouping (1, 2, 3, etc.)

  @Prop()
  moduleTitle?: string; // Module name

  @Prop()
  estimatedReadTime?: number; // In minutes

  @Prop()
  difficulty?: string; // e.g., "easy", "medium", "hard"

  @Prop([String])
  prerequisites?: string[]; // Required knowledge/previous topics

  @Prop([String])
  learningObjectives?: string[]; // What students will learn

  @Prop({
    type: {
      nextTopicSlug: String,
      nextTopicTitle: String,
      previousTopicSlug: String,
      previousTopicTitle: String
    }
  })
  navigation?: {
    nextTopicSlug?: string;
    nextTopicTitle?: string;
    previousTopicSlug?: string;
    previousTopicTitle?: string;
  };

  @Prop([{
    type: {
      questionText: String,
      options: [String],
      correctAnswer: Number,
      explanation: String
    }
  }])
  assessments?: Array<{
    questionText: string;
    options: string[];
    correctAnswer: number;
    explanation?: string;
  }>;

  @Prop([{
    type: {
      resourceUrl: String,
      resourceTitle: String,
      resourceType: String // "video", "document", "link", "download"
    }
  }])
  additionalResources?: Array<{
    resourceUrl: string;
    resourceTitle: string;
    resourceType: string;
  }>;

  @Prop()
  practiceExercise?: string; // Instructions for hands-on practice

  @Prop({
    type: {
      totalLessons: Number,
      estimatedDuration: String,
      completionCriteria: String
    }
  })
  courseMetadata?: {
    totalLessons?: number;
    estimatedDuration?: string;
    completionCriteria?: string;
  };
}

export const PostSchema = SchemaFactory.createForClass(Post);

// Create text index for search
PostSchema.index({ 
  title: 'text', 
  metaDescription: 'text',
  'content.data.text': 'text'
});

// Compound indexes for common queries
PostSchema.index({ tags: 1, publishedAt: -1 });
PostSchema.index({ categories: 1, publishedAt: -1 });
PostSchema.index({ status: 1, publishedAt: -1 });

// Course-specific indexes
PostSchema.index({ postType: 1, courseId: 1 });
PostSchema.index({ courseId: 1, topicOrder: 1 });
PostSchema.index({ postType: 1, courseLevel: 1 });
PostSchema.index({ courseId: 1, moduleNumber: 1, topicOrder: 1 });