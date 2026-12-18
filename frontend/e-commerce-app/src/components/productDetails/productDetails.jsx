
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getProductById } from '../services/productServices';
import './productDetails.css';
import { useCart } from '../../context/cartContext.jsx';


function ProductDetails() {
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { addToCart } = useCart();
  useEffect(() => {
    setLoading(true);
    setError('');
    setProduct(null);

    getProductById(id)
      .then(data => {
        setProduct(data);
      })
      .catch(error => {
        setError(error.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return <p>Loading product...</p>;
  }

  if (error || !product) {
    return (
      <div className="product-not-found">
        <h2>Product not found!</h2>
        <Link to="/products">Back to products</Link>
      </div>
    );
  }

  return (
        <div className="product-details-page">
          <div className="profile-container">
          <Link to="/users/me" className="profile-button">Profile</Link>
       </div>
           <div className="basket-container">
              <Link to="/cart" className="basket-button">Basket</Link>
            </div>
              <Link to="/products" className="back-link">
                 ← Back to products
              </Link>

      <div className="product-details-container">

        <div className="product-details-image">
          <img
            src={product.image}
            alt={product.name}
          />
        </div>

        <div className="product-details-info">

          <span className="product-category">
            {product.category}
          </span>

          <h1>{product.name}</h1>

          <p>{product.description}</p>

          <h2>
            £{Number(product.price).toFixed(2)}
          </h2>
          <p>
            <strong>Ingredients:</strong> {product.ingredients}
          </p>
          <p>
            <strong>Allergens:</strong> {product.allergens}
          </p>

          <button 
          type="button"
          onClick={()=> addToCart(product)}>
            Add to basket
          </button>

        </div>

      </div>
    </div>
  );
}

export default ProductDetails;
