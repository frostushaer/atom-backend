import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Post, PostDocument } from '../schemas/post.schema';

export interface CourseStructure {
  overview: PostDocument;
  modules: Array<{
    moduleNumber: number;
    moduleTitle: string;
    topics: PostDocument[];
  }>;
  totalTopics: number;
  estimatedDuration: string;
}

export interface CourseProgressData {
  courseId: string;
  courseTitle: string;
  totalTopics: number;
  completedTopics: number;
  currentTopic?: PostDocument;
  nextTopic?: PostDocument;
  progressPercentage: number;
}

@Injectable()
export class CourseService {
  constructor(
    @InjectModel(Post.name) private postModel: Model<PostDocument>,
  ) {}

  /**
   * Create a complete course structure
   */
  async createCourse(
    courseData: {
      courseId: string;
      title: string;
      description: string;
      duration: string;
      level: string;
      topics: string[];
    }
  ): Promise<PostDocument> {
    // Create course overview post
    const courseOverview = new this.postModel({
      slug: `course-${courseData.courseId}`,
      title: courseData.title,
      metaDescription: courseData.description,
      postType: 'course_overview',
      courseId: courseData.courseId,
      courseTitle: courseData.title,
      courseDescription: courseData.description,
      courseDuration: courseData.duration,
      courseLevel: courseData.level,
      courseTopics: courseData.topics,
      status: 'draft',
      author: { name: 'System' },
      content: [{
        type: 'paragraph',
        data: { text: courseData.description }
      }],
      courseMetadata: {
        totalLessons: 0,
        estimatedDuration: courseData.duration,
        completionCriteria: 'Complete all topics and assessments'
      }
    });

    return await courseOverview.save();
  }

  /**
   * Get complete course structure with all topics organized by modules
   */
  async getCourseStructure(courseId: string): Promise<CourseStructure> {
    // Get course overview
    const overview = await this.postModel.findOne({
      courseId: courseId,
      postType: 'course_overview'
    });

    if (!overview) {
      throw new NotFoundException(`Course with ID ${courseId} not found`);
    }

    // Get all course topics ordered by module and topic order
    const topics = await this.postModel.find({
      courseId: courseId,
      postType: { $in: ['course_topic', 'course_module'] },
      status: 'published'
    }).sort({ moduleNumber: 1, topicOrder: 1 });

    // Organize topics by modules
    const modulesMap = new Map();
    
    topics.forEach(topic => {
      const moduleNum = topic.moduleNumber || 1;
      
      if (!modulesMap.has(moduleNum)) {
        modulesMap.set(moduleNum, {
          moduleNumber: moduleNum,
          moduleTitle: topic.moduleTitle || `Module ${moduleNum}`,
          topics: []
        });
      }
      
      modulesMap.get(moduleNum).topics.push(topic);
    });

    const modules = Array.from(modulesMap.values()).sort((a, b) => a.moduleNumber - b.moduleNumber);

    return {
      overview,
      modules,
      totalTopics: topics.length,
      estimatedDuration: overview.courseDuration || 'Unknown'
    };
  }

  /**
   * Get next and previous topics for navigation
   */
  async getTopicNavigation(courseId: string, currentTopicOrder: number): Promise<{
    previous?: PostDocument;
    next?: PostDocument;
  }> {
    const [previous, next] = await Promise.all([
      // Previous topic
      this.postModel.findOne({
        courseId: courseId,
        postType: { $in: ['course_topic', 'course_module'] },
        topicOrder: currentTopicOrder - 1,
        status: 'published'
      }),
      // Next topic
      this.postModel.findOne({
        courseId: courseId,
        postType: { $in: ['course_topic', 'course_module'] },
        topicOrder: currentTopicOrder + 1,
        status: 'published'
      })
    ]);

    return { previous, next };
  }

  /**
   * Update navigation links for all topics in a course
   */
  async updateCourseNavigation(courseId: string): Promise<void> {
    const topics = await this.postModel.find({
      courseId: courseId,
      postType: { $in: ['course_topic', 'course_module'] },
      status: 'published'
    }).sort({ moduleNumber: 1, topicOrder: 1 });

    const updatePromises = topics.map(async (topic, index) => {
      const navigation: any = {};

      // Previous topic
      if (index > 0) {
        navigation.previousTopicSlug = topics[index - 1].slug;
        navigation.previousTopicTitle = topics[index - 1].title;
      }

      // Next topic
      if (index < topics.length - 1) {
        navigation.nextTopicSlug = topics[index + 1].slug;
        navigation.nextTopicTitle = topics[index + 1].title;
      }

      return this.postModel.updateOne(
        { _id: topic._id },
        { $set: { navigation } }
      );
    });

    await Promise.all(updatePromises);
  }

