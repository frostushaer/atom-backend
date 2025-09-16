import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

// Lazy import to avoid loading the model until needed
let pipeline: any = null;

@Injectable()
export class EmbeddingService {
  private model: any = null;
  private isInitialized = false;

  constructor(private configService: ConfigService) {}

  async generateEmbedding(text: string): Promise<number[]> {
    const embeddingProvider = this.configService.get<string>('EMBEDDING_PROVIDER', 'huggingface');
    
    switch (embeddingProvider) {
      case 'openai':
        return this.generateOpenAIEmbedding(text);
      case 'huggingface':
      default:
        return this.generateHuggingFaceEmbedding(text);
    }
  }

  private async generateOpenAIEmbedding(text: string): Promise<number[]> {
    const { OpenAI } = await import('openai');
    
    const openai = new OpenAI({
      apiKey: this.configService.get<string>('OPENAI_API_KEY'),
    });

    try {
      const response = await openai.embeddings.create({
        model: 'text-embedding-ada-002',
        input: text,
      });

      return response.data[0].embedding;
    } catch (error) {
      console.error('OpenAI embedding failed:', error);
      // Fallback to Hugging Face
      return this.generateHuggingFaceEmbedding(text);
    }
  }

  private async generateHuggingFaceEmbedding(text: string): Promise<number[]> {
    try {
      if (!this.isInitialized) {
        await this.initializeHuggingFaceModel();
      }

      // Truncate text to avoid memory issues
      const truncatedText = text.substring(0, 512);
      
      const output = await this.model(truncatedText, {
        pooling: 'mean',
        normalize: true,
      });

      return Array.from(output.data);
    } catch (error) {
      console.error('Hugging Face embedding failed:', error);
      return []; // Return empty array on failure
    }
  }

  private async initializeHuggingFaceModel() {
    try {
      console.log('🤖 Initializing Hugging Face embedding model...');
      
      // Dynamic import to avoid loading unless needed
      const { pipeline: pipelineImport } = await import('@xenova/transformers');
      
      // Use a lightweight, fast model
      this.model = await pipelineImport(
        'feature-extraction',
        'Xenova/all-MiniLM-L6-v2',
        {
          quantized: true, // Use quantized model for faster loading
          local_files_only: false,
        }
      );

      this.isInitialized = true;
      console.log('✅ Hugging Face embedding model initialized');
    } catch (error) {
      console.error('❌ Failed to initialize Hugging Face model:', error);
      this.isInitialized = false;
      throw error;
    }
  }

  // Alternative: Cohere free tier
  private async generateCohereEmbedding(text: string): Promise<number[]> {
    const apiKey = this.configService.get<string>('COHERE_API_KEY');
    
    if (!apiKey) {
      throw new Error('Cohere API key not provided');
    }

    try {
      const response = await fetch('https://api.cohere.ai/v1/embed', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          texts: [text],
          model: 'embed-english-light-v3.0', // Free tier model
          input_type: 'search_document',
        }),
      });

      const data = await response.json();
      return data.embeddings[0];
    } catch (error) {
      console.error('Cohere embedding failed:', error);
      return [];
    }
  }

  // Utility method to get embedding dimensions
  getEmbeddingDimensions(): number {
    const provider = this.configService.get<string>('EMBEDDING_PROVIDER', 'huggingface');
    
    switch (provider) {
      case 'openai':
        return 1536; // OpenAI ada-002
      case 'cohere':
        return 1024; // Cohere embed-english-light-v3.0
      case 'huggingface':
      default:
        return 384; // all-MiniLM-L6-v2
    }
  }
}