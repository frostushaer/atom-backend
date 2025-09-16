# Atom Blog Backend

AI-optimized blog backend built with NestJS, MongoDB, and semantic search capabilities.

## Features

- 🤖 **AI-Powered Semantic Search** - Vector embeddings with free Hugging Face models for intelligent content discovery
- 🔍 **Hybrid Search** - Combines traditional text search with semantic similarity
- 📚 **Course Management** - Organize content as structured learning paths with modules and timelines
- 📊 **SEO Optimization** - Built-in SEO auditing and optimization tools
- 📈 **Search Analytics** - Track search patterns and zero-result queries
- 🏷️ **Smart Taxonomy** - Auto-updating tags and categories with hierarchical support
- 🔒 **API Key Authentication** - Secure endpoints for content management
- 🚀 **Performance Optimized** - Strategic MongoDB indexes and caching

## Quick Start

### Prerequisites

- Node.js 18+
- MongoDB (with Atlas Search for vector search)
- OpenAI API Key

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd atom

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env
# Edit .env with your configuration

# Create database indexes
npm run db:index

# Seed with sample data (optional)
npm run db:seed

# Start development server
npm run start:dev
```

### Environment Variables

```env
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://localhost:27017/atom
API_KEY=your-secure-api-key-here
OPENAI_API_KEY=your-openai-api-key-here
CORS_ORIGINS=http://localhost:3000
```

## API Endpoints

### Content Management (Admin)

```bash
# Create/Update Post (Upsert by slug)
POST /api/admin/posts
Authorization: Bearer YOUR_API_KEY

# Update Post
PUT /api/admin/posts/:slug
Authorization: Bearer YOUR_API_KEY

# Archive Post
DELETE /api/admin/posts/:slug
Authorization: Bearer YOUR_API_KEY
```

### Course Management (Admin)

```bash
# Create Course
POST /api/courses
Authorization: Bearer YOUR_API_KEY

# Add Topic to Course
POST /api/courses/:courseId/topics
Authorization: Bearer YOUR_API_KEY

# Reorder Course Topics
PUT /api/courses/:courseId/reorder
Authorization: Bearer YOUR_API_KEY

# Update Course Navigation
PUT /api/courses/:courseId/navigation
Authorization: Bearer YOUR_API_KEY
```

### Public Endpoints

```bash
# Get Post by Slug
GET /api/posts/:slug

# List Posts with Filtering
GET /api/posts?page=1&limit=10&tags=ai,search&categories=technology

# Semantic Search
POST /api/search
{
  "query": "artificial intelligence",
  "page": 1,
  "limit": 10,
  "useSemanticSearch": true,
  "tags": ["ai"],
  "categories": ["technology"]
}

# Search Analytics
GET /api/search/popular
GET /api/search/zero-results

# Course Endpoints
GET /api/courses                    # List all courses
GET /api/courses/:courseId/structure # Get course structure
GET /api/courses/:courseId/analytics # Get course analytics
GET /api/courses/:courseId/topics/:topicOrder/navigation # Get topic navigation
```

## Database Schema

### Collections

- **posts** - Main content with vector embeddings
- **search_analytics** - Query tracking and performance metrics
- **taxonomy** - Tags, categories, and hierarchical content organization
- **redirects** - SEO-friendly URL redirects
- **seo_audit** - Automated SEO analysis and recommendations

### Key Indexes

```javascript
// Posts
{ slug: 1 } // unique
{ title: "text", metaDescription: "text" } // full-text search
{ "embedding": "vector" } // Atlas Search vector index
{ tags: 1, publishedAt: -1 } // compound indexes

// Analytics
{ query: 1, timestamp: 1 }
```

## Development

```bash
# Development with hot reload
npm run start:dev

# Build for production
npm run build

# Run tests
npm run test
npm run test:e2e

# Linting and formatting
npm run lint
npm run format

# Database utilities
npm run db:index          # Create MongoDB indexes
npm run db:seed           # Seed sample data
npm run embedding:generate # Generate embeddings for existing posts
npm run migration:course  # Add course support to existing posts
```

## Vector Search Setup

### Embedding Providers

Atom supports multiple embedding providers for cost optimization and flexibility:

#### 1. Hugging Face (FREE - Default)
- **Provider**: `huggingface`
- **Model**: all-MiniLM-L6-v2 (384 dimensions)
- **Cost**: Completely free, runs locally
- **Setup**: No configuration needed, works out of the box

#### 2. OpenAI (PAID)
- **Provider**: `openai`
- **Model**: text-embedding-ada-002 (1536 dimensions)
- **Cost**: ~$0.0001 per 1K tokens
- **Setup**: Requires `OPENAI_API_KEY` environment variable

#### 3. Cohere (FREE TIER)
- **Provider**: `cohere`
- **Model**: embed-english-v3.0 (1024 dimensions)
- **Cost**: Free tier available with rate limits
- **Setup**: Requires `COHERE_API_KEY` environment variable

### Configuration

Set your preferred embedding provider in `.env`:

```bash
# Use free Hugging Face embeddings (default)
EMBEDDING_PROVIDER=huggingface

