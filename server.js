require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { MongoClient, ObjectId } = require('mongodb');

const app = express();
const client = new MongoClient(process.env.MONGODB_URI);
let db;

// Middleware

// logger middleware (first, so it runs for every request, including failed ones)
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    console.log(`${new Date().toISOString()} | ${req.method} ${req.originalUrl} | ${res.statusCode} | ${Date.now() - start}ms`);
  });
  next();
});

app.use(cors());
app.use(express.json());

// static file middleware for lesson images
app.use('/images', express.static(path.join(__dirname, 'images')));

// runs only if no image file matched above
app.use('/images', (req, res) => {
  res.status(404).json({ error: 'Image not found' });
});

// Routes

app.get('/', (req, res) => {
  res.send('After School Classes API is running');
});

// return all lessons
app.get('/lessons', async (req, res) => {
  try {
    const lessons = await db.collection('lesson').find({}).toArray();
    res.json(lessons);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch lessons' });
  }
});

// NEW: search lessons by topic, location, price or space (e.g. /search?q=hen)
app.get('/search', async (req, res) => {
  try {
    const query = (req.query.q || '').trim().toLowerCase();
    const lessons = await db.collection('lesson').find({}).toArray();

    // empty search returns every lesson
    if (query === '') {
      return res.json(lessons);
    }

    const results = lessons.filter(lesson =>
      lesson.topic.toLowerCase().includes(query) ||
      lesson.location.toLowerCase().includes(query) ||
      String(lesson.price).includes(query) ||
      String(lesson.space).includes(query)
    );
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: 'Failed to search lessons' });
  }
});

// save a new order
app.post('/orders', async (req, res) => {
  try {
    const { name, phone, items } = req.body;
    if (!name || !phone || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'name, phone and items are required' });
    }
    const order = { name, phone, items, createdAt: new Date() };
    const result = await db.collection('order').insertOne(order);
    res.status(201).json({ insertedId: result.insertedId });
  } catch (err) {
    res.status(500).json({ error: 'Failed to save order' });
  }
});

// update any attribute of a lesson
app.put('/lessons/:id', async (req, res) => {
  try {
    if (!ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid lesson id' });
    }
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }
    const result = await db.collection('lesson').updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: req.body }
    );
    if (result.matchedCount === 0) {
      return res.status(404).json({ error: 'Lesson not found' });
    }
    res.json({ message: 'Lesson updated' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update lesson' });
  }
});

// number of spaces already purchased for one lesson
app.get('/enrolment/:lessonid', async (req, res) => {
  try {
    const lessonId = req.params.lessonid;
    if (!ObjectId.isValid(lessonId)) {
      return res.status(400).json({ error: 'Invalid lesson id' });
    }
    const orders = await db.collection('order')
      .find({ 'items.lessonID': lessonId })
      .toArray();

    let enrolment = 0;
    orders.forEach(order => {
      order.items.forEach(item => {
        if (item.lessonID === lessonId) {
          enrolment += item.spaces;
        }
      });
    });
    res.json({ lessonID: lessonId, enrolment: enrolment });
  } catch (err) {
    res.status(500).json({ error: 'Failed to get enrolment' });
  }
});

// Error handling

// handles bad JSON bodies and unexpected errors
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON in request body' });
  }
  res.status(500).json({ error: 'Something went wrong' });
});

// Start the server

const PORT = process.env.PORT || 3000;

client.connect()
  .then(() => {
    db = client.db('after-school');
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch(err => console.error('MongoDB connection failed:', err));