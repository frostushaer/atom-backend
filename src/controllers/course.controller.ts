import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiKeyGuard } from '../guards/api-key.guard';
import { CourseService } from '../services/course.service';
import { PostsService } from '../modules/posts/posts.service';
import { CreatePostDto } from '../dto/create-post.dto';

@Controller('api/courses')
export class CourseController {
  constructor(
    private readonly courseService: CourseService,
    private readonly postsService: PostsService,
  ) {}

  /**
   * Get all courses with filtering options
   */
  @Get()
  async getAllCourses(
    @Query('level') level?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.courseService.getAllCourses({
      level,
      page: page ? parseInt(page) : undefined,
      limit: limit ? parseInt(limit) : undefined,
    });
  }

  /**
   * Get course structure with all topics organized by modules
   */
  @Get(':courseId/structure')
  async getCourseStructure(@Param('courseId') courseId: string) {
    return this.courseService.getCourseStructure(courseId);
  }

  /**
   * Get course analytics and statistics
   */
  @Get(':courseId/analytics')
  async getCourseAnalytics(@Param('courseId') courseId: string) {
    return this.courseService.getCourseAnalytics(courseId);
  }

  /**
   * Create a new course (Admin only)
   */
  @Post()
  @UseGuards(ApiKeyGuard)
  @HttpCode(HttpStatus.CREATED)
  async createCourse(
    @Body() courseData: {
      courseId: string;
      title: string;
      description: string;
      duration: string;
      level: string;
      topics: string[];
    }
  ) {
    return this.courseService.createCourse(courseData);
  }

  /**
   * Add a topic to an existing course (Admin only)
   */
  @Post(':courseId/topics')
  @UseGuards(ApiKeyGuard)
  @HttpCode(HttpStatus.CREATED)
  async addTopicToCourse(
    @Param('courseId') courseId: string,
    @Body() topicData: CreatePostDto
  ) {
    // Ensure the post is marked as a course topic
    const topicPostData = {
      ...topicData,
      postType: 'course_topic',
      courseId: courseId,
    };

    return this.postsService.create(topicPostData);
  }

  /**
   * Reorder topics within a course (Admin only)
   */
  @Put(':courseId/reorder')
  @UseGuards(ApiKeyGuard)
  async reorderTopics(
    @Param('courseId') courseId: string,
    @Body() reorderData: {
      topics: Array<{
        slug: string;
        topicOrder: number;
        moduleNumber?: number;
      }>;
    }
  ) {
    await this.courseService.reorderCourseTopics(courseId, reorderData.topics);
    return { message: 'Topics reordered successfully' };
  }

  /**
   * Update course navigation links (Admin only)
   */
  @Put(':courseId/navigation')
  @UseGuards(ApiKeyGuard)
  async updateNavigation(@Param('courseId') courseId: string) {
    await this.courseService.updateCourseNavigation(courseId);
    return { message: 'Navigation updated successfully' };
  }

  /**
   * Get topic navigation (previous/next) for a specific topic
   */
  @Get(':courseId/topics/:topicOrder/navigation')
  async getTopicNavigation(
    @Param('courseId') courseId: string,
    @Param('topicOrder') topicOrder: string
  ) {
    return this.courseService.getTopicNavigation(courseId, parseInt(topicOrder));
  }
}