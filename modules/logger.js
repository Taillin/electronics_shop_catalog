import { appendFile, mkdir} from 'node:fs/promises';
import path from 'node:path';

const LOG_FILE = path.resolve('logs', 'requests.log')

export function logRequests(req, res) {
    const start = Date.now();

    res.on('finish', async () => {
        const duration = Date.now() - start;
        const timestamp = new Date().toISOString();
        const line = `[${timestamp}] ${req.method} ${req.url} ${res.statusCode} ${duration}ms`;

        console.log(line);

        try {
            await mkdir(path.dirname(LOG_FILE), { recursive: true })
            await appendFile(LOG_FILE, line + '\n', 'utf-8');
        } catch (err) {
            console.error('Logger error:', err);
        }
    });
} 