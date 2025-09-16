import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CourseController } from '../controllers/course.controller';
import { CourseService } from '../services/course.service';
import { PostsService } from '../modules/posts/posts.service';
import { Post, PostSchema } from '../schemas/post.schema';
import { Taxonomy, TaxonomySchema } from '../schemas/taxonomy.schema';
import { Redirect, RedirectSchema } from '../schemas/redirect.schema';
import { EmbeddingService } from '../services/embedding.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Post.name, schema: PostSchema },
      { name: Taxonomy.name, schema: TaxonomySchema },
      { name: Redirect.name, schema: RedirectSchema },
    ]),
  ],
  controllers: [CourseController],
  providers: [CourseService, PostsService, EmbeddingService],
  exports: [CourseService],
})
export class CourseModule {}