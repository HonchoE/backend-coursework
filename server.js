const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// MongoDB Connection String - Replace with your MongoDB Atlas connection string
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/<dbname>?retryWrites=true&w=majority';
const DB_NAME = 'afterschool';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Logger middleware
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
});

// MongoDB client
let db;

// Connect to MongoDB
async function connectDB() {
    try {
        const client = new MongoClient(MONGODB_URI);
        await client.connect();
        db = client.db(DB_NAME);
        console.log('Connected to MongoDB Atlas');
        
        // Initialize collections if they don't exist
        await initializeCollections();
    } catch (error) {
        console.error('MongoDB connection error:', error);
        process.exit(1);
    }
}

// Initialize collections with sample data
async function initializeCollections() {
    try {
        const lessonsCollection = db.collection('lessons');
        const count = await lessonsCollection.countDocuments();
        
        // Only insert sample data if collection is empty
        if (count === 0) {
            const sampleLessons = [
                { subject: 'Mathematics', location: 'London', price: 50, spaces: 5, icon: 'fas fa-calculator' },
                { subject: 'English', location: 'Manchester', price: 45, spaces: 5, icon: 'fas fa-book' },
                { subject: 'Science', location: 'Birmingham', price: 55, spaces: 5, icon: 'fas fa-flask' },
                { subject: 'Art', location: 'London', price: 40, spaces: 5, icon: 'fas fa-palette' },
                { subject: 'Music', location: 'Liverpool', price: 60, spaces: 5, icon: 'fas fa-music' },
                { subject: 'Sports', location: 'Leeds', price: 35, spaces: 5, icon: 'fas fa-futbol' },
                { subject: 'Drama', location: 'London', price: 50, spaces: 5, icon: 'fas fa-theater-masks' },
                { subject: 'Dance', location: 'Manchester', price: 45, spaces: 5, icon: 'fas fa-person-dancing' },
                { subject: 'Coding', location: 'Birmingham', price: 70, spaces: 5, icon: 'fas fa-code' },
                { subject: 'Chess', location: 'London', price: 30, spaces: 5, icon: 'fas fa-chess' },
                { subject: 'Photography', location: 'Bristol', price: 65, spaces: 5, icon: 'fas fa-camera' },
                { subject: 'Cooking', location: 'Leeds', price: 55, spaces: 5, icon: 'fas fa-utensils' }
            ];
            
            await lessonsCollection.insertMany(sampleLessons);
            console.log('Sample lessons inserted');
        }
        
        // Create text index for search functionality
        await lessonsCollection.createIndex({
            subject: 'text',
            location: 'text'
        });
        
    } catch (error) {
        console.error('Error initializing collections:', error);
    }
}

// Routes

// Root route
app.get('/', (req, res) => {
    res.json({
        message: 'After School Classes API',
        version: '1.0.0',
        endpoints: {
            'GET /api/lessons': 'Get all lessons',
            'GET /api/lessons/search?q=query': 'Search lessons',
            'GET /api/lessons/:id': 'Get lesson by ID',
            'POST /api/lessons': 'Create new lesson',
            'PUT /api/lessons/:id': 'Update lesson',
            'DELETE /api/lessons/:id': 'Delete lesson',
            'POST /api/orders': 'Create new order',
            'GET /api/orders': 'Get all orders'
        }
    });
});

// GET all lessons
app.get('/api/lessons', async (req, res) => {
    try {
        const lessons = await db.collection('lessons').find({}).toArray();
        res.json(lessons);
    } catch (error) {
        console.error('Error fetching lessons:', error);
        res.status(500).json({ error: 'Failed to fetch lessons' });
    }
});

// GET lesson by ID
app.get('/api/lessons/:id', async (req, res) => {
    try {
        const lesson = await db.collection('lessons').findOne({ _id: new ObjectId(req.params.id) });
        if (!lesson) {
            return res.status(404).json({ error: 'Lesson not found' });
        }
        res.json(lesson);
    } catch (error) {
        console.error('Error fetching lesson:', error);
        res.status(500).json({ error: 'Failed to fetch lesson' });
    }
});

// Search lessons (full-text search)
app.get('/api/lessons/search/:query', async (req, res) => {
    try {
        const searchQuery = req.params.query;
        
        // Use MongoDB text search
        const lessons = await db.collection('lessons').find({
            $text: { $search: searchQuery }
        }).toArray();
        
        // If no results with text search, try regex search on all fields
        if (lessons.length === 0) {
            const regex = new RegExp(searchQuery, 'i');
            const regexResults = await db.collection('lessons').find({
                $or: [
                    { subject: regex },
                    { location: regex }
                ]
            }).toArray();
            
            return res.json(regexResults);
        }
        
        res.json(lessons);
    } catch (error) {
        console.error('Error searching lessons:', error);
        res.status(500).json({ error: 'Failed to search lessons' });
    }
});

// POST create new lesson
app.post('/api/lessons', async (req, res) => {
    try {
        const lesson = req.body;
        const result = await db.collection('lessons').insertOne(lesson);
        res.status(201).json({ ...lesson, _id: result.insertedId });
    } catch (error) {
        console.error('Error creating lesson:', error);
        res.status(500).json({ error: 'Failed to create lesson' });
    }
});

// PUT update lesson
app.put('/api/lessons/:id', async (req, res) => {
    try {
        const { _id, ...updateData } = req.body;
        const result = await db.collection('lessons').updateOne(
            { _id: new ObjectId(req.params.id) },
            { $set: updateData }
        );
        
        if (result.matchedCount === 0) {
            return res.status(404).json({ error: 'Lesson not found' });
        }
        
        res.json({ message: 'Lesson updated successfully' });
    } catch (error) {
        console.error('Error updating lesson:', error);
        res.status(500).json({ error: 'Failed to update lesson' });
    }
});

// DELETE lesson
app.delete('/api/lessons/:id', async (req, res) => {
    try {
        const result = await db.collection('lessons').deleteOne({ _id: new ObjectId(req.params.id) });
        
        if (result.deletedCount === 0) {
            return res.status(404).json({ error: 'Lesson not found' });
        }
        
        res.json({ message: 'Lesson deleted successfully' });
    } catch (error) {
        console.error('Error deleting lesson:', error);
        res.status(500).json({ error: 'Failed to delete lesson' });
    }
});

// POST create new order
app.post('/api/orders', async (req, res) => {
    try {
        const order = {
            ...req.body,
            createdAt: new Date()
        };
        
        const result = await db.collection('orders').insertOne(order);
        res.status(201).json({ 
            message: 'Order created successfully',
            orderId: result.insertedId 
        });
    } catch (error) {
        console.error('Error creating order:', error);
        res.status(500).json({ error: 'Failed to create order' });
    }
});

// GET all orders
app.get('/api/orders', async (req, res) => {
    try {
        const orders = await db.collection('orders').find({}).toArray();
        res.json(orders);
    } catch (error) {
        console.error('Error fetching orders:', error);
        res.status(500).json({ error: 'Failed to fetch orders' });
    }
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).json({ error: 'Internal server error' });
});

// Start server
connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
        console.log(`API available at http://localhost:${PORT}/api/lessons`);
    });
});

module.exports = app;
