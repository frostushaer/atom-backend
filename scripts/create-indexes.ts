import { MongoClient } from 'mongodb';
import * as dotenv from 'dotenv';

dotenv.config();

async function createIndexes() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/atom';
  const client = new MongoClient(uri);

  try {
    await client.connect();
    console.log('Connected to MongoDB');

    const db = client.db();

    // Posts Collection Indexes
    console.log('Creating indexes for posts collection...');
    const postsCollection = db.collection('posts');
    
    await postsCollection.createIndex({ slug: 1 }, { unique: true });
    await postsCollection.createIndex({ title: 'text', metaDescription: 'text', 'content.data.text': 'text' });
    await postsCollection.createIndex({ tags: 1 });
    await postsCollection.createIndex({ categories: 1 });
    await postsCollection.createIndex({ publishedAt: -1 });
    await postsCollection.createIndex({ status: 1, publishedAt: -1 });
    await postsCollection.createIndex({ tags: 1, publishedAt: -1 });
    await postsCollection.createIndex({ categories: 1, publishedAt: -1 });
    
    // Vector index (Atlas Search) - This needs to be created via Atlas UI or API
    console.log('⚠️  Note: Vector index for embeddings needs to be created in MongoDB Atlas Search');
    console.log('   Index name: vector_index');
    console.log('   Field: embedding');
    console.log('   Dimensions: 1536');
    console.log('   Similarity: cosine');

    // Search Analytics Collection Indexes
    console.log('Creating indexes for search_analytics collection...');
    const analyticsCollection = db.collection('search_analytics');
    
    await analyticsCollection.createIndex({ query: 1 });
    await analyticsCollection.createIndex({ timestamp: 1 });
    await analyticsCollection.createIndex({ query: 1, timestamp: 1 });

    // Redirects Collection Indexes
    console.log('Creating indexes for redirects collection...');
    const redirectsCollection = db.collection('redirects');
    
    await redirectsCollection.createIndex({ from: 1 }, { unique: true });

    // Taxonomy Collection Indexes
    console.log('Creating indexes for taxonomy collection...');
    const taxonomyCollection = db.collection('taxonomy');
    
    await taxonomyCollection.createIndex({ slug: 1 }, { unique: true });
    await taxonomyCollection.createIndex({ type: 1, name: 1 });
    await taxonomyCollection.createIndex({ type: 1, count: -1 });

    // SEO Audit Collection Indexes
    console.log('Creating indexes for seo_audit collection...');
    const seoAuditCollection = db.collection('seo_audit');
    
    await seoAuditCollection.createIndex({ postId: 1, auditDate: -1 });
    await seoAuditCollection.createIndex({ slug: 1, auditDate: -1 });
    await seoAuditCollection.createIndex({ score: 1, fixed: 1 });

    console.log('✅ All indexes created successfully!');
    
  } catch (error) {
    console.error('❌ Error creating indexes:', error);
    process.exit(1);
  } finally {
    await client.close();
  }
}

createIndexes();