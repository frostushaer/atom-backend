const { MongoClient } = require('mongodb');
require('dotenv').config();

async function migrateToCourseSupport() {
  console.log('🔄 Starting course support migration...\n');

  const client = new MongoClient(process.env.MONGODB_URI);

  try {
    await client.connect();
    console.log('📡 Connected to MongoDB');

    const db = client.db();
    const postsCollection = db.collection('posts');

    // Update all existing posts to have postType: 'standalone' if not set
    console.log('📝 Updating existing posts to standalone type...');
    
    const updateResult = await postsCollection.updateMany(
      { postType: { $exists: false } },
      { 
        $set: { 
          postType: 'standalone' 
        } 
      }
    );

    console.log(`✅ Updated ${updateResult.modifiedCount} posts to standalone type`);

    // Create example course overview
    console.log('\n📚 Creating example course overview...');
    
    const exampleCourse = {
      slug: 'javascript-fundamentals-course',
      title: 'JavaScript Fundamentals - Complete Course',
      metaDescription: 'Master JavaScript fundamentals with this comprehensive course covering variables, functions, objects, and more.',
      postType: 'course_overview',
      courseId: 'js-fundamentals-2024',
      courseTitle: 'JavaScript Fundamentals',
      courseDescription: 'A comprehensive introduction to JavaScript programming language covering all the fundamental concepts you need to start your coding journey.',
      courseLevel: 'beginner',
      courseMetadata: {
        totalLessons: 15,
        estimatedDuration: '6 weeks',
        completionCriteria: 'Complete all topics and pass the final assessment'
      },
      status: 'published',
      author: { name: 'Course Creator' },
      content: [
        {
          type: 'paragraph',
          data: { text: 'Welcome to JavaScript Fundamentals! This course will take you from zero to hero in JavaScript programming.' }
        },
        {
          type: 'headingH2',
          data: { text: 'What You Will Learn' }
        },
        {
          type: 'paragraph',
          data: { text: 'By the end of this course, you will have a solid understanding of JavaScript basics and be ready to tackle more advanced topics.' }
        }
      ],
      tags: ['javascript', 'programming', 'course', 'fundamentals'],
      categories: ['Programming', 'Courses'],
      publishedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Check if course overview already exists
    const existingCourse = await postsCollection.findOne({ slug: 'javascript-fundamentals-course' });
    if (!existingCourse) {
      await postsCollection.insertOne(exampleCourse);
      console.log('✅ Created example course overview');
    } else {
      console.log('ℹ️  Example course overview already exists, skipping...');
    }

    // Create example course topics
    console.log('\n📖 Creating example course topics...');
    
    const exampleTopics = [
      {
        slug: 'js-fundamentals-variables-and-data-types',
        title: 'Variables and Data Types',
        metaDescription: 'Learn about JavaScript variables, data types, and how to declare and use them effectively.',
        postType: 'course_topic',
        courseId: 'js-fundamentals-2024',
        courseTitle: 'JavaScript Fundamentals',
        topicOrder: 1,
        moduleNumber: 1,
        moduleTitle: 'JavaScript Basics',
        estimatedReadTime: 15,
        difficulty: 'easy',
        prerequisites: ['Basic computer knowledge'],
        learningObjectives: [
          'Understand what variables are and how to declare them',
          'Learn about different data types in JavaScript',
          'Practice variable naming conventions'
        ],
        status: 'published',
        author: { name: 'Course Creator' },
        content: [
          {
            type: 'paragraph',
            data: { text: 'Variables are containers for storing data values. In JavaScript, you can create variables using var, let, or const keywords.' }
          },
          {
            type: 'headingH2',
            data: { text: 'Data Types in JavaScript' }
          },
          {
            type: 'paragraph',
            data: { text: 'JavaScript has several primitive data types: string, number, boolean, undefined, null, symbol, and bigint.' }
          }
        ],
        tags: ['javascript', 'variables', 'data-types', 'basics'],
        categories: ['Programming'],
        publishedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        slug: 'js-fundamentals-functions-basics',
        title: 'Functions - The Building Blocks',
        metaDescription: 'Master JavaScript functions, how to declare them, call them, and use them to organize your code.',
        postType: 'course_topic',
        courseId: 'js-fundamentals-2024',
        courseTitle: 'JavaScript Fundamentals',
        topicOrder: 2,
        moduleNumber: 1,
        moduleTitle: 'JavaScript Basics',
        estimatedReadTime: 20,
        difficulty: 'easy',
        prerequisites: ['Variables and Data Types'],
        learningObjectives: [
          'Understand what functions are and why they are useful',
          'Learn how to declare and call functions',
          'Practice writing reusable code with functions'
        ],
        status: 'published',
        author: { name: 'Course Creator' },
        content: [
          {
            type: 'paragraph',
            data: { text: 'Functions are reusable blocks of code that perform specific tasks. They are fundamental to writing clean, organized JavaScript.' }
          },
          {
            type: 'headingH2',
            data: { text: 'Function Declaration' }
          },
          {
            type: 'code',
            data: {
              code: 'function greetUser(name) {\n  return "Hello, " + name + "!";\n}\n\nconst greeting = greetUser("Alice");\nconsole.log(greeting); // "Hello, Alice!"'
            }
          }
        ],
        tags: ['javascript', 'functions', 'basics'],
        categories: ['Programming'],
        publishedAt: new Date(),
        navigation: {
          previousTopicSlug: 'js-fundamentals-variables-and-data-types',
          previousTopicTitle: 'Variables and Data Types'
        },
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    let topicsCreated = 0;
    for (const topic of exampleTopics) {
      const existingTopic = await postsCollection.findOne({ slug: topic.slug });
      if (!existingTopic) {
        await postsCollection.insertOne(topic);
        topicsCreated++;
      }
    }

    console.log(`✅ Created ${topicsCreated} new example course topics (${exampleTopics.length - topicsCreated} already existed)`);

    // Update navigation for the first topic
    await postsCollection.updateOne(
      { slug: 'js-fundamentals-variables-and-data-types' },
      {
        $set: {
          navigation: {
            nextTopicSlug: 'js-fundamentals-functions-basics',
            nextTopicTitle: 'Functions - The Building Blocks'
          }
        }
      }
    );

    console.log('✅ Updated topic navigation');

    // Create course-specific indexes
    console.log('\n🔍 Creating course-specific indexes...');
    
    await postsCollection.createIndex({ postType: 1, courseId: 1 });
    await postsCollection.createIndex({ courseId: 1, topicOrder: 1 });
    await postsCollection.createIndex({ postType: 1, courseLevel: 1 });
    await postsCollection.createIndex({ courseId: 1, moduleNumber: 1, topicOrder: 1 });

    console.log('✅ Course indexes created');

    console.log('\n🎉 Course support migration completed successfully!');
    console.log('\n📊 Migration Summary:');
    console.log(`   • Updated ${updateResult.modifiedCount} existing posts to standalone type`);
    console.log(`   • Created 1 example course overview`);
    console.log(`   • Created ${topicsCreated} example course topics`);
    console.log(`   • Added 4 new database indexes for course functionality`);
    
    console.log('\n🔗 Example Course Available:');
    console.log('   • Course Overview: /api/posts/javascript-fundamentals-course');
    console.log('   • Course Structure: /api/courses/js-fundamentals-2024/structure');
    console.log('   • Topic 1: /api/posts/js-fundamentals-variables-and-data-types');
    console.log('   • Topic 2: /api/posts/js-fundamentals-functions-basics');

  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  } finally {
    await client.close();
    console.log('\n📡 Disconnected from MongoDB');
  }
}

// Run migration if called directly
if (require.main === module) {
  migrateToCourseSupport().then(() => {
    console.log('\n✅ Migration script completed');
    process.exit(0);
  }).catch(error => {
    console.error('❌ Migration script failed:', error);
    process.exit(1);
  });
}

module.exports = { migrateToCourseSupport };