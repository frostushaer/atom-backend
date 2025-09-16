#!/usr/bin/env node

/**
 * Simple test script to verify Hugging Face embedding generation
 */

const { pipeline } = require('@xenova/transformers');

async function testEmbeddings() {
  console.log('🧪 Testing Hugging Face Embedding Generation...\n');

  try {
    console.log('📦 Loading Hugging Face model (all-MiniLM-L6-v2)...');
    const extractor = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
    
    const testTexts = [
      'This is a test about artificial intelligence and machine learning.',
      'How to use Python decorators in web development.',
      'MongoDB vector search capabilities for semantic similarity.'
    ];

    console.log('✅ Model loaded successfully!\n');

    for (let i = 0; i < testTexts.length; i++) {
      const text = testTexts[i];
      console.log(`� Testing text ${i + 1}: "${text.substring(0, 50)}..."`);
      
      const start = Date.now();
      const output = await extractor(text, { pooling: 'mean', normalize: true });
      const embedding = Array.from(output.data);
      const duration = Date.now() - start;
      
      console.log(`   ✅ Generated embedding: ${embedding.length} dimensions`);
      console.log(`   ⏱️  Processing time: ${duration}ms`);
      console.log(`   🔢 First 5 values: [${embedding.slice(0, 5).map(v => v.toFixed(4)).join(', ')}...]`);
      console.log(`   📈 Vector magnitude: ${Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0)).toFixed(4)}\n`);
    }

    console.log('🎉 All embedding tests completed successfully!');
    console.log('💡 Free Hugging Face embeddings are working correctly.');
    console.log('🚀 Your Atom blog backend can now generate embeddings without any API costs!');
    
  } catch (error) {
    console.error('❌ Error testing embeddings:', error.message);
    console.error('💡 Make sure @xenova/transformers is installed: npm install @xenova/transformers');
    process.exit(1);
  }
}

// Only run if called directly
if (require.main === module) {
  testEmbeddings().then(() => {
    console.log('\n✅ Test completed successfully');
    process.exit(0);
  }).catch(error => {
    console.error('❌ Test failed:', error);
    process.exit(1);
  });
}

module.exports = { testEmbeddings };