import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import API_URL from "../../config";

function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    products: 0,
    categories: 0,
    lowStock: 0,
  });
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const admin = JSON.parse(localStorage.getItem("admin") || "{}");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/admin");
      return;
    }
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("token");
      const headers = { Authorization: `Bearer ${token}` };
      const [prodRes, catRes] = await Promise.all([
        axios.get(`${API_URL}/api/products`, { headers }),
        axios.get(`${API_URL}/api/categories`, { headers }),
      ]);
      setProducts(prodRes.data);
      setStats({
        products: prodRes.data.length,
        categories: catRes.data.length,
        lowStock: prodRes.data.filter((p) => p.stok <= 5).length,
      });
    } catch (error) {
      if (error.response?.status === 401) handleLogout();
    }
    setLoading(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("admin");
    navigate("/admin");
  };

  // Data chart per kategori
  const chartData = products.reduce((acc, p) => {
    const existing = acc.find((a) => a.kategori === p.category_nama);
    if (existing) existing.produk++;
    else acc.push({ kategori: p.category_nama || "Lainnya", produk: 1 });
    return acc;
  }, []);

  const formatPrice = (price) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload?.length) {
      return (
        <div className="bg-dark-100 border border-gray-700 rounded-lg px-4 py-2 text-sm">
          <p className="text-gray-400">{label}</p>
          <p className="text-primary font-bold">{payload[0].value} produk</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-dark-300">
      {/* Sidebar + Content Layout */}
      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 min-h-screen bg-dark-100 border-r border-gray-800 hidden md:flex flex-col sticky top-0 h-screen">
          <div className="p-6 border-b border-gray-800">
            <h1 className="text-xl font-bold text-primary">TokoKu Admin</h1>
            <p className="text-gray-500 text-xs mt-1">
              👤 {admin.nama || admin.username}
            </p>
          </div>
          <nav className="p-4 flex flex-col gap-1 flex-1">
            {[
              { path: "/admin/dashboard", icon: "📊", label: "Dashboard" },
              { path: "/admin/products", icon: "📦", label: "Produk" },
              { path: "/admin/categories", icon: "🏷️", label: "Kategori" },
            ].map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors ${location.pathname === item.path ? "bg-primary/10 text-primary" : "text-gray-400 hover:bg-dark-200 hover:text-white"}`}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
          <div className="p-4 border-t border-gray-800">
            <Link
              to="/"
              className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-gray-400 hover:bg-dark-200 hover:text-white transition-colors mb-1"
            >
              🏠 Lihat Toko
            </Link>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-red-400 hover:bg-red-900/20 transition-colors"
            >
              🚪 Logout
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6 md:p-8">
          {/* Mobile Header */}
          <div className="md:hidden flex justify-between items-center mb-6">
            <h1 className="text-xl font-bold text-primary">TokoKu Admin</h1>
            <div className="flex gap-3">
              <Link to="/" className="text-gray-400 text-sm">
                🏠
              </Link>
              <button onClick={handleLogout} className="text-red-400 text-sm">
                Logout
              </button>
            </div>
          </div>

          <h2 className="text-2xl font-bold text-white mb-6">Dashboard</h2>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
            {[
              {
                label: "Total Produk",
                value: stats.products,
                icon: "📦",
                color: "text-primary",
              },
              {
                label: "Total Kategori",
                value: stats.categories,
                icon: "🏷️",
                color: "text-secondary",
              },
              {
                label: "Stok Menipis",
                value: stats.lowStock,
                icon: "⚠️",
                color: "text-red-400",
              },
            ].map((stat, i) => (
              <div
                key={i}
                className="bg-dark-100 rounded-xl p-5 border border-gray-800"
              >
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-2xl">{stat.icon}</span>
                  <span className="text-gray-500 text-sm">{stat.label}</span>
                </div>
                <p className={`text-4xl font-bold ${stat.color}`}>
                  {loading ? "..." : stat.value}
                </p>
              </div>
            ))}
          </div>

          {/* Chart */}
          <div className="bg-dark-100 rounded-xl p-6 border border-gray-800 mb-8">
            <h3 className="text-white font-bold mb-6">
              📊 Produk per Kategori
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a4a" />
                <XAxis
                  dataKey="kategori"
                  tick={{ fill: "#a8a8b3", fontSize: 12 }}
                  axisLine={{ stroke: "#2a2a4a" }}
                />
                <YAxis
                  tick={{ fill: "#a8a8b3", fontSize: 12 }}
                  axisLine={{ stroke: "#2a2a4a" }}
                  allowDecimals={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar
                  dataKey="produk"
                  fill="#6366f1"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={50}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Stok Menipis */}
          {stats.lowStock > 0 && (
            <div className="bg-dark-100 rounded-xl p-6 border border-gray-800">
              <h3 className="text-white font-bold mb-4">
                ⚠️ Produk Stok Menipis
              </h3>
              <div className="flex flex-col gap-3">
                {products
                  .filter((p) => p.stok <= 5)
                  .map((p) => (
                    <div
                      key={p.id}
                      className="flex justify-between items-center py-2 border-b border-gray-800 last:border-0"
                    >
                      <span className="text-gray-300 text-sm">{p.nama}</span>
                      <div className="flex items-center gap-4">
                        <span className="text-primary text-sm font-medium">
                          {formatPrice(p.harga)}
                        </span>
                        <span className="badge bg-red-900/40 text-red-400">
                          Stok: {p.stok}
                        </span>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default Dashboard;
