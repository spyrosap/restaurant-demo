import { useState, useEffect } from "react";
import { dishes, deliveryInfo } from "./data";
import Menu from "./components/Menu";
import Cart from "./components/Cart";
import PaymentModal from "./components/PaymentModal";
import Album from "./components/Album";
import Snowfall from "./components/Snowfall";
import { loadCollection, saveCollection, addCards, uniqueCount } from "./utils/collection";
import { mascots } from "./data/mascots";
import { addToCart as addItem, cartItemCount } from "./utils/cartQuantity";
import "./App.css";

export default function App() {
  const [cart, setCart] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [showPayment, setShowPayment] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [collection, setCollection] = useState(loadCollection);
  const [showAlbum, setShowAlbum] = useState(false);

  function collectCards(cards) {
    const next = addCards(collection, cards);
    setCollection(next);
    saveCollection(next);
  }

  useEffect(() => {
    if (!cartOpen) return;
    const onKeyDown = (e) => { if (e.key === "Escape") setCartOpen(false); };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cartOpen]);

  function addToCart(dish) {
    setCart(addItem(cart, dish));
  }

  function removeFromCart(id) {
    setCart(cart.filter((item) => item.id === id));
  }

  const cartCount = cartItemCount(cart);

  return (
    <div className="app">
      <Snowfall />
      <header className="app-header">
        <div style={{display:"flex",alignItems:"center",gap:"12px"}}>
          <img src={`${import.meta.env.BASE_URL}deliveroo-logo.png`} alt="Deliveroo" height="36" />
          <h1>roo<span style={{color:"#1a271f"}}>food</span></h1>
          <span className="delivery-eta">
            <span className="eta-dot" />
            <span className="eta-icon">🛵</span>
            Delivery in {deliveryInfo.etaMin}–{deliveryInfo.etaMax} min
          </span>
        </div>
        <button type="button" className="album-btn" onClick={() => setShowAlbum(true)}>
          🎄 Album {uniqueCount(collection)}/{mascots.length}
        </button>
        <button
          type="button"
          className="cart-badge-wrapper"
          aria-label="Your order"
          aria-expanded={cartOpen}
          aria-controls="cart-panel"
          onClick={() => setCartOpen((open) => !open)}
        >
          <span className="cart-icon">🛒</span>
          {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
        </button>
      </header>

      <main className="app-main">
        <Menu
          dishes={dishes}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          onAddToCart={addToCart}
        />
      </main>
      <div
        className={`cart-backdrop ${cartOpen ? "cart-backdrop--visible" : ""}`}
        aria-hidden="true"
        onClick={() => setCartOpen(false)}
      />
      <Cart
        cart={cart}
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        onRemove={removeFromCart}
        onCheckout={() => { setCartOpen(false); setShowPayment(true); }}
      />
      {showPayment && (
        <PaymentModal
          cart={cart}
          collection={collection}
          onCollect={collectCards}
          onClose={() => setShowPayment(false)}
          onSuccess={() => { setCart([]); setShowPayment(false); }}
        />
      )}
      {showAlbum && <Album collection={collection} onClose={() => setShowAlbum(false)} />}
    </div>
  );
}
