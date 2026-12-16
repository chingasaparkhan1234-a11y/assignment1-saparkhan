import { sendJson } from './utils.js';
import {
  handleApiInfo,
  handleGetAllExpenses,
  handleGetExpenseById,
  handleCreateExpense,
  handleReplaceExpense,
  handleUpdateExpense,
  handleDeleteExpense,
} from './handlers.js';

function sendMethodNotAllowed(res, allowedMethods) {
  sendJson(
    res,
    405,
    { error: { status: 405, message: 'Method Not Allowed' } },
    { Allow: allowedMethods.join(', ') }
  );
}

export async function routeRequest(req, res) {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname.replace(/\/+$/, '') || '/';
  const method = req.method.toUpperCase();

  if (pathname === '/') {
    if (method === 'GET') {
      return await handleApiInfo(req, res);
    }
    return sendMethodNotAllowed(res, ['GET']);
  }

  if (pathname === '/api/expenses') {
    if (method === 'GET') {
      return await handleGetAllExpenses(req, res, url);
    }
    if (method === 'POST') {
      return await handleCreateExpense(req, res);
    }
    return sendMethodNotAllowed(res, ['GET', 'POST']);
  }

  const itemMatch = pathname.match(/^\/api\/expenses\/([^/]+)$/);
  if (itemMatch) {
    const id = decodeURIComponent(itemMatch[1]);

    if (method === 'GET') {
      return await handleGetExpenseById(req, res, id);
    }
    if (method === 'PUT') {
      return await handleReplaceExpense(req, res, id);
    }
    if (method === 'PATCH') {
      return await handleUpdateExpense(req, res, id);
    }
    if (method === 'DELETE') {
      return await handleDeleteExpense(req, res, id);
    }
    return sendMethodNotAllowed(res, ['GET', 'PUT', 'PATCH', 'DELETE']);
  }

  sendJson(res, 404, {
    error: { status: 404, message: 'Route not found' },
  });
}