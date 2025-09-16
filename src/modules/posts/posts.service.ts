import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Post, PostDocument } from '../../schemas/post.schema';
import { Taxonomy, TaxonomyDocument } from '../../schemas/taxonomy.schema';
import { Redirect, RedirectDocument } from '../../schemas/redirect.schema';
import { CreatePostDto } from '../../dto/create-post.dto';
import { UpdatePostDto } from '../../dto/update-post.dto';
import { EmbeddingService } from '../../services/embedding.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class PostsService {
  constructor(
    @InjectModel(Post.name) private postModel: Model<PostDocument>,
    @InjectModel(Taxonomy.name) private taxonomyModel: Model<TaxonomyDocument>,
    @InjectModel(Redirect.name) private redirectModel: Model<RedirectDocument>,
    private embeddingService: EmbeddingService,
    private configService: ConfigService,
  ) {}

  async create(createPostDto: CreatePostDto): Promise<Post> {
    // Check if post exists by slug for upsert behavior
    const existingPost = await this.postModel.findOne({ slug: createPostDto.slug });
    
    if (existingPost) {
      return this.update(createPostDto.slug, createPostDto);
    }

    // Handle course-specific logic
    if (createPostDto.postType && createPostDto.postType !== 'standalone') {
      await this.handleCoursePostCreation(createPostDto);
    }

    // Generate vector embedding
    const embedding = await this.generateEmbedding(createPostDto);

    // Create the post
    const createdPost = new this.postModel({
      ...createPostDto,
      embedding,
      updatedAt: new Date(),
    });

    const savedPost = await createdPost.save();

    // Update taxonomy counts
    await this.updateTaxonomyCounts(createPostDto.tags, createPostDto.categories);

    return savedPost;
  }

  async update(slug: string, updatePostDto: UpdatePostDto): Promise<Post> {
    const existingPost = await this.postModel.findOne({ slug });
    
    if (!existingPost) {
      throw new Error(`Post with slug ${slug} not found`);
    }

    // Handle slug changes - create redirect
    if (updatePostDto.slug && updatePostDto.slug !== slug) {
      await this.createRedirect(slug, updatePostDto.slug);
    }

    // Generate new embedding if content changed
    let embedding = existingPost.embedding;
    if (this.contentChanged(existingPost, updatePostDto)) {
      embedding = await this.generateEmbedding(updatePostDto);
    }

    const updatedPost = await this.postModel.findOneAndUpdate(
      { slug },
      {
        ...updatePostDto,
        embedding,
        updatedAt: new Date(),
      },
      { new: true }
    );

    // Update taxonomy counts
    await this.updateTaxonomyCounts(updatePostDto.tags, updatePostDto.categories);

    return updatedPost;
  }

  async findBySlug(slug: string): Promise<Post> {
    return this.postModel.findOne({ slug, status: 'published' });
  }

  async findAll(filters: any = {}, page = 1, limit = 10): Promise<{ posts: Post[]; total: number }> {
    const skip = (page - 1) * limit;
    const query = { ...filters, status: 'published' };

    const posts = await this.postModel
      .find(query)
      .sort({ publishedAt: -1 })
      .skip(skip)
      .limit(limit)
      .exec();

    const total = await this.postModel.countDocuments(query);

    return { posts, total };
  }

  async delete(slug: string): Promise<void> {
    const post = await this.postModel.findOne({ slug });
    if (post) {
      await this.postModel.findOneAndUpdate(
        { slug },
        { status: 'archived' },
        { new: true }
      );
    }
  }

  private async generateEmbedding(postData: CreatePostDto | UpdatePostDto): Promise<number[]> {
    try {
      // Combine title, meta description, and content text for embedding
      const textContent = this.extractTextContent(postData);
      
      return await this.embeddingService.generateEmbedding(textContent);
    } catch (error) {
      console.error('Failed to generate embedding:', error);
      return []; // Return empty array if embedding generation fails
    }
  }

  private extractTextContent(postData: CreatePostDto | UpdatePostDto): string {
    let text = `${postData.title} ${postData.metaDescription}`;
    
    if (postData.content) {
      const contentText = postData.content
        .filter(block => block.type === 'paragraph' && block.data?.text)
        .map(block => block.data.text)
        .join(' ');
      text += ` ${contentText}`;
    }

    return text.substring(0, 8000); // Limit to OpenAI's token limits
  }

  private contentChanged(existing: Post, update: UpdatePostDto): boolean {
    return (
      existing.title !== update.title ||
      existing.metaDescription !== update.metaDescription ||
      JSON.stringify(existing.content) !== JSON.stringify(update.content)
    );
  }

  private async createRedirect(oldSlug: string, newSlug: string): Promise<void> {
    await this.redirectModel.create({
      from: oldSlug,
      to: newSlug,
      type: '301',
    });
  }

  private async updateTaxonomyCounts(tags?: string[], categories?: string[]): Promise<void> {
    // Update tag counts
    if (tags && tags.length > 0) {
      for (const tag of tags) {
        await this.taxonomyModel.findOneAndUpdate(
          { type: 'tag', name: tag },
          { 
            $inc: { count: 1 },
            $setOnInsert: { 
              slug: tag.toLowerCase().replace(/\s+/g, '-'),
              type: 'tag',
              name: tag 
            }
          },
          { upsert: true }
        );
      }
    }

    // Update category counts
    if (categories && categories.length > 0) {
      for (const category of categories) {
        await this.taxonomyModel.findOneAndUpdate(
          { type: 'category', name: category },
          { 
            $inc: { count: 1 },
            $setOnInsert: { 
              slug: category.toLowerCase().replace(/\s+/g, '-'),
              type: 'category',
              name: category 
            }
          },
          { upsert: true }
        );
      }
    }
  }

  /**
   * Handle course-specific post creation logic
   */
  private async handleCoursePostCreation(createPostDto: CreatePostDto): Promise<void> {
    // Auto-assign topic order if not provided
    if (createPostDto.postType === 'course_topic' && !createPostDto.topicOrder) {
      const lastTopic = await this.postModel.findOne({
        courseId: createPostDto.courseId,
        postType: 'course_topic'
      }).sort({ topicOrder: -1 });
      
      createPostDto.topicOrder = lastTopic ? lastTopic.topicOrder + 1 : 1;
    }

    // Auto-assign module number if not provided
    if (createPostDto.postType === 'course_topic' && !createPostDto.moduleNumber) {
      createPostDto.moduleNumber = 1;
    }

    // Validate course exists for course topics
    if (createPostDto.courseId) {
      const courseExists = await this.postModel.findOne({
        courseId: createPostDto.courseId,
        postType: 'course_overview'
      });

      if (!courseExists) {
        throw new BadRequestException(`Course with ID ${createPostDto.courseId} not found`);
      }
    }
  }
}