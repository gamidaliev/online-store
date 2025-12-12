import React, { useState } from "react";
import { HashRouter, Routes, Route } from "react-router-dom";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import Hero from "./components/Hero.jsx";
import Catalog from "./components/Catalog.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import ProductPage from "./pages/ProductPage.jsx";
import CartPage from "./pages/CartPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";

export default function App() {
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem("cart")) || []; } catch { return []; }
  });
  React.useEffect(() => { try { localStorage.setItem("cart", JSON.stringify(cart)); } catch {} }, [cart]);
  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  const inc = (id) => setCart(c => c.map(i => i.id === id ? { ...i, qty: i.qty + 1 } : i));
  const dec = (id) => setCart(c => c.map(i => i.id === id ? { ...i, qty: Math.max(1, i.qty - 1) } : i));
  const removeItem = (id) => setCart(c => c.filter(i => i.id !== id));

  const handleAddToCart = (product) => {
    setCart(prev => {
      const idx = prev.findIndex(p => p.id === product.id);
      if (idx !== -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [...prev, { id: product.id, title: product.title, price: product.price, qty: 1 }];
    });
  };

  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("user")) || null; } catch { return null; }
  });

  React.useEffect(() => {
    try {
      if (user) {
        localStorage.setItem("user", JSON.stringify(user));
      } else {
        localStorage.removeItem("user");
      }
    } catch {}
  }, [user]);

  const handleLogin = (u) => setUser(u);
  const handleRegister = (u) => setUser(u);
  const handleLogout = () => setUser(null);

  return (
    <HashRouter>
      <Header cartCount={cartCount} user={user} onLogout={handleLogout} />
      <Routes>
        <Route
          path="/"
          element={
            <>
              <Hero />
              <Catalog onAdd={handleAddToCart} />
            </>
          }
        />
        <Route path="/login" element={<LoginPage onLogin={handleLogin} />} />
        <Route path="/register" element={<RegisterPage onRegister={handleRegister} />} />
        <Route path="/cart" element={<CartPage cart={cart} onInc={inc} onDec={dec} onRemove={removeItem} />} />
        <Route path="/product/:id" element={<ProductPage onAdd={handleAddToCart} user={user} />} />
        <Route
          path="*"
          element={
            <section className="section">
              <div className="container"><h2>Страница не найдена</h2></div>
            </section>
          }
        />
      </Routes>
      <Footer />
    </HashRouter>
  );
}
