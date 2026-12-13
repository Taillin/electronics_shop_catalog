import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto'; 
import {getAll, getById, create } from './storage.js';

function sendJson(res, status, data, extraHeaders = {}) {
    res.writeHead(status, { 
        'Content-Type': 'application/json; charset=utf-8',
        ...extraHeaders,
    });
    res.end(JSON.stringify(data));
}

async function serveStatic(res, fileName, contentType) {
    const filePath = path.resolve('public', fileName);
    const content = await readFile(filePath, 'utf-8');
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content);
}

async function readJsonBody(req) {
    let rawBody = '';
    for await (const chunk of req) {
        rawBody += chunk;
    }

    if(!rawBody.trim()) {
        throw new SyntaxError('Error request body');
    }

    return JSON.parse(rawBody);
}

function validateProduct(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        return 'Request body must be a JSON object'
    }
    if (typeof data.name !== 'string' || !data.name.trim()) {
        return 'Field "name" is required and must be a non-empty string';
    }
    if (typeof data.brand !== 'string' || !data.brand.trim()) {
        return 'Field "brand" is required and must be a non-empty string';
    }
    if (typeof data.category !== 'string' || !data.category.trim()) {
        return 'Field "category" is required and must be a non-empty string';
    }
    if (typeof data.price !== 'number' || Number.isNaN(data.price) || data.price <= 0) {
        return 'Field "price" is required and must be a positive number';
    }
    if (typeof data.stock !== 'number' || !Number.isInteger(data.stock) || data.stock < 0) {
        return 'Field "stock" is required and must be a non-negative integer';
    }
    if (data.isAvailable !== undefined && typeof data.isAvailable !== 'boolean') {
        return 'Field "isAvailable" must be a boolean';
    }
    return null;
}

export async function handleRequest(req, res) {
    const url = new URL(req.url, 'http://localhost');
    const pathname = url.pathname;
    const method = req.method;

    if (method === 'GET' && pathname === '/') {
        return serveStatic(res, 'index.html', 'text/html; charset=utf-8');
    }
    if (method === 'GET' && pathname === '/style.css') {
        return serveStatic(res, 'style.css', 'text/css; charset=utf-8');
    }
    if (method === 'GET' && pathname === '/app.js') {
        return serveStatic(res, 'app.js', 'application/javascript; charset=utf-8');
    }

    if (pathname === '/api/products') {
        if (method === 'GET') {
            const category = url.searchParams.get('category');
            const products = await getAll();

            if (category) {
               const filtered = products.filter(
                (p) => p.category.toLowerCase() === category.toLowerCase()
               );
               return sendJson(res, 200, filtered);
            }

            return sendJson(res, 200, products);
        }

        if (method === 'POST') {
            let body;
            try {
                body = await readJsonBody(req);
            } catch {
                return sendJson(res, 400, { error: 'Invalid JSON in request body' })
            }

            const validationError = validateProduct(body);
            if(validationError) {
                return sendJson(res, 400, { error: validationError });
            }

            const newProduct = {
                id: randomUUID(),
                name: body.name.trim(),
                brand: body.brand.trim(),
                price: body.price,
                stock: body.stock,
                category: body.category.trim(),
                isAvailable: typeof body.isAvailable === 'boolean' ? body.isAvailable : body.stock > 0,
            };

            const saved = await create(newProduct);
            return sendJson(res, 201, saved);
        }

        return sendJson(res, 405, { error: 'Method Not Allowed' }, { Allow: 'GET, POST' });
    }

    if (pathname.startsWith('/api/products/')) {
        const id = pathname.slice('/api/products/'.length);

        if (id && !id.includes('/')) {
            if (method === 'GET') {
                const product = await getById(id);
                if(!product) {
                    return sendJson(res, 404, { error: `Product with id ${id} not found`});
                }
                return sendJson(res, 200, product)
            }

            return sendJson(res, 405, { error: 'Method not Allowed'}, { Allow: 'GET' });
        }
    }
    if (pathname.startsWith('/api')) {
        return sendJson(res, 404, { error: 'Method not found'})
    }

    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end('<h1>404 - Page not Found</h1>');
}