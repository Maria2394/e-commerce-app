
import './App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Register from './components/registration/registration.jsx';
import Me from './components/me/me.jsx';
import Products from './components/products/products.jsx';
import ProductDetails from './components/productDetails/productDetails.jsx'
import ProtectedRoute from './protectedRoute.jsx';
import { CartProvider } from './context/cartContext.jsx';
import Cart from './components//cart/cart';

function App() {
  return (
    <CartProvider>
    <BrowserRouter>
      <Routes>

        {/* Login and registration page */}
        <Route path="/" element={<Register />} />

        {/* Pages requiring authentication */}
        <Route element={<ProtectedRoute />}>
          
          
        </Route>
        <Route path="/users/me" element={<Me />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:id" element={<ProductDetails />} />
        <Route path="/cart" element={<Cart />} />
      </Routes>
    </BrowserRouter>
    </CartProvider>
  );
}

export default App;


