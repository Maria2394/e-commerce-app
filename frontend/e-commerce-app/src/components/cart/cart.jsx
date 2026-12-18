import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/cartContext';
import './cart.css';

function Cart() {
  const {
    cartItems,
    removeFromCart,
    updateQuantity,
    cartTotal
  } = useCart();

  if (cartItems.length === 0) {
    return (
      <div className="cart-page">
        <h1>Your Basket</h1>
        <p>Your basket is currently empty.</p>
        <Link to="/products"  className="continue-button">Continue shopping</Link>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <h1>Your Basket</h1>

      {cartItems.map(item => (
        <div className="cart-item" key={item.id}>
          <img src={item.image} alt={item.name} />

          <div className="cart-item-info">
            <h3>{item.name}</h3>
            <p>£{Number(item.price).toFixed(2)}</p>

            <div className="quantity-controls">
              <button
                onClick={() =>
                  updateQuantity(item.id, item.quantity - 1)
                }
              >
                -
              </button>

              <span>{item.quantity}</span>

              <button
                onClick={() =>
                  updateQuantity(item.id, item.quantity + 1)
                }
              >
                +
              </button>
            </div>

            <button onClick={() => removeFromCart(item.id)}>
              Remove
            </button>
          </div>
        </div>
      ))}

      <div className="cart-total">
        <h2>Total: £{cartTotal.toFixed(2)}</h2>
      </div>
        <div className="continue-container">                   
            <Link to="/products" className="continue-button">Continue shopping</Link>
       </div>
    </div>
  );
}

export default Cart;