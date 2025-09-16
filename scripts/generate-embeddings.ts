import { MongoClient } from 'mongodb';
import { OpenAI } from 'openai';
import * as dotenv from 'dotenv';

dotenv.config();

async function generateEmbeddings() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/atom';
  const client = new MongoClient(uri);
  
  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });

  if (!process.env.OPENAI_API_KEY) {
    console.error('❌ OPENAI_API_KEY environment variable is required');
    process.exit(1);
  }

  try {
    await client.connect();
    console.log('Connected to MongoDB');

    const db = client.db();
    const postsCollection = db.collection('posts');

    // Find posts without embeddings
    const postsWithoutEmbeddings = await postsCollection.find({
      $or: [
        { embedding: { $exists: false } },
        { embedding: { $size: 0 } },
        { embedding: null }
      ]
    }).toArray();

    console.log(`Found ${postsWithoutEmbeddings.length} posts without embeddings`);

    for (let i = 0; i < postsWithoutEmbeddings.length; i++) {
      const post = postsWithoutEmbeddings[i];
      console.log(`Generating embedding for: ${post.title} (${i + 1}/${postsWithoutEmbeddings.length})`);

      try {
        // Extract text content for embedding
        let textContent = `${post.title} ${post.metaDescription}`;
        
        if (post.content && Array.isArray(post.content)) {
          const contentText = post.content
            .filter((block: any) => block.type === 'paragraph' && block.data?.text)
            .map((block: any) => block.data.text)
            .join(' ');
          textContent += ` ${contentText}`;
        }

        // Limit text length to avoid token limits
        textContent = textContent.substring(0, 8000);

        // Generate embedding
        const response = await openai.embeddings.create({
          model: 'text-embedding-ada-002',
          input: textContent,
        });

        const embedding = response.data[0].embedding;

        // Update post with embedding
        await postsCollection.updateOne(
          { _id: post._id },
          { $set: { embedding } }
        );

        console.log(`✅ Generated embedding for: ${post.title}`);

        // Rate limiting - wait 100ms between requests
        await new Promise(resolve => setTimeout(resolve, 100));

      } catch (error) {
        console.error(`❌ Failed to generate embedding for ${post.title}:`, error);
        // Continue with other posts
      }
    }

    console.log('✅ Embedding generation completed!');
    
  } catch (error) {
    console.error('❌ Error generating embeddings:', error);
    process.exit(1);
  } finally {
    await client.close();
  }
}

generateEmbeddings();