# Or use OpenAI (requires API key)
EMBEDDING_PROVIDER=openai
OPENAI_API_KEY=your-openai-api-key

# Or use Cohere (requires API key)
EMBEDDING_PROVIDER=cohere
COHERE_API_KEY=your-cohere-api-key
```

### MongoDB Atlas Vector Index

For semantic search to work, you need to create a vector search index in MongoDB Atlas:

1. Go to Atlas Search in your MongoDB Atlas cluster
2. Create a new search index with these settings:
   - Index Name: `vector_index`
   - Field: `embedding`
   - Type: `vector`
   - Dimensions: Match your provider (384 for Hugging Face, 1536 for OpenAI, 1024 for Cohere)
   - Similarity: `cosine`

**Note**: If you switch embedding providers, you'll need to:
1. Update the vector index dimensions in Atlas
2. Regenerate embeddings: `npm run embedding:generate`

## Scraper Integration

The scraper should send POST requests to `/api/admin/posts` with this payload structure:

```json
{
  "slug": "how-to-use-python-decorators",
  "title": "How to Use Python Decorators",
  "metaDescription": "A comprehensive guide to Python decorators...",
  "canonicalUrl": "https://original.source/article",
  "focusKeyword": "python decorators",
  "secondaryKeywords": ["python", "decorators", "tutorial"],
  "content": [
    {
      "type": "paragraph",
      "data": { "text": "Decorators are a powerful feature..." }
    },
    {
      "type": "code",
      "data": {
        "language": "python",
        "code": "def my_decorator(func):\\n    def wrapper():\\n..."
      }
    }
  ],
  "tags": ["python", "advanced", "tutorial"],
  "categories": ["Programming"],
  "author": {
    "name": "John Doe",
    "bioSnippet": "Python developer and educator"
  },
  "publishedAt": "2023-10-27T00:00:00.000Z",
  "status": "published"
}
```

## Content Block Types

Supported content block types:
- `paragraph` - Regular text content
- `headingH1`, `headingH2`, `headingH3` - Headings
- `code` - Code blocks with syntax highlighting
- `image` - Images with alt text and captions
- `quiz` - Interactive quizzes
- `newsItem` - News-style content
- `video` - Video embeds
- `table` - Data tables

## Course & Learning Path Features

### Post Types

Atom supports multiple post types for flexible content organization:

- **`standalone`** - Individual blog posts (default)
- **`course_overview`** - Course landing pages with metadata
- **`course_topic`** - Individual lessons within a course
- **`course_module`** - Module groupings within courses

### Course Structure

Each course can contain:

- **Course Overview**: Main course page with description, duration, and learning objectives
- **Modules**: Logical groupings of related topics (Module 1, Module 2, etc.)
- **Topics**: Individual lessons within modules, ordered sequentially
- **Navigation**: Automatic previous/next topic linking
- **Assessments**: Built-in quizzes and knowledge checks
- **Prerequisites**: Required knowledge for each topic
- **Progress Tracking**: Estimated read times and difficulty levels

### Example Course Post Structure

```json
{
  "slug": "js-functions-basics",
  "title": "JavaScript Functions - The Building Blocks",
  "postType": "course_topic",
  "courseId": "js-fundamentals-2024",
  "topicOrder": 3,
  "moduleNumber": 1,
  "moduleTitle": "JavaScript Basics",
  "estimatedReadTime": 20,
  "difficulty": "easy",
  "prerequisites": ["Variables and Data Types"],
  "learningObjectives": [
    "Understand function declaration and invocation",
    "Learn about function parameters and return values"
  ],
  "navigation": {
    "previousTopicSlug": "js-variables-data-types",
    "nextTopicSlug": "js-objects-arrays"
  },
  "assessments": [
    {
      "questionText": "How do you declare a function in JavaScript?",
      "options": ["function myFunc()", "def myFunc()", "func myFunc()", "create myFunc()"],
      "correctAnswer": 0,
      "explanation": "Functions in JavaScript are declared using the 'function' keyword."
    }
  ]
}
```

### Course Management Commands

```bash
# Run course migration to add support to existing installation
npm run migration:course

# This creates example course content and adds necessary indexes
```

## License

Private - PROVIZ Project