const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

// In-memory dataset (3+ fields + 1 derived)
let todos = [
  {
    id: 1,
    task: 'Finish project proposal',
    priority: 'high',
    creation_date: '2026-11-28',
    deadline: '2026-11-29' // derived
  },
  {
    id: 2,
    task: 'Buy groceries',
    priority: 'medium',
    creation_date: '2026-11-29',
    deadline: '2026-12-02' // derived
  },
  {
    id: 3,
    task: 'Read a book',
    priority: 'low',
    creation_date: '2026-11-30',
    deadline: '2026-12-07' // derived
  }
];

let nextId = 4;

/**
 * Server Logic: compute the derived "deadline" field
 * from existing fields (creation_date + priority).
 * high   → +1 day
 * medium → +3 days
 * low    → +7 days
 */
function computeDeadline(creationDate, priority) {
  const date = new Date(creationDate);
  let daysToAdd = 3; // default medium

  if (priority === 'high') daysToAdd = 1;
  else if (priority === 'low') daysToAdd = 7;

  date.setDate(date.getDate() + daysToAdd);
  return date.toISOString().slice(0, 10); // YYYY-MM-DD
}

const PUBLIC_DIR = path.join(__dirname, 'public');
// Prefer React production build if present
const REACT_DIST = path.join(__dirname, 'client', 'dist');
const STATIC_DIR = fs.existsSync(path.join(REACT_DIST, 'index.html'))
  ? REACT_DIST
  : PUBLIC_DIR;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.js':   'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.svg':  'image/svg+xml'
};

function sendJSON(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*'
  });
  res.end(JSON.stringify(data));
}

function serveStatic(req, res, filePath) {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 Not Found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
  const pathname = parsedUrl.pathname;

  // ---------- API: GET all todos ----------
  if (req.method === 'GET' && pathname === '/api/todos') {
    return sendJSON(res, 200, todos);
  }

  // ---------- API: POST new todo ----------
  if (req.method === 'POST' && pathname === '/api/todos') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const incoming = JSON.parse(body);

        // Basic validation
        if (!incoming.task || !incoming.priority) {
          return sendJSON(res, 400, { error: 'task and priority are required' });
        }

        const creation_date = incoming.creation_date || new Date().toISOString().slice(0, 10);

        // === Derived field logic (required by assignment) ===
        const deadline = computeDeadline(creation_date, incoming.priority);

        const newTodo = {
          id: nextId++,
          task: incoming.task.trim(),
          priority: incoming.priority,
          creation_date,
          deadline          // <-- derived field added on the server
        };

        todos.push(newTodo);
        sendJSON(res, 201, newTodo);
      } catch (e) {
        sendJSON(res, 400, { error: 'Invalid JSON' });
      }
    });
    return;
  }

  // ---------- API: DELETE a todo ----------
  if (req.method === 'DELETE' && pathname.startsWith('/api/todos/')) {
    const id = parseInt(pathname.split('/').pop(), 10);
    const index = todos.findIndex(t => t.id === id);
    if (index === -1) {
      return sendJSON(res, 404, { error: 'Todo not found' });
    }
    const removed = todos.splice(index, 1)[0];
    return sendJSON(res, 200, removed);
  }

  // ---------- CORS preflight ----------
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end();
    return;
  }

  // ---------- Static files ----------
  // Serve React build (client/dist) when available, otherwise legacy public/
  let filePath = pathname === '/' ? '/index.html' : pathname;
  // SPA fallback: unknown paths without extension → index.html
  const hasExt = path.extname(filePath) !== '';
  if (!hasExt && pathname !== '/') {
    filePath = '/index.html';
  }
  filePath = path.join(STATIC_DIR, filePath);

  if (!filePath.startsWith(STATIC_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  serveStatic(req, res, filePath);
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Todo server running at http://localhost:${PORT}`);
  console.log(`Serving static from: ${STATIC_DIR}`);
  console.log('Open http://localhost:3000 in your browser');
});
