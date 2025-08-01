const express = require('express');
const cors = require('cors');

const mockApp = express();
const PORT = process.env.MOCK_PORT || 5001;

// Enable CORS
mockApp.use(cors());
mockApp.use(express.json());

// Mock data
const mockUsers = [
  { id: 1, name: "John Doe", email: "john@example.com", username: "johndoe" },
  { id: 2, name: "Jane Smith", email: "jane@example.com", username: "janesmith" },
  { id: 3, name: "Bob Johnson", email: "bob@example.com", username: "bobjohnson" }
];

const mockPosts = [
  { id: 1, title: "First Post", body: "This is the first post", userId: 1 },
  { id: 2, title: "Second Post", body: "This is the second post", userId: 2 },
  { id: 3, title: "Third Post", body: "This is the third post", userId: 1 }
];

const mockComments = [
  { id: 1, postId: 1, name: "Comment 1", email: "comment1@example.com", body: "Great post!" },
  { id: 2, postId: 1, name: "Comment 2", email: "comment2@example.com", body: "Interesting content" },
  { id: 3, postId: 2, name: "Comment 3", email: "comment3@example.com", body: "Well written" }
];

const mockTodos = [
  { id: 1, title: "Learn API Testing", completed: false, userId: 1 },
  { id: 2, title: "Write Documentation", completed: true, userId: 2 },
  { id: 3, title: "Deploy Application", completed: false, userId: 1 }
];

// Users endpoints
mockApp.get('/users', (req, res) => {
  res.json(mockUsers);
});

mockApp.get('/users/:id', (req, res) => {
  const user = mockUsers.find(u => u.id === parseInt(req.params.id));
  if (user) {
    res.json(user);
  } else {
    res.status(404).json({ error: 'User not found' });
  }
});

mockApp.post('/users', (req, res) => {
  const newUser = { id: mockUsers.length + 1, ...req.body };
  mockUsers.push(newUser);
  res.status(201).json(newUser);
});

// Posts endpoints
mockApp.get('/posts', (req, res) => {
  res.json(mockPosts);
});

mockApp.get('/posts/:id', (req, res) => {
  const post = mockPosts.find(p => p.id === parseInt(req.params.id));
  if (post) {
    res.json(post);
  } else {
    res.status(404).json({ error: 'Post not found' });
  }
});

mockApp.post('/posts', (req, res) => {
  const newPost = { id: mockPosts.length + 1, ...req.body };
  mockPosts.push(newPost);
  res.status(201).json(newPost);
});

// Comments endpoints
mockApp.get('/comments', (req, res) => {
  res.json(mockComments);
});

mockApp.get('/comments/:id', (req, res) => {
  const comment = mockComments.find(c => c.id === parseInt(req.params.id));
  if (comment) {
    res.json(comment);
  } else {
    res.status(404).json({ error: 'Comment not found' });
  }
});

mockApp.post('/comments', (req, res) => {
  const newComment = { id: mockComments.length + 1, ...req.body };
  mockComments.push(newComment);
  res.status(201).json(newComment);
});

// Todos endpoints
mockApp.get('/todos', (req, res) => {
  res.json(mockTodos);
});

mockApp.get('/todos/:id', (req, res) => {
  const todo = mockTodos.find(t => t.id === parseInt(req.params.id));
  if (todo) {
    res.json(todo);
  } else {
    res.status(404).json({ error: 'Todo not found' });
  }
});

mockApp.post('/todos', (req, res) => {
  const newTodo = { id: mockTodos.length + 1, ...req.body };
  mockTodos.push(newTodo);
  res.status(201).json(newTodo);
});

// Health check
mockApp.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Mock server is running' });
});

// Start the mock server
function startMockServer() {
  return new Promise((resolve, reject) => {
    const server = mockApp.listen(PORT, () => {
      console.log(`🎭 Mock server running on http://localhost:${PORT}`);
      console.log('📋 Available mock endpoints:');
      console.log('  - GET  /users');
      console.log('  - GET  /users/:id');
      console.log('  - POST /users');
      console.log('  - GET  /posts');
      console.log('  - GET  /posts/:id');
      console.log('  - POST /posts');
      console.log('  - GET  /comments');
      console.log('  - GET  /comments/:id');
      console.log('  - POST /comments');
      console.log('  - GET  /todos');
      console.log('  - GET  /todos/:id');
      console.log('  - POST /todos');
      console.log('  - GET  /health');
      resolve(server);
    });

    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        console.log(`⚠️  Port ${PORT} is already in use. Mock server may already be running.`);
        resolve(null);
      } else {
        reject(error);
      }
    });
  });
}

module.exports = { startMockServer, mockApp }; 