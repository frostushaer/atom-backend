import { MongoClient } from 'mongodb';
import * as dotenv from 'dotenv';

dotenv.config();

async function seedDatabase() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/atom';
  const client = new MongoClient(uri);

  try {
    await client.connect();
    console.log('Connected to MongoDB');

    const db = client.db();

    // Sample posts data
    const samplePosts = [
      {
        slug: 'welcome-to-atom-blog',
        title: 'Welcome to Atom Blog',
        metaDescription: 'Introduction to our AI-optimized blog platform with semantic search capabilities.',
        canonicalUrl: 'https://example.com/welcome-to-atom-blog',
        focusKeyword: 'atom blog',
        secondaryKeywords: ['blog platform', 'AI search', 'semantic search'],
        content: [
          {
            type: 'paragraph',
            data: {
              text: 'Welcome to Atom, an AI-optimized blog platform designed for the future of content discovery.'
            }
          },
          {
            type: 'headingH2',
            data: {
              text: 'Key Features'
            }
          },
          {
            type: 'paragraph',
            data: {
              text: 'Our platform combines traditional search with semantic AI capabilities for better content discovery.'
            }
          }
        ],
        tags: ['announcement', 'introduction'],
        categories: ['General'],
        wordCount: 150,
        author: {
          name: 'Atom Team',
          bioSnippet: 'The team behind the Atom blog platform.'
        },
        publishedAt: new Date(),
        status: 'published',
        schemaMarkup: {
          articleType: 'BlogPosting',
          mainEntityOfPage: true
        },
        socialImage: 'https://example.com/atom-welcome.jpg',
        socialDescription: 'Discover the future of AI-powered blogging with Atom.'
      },
      {
        slug: 'ai-semantic-search-explained',
        title: 'AI Semantic Search Explained',
        metaDescription: 'Learn how semantic search works and why it\'s better than traditional keyword matching.',
        focusKeyword: 'semantic search',
        secondaryKeywords: ['AI search', 'vector search', 'machine learning'],
        content: [
          {
            type: 'paragraph',
            data: {
              text: 'Semantic search represents a paradigm shift from traditional keyword-based search to understanding the meaning and context behind queries.'
            }
          },
          {
            type: 'headingH2',
            data: {
              text: 'How It Works'
            }
          },
          {
            type: 'paragraph',
            data: {
              text: 'Vector embeddings capture the semantic meaning of text, allowing for more accurate and contextual search results.'
            }
          }
        ],
        tags: ['AI', 'search', 'technology'],
        categories: ['Technology'],
        wordCount: 250,
        author: {
          name: 'Tech Writer',
          bioSnippet: 'Specialist in AI and search technologies.'
        },
        publishedAt: new Date(Date.now() - 86400000), // 1 day ago
        status: 'published',
        schemaMarkup: {
          articleType: 'TechArticle'
        }
      }
    ];

    // Sample taxonomy data
    const sampleTaxonomy = [
      {
        type: 'tag',
        name: 'announcement',
        slug: 'announcement',
        description: 'Company and product announcements',
        count: 1
      },
      {
        type: 'tag',
        name: 'introduction',
        slug: 'introduction',
        description: 'Introductory content for new users',
        count: 1
      },
      {
        type: 'tag',
        name: 'AI',
        slug: 'ai',
        description: 'Artificial Intelligence related content',
        count: 1
      },
      {
        type: 'tag',
        name: 'search',
        slug: 'search',
        description: 'Search technology and techniques',
        count: 1
      },
      {
        type: 'tag',
        name: 'technology',
        slug: 'technology',
        description: 'General technology content',
        count: 1
      },
      {
        type: 'category',
        name: 'General',
        slug: 'general',
        description: 'General blog posts and announcements',
        count: 1
      },
      {
        type: 'category',
        name: 'Technology',
        slug: 'technology',
        description: 'Technology-focused articles and tutorials',
        count: 1
      }
    ];

    // Insert sample data using upsert to avoid duplicates
    console.log('Inserting sample posts...');
    const postsCollection = db.collection('posts');
    
    // Use bulkWrite with upsert for posts
    const postOps = samplePosts.map(post => ({
      updateOne: {
        filter: { slug: post.slug },
        update: { $set: post },
        upsert: true
      }
    }));
    await postsCollection.bulkWrite(postOps);

    console.log('Inserting sample taxonomy...');
    const taxonomyCollection = db.collection('taxonomy');
    
    // Use bulkWrite with upsert for taxonomy
    const taxonomyOps = sampleTaxonomy.map(taxonomy => ({
      updateOne: {
        filter: { slug: taxonomy.slug },
        update: { $set: taxonomy },
        upsert: true
      }
    }));
    await taxonomyCollection.bulkWrite(taxonomyOps);

    console.log('✅ Database seeded successfully!');
    console.log(`📝 Upserted ${samplePosts.length} sample posts`);
    console.log(`🏷️  Upserted ${sampleTaxonomy.length} taxonomy items`);
    
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  } finally {
    await client.close();
  }
}

seedDatabase();