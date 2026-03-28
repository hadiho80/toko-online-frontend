import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import toast from "react-hot-toast";
import API_URL from "../config";

function ProductCard({ product }) {
  const { addToCart } = useCart();

  const formatPrice = (price) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price);
  };

  const handleAddToCart = (e) => {
    e.preventDefault();
    addToCart(product);
    toast.success(`${product.nama} ditambahkan ke keranjang!`);
  };

  return (
    <Link to={`/product/${product.id}`} className="card group block">
      <div className="aspect-square bg-dark-300 overflow-hidden">
        {product.gambar ? (
          <img
            src={`${API_URL}/uploads/${product.gambar}`}
            alt={product.nama}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-6xl">
            🛍️
          </div>
        )}
      </div>
      <div className="p-4">
        {product.category_nama && (
          <span className="badge bg-primary/10 text-primary mb-2 inline-block">
            {product.category_nama}
          </span>
        )}
        <h3 className="text-white font-semibold mb-1 line-clamp-2 group-hover:text-primary transition-colors">
          {product.nama}
        </h3>
        <p className="text-gray-500 text-sm mb-3 line-clamp-2">
          {product.deskripsi}
        </p>
        <div className="flex items-center justify-between">
          <span className="text-primary font-bold text-lg">
            {formatPrice(product.harga)}
          </span>
          <span className="text-gray-600 text-xs">Stok: {product.stok}</span>
        </div>
        <button
          onClick={handleAddToCart}
          className={`btn-primary w-full mt-3 text-sm ${product.stok === 0 ? "opacity-50 cursor-not-allowed" : ""}`}
          disabled={product.stok === 0}
        >
          {product.stok === 0 ? "Habis" : "+ Keranjang"}
        </button>
      </div>
    </Link>
  );
}

export default ProductCard;
