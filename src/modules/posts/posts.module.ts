import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PostsController } from './posts.controller';
import { PostsService } from './posts.service';
import { Post, PostSchema } from '../../schemas/post.schema';
import { Taxonomy, TaxonomySchema } from '../../schemas/taxonomy.schema';
import { Redirect, RedirectSchema } from '../../schemas/redirect.schema';
import { EmbeddingService } from '../../services/embedding.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Post.name, schema: PostSchema },
      { name: Taxonomy.name, schema: TaxonomySchema },
      { name: Redirect.name, schema: RedirectSchema },
    ]),
  ],
  controllers: [PostsController],
  providers: [PostsService, EmbeddingService],
  exports: [PostsService],
})
export class PostsModule {}