
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getProducts } from '../services/productServices';
import './products.css';

function Products() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const categories = [
    'All', 'Bread', 'Pastries', 'Cakes', 'Cookies'
  ];

  useEffect(() => {
    getProducts()
      .then(data => {
        setProducts(data || []);
      })
      .catch(error => {
        setError(error.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === 'All' || product.category === category;

    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return <p>Loading bakery products...</p>;
  }

  if (error) {
    return <p>Something went wrong: {error}</p>;
  }

  return (
    <div className="products-page">
      <div className="profile-container">
          <Link to="/users/me" className="profile-button">Profile</Link>
       </div>
      <div className="basket-container">
          <Link to="/cart" className="basket-button">Basket</Link>
      </div>
      
      
      <header className="bakery-header">
        <h1>Our Little Bakery</h1>
        <p>Freshly baked with love, every single day.</p>
      </header>

      <section className="bakery-intro">
        <h2>Something delicious is waiting for you!</h2>
        <p>
          Discover our selection of freshly baked breads,
          pastries, cakes and sweet treats.
        </p>
      </section>

      <div className="product-controls">

        <input
          className="product-search"
          type="text"
          placeholder="Search our bakery..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <div className="category-filters">
          {categories.map(item => (
            <button
              key={item}
              className={category === item ? 'active' : ''}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

      </div>

      <div className="products-grid">

        {filteredProducts.length > 0 ? (
          filteredProducts.map(product => (
            <div className="product-card" key={product.id}>

              <img
                src={product.image}
                alt={product.name}
              />

              <div className="product-info">

                <span className="product-category">
                  {product.category}
                </span>

                <h2>{product.name}</h2>

                <p>{product.description}</p>

                <div className="product-bottom">

                  <strong>
                    £{Number(product.price).toFixed(2)}
                  </strong>

                  <Link
                    to={`/products/${product.id}`}
                    className="view-product-btn"
                  >
                    View product
                  </Link>

                </div>

              </div>
            </div>
          ))
        ) : (
          <p>No bakery products found. Try another search!</p>
        )}

      </div>
    </div>
  );
}

export default Products;
