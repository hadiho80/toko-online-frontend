import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ProductCard from "../components/ProductCard";
import BackToTop from "../components/BackToTop";
import API_URL from "../config";

function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [prodRes, catRes] = await Promise.all([
        axios.get(`${API_URL}/api/products?sort=terbaru`),
        axios.get(`${API_URL}/api/categories`),
      ]);
      setProducts(prodRes.data.slice(0, 8));
      setCategories(catRes.data);
    } catch (error) {
      console.error("Gagal fetch data:", error);
    }
    setLoading(false);
  };

  const icons = ["📱", "👕", "☕", "💊", "🏋️"];

  return (
    <div className="min-h-screen bg-dark-300">
      <Navbar />

      {/* Hero */}
      <section className="bg-dark-200 py-24 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-12">
          <motion.div
            className="flex-1 text-center md:text-left"
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="badge bg-primary/10 text-primary mb-4 inline-block">
              🎉 Promo Spesial Hari Ini
            </span>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
              Belanja Mudah <br />
              <span className="text-primary">Harga Terbaik</span>
            </h1>
            <p className="text-gray-400 text-lg mb-8 max-w-lg leading-relaxed">
              Temukan ribuan produk berkualitas dengan harga terjangkau.
              Pengiriman cepat ke seluruh Indonesia.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
              <Link to="/catalog" className="btn-primary text-center">
                🛍️ Belanja Sekarang
              </Link>
              <Link to="/catalog" className="btn-outline text-center">
                Lihat Katalog
              </Link>
            </div>
          </motion.div>

          <motion.div
            className="flex-1 flex justify-center"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="bg-dark-300 rounded-2xl p-12 border border-gray-800 text-center">
              <div className="text-9xl mb-4">🛒</div>
              <div className="grid grid-cols-3 gap-4 mt-4">
                {["⚡ Cepat", "✅ Terpercaya", "💰 Murah"].map((item, i) => (
                  <div
                    key={i}
                    className="bg-dark-200 rounded-lg px-3 py-2 text-xs text-gray-400 text-center"
                  >
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Kategori */}
      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="section-title">Kategori</h2>
          <p className="text-gray-500 mb-8">
            Temukan produk sesuai kebutuhanmu
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {categories.map((cat, i) => (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                viewport={{ once: true }}
              >
                <Link
                  to={`/catalog?category_id=${cat.id}`}
                  className="card p-6 text-center block hover:border-primary/50 group"
                >
                  <div className="text-4xl mb-3 group-hover:scale-110 transition-transform duration-200">
                    {icons[i] || "📦"}
                  </div>
                  <p className="text-gray-300 text-sm font-medium group-hover:text-primary transition-colors">
                    {cat.nama}
                  </p>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Produk Terbaru */}
      <section className="py-16 px-6 bg-dark-200">
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="section-title">Produk Terbaru</h2>
              <p className="text-gray-500">Koleksi produk pilihan terbaik</p>
            </div>
            <Link to="/catalog" className="btn-outline text-sm hidden sm:block">
              Lihat Semua →
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="card animate-pulse">
                  <div className="aspect-square bg-gray-800 rounded-t-xl" />
                  <div className="p-4 flex flex-col gap-2">
                    <div className="h-4 bg-gray-800 rounded w-3/4" />
                    <div className="h-3 bg-gray-800 rounded w-full" />
                    <div className="h-5 bg-gray-800 rounded w-1/2 mt-2" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {products.map((product, i) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: i * 0.05 }}
                  viewport={{ once: true }}
                >
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </div>
          )}

          <div className="text-center mt-10">
            <Link to="/catalog" className="btn-primary">
              Lihat Semua Produk →
            </Link>
          </div>
        </div>
      </section>

      {/* Banner Promo */}
      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="bg-gradient-to-r from-primary/20 to-secondary/20 rounded-2xl p-10 border border-primary/20 text-center">
            <h2 className="text-3xl font-bold text-white mb-3">
              Gratis Ongkir Hari Ini! 🚚
            </h2>
            <p className="text-gray-400 mb-6">
              Belanja minimum Rp 150.000 dan nikmati gratis ongkos kirim ke
              seluruh Indonesia
            </p>
            <Link to="/catalog" className="btn-secondary">
              Belanja Sekarang
            </Link>
          </div>
        </div>
      </section>

      <Footer />
      <BackToTop />
    </div>
  );
}

export default Home;
