import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class DatabaseService implements OnModuleInit {
  constructor(
    @InjectConnection() private connection: Connection,
    private configService: ConfigService,
  ) {}

  async onModuleInit() {
    const autoCreateIndexes = this.configService.get<boolean>('AUTO_CREATE_INDEXES', false);
    
    if (autoCreateIndexes) {
      console.log('🔍 Checking and creating database indexes...');
      await this.ensureIndexes();
      console.log('✅ Database indexes verified');
    } else {
      console.log('ℹ️  Auto-index creation disabled. Run "npm run db:index" to create indexes manually.');
    }
  }

  private async ensureIndexes() {
    try {
      const db = this.connection.db;

      // Posts Collection Indexes
      const postsCollection = db.collection('posts');
      
      // Check if indexes exist before creating them
      const existingIndexes = await postsCollection.indexes();
      const indexNames = existingIndexes.map(index => index.name);

      // Create indexes only if they don't exist
      if (!indexNames.includes('slug_1')) {
        await postsCollection.createIndex({ slug: 1 }, { unique: true });
        console.log('  ✅ Created posts.slug index');
      }

      if (!indexNames.includes('title_text_metaDescription_text_content.data.text_text')) {
        await postsCollection.createIndex({ 
          title: 'text', 
          metaDescription: 'text', 
          'content.data.text': 'text' 
        });
        console.log('  ✅ Created posts text search index');
      }

      if (!indexNames.includes('tags_1')) {
        await postsCollection.createIndex({ tags: 1 });
        console.log('  ✅ Created posts.tags index');
      }

      if (!indexNames.includes('categories_1')) {
        await postsCollection.createIndex({ categories: 1 });
        console.log('  ✅ Created posts.categories index');
      }

      if (!indexNames.includes('publishedAt_-1')) {
        await postsCollection.createIndex({ publishedAt: -1 });
        console.log('  ✅ Created posts.publishedAt index');
      }

      // Compound indexes
      if (!indexNames.includes('status_1_publishedAt_-1')) {
        await postsCollection.createIndex({ status: 1, publishedAt: -1 });
        console.log('  ✅ Created posts compound index (status, publishedAt)');
      }

      // Search Analytics Collection
      const analyticsCollection = db.collection('search_analytics');
      const analyticsIndexes = await analyticsCollection.indexes();
      const analyticsIndexNames = analyticsIndexes.map(index => index.name);

      if (!analyticsIndexNames.includes('query_1')) {
        await analyticsCollection.createIndex({ query: 1 });
        console.log('  ✅ Created search_analytics.query index');
      }

      if (!analyticsIndexNames.includes('timestamp_1')) {
        await analyticsCollection.createIndex({ timestamp: 1 });
        console.log('  ✅ Created search_analytics.timestamp index');
      }

      // Redirects Collection
      const redirectsCollection = db.collection('redirects');
      const redirectsIndexes = await redirectsCollection.indexes();
      const redirectsIndexNames = redirectsIndexes.map(index => index.name);

      if (!redirectsIndexNames.includes('from_1')) {
        await redirectsCollection.createIndex({ from: 1 }, { unique: true });
        console.log('  ✅ Created redirects.from index');
      }

      // Taxonomy Collection
      const taxonomyCollection = db.collection('taxonomy');
      const taxonomyIndexes = await taxonomyCollection.indexes();
      const taxonomyIndexNames = taxonomyIndexes.map(index => index.name);

      if (!taxonomyIndexNames.includes('slug_1')) {
        await taxonomyCollection.createIndex({ slug: 1 }, { unique: true });
        console.log('  ✅ Created taxonomy.slug index');
      }

      if (!taxonomyIndexNames.includes('type_1_name_1')) {
        await taxonomyCollection.createIndex({ type: 1, name: 1 });
        console.log('  ✅ Created taxonomy compound index (type, name)');
      }

      // SEO Audit Collection
      const seoAuditCollection = db.collection('seo_audit');
      const seoAuditIndexes = await seoAuditCollection.indexes();
      const seoAuditIndexNames = seoAuditIndexes.map(index => index.name);

      if (!seoAuditIndexNames.includes('postId_1_auditDate_-1')) {
        await seoAuditCollection.createIndex({ postId: 1, auditDate: -1 });
        console.log('  ✅ Created seo_audit compound index (postId, auditDate)');
      }

      console.log('⚠️  Note: Vector index for embeddings must be created manually in MongoDB Atlas Search');
      
    } catch (error) {
      console.error('❌ Error creating indexes:', error);
      // Don't throw error to prevent app startup failure
    }
  }
}