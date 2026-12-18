
import './App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import Register from './components/registration/registration.jsx';

import Me from './components/me/me.jsx';
import Products from './components/products/products.jsx';
import ProductDetails from './components/productDetails/productDetails.jsx'
import ProtectedRoute from './protectedRoute.jsx';

function App() {
  return (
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
      </Routes>
    </BrowserRouter>
  );
}

export default App;


