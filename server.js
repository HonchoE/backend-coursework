require('dotenv').config();
const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');
const path = require('path');
const fs = require('fs');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const IMAGES_DIR = path.join(__dirname, 'images');

// MongoDB Connection String - Replace with your MongoDB Atlas connection string
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/<dbname>?retryWrites=true&w=majority';
const DB_NAME = 'afterschool';

app.set('trust proxy', 1);

// Middleware
app.use(cors());
app.use(express.json());

// Image serving with caching
app.use('/images', (req, res, next) => {
    res.setHeader('Cache-Control', 'public, max-age=86400'); // Cache for 24 hours
    next();
}, express.static(IMAGES_DIR));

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
        console.log('NOTE: Run "node seed.js" to populate the database with lessons');
    } catch (error) {
        console.error('MongoDB connection error:', error);
        process.exit(1);
    }
}

function resolveBaseUrl(req) {
    if (process.env.BASE_URL) {
        return process.env.BASE_URL.replace(/\/$/, '');
    }

    const protocol = req.protocol;
    const host = req.get('host');

    return `${protocol}://${host}`;
}

function getPlaceholderImage(subject) {
    const label = encodeURIComponent(subject || 'Lesson');
    return `https://via.placeholder.com/400x250.png?text=${label}`;
}

function buildImageUrl(req, lesson) {
    if (!lesson) {
        return getPlaceholderImage();
    }

    const imagePath = lesson.image;

    if (!imagePath) {
        return getPlaceholderImage(lesson.subject);
    }

    if (/^https?:\/\//i.test(imagePath)) {
        return imagePath;
    }

    const normalizedPath = imagePath.replace(/^\/+/, '');
    const diskPath = path.join(__dirname, normalizedPath);

    if (!fs.existsSync(diskPath)) {
        return getPlaceholderImage(lesson.subject);
    }

    const baseUrl = resolveBaseUrl(req);
    return `${baseUrl}/${normalizedPath.replace(/\\/g, '/')}`;
}

function formatLesson(lesson, req) {
    if (!lesson) {
        return lesson;
    }

    return {
        ...lesson,
        imageUrl: buildImageUrl(req, lesson)
    };
}

function formatLessons(lessons, req) {
    return lessons.map((lesson) => formatLesson(lesson, req));
}

// Routes

// Root route
app.get('/', (req, res) => {
    res.json({
        message: 'After School Classes API',
        version: '1.0.0',
        endpoints: {
            'GET /lessons': 'Get all lessons',
            'GET /lessons/search?q=query': 'Search lessons',
            'GET /lessons/:id': 'Get lesson by ID',
            'POST /lessons': 'Create new lesson',
            'PUT /lessons/:id': 'Update lesson',
            'DELETE /lessons/:id': 'Delete lesson',
            'POST /orders': 'Create new order',
            'GET /orders': 'Get all orders',
            'GET /images': 'List lesson images'
        }
    });
});

// GET all lessons
app.get('/lessons', async (req, res) => {
    try {
        const lessons = await db.collection('lessons').find({}).toArray();
        res.json(formatLessons(lessons, req));
    } catch (error) {
        console.error('Error fetching lessons:', error);
        res.status(500).json({ error: 'Failed to fetch lessons' });
    }
});

// GET lesson by ID
app.get('/lessons/:id', async (req, res) => {
    try {
        const lesson = await db.collection('lessons').findOne({ _id: new ObjectId(req.params.id) });
        if (!lesson) {
            return res.status(404).json({ error: 'Lesson not found' });
        }
        res.json(formatLesson(lesson, req));
    } catch (error) {
        console.error('Error fetching lesson:', error);
        res.status(500).json({ error: 'Failed to fetch lesson' });
    }
});

// Search lessons (full-text search)
app.get('/lessons/search', async (req, res) => {
    try {
        const searchQuery = (req.query.q || '').trim();

        if (!searchQuery) {
            return res.status(400).json({ error: 'Missing search query' });
        }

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
            
            return res.json(formatLessons(regexResults, req));
        }
        
        res.json(formatLessons(lessons, req));
    } catch (error) {
        console.error('Error searching lessons:', error);
        res.status(500).json({ error: 'Failed to search lessons' });
    }
});

// POST create new lesson
app.post('/lessons', async (req, res) => {
    try {
        const lesson = req.body;
        const result = await db.collection('lessons').insertOne(lesson);
        const insertedLesson = { ...lesson, _id: result.insertedId };
        res.status(201).json(formatLesson(insertedLesson, req));
    } catch (error) {
        console.error('Error creating lesson:', error);
        res.status(500).json({ error: 'Failed to create lesson' });
    }
});

// PUT update lesson
app.put('/lessons/:id', async (req, res) => {
    try {
        const { _id, imageUrl, ...updateData } = req.body;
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
app.delete('/lessons/:id', async (req, res) => {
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
app.post('/orders', async (req, res) => {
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
app.get('/orders', async (req, res) => {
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
