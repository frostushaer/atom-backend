import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Post, PostDocument } from '../../schemas/post.schema';
import { SearchAnalytics, SearchAnalyticsDocument } from '../../schemas/search-analytics.schema';
import { SearchQueryDto } from '../../dto/search-query.dto';
import { OpenAI } from 'openai';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class SearchService {
  private openai: OpenAI;

  constructor(
    @InjectModel(Post.name) private postModel: Model<PostDocument>,
    @InjectModel(SearchAnalytics.name) private analyticsModel: Model<SearchAnalyticsDocument>,
    private configService: ConfigService,
  ) {
    this.openai = new OpenAI({
      apiKey: this.configService.get<string>('OPENAI_API_KEY'),
    });
  }

  async search(searchQuery: SearchQueryDto): Promise<{
    posts: Post[];
    total: number;
    searchMethod: string;
  }> {
    const { query, page = 1, limit = 10, useSemanticSearch = true, tags, categories } = searchQuery;

    let posts: Post[] = [];
    let total = 0;
    let searchMethod = 'traditional';

    // Build base filters
    const filters: any = { status: 'published' };
    if (tags && tags.length > 0) {
      filters.tags = { $in: tags };
    }
    if (categories && categories.length > 0) {
      filters.categories = { $in: categories };
    }

    try {
      if (useSemanticSearch) {
        // Try semantic search first
        const semanticResults = await this.performSemanticSearch(query, filters, page, limit);
        if (semanticResults.posts.length > 0) {
          posts = semanticResults.posts;
          total = semanticResults.total;
          searchMethod = 'semantic';
        }
      }

      // Fall back to traditional search if semantic search fails or returns no results
      if (posts.length === 0) {
        const traditionalResults = await this.performTraditionalSearch(query, filters, page, limit);
        posts = traditionalResults.posts;
        total = traditionalResults.total;
        searchMethod = 'traditional';
      }
    } catch (error) {
      console.error('Search error:', error);
      // Final fallback to basic text search
      const basicResults = await this.performBasicSearch(query, filters, page, limit);
      posts = basicResults.posts;
      total = basicResults.total;
      searchMethod = 'basic';
    }

    // Log search analytics
    await this.logSearchAnalytics(query, posts, total === 0);

    return { posts, total, searchMethod };
  }

  private async performSemanticSearch(
    query: string,
    filters: any,
    page: number,
    limit: number
  ): Promise<{ posts: Post[]; total: number }> {
    // Generate embedding for the search query
    const queryEmbedding = await this.generateQueryEmbedding(query);
    
    if (!queryEmbedding || queryEmbedding.length === 0) {
      throw new Error('Failed to generate query embedding');
    }

    const skip = (page - 1) * limit;

    // Vector search aggregation pipeline
    const pipeline = [
      {
        $vectorSearch: {
          index: 'vector_index', // You'll need to create this in MongoDB Atlas
          path: 'embedding',
          queryVector: queryEmbedding,
          numCandidates: 100,
          limit: limit + skip,
        }
      },
      {
        $match: filters
      },
      {
        $skip: skip
      },
      {
        $limit: limit
      }
    ];

    const posts = await this.postModel.aggregate(pipeline);
    
    // Get total count (approximation for vector search)
    const totalPipeline = [
      {
        $vectorSearch: {
          index: 'vector_index',
          path: 'embedding',
          queryVector: queryEmbedding,
          numCandidates: 1000,
          limit: 1000,
        }
      },
      {
        $match: filters
      },
      {
        $count: 'total'
      }
    ];

    const totalResult = await this.postModel.aggregate(totalPipeline);
    const total = totalResult.length > 0 ? totalResult[0].total : 0;

    return { posts, total };
  }

  private async performTraditionalSearch(
    query: string,
    filters: any,
    page: number,
    limit: number
  ): Promise<{ posts: Post[]; total: number }> {
    const skip = (page - 1) * limit;

    // MongoDB text search
    const searchFilters = {
      ...filters,
      $text: { $search: query }
    };

    const posts = await this.postModel
      .find(searchFilters, { score: { $meta: 'textScore' } })
      .sort({ score: { $meta: 'textScore' }, publishedAt: -1 })
      .skip(skip)
      .limit(limit)
      .exec();

    const total = await this.postModel.countDocuments(searchFilters);

    return { posts, total };
  }

  private async performBasicSearch(
    query: string,
    filters: any,
    page: number,
    limit: number
  ): Promise<{ posts: Post[]; total: number }> {
    const skip = (page - 1) * limit;

    // Basic regex search as final fallback
    const searchFilters = {
      ...filters,
      $or: [
        { title: { $regex: query, $options: 'i' } },
        { metaDescription: { $regex: query, $options: 'i' } },
        { tags: { $regex: query, $options: 'i' } },
        { categories: { $regex: query, $options: 'i' } }
      ]
    };

    const posts = await this.postModel
      .find(searchFilters)
      .sort({ publishedAt: -1 })
      .skip(skip)
      .limit(limit)
      .exec();

    const total = await this.postModel.countDocuments(searchFilters);

    return { posts, total };
  }

  private async generateQueryEmbedding(query: string): Promise<number[]> {
    try {
      const response = await this.openai.embeddings.create({
        model: 'text-embedding-ada-002',
        input: query,
      });

      return response.data[0].embedding;
    } catch (error) {
      console.error('Failed to generate query embedding:', error);
      return [];
    }
  }

  private async logSearchAnalytics(query: string, results: Post[], zeroResults: boolean): Promise<void> {
    try {
      const analyticsData = {
        query,
        results: results.map((post, index) => ({
          postId: (post as any)._id,
          slug: post.slug,
          position: index + 1,
          clickThrough: false, // Will be updated when user clicks
          dwellTime: 0, // Will be updated when user interacts
        })),
        resultCount: results.length,
        zeroResults,
        timestamp: new Date(),
      };

      await this.analyticsModel.create(analyticsData);
    } catch (error) {
      console.error('Failed to log search analytics:', error);
      // Don't throw error for analytics failures
    }
  }

  async getPopularSearches(limit = 10): Promise<any[]> {
    return this.analyticsModel.aggregate([
      {
        $group: {
          _id: '$query',
          count: { $sum: 1 },
          avgResults: { $avg: '$resultCount' },
          lastSearched: { $max: '$timestamp' }
        }
      },
      {
        $sort: { count: -1 }
      },
      {
        $limit: limit
      },
      {
        $project: {
          query: '$_id',
          count: 1,
          avgResults: 1,
          lastSearched: 1,
          _id: 0
        }
      }
    ]);
  }

  async getZeroResultQueries(limit = 10): Promise<any[]> {
    return this.analyticsModel.aggregate([
      {
        $match: { zeroResults: true }
      },
      {
        $group: {
          _id: '$query',
          count: { $sum: 1 },
          lastSearched: { $max: '$timestamp' }
        }
      },
      {
        $sort: { count: -1 }
      },
      {
        $limit: limit
      },
      {
        $project: {
          query: '$_id',
          count: 1,
          lastSearched: 1,
          _id: 0
        }
      }
    ]);
  }
}