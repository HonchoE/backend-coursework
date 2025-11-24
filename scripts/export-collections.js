const { MongoClient } = require('mongodb');
require('dotenv').config();

async function exportCollections() {
  const client = new MongoClient(process.env.MONGODB_URI);
  
  try {
    await client.connect();
    const db = client.db();
    
    // Export lessons collection
    const lessons = await db.collection('lessons').find({}).toArray();
    const fs = require('fs');
    fs.writeFileSync('lessons-export.json', JSON.stringify(lessons, null, 2));
    console.log(`✓ Exported ${lessons.length} lessons to lessons-export.json`);
    
    // Export orders collection
    const orders = await db.collection('orders').find({}).toArray();
    fs.writeFileSync('orders-export.json', JSON.stringify(orders, null, 2));
    console.log(`✓ Exported ${orders.length} orders to orders-export.json`);
    
  } catch (error) {
    console.error('Error exporting collections:', error);
  } finally {
    await client.close();
  }
}

exportCollections();
