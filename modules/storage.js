import { readFile, writeFile, mkdir} from 'node:fs/promises';
import path from 'node:path';

const DATA_FILE = path.resolve('data', 'products.json');

export async function getAll() {
    try {
        const raw = await readFile(DATA_FILE, 'utf-8');
        return JSON.parse(raw);
    } catch (err) {
        if (err.code === "ENOENT") {
            await mkdir(path.dirname(DATA_FILE), { recursive: true });
            await writeFile(DATA_FILE, '[]', 'utf-8');
            return [];
        }
        throw err;
    }
}

export async function getById(id) {
    const items = await getAll();
    return items.find((item) => item.id === id) || null;
}

export async function create(newItem) {
    const items = await getAll();
    items.push(newItem);
    await writeFile(DATA_FILE, JSON.stringify(items, null, 2), 'utf-8');
    return newItem;
} 