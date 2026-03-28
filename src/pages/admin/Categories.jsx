import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import API_URL from "../../config";

const AdminLayout = ({ children }) => {
  const navigate = useNavigate();
  const admin = JSON.parse(localStorage.getItem("admin") || "{}");
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("admin");
    navigate("/admin");
  };
  return (
    <div className="min-h-screen bg-dark-300 flex">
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
      <main className="flex-1 p-6 md:p-8">{children}</main>
    </div>
  );
};

function Categories() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editCat, setEditCat] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [nama, setNama] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/admin");
      return;
    }
    fetchCategories();
  }, []);

  const getHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  });

  const fetchCategories = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/categories`);
      setCategories(res.data);
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  };

  const openAdd = () => {
    setEditCat(null);
    setNama("");
    setShowModal(true);
  };
  const openEdit = (cat) => {
    setEditCat(cat);
    setNama(cat.nama);
    setShowModal(true);
  };

  const handleSubmit = async () => {
    if (!nama.trim()) {
      toast.error("Nama kategori wajib diisi");
      return;
    }
    try {
      if (editCat) {
        await axios.put(
          `${API_URL}/api/categories/${editCat.id}`,
          { nama },
          { headers: getHeaders() },
        );
        toast.success("Kategori berhasil diupdate!");
      } else {
        await axios.post(
          `${API_URL}/api/categories`,
          { nama },
          { headers: getHeaders() },
        );
        toast.success("Kategori berhasil ditambahkan!");
      }
      setShowModal(false);
      fetchCategories();
    } catch {
      toast.error("Gagal menyimpan kategori");
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/api/categories/${id}`, {
        headers: getHeaders(),
      });
      setCategories(categories.filter((c) => c.id !== id));
      setDeleteId(null);
      toast.success("Kategori berhasil dihapus!");
    } catch {
      toast.error("Gagal menghapus kategori");
    }
  };

  const icons = ["📱", "👕", "☕", "💊", "🏋️"];

  return (
    <AdminLayout>
      <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Manajemen Kategori</h2>
          <p className="text-gray-500 text-sm">
            {categories.length} kategori total
          </p>
        </div>
        <button className="btn-primary" onClick={openAdd}>
          + Tambah Kategori
        </button>
      </div>

      {loading ? (
        <div className="text-center py-20 text-gray-500">⏳ Memuat...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {categories.map((cat, i) => (
            <div
              key={cat.id}
              className="bg-dark-100 rounded-xl p-6 border border-gray-800 hover:border-primary/50 transition-colors"
            >
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{icons[i] || "📦"}</span>
                  <div>
                    <h3 className="text-white font-semibold">{cat.nama}</h3>
                    <p className="text-gray-500 text-xs">ID: {cat.id}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    className="bg-blue-900/40 text-blue-400 border border-blue-800 px-2.5 py-1.5 rounded-lg text-xs hover:bg-blue-800 hover:text-white transition-all"
                    onClick={() => openEdit(cat)}
                  >
                    ✏️
                  </button>
                  <button
                    className="bg-red-900/40 text-red-400 border border-red-800 px-2.5 py-1.5 rounded-lg text-xs hover:bg-red-800 hover:text-white transition-all"
                    onClick={() => setDeleteId(cat.id)}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-6">
          <div className="bg-dark-100 rounded-2xl p-8 max-w-md w-full border border-gray-800 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-primary">
                {editCat ? "✏️ Edit Kategori" : "➕ Tambah Kategori"}
              </h3>
              <button
                className="text-gray-500 hover:text-white text-2xl"
                onClick={() => setShowModal(false)}
              >
                ✕
              </button>
            </div>
            <div className="flex flex-col gap-4">
              <div>
                <label className="block text-gray-400 text-sm font-semibold mb-2">
                  Nama Kategori
                </label>
                <input
                  className="input-field"
                  type="text"
                  placeholder="Contoh: Elektronik"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                  autoFocus
                />
              </div>
              <div className="flex gap-3 justify-end mt-2">
                <button
                  className="px-5 py-2.5 rounded-lg border border-gray-600 text-gray-400 text-sm"
                  onClick={() => setShowModal(false)}
                >
                  Batal
                </button>
                <button
                  className="btn-primary px-5 py-2.5 text-sm"
                  onClick={handleSubmit}
                >
                  {editCat ? "💾 Update" : "➕ Tambah"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Hapus */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-6">
          <div className="bg-dark-100 rounded-2xl p-8 max-w-md w-full border border-gray-800 shadow-2xl">
            <h3 className="text-xl font-bold text-primary mb-3">
              ⚠️ Konfirmasi Hapus
            </h3>
            <p className="text-gray-400 text-sm mb-6">
              Yakin ingin menghapus kategori ini? Produk yang terkait tidak akan
              terhapus.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                className="px-5 py-2.5 rounded-lg border border-gray-600 text-gray-400 text-sm"
                onClick={() => setDeleteId(null)}
              >
                Batal
              </button>
              <button
                className="px-5 py-2.5 rounded-lg bg-red-600 text-white text-sm font-bold"
                onClick={() => handleDelete(deleteId)}
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export default Categories;
