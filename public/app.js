const form = document.getElementById('product-form');
const errorBox = document.getElementById('error-box');
const productsBody = document.getElementById('products-body');
const categoryFilter = document.getElementById('category-filter');

function showError(message) {
  errorBox.textContent = message;
  errorBox.hidden = false;
}

function clearError() {
  errorBox.textContent = '';
  errorBox.hidden = true;
}

function renderProducts(products) {
  productsBody.innerHTML = '';

  if (products.length === 0) {
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = 6;
    cell.textContent = 'No products found';
    row.appendChild(cell);
    productsBody.appendChild(row);
    return;
  }

  for (const product of products) {
    const row = document.createElement('tr');
    const cells = [
      product.name,
      product.brand,
      product.category,
      `$${product.price}`,
      String(product.stock),
      product.isAvailable ? 'In stock' : 'Out of stock',
    ];

    for (const value of cells) {
      const td = document.createElement('td');
      td.textContent = value;
      row.appendChild(td);
    }

    productsBody.appendChild(row);
  }
}

async function loadProducts(category = '') {
  const url = category
    ? `/api/products?category=${encodeURIComponent(category)}`
    : '/api/products';

  const res = await fetch(url);
  const data = await res.json();
  renderProducts(data);
}

categoryFilter.addEventListener('change', () => {
  loadProducts(categoryFilter.value);
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearError();

  const payload = {
    name: document.getElementById('name').value,
    brand: document.getElementById('brand').value,
    price: Number(document.getElementById('price').value),
    stock: Number(document.getElementById('stock').value),
    category: document.getElementById('category').value,
    isAvailable: document.getElementById('isAvailable').checked,
  };

  const res = await fetch('/api/products', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await res.json();

  if (!res.ok) {
    showError(data.error || 'Failed to add product');
    return;
  }

  form.reset();
  await loadProducts(categoryFilter.value);
});

loadProducts();