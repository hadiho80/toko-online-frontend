import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ProductCard from "../components/ProductCard";
import BackToTop from "../components/BackToTop";
import API_URL from "../config";

function Catalog() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get("category_id") || "",
  );
  const [sort, setSort] = useState("terbaru");

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [selectedCategory, sort]);

  const fetchCategories = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/categories`);
      setCategories(res.data);
    } catch (error) {
      console.error("Gagal fetch kategori:", error);
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append("search", search);
      if (selectedCategory) params.append("category_id", selectedCategory);
      if (sort) params.append("sort", sort);

      const res = await axios.get(`${API_URL}/api/products?${params}`);
      setProducts(res.data);
    } catch (error) {
      console.error("Gagal fetch produk:", error);
    }
    setLoading(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProducts();
  };

  const handleCategoryClick = (id) => {
    setSelectedCategory(id === selectedCategory ? "" : id);
  };

  return (
    <div className="min-h-screen bg-dark-300">
      <Navbar />

      <div className="max-w-6xl mx-auto px-6 py-10">
        {/* Header */}
        <div className="mb-8">
          <h1 className="section-title">Katalog Produk</h1>
          <p className="text-gray-500">
            {loading ? "..." : `${products.length} produk ditemukan`}
          </p>
        </div>

        {/* Search & Sort */}
        <div className="flex flex-wrap gap-4 mb-6">
          <form
            onSubmit={handleSearch}
            className="flex gap-2 flex-1 min-w-[200px]"
          >
            <input
              className="input-field flex-1"
              type="text"
              placeholder="🔍 Cari produk..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="submit" className="btn-primary px-5">
              Cari
            </button>
          </form>

          <select
            className="input-field w-auto cursor-pointer"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="terbaru">Terbaru</option>
            <option value="harga_asc">Harga Terendah</option>
            <option value="harga_desc">Harga Tertinggi</option>
          </select>
        </div>

        {/* Filter Kategori */}
        <div className="flex flex-wrap gap-2 mb-8">
          <button
            className={`badge px-4 py-2 cursor-pointer transition-all ${selectedCategory === "" ? "bg-primary text-white" : "bg-dark-200 text-gray-400 hover:text-white border border-gray-700"}`}
            onClick={() => setSelectedCategory("")}
          >
            Semua
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              className={`badge px-4 py-2 cursor-pointer transition-all ${selectedCategory == cat.id ? "bg-primary text-white" : "bg-dark-200 text-gray-400 hover:text-white border border-gray-700"}`}
              onClick={() => handleCategoryClick(String(cat.id))}
            >
              {cat.nama}
            </button>
          ))}
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="card animate-pulse">
                <div className="aspect-square bg-gray-800" />
                <div className="p-4 flex flex-col gap-2">
                  <div className="h-4 bg-gray-800 rounded w-3/4" />
                  <div className="h-3 bg-gray-800 rounded" />
                  <div className="h-5 bg-gray-800 rounded w-1/2 mt-2" />
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-24">
            <div className="text-6xl mb-4">😕</div>
            <p className="text-gray-400 text-lg">Produk tidak ditemukan</p>
            <button
              className="btn-outline mt-4"
              onClick={() => {
                setSearch("");
                setSelectedCategory("");
              }}
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {products.map((product, i) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <Footer />
      <BackToTop />
    </div>
  );
}

export default Catalog;
