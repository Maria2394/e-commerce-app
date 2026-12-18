
import './App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import Register from './components/registration/registration.jsx';
import Home from './pages/Home.jsx';
import Me from './pages/Me.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Login and registration page */}
        <Route path="/" element={<Register />} />

        {/* Pages requiring authentication */}
        <Route element={<ProtectedRoute />}>
          <Route path="/home" element={<Home />} />
          <Route path="/me" element={<Me />} />
             <Route path="/products"
          element={<Products />}
        />

        <Route
          path="/products/:id"
          element={<ProductDetails />}
          />
        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;
