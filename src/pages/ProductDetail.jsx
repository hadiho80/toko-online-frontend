import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ProductCard from "../components/ProductCard";
import { useCart } from "../context/CartContext";
import API_URL from "../config";

function ProductDetail() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    fetchProduct();
    window.scrollTo(0, 0);
  }, [id]);

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/api/products/${id}`);
      setProduct(res.data);

      // Fetch produk related (kategori sama)
      if (res.data.category_id) {
        const relRes = await axios.get(
          `${API_URL}/api/products?category_id=${res.data.category_id}`,
        );
        setRelated(relRes.data.filter((p) => p.id !== res.data.id).slice(0, 4));
      }
    } catch {
      setProduct(null);
    }
    setLoading(false);
  };

  const formatPrice = (price) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price);

  const handleAddToCart = () => {
    addToCart(product, qty);
    toast.success(`${product.nama} (x${qty}) ditambahkan ke keranjang!`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-300">
        <Navbar />
        <div className="max-w-6xl mx-auto px-6 py-16 animate-pulse">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="aspect-square bg-gray-800 rounded-2xl" />
            <div className="flex flex-col gap-4">
              <div className="h-8 bg-gray-800 rounded w-3/4" />
              <div className="h-4 bg-gray-800 rounded w-1/4" />
              <div className="h-10 bg-gray-800 rounded w-1/2" />
              <div className="h-24 bg-gray-800 rounded" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-dark-300">
        <Navbar />
        <div className="text-center py-32">
          <div className="text-6xl mb-4">😕</div>
          <p className="text-gray-400 text-xl mb-6">Produk tidak ditemukan</p>
          <Link to="/catalog" className="btn-primary">
            Kembali ke Katalog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-300">
      <Navbar />

      <div className="max-w-6xl mx-auto px-6 py-10">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-8">
          <Link to="/" className="hover:text-primary transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link to="/catalog" className="hover:text-primary transition-colors">
            Katalog
          </Link>
          <span>/</span>
          <span className="text-gray-300">{product.nama}</span>
        </div>

        {/* Product */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16">
          {/* Gambar */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-dark-200 rounded-2xl border border-gray-800 overflow-hidden aspect-square flex items-center justify-center"
          >
            {product.gambar ? (
              <img
                src={`${API_URL}/uploads/${product.gambar}`}
                alt={product.nama}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-9xl">🛍️</div>
            )}
          </motion.div>

          {/* Info */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="flex flex-col gap-5"
          >
            {product.category_nama && (
              <span className="badge bg-primary/10 text-primary w-fit">
                {product.category_nama}
              </span>
            )}

            <h1 className="text-3xl font-bold text-white">{product.nama}</h1>

            <div className="text-4xl font-bold text-primary">
              {formatPrice(product.harga)}
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`badge ${product.stok > 0 ? "bg-green-900/40 text-green-400" : "bg-red-900/40 text-red-400"}`}
              >
                {product.stok > 0 ? `✅ Stok: ${product.stok}` : "❌ Habis"}
              </span>
            </div>

            <p className="text-gray-400 leading-relaxed">{product.deskripsi}</p>

            {product.stok > 0 && (
              <div className="flex items-center gap-4">
                <span className="text-gray-400 text-sm">Jumlah:</span>
                <div className="flex items-center gap-2 bg-dark-200 rounded-lg border border-gray-700 p-1">
                  <button
                    className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                  >
                    −
                  </button>
                  <span className="w-8 text-center text-white font-semibold">
                    {qty}
                  </span>
                  <button
                    className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
                    onClick={() => setQty((q) => Math.min(product.stok, q + 1))}
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 mt-2">
              <button
                className={`btn-primary flex-1 ${product.stok === 0 ? "opacity-50 cursor-not-allowed" : ""}`}
                onClick={handleAddToCart}
                disabled={product.stok === 0}
              >
                🛒 Tambah ke Keranjang
              </button>
              <Link to="/cart" className="btn-outline flex-1 text-center">
                Lihat Keranjang
              </Link>
            </div>

            {/* Info tambahan */}
            <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-gray-800">
              {["🚚 Gratis Ongkir", "↩️ Easy Return", "🔒 Pembayaran Aman"].map(
                (item, i) => (
                  <div key={i} className="text-center text-xs text-gray-500">
                    {item}
                  </div>
                ),
              )}
            </div>
          </motion.div>
        </div>

        {/* Produk Related */}
        {related.length > 0 && (
          <div>
            <h2 className="section-title mb-6">Produk Serupa</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}

export default ProductDetail;
