import crypto from 'node:crypto';
import { readAll, writeAll } from './storage.js';
import { sendJson, parseBody } from './utils.js';
import { validateExpense } from './validate.js';

function sendError(res, status, message, details = null) {
  const errorObj = { status, message };
  if (details) {
    errorObj.details = details;
  }
  sendJson(res, status, { error: errorObj });
}

export async function handleApiInfo(req, res) {
  sendJson(res, 200, {
    name: 'Saparkhan Damiruly Shyngyskhan',
    group: 'SE-2531',
    variant: 9,
    resource: 'Expenses',
    endpoints: [
      'GET /',
      'GET /api/expenses',
      'GET /api/expenses?category=<value>',
      'GET /api/expenses/:id',
      'POST /api/expenses',
      'PUT /api/expenses/:id',
      'PATCH /api/expenses/:id',
      'DELETE /api/expenses/:id',
    ],
  });
}

export async function handleGetAllExpenses(req, res, url) {
  const records = await readAll();
  const categoryFilter = url.searchParams.get('category');

  let result = records;
  if (categoryFilter !== null) {
    const normalizedFilter = categoryFilter.trim().toLowerCase();
    result = records.filter(
      (item) => item.category.toLowerCase() === normalizedFilter
    );
  }

  sendJson(res, 200, {
    count: result.length,
    data: result,
  });
}

export async function handleGetExpenseById(req, res, id) {
  const records = await readAll();
  const record = records.find((item) => item.id === id);

  if (!record) {
    return sendError(res, 404, 'Expense not found');
  }

  sendJson(res, 200, { data: record });
}

export async function handleCreateExpense(req, res) {
  let body;
  try {
    body = await parseBody(req);
  } catch (err) {
    return sendError(res, 400, err.message);
  }

  const { isValid, errors, data } = validateExpense(body, { partial: false });
  if (!isValid) {
    return sendError(res, 400, 'Validation failed', errors);
  }

  const now = new Date().toISOString();
  const newExpense = {
    id: crypto.randomUUID(),
    ...data,
    createdAt: now,
    updatedAt: now,
  };

  const records = await readAll();
  records.push(newExpense);
  await writeAll(records);

  sendJson(
    res,
    201,
    { data: newExpense },
    { Location: `/api/expenses/${newExpense.id}` }
  );
}

export async function handleReplaceExpense(req, res, id) {
  const records = await readAll();
  const index = records.findIndex((item) => item.id === id);

  if (index === -1) {
    return sendError(res, 404, 'Expense not found');
  }

  let body;
  try {
    body = await parseBody(req);
  } catch (err) {
    return sendError(res, 400, err.message);
  }

  const { isValid, errors, data } = validateExpense(body, { partial: false });
  if (!isValid) {
    return sendError(res, 400, 'Validation failed', errors);
  }

  const existing = records[index];
  const updatedExpense = {
    id: existing.id,
    ...data,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  };

  records[index] = updatedExpense;
  await writeAll(records);

  sendJson(res, 200, { data: updatedExpense });
}

export async function handleUpdateExpense(req, res, id) {
  const records = await readAll();
  const index = records.findIndex((item) => item.id === id);

  if (index === -1) {
    return sendError(res, 404, 'Expense not found');
  }

  let body;
  try {
    body = await parseBody(req);
  } catch (err) {
    return sendError(res, 400, err.message);
  }

  const { isValid, errors, data } = validateExpense(body, { partial: true });
  if (!isValid) {
    return sendError(res, 400, 'Validation failed', errors);
  }

  const existing = records[index];
  const updatedExpense = {
    ...existing,
    ...data,
    id: existing.id,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  };

  records[index] = updatedExpense;
  await writeAll(records);

  sendJson(res, 200, { data: updatedExpense });
}

export async function handleDeleteExpense(req, res, id) {
  const records = await readAll();
  const index = records.findIndex((item) => item.id === id);

  if (index === -1) {
    return sendError(res, 404, 'Expense not found');
  }

  records.splice(index, 1);
  await writeAll(records);

  res.writeHead(204);
  res.end();
}