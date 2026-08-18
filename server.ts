import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

const DATA_DIR = path.join(process.cwd(), 'data');
const POSTS_FILE = path.join(DATA_DIR, 'posts.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// API Endpoint to fetch saved posts
app.get('/api/posts', (req, res) => {
  try {
    if (fs.existsSync(POSTS_FILE)) {
      const data = fs.readFileSync(POSTS_FILE, 'utf-8');
      const posts = JSON.parse(data);
      return res.json({ success: true, posts });
    }
    return res.json({ success: true, posts: null });
  } catch (error) {
    console.error('Error reading posts file:', error);
    return res.status(500).json({ success: false, error: 'Failed to read posts file' });
  }
});

// API Endpoint to save posts persistently
app.post('/api/posts', (req, res) => {
  try {
    const { posts } = req.body;
    if (!Array.isArray(posts) || posts.length === 0) {
      return res.status(400).json({ success: false, error: 'Invalid posts data' });
    }
    fs.writeFileSync(POSTS_FILE, JSON.stringify(posts, null, 2), 'utf-8');
    return res.json({ success: true, savedAt: new Date().toISOString() });
  } catch (error) {
    console.error('Error saving posts file:', error);
    return res.status(500).json({ success: false, error: 'Failed to save posts' });
  }
});

// API Endpoint to reset posts
app.post('/api/posts/reset', (req, res) => {
  try {
    if (fs.existsSync(POSTS_FILE)) {
      fs.unlinkSync(POSTS_FILE);
    }
    return res.json({ success: true });
  } catch (error) {
    console.error('Error resetting posts file:', error);
    return res.status(500).json({ success: false, error: 'Failed to reset posts' });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
