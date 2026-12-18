
const API_URL = 'http://localhost:5000/products';

// Retrieve all products
export const getProducts = async () => {
  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error('Unable to retrieve products');
  }

  const data = await response.json();

  // Supports either an array or { products: [...] }
  return Array.isArray(data) ? data : data.products;
};

// Retrieve an individual product
export const getProductById = async (id) => {
  const response = await fetch(`${API_URL}/${id}`);

  if (!response.ok) {
    throw new Error('Unable to retrieve product');
  }

  const data = await response.json();

  return data.product ?? data;
};
