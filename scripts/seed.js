const { MongoClient } = require('mongodb');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// MongoDB Connection String
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/<dbname>?retryWrites=true&w=majority';
const DB_NAME = 'afterschool';

async function seedDatabase() {
    let client;
    
    try {
        console.log('Connecting to MongoDB...');
        client = new MongoClient(MONGODB_URI);
        await client.connect();
        console.log('✓ Connected to MongoDB');
        
        const db = client.db(DB_NAME);
        const lessonsCollection = db.collection('lessons');
        
        // Read lessons data from JSON file
        console.log('\nReading lessons.json...');
        const lessonsData = JSON.parse(
            fs.readFileSync(path.join(__dirname, 'lessons.json'), 'utf8')
        );
        console.log(`✓ Found ${lessonsData.length} lessons to seed`);
        
        // Clear existing lessons (optional - comment out if you want to keep existing data)
        console.log('\nClearing existing lessons...');
        const deleteResult = await lessonsCollection.deleteMany({});
        console.log(`✓ Deleted ${deleteResult.deletedCount} existing lessons`);
        
        // Insert new lessons
        console.log('\nInserting new lessons...');
        const result = await lessonsCollection.insertMany(lessonsData);
        console.log(`✓ Successfully inserted ${result.insertedCount} lessons`);
        
        // Create text index for search functionality
        console.log('\nCreating search indexes...');
        await lessonsCollection.createIndex({
            subject: 'text',
            location: 'text',
            description: 'text'
        });
        console.log('✓ Search indexes created');
        
        // Display seeded lessons
        console.log('\n=== Seeded Lessons ===');
        const lessons = await lessonsCollection.find({}).toArray();
        lessons.forEach((lesson, index) => {
            console.log(`${index + 1}. ${lesson.subject} - ${lesson.location} (£${lesson.price})`);
        });
        
        console.log('\n✓ Database seeding completed successfully!');
        
    } catch (error) {
        console.error('❌ Error seeding database:', error);
        process.exit(1);
    } finally {
        if (client) {
            await client.close();
            console.log('\n✓ Database connection closed');
        }
    }
}

// Run the seed function
seedDatabase();
