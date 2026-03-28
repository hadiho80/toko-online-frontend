import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useCart } from "../context/CartContext";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { totalItems } = useCart();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 bg-dark-100 border-b border-gray-800 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
        <Link to="/" className="text-2xl font-bold text-primary">
          TokoKu
        </Link>

        {/* Desktop Menu */}
        <ul className="hidden md:flex gap-8 list-none items-center">
          <li>
            <Link
              to="/"
              className={`transition-colors duration-200 ${isActive("/") ? "text-primary" : "text-gray-400 hover:text-white"}`}
            >
              Home
            </Link>
          </li>
          <li>
            <Link
              to="/catalog"
              className={`transition-colors duration-200 ${isActive("/catalog") ? "text-primary" : "text-gray-400 hover:text-white"}`}
            >
              Katalog
            </Link>
          </li>
          <li>
            <Link
              to="/cart"
              className="relative text-gray-400 hover:text-white transition-colors duration-200"
            >
              🛒 Keranjang
              {totalItems > 0 && (
                <span className="absolute -top-2 -right-3 bg-primary text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                  {totalItems}
                </span>
              )}
            </Link>
          </li>
        </ul>

        {/* Mobile */}
        <div className="md:hidden flex items-center gap-4">
          <Link to="/cart" className="relative text-gray-400">
            🛒
            {totalItems > 0 && (
              <span className="absolute -top-2 -right-2 bg-primary text-white text-xs w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {totalItems}
              </span>
            )}
          </Link>
          <button
            className="text-white text-xl"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden bg-dark-100 border-t border-gray-800 px-6 py-4">
          <ul className="flex flex-col gap-4 list-none">
            <li>
              <Link
                to="/"
                className="text-gray-300 hover:text-primary"
                onClick={() => setMenuOpen(false)}
              >
                Home
              </Link>
            </li>
            <li>
              <Link
                to="/catalog"
                className="text-gray-300 hover:text-primary"
                onClick={() => setMenuOpen(false)}
              >
                Katalog
              </Link>
            </li>
            <li>
              <Link
                to="/cart"
                className="text-gray-300 hover:text-primary"
                onClick={() => setMenuOpen(false)}
              >
                Keranjang
              </Link>
            </li>
          </ul>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
