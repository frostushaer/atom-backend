import { Controller, Post, Body, Get, Query, ValidationPipe } from '@nestjs/common';
import { SearchService } from './search.service';
import { SearchQueryDto } from '../../dto/search-query.dto';

@Controller('api/search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Post()
  async search(@Body(ValidationPipe) searchQuery: SearchQueryDto) {
    try {
      const result = await this.searchService.search(searchQuery);
      
      return {
        success: true,
        data: result.posts,
        meta: {
          total: result.total,
          searchMethod: result.searchMethod,
          page: searchQuery.page || 1,
          limit: searchQuery.limit || 10,
          query: searchQuery.query
        }
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Search failed',
        data: [],
        meta: {
          total: 0,
          searchMethod: 'failed',
          page: searchQuery.page || 1,
          limit: searchQuery.limit || 10,
          query: searchQuery.query
        }
      };
    }
  }

  @Get('popular')
  async getPopularSearches(@Query('limit') limit: number = 10) {
    try {
      const popularSearches = await this.searchService.getPopularSearches(limit);
      
      return {
        success: true,
        data: popularSearches
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to fetch popular searches',
        data: []
      };
    }
  }

  @Get('zero-results')
  async getZeroResultQueries(@Query('limit') limit: number = 10) {
    try {
      const zeroResultQueries = await this.searchService.getZeroResultQueries(limit);
      
      return {
        success: true,
        data: zeroResultQueries
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to fetch zero result queries',
        data: []
      };
    }
  }
}