# Electronics Shop Catalog

A simple backend web server and frontend catalog built with **pure Node.js** (using only built-in modules: `node:http`, `node:fs/promises`, `node:path`, `node:crypto`), without any external frameworks.

## Project Structure

```text
shop_catalog/
├── server.js           # HTTP server setup and global error handling
├── package.json        # Project config and npm scripts
├── README.md
├── modules/
│   ├── storage.js      # Async JSON file storage (getAll, getById, create)
│   ├── router.js       # Manual HTTP routing, body parsing, validation
│   └── logger.js       # Request logging to terminal and logs/requests.log
├── data/
│   └── products.json   # Product catalog data
├── public/
│   ├── index.html      # Frontend UI
│   ├── style.css       # Page styles
│   └── app.js          # Fetch API client logic
└── logs/
    └── requests.log    # Auto-generated request logs
```

## How to Run

1. Make sure **Node.js (LTS)** is installed (`node -v`).
2. Start the server:
   ```bash
   npm start
   ```
   Or run in watch mode during development:
   ```bash
   npm run dev
   ```
3. Open `http://localhost:3000` in your browser.

## API Endpoints

| Method | Path | Description | Status Codes |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Serves the frontend HTML page | `200` |
| `GET` | `/style.css`, `/app.js` | Serves static CSS/JS files | `200` |
| `GET` | `/api/products` | Returns all products | `200` |
| `GET` | `/api/products?category=<value>` | Filters products by category | `200` |
| `GET` | `/api/products/:id` | Returns a single product by ID | `200`, `404` |
| `POST` | `/api/products` | Validates and creates a new product | `201`, `400` |

### Error Handling & Logging
* Invalid JSON or failed field validation returns `400 Bad Request` with `{ "error": "..." }`.
* Unknown routes return `404 Not Found` (JSON for `/api/*`, HTML for other paths).
* Unsupported HTTP methods on known API routes return `405 Method Not Allowed` with an `Allow` header.
* Unexpected server errors return `500 Internal Server Error` without exposing stack traces.
* Every request is logged to the terminal and appended to `logs/requests.log`.
