import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SearchController } from './search.controller';
import { SearchService } from './search.service';
import { Post, PostSchema } from '../../schemas/post.schema';
import { SearchAnalytics, SearchAnalyticsSchema } from '../../schemas/search-analytics.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Post.name, schema: PostSchema },
      { name: SearchAnalytics.name, schema: SearchAnalyticsSchema },
    ]),
  ],
  controllers: [SearchController],
  providers: [SearchService],
  exports: [SearchService],
})
export class SearchModule {}