  /**
   * Get all courses (overview posts)
   */
  async getAllCourses(filters?: {
    level?: string;
    page?: number;
    limit?: number;
  }): Promise<{
    courses: PostDocument[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const page = filters?.page || 1;
    const limit = filters?.limit || 10;
    const skip = (page - 1) * limit;

    const query: any = { postType: 'course_overview', status: 'published' };
    
    if (filters?.level) {
      query.courseLevel = filters.level;
    }

    const [courses, total] = await Promise.all([
      this.postModel.find(query)
        .sort({ publishedAt: -1 })
        .skip(skip)
        .limit(limit),
      this.postModel.countDocuments(query)
    ]);

    return {
      courses,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    };
  }

  /**
   * Add a topic to an existing course
   */
  async addTopicToCourse(
    courseId: string,
    topicData: {
      slug: string;
      title: string;
      content: any[];
      moduleNumber?: number;
      topicOrder?: number;
      estimatedReadTime?: number;
      difficulty?: string;
      prerequisites?: string[];
      learningObjectives?: string[];
    }
  ): Promise<PostDocument> {
    // Verify course exists
    const course = await this.postModel.findOne({
      courseId: courseId,
      postType: 'course_overview'
    });

    if (!course) {
      throw new NotFoundException(`Course with ID ${courseId} not found`);
    }

    // Get next topic order if not provided
    let topicOrder = topicData.topicOrder;
    if (!topicOrder) {
      const lastTopic = await this.postModel.findOne({
        courseId: courseId,
        postType: { $in: ['course_topic', 'course_module'] }
      }).sort({ topicOrder: -1 });
      
      topicOrder = lastTopic ? lastTopic.topicOrder + 1 : 1;
    }

    // Create the topic
    const topic = new this.postModel({
      ...topicData,
      postType: 'course_topic',
      courseId: courseId,
      courseTitle: course.courseTitle,
      topicOrder: topicOrder,
      moduleNumber: topicData.moduleNumber || 1,
      status: 'draft',
      author: { name: 'System' }
    });

    const savedTopic = await topic.save();

    // Update course navigation
    await this.updateCourseNavigation(courseId);

    return savedTopic;
  }

  /**
   * Reorder topics within a course
   */
  async reorderCourseTopics(
    courseId: string,
    topicOrders: Array<{ slug: string; topicOrder: number; moduleNumber?: number }>
  ): Promise<void> {
    const updatePromises = topicOrders.map(({ slug, topicOrder, moduleNumber }) =>
      this.postModel.updateOne(
        { slug, courseId },
        { 
          $set: { 
            topicOrder,
            ...(moduleNumber && { moduleNumber })
          } 
        }
      )
    );

    await Promise.all(updatePromises);

    // Update navigation after reordering
    await this.updateCourseNavigation(courseId);
  }

  /**
   * Get course progress for analytics
   */
  async getCourseAnalytics(courseId: string): Promise<{
    totalTopics: number;
    publishedTopics: number;
    draftTopics: number;
    averageReadTime: number;
    difficultyDistribution: { [key: string]: number };
    moduleDistribution: { [key: string]: number };
  }> {
    const topics = await this.postModel.find({
      courseId: courseId,
      postType: { $in: ['course_topic', 'course_module'] }
    });

    const published = topics.filter(t => t.status === 'published');
    const drafts = topics.filter(t => t.status === 'draft');
    
    const totalReadTime = topics.reduce((sum, topic) => sum + (topic.estimatedReadTime || 0), 0);
    const avgReadTime = topics.length > 0 ? totalReadTime / topics.length : 0;

    // Difficulty distribution
    const difficultyDist: { [key: string]: number } = {};
    topics.forEach(topic => {
      const diff = topic.difficulty || 'unknown';
      difficultyDist[diff] = (difficultyDist[diff] || 0) + 1;
    });

    // Module distribution
    const moduleDist: { [key: string]: number } = {};
    topics.forEach(topic => {
      const module = `Module ${topic.moduleNumber || 1}`;
      moduleDist[module] = (moduleDist[module] || 0) + 1;
    });

    return {
      totalTopics: topics.length,
      publishedTopics: published.length,
      draftTopics: drafts.length,
      averageReadTime: Math.round(avgReadTime),
      difficultyDistribution: difficultyDist,
      moduleDistribution: moduleDist
    };
  }
}