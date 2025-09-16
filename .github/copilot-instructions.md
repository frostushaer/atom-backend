# Copilot Instructions for Atom (PROVIZ)

## Project Overview
Atom is an AI-optimized blog backend under the PROVIZ umbrella, designed for semantic search and SEO optimization. The system focuses on content management with vector embeddings, traditional search indexes, and comprehensive SEO tooling.

## Architecture & Key Components

### Tech Stack
- **Primary Language**: TypeScript/Node.js
- **Framework**: NestJS with Express
- **Database**: MongoDB with vector search capabilities
- **AI Integration**: OpenAI embeddings (1536 dimensions)
- **Build System**: NestJS CLI

### Directory Structure
```
/src
  /modules
    /posts         # Main content management
    /search        # AI semantic search & analytics
    /seo           # SEO audit and optimization
    /taxonomy      # Tags, categories, content organization
    /redirects     # URL redirect management
  /schemas         # MongoDB schemas with vector indexes
  /dto             # Data transfer objects
  /guards          # Authentication & API key validation
/config            # Environment and database configuration
/scripts           # Database indexing and migration scripts
```

## Development Workflows

### Getting Started
```bash
npm install
npm run start:dev  # Development with hot reload
npm run build      # Production build
```

### Database Setup
```bash
# Create MongoDB indexes for optimal performance
npm run db:index   # Creates text, vector, and compound indexes
npm run db:seed    # Seed with sample data (optional)
```

### Key Commands
- `npm run lint` - ESLint with NestJS rules
- `npm run test:e2e` - End-to-end API tests
- `npm run migration:run` - Apply database migrations
- `npm run embedding:generate` - Regenerate vector embeddings for existing posts

## Coding Conventions

### Database Schema Patterns
- **Collections**: `posts`, `search_analytics`, `redirects`, `taxonomy`, `seo_audit`
- **Slugs**: Always unique, indexed, used as natural keys (e.g., `/api/posts/:slug`)
- **Vector Embeddings**: 1536-dimension arrays stored in `posts.embedding` field
- **Content Blocks**: Flexible array structure with `type` and `data` fields supporting various content types

### API Patterns
- **Admin Endpoints**: Secured with API key authentication (`Authorization: Bearer`)
- **Scraper Integration**: Single endpoint `POST /api/admin/posts` handles create/update via upsert
- **Search**: Hybrid approach using both traditional MongoDB text search and vector similarity
- **SEO**: Automatic audit triggers on post changes, stored in separate collection

### Error Handling
- API returns standard HTTP codes with descriptive error messages
- Vector embedding failures should gracefully degrade to traditional search
- Rate limiting implemented for scraper endpoints

## Integration Points

### External Dependencies
- **OpenAI API**: Generates 1536-dimension embeddings for semantic search
- **Scraper Service**: Independent service that posts content via `/api/admin/posts`
- **MongoDB Vector Search**: Atlas Search required for similarity queries

### Database Indexes (Critical for Performance)
```javascript
// Posts collection
{ slug: 1 } // unique
{ title: "text", metaDescription: "text" } // full-text search
{ tags: 1, categories: 1 } // taxonomy filtering
{ publishedAt: -1 } // chronological queries
{ "embedding": "vector" } // semantic search

// Search analytics
{ query: 1, timestamp: 1 } // query performance tracking
```

### Cross-Component Communication
- **Posts ↔ Taxonomy**: Auto-update tag/category counts on post changes
- **Posts ↔ SEO Audit**: Async SEO analysis triggered on content updates
- **Search ↔ Analytics**: Query patterns and zero-result tracking
- **Redirects**: Auto-created when post slugs change

## Debugging & Troubleshooting

### Common Issues
- **Vector Search Not Working**: Ensure MongoDB Atlas Search index is configured with 1536 dimensions
- **Slow Queries**: Check if compound indexes exist for common filter combinations
- **Embedding Generation Failures**: Implement fallback to traditional search when OpenAI API is unavailable
- **Slug Conflicts**: Upsert operations depend on unique slug constraints

### Development Tools
- MongoDB Compass for index analysis and query performance
- NestJS CLI for generating modules, services, and DTOs
- Use `@nestjs/mongoose` decorators for schema validation

## Project-Specific Notes

### Business Logic
- **Content Blocks**: Support multiple content types (`paragraph`, `headingH1-H3`, `code`, `image`, `quiz`, `newsItem`, `video`, `table`)
- **SEO Optimization**: Focus keyword targeting, meta descriptions, canonical URLs, and schema markup
- **Search Strategy**: Hybrid semantic + traditional search with query analytics tracking
- **Content Freshness**: Automatic scoring based on update frequency and engagement metrics

### Performance Considerations
- **Vector Embeddings**: Generated server-side during post creation/updates, not stored in real-time
- **Search Analytics**: Batch process search query logs to avoid blocking user requests
- **Index Strategy**: Compound indexes for common query patterns (tags + publishedAt, categories + status)
- **Rate Limiting**: Protect scraper endpoints from excessive API calls

### Security Considerations
- **API Key Authentication**: Bearer token required for all `/api/admin/*` endpoints
- **Input Validation**: Strict DTO validation for post content structure
- **Slug Sanitization**: Ensure URL-safe slugs to prevent injection attacks
- **Content Filtering**: Validate content blocks to prevent XSS in structured data

---

*This file should be updated as the project evolves to reflect actual patterns and conventions discovered in the codebase.*