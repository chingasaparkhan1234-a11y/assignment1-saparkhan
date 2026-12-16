import http from 'node:http';
import { routeRequest } from './router.js';
import { sendJson } from './utils.js';

const PORT = Number(process.env.PORT) || 3000;

const server = http.createServer(async (req, res) => {
  const startTime = process.hrtime.bigint();
  const timestamp = new Date().toISOString();

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - startTime) / 1_000_000;
    console.log(
      `[${timestamp}] ${req.method} ${req.url} ${res.statusCode} ${durationMs.toFixed(0)}ms`
    );
  });

  try {
    await routeRequest(req, res);
  } catch (err) {
    console.error('Unhandled server error:', err);
    if (!res.headersSent) {
      sendJson(res, 500, {
        error: { status: 500, message: 'Internal Server Error' },
      });
    }
  }
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});