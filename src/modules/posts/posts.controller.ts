import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Param, 
  Query, 
  Delete, 
  Put,
  UseGuards,
  ValidationPipe,
  HttpException,
  HttpStatus
} from '@nestjs/common';
import { PostsService } from './posts.service';
import { CreatePostDto } from '../../dto/create-post.dto';
import { UpdatePostDto } from '../../dto/update-post.dto';
import { ApiKeyGuard } from '../../guards/api-key.guard';

@Controller('api')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Post('admin/posts')
  @UseGuards(ApiKeyGuard)
  async createOrUpdatePost(@Body(ValidationPipe) createPostDto: CreatePostDto) {
    try {
      const post = await this.postsService.create(createPostDto);
      return {
        success: true,
        data: post,
        message: 'Post created/updated successfully'
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error.message || 'Failed to create/update post'
        },
        HttpStatus.BAD_REQUEST
      );
    }
  }

  @Get('posts/:slug')
  async getPostBySlug(@Param('slug') slug: string) {
    try {
      const post = await this.postsService.findBySlug(slug);
      if (!post) {
        throw new HttpException(
          {
            success: false,
            message: 'Post not found'
          },
          HttpStatus.NOT_FOUND
        );
      }

      return {
        success: true,
        data: post
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        {
          success: false,
          message: 'Failed to fetch post'
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Get('posts')
  async getPosts(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('tags') tags?: string,
    @Query('categories') categories?: string,
    @Query('status') status?: string
  ) {
    try {
      const filters: any = {};
      
      if (tags) {
        filters.tags = { $in: tags.split(',') };
      }
      
      if (categories) {
        filters.categories = { $in: categories.split(',') };
      }
      
      if (status) {
        filters.status = status;
      }

      const result = await this.postsService.findAll(filters, page, limit);
      
      return {
        success: true,
        data: result.posts,
        pagination: {
          page,
          limit,
          total: result.total,
          totalPages: Math.ceil(result.total / limit)
        }
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Failed to fetch posts'
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Put('admin/posts/:slug')
  @UseGuards(ApiKeyGuard)
  async updatePost(
    @Param('slug') slug: string,
    @Body(ValidationPipe) updatePostDto: UpdatePostDto
  ) {
    try {
      const post = await this.postsService.update(slug, updatePostDto);
      return {
        success: true,
        data: post,
        message: 'Post updated successfully'
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error.message || 'Failed to update post'
        },
        HttpStatus.BAD_REQUEST
      );
    }
  }

  @Delete('admin/posts/:slug')
  @UseGuards(ApiKeyGuard)
  async deletePost(@Param('slug') slug: string) {
    try {
      await this.postsService.delete(slug);
      return {
        success: true,
        message: 'Post archived successfully'
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Failed to archive post'
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }
}