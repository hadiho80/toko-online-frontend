import { useState, useEffect, useRef } from "react";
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

function Products() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm] = useState({
    nama: "",
    deskripsi: "",
    harga: "",
    stok: "",
    category_id: "",
  });
  const [preview, setPreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const fileRef = useRef();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/admin");
      return;
    }
    fetchData();
  }, []);

  const getHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  });

  const fetchData = async () => {
    try {
      const [prodRes, catRes] = await Promise.all([
        axios.get(`${API_URL}/api/products`),
        axios.get(`${API_URL}/api/categories`),
      ]);
      setProducts(prodRes.data);
      setCategories(catRes.data);
    } catch (error) {
      if (error.response?.status === 401) navigate("/admin");
    }
    setLoading(false);
  };

  const openAdd = () => {
    setEditProduct(null);
    setForm({ nama: "", deskripsi: "", harga: "", stok: "", category_id: "" });
    setPreview(null);
    setImageFile(null);
    setShowModal(true);
  };

  const openEdit = (product) => {
    setEditProduct(product);
    setForm({
      nama: product.nama,
      deskripsi: product.deskripsi || "",
      harga: product.harga,
      stok: product.stok,
      category_id: product.category_id || "",
    });
    setPreview(product.gambar ? `${API_URL}/uploads/${product.gambar}` : null);
    setImageFile(null);
    setShowModal(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async () => {
    if (!form.nama || !form.harga) {
      toast.error("Nama dan harga wajib diisi");
      return;
    }
    try {
      const formData = new FormData();
      formData.append("nama", form.nama);
      formData.append("deskripsi", form.deskripsi);
      formData.append("harga", form.harga);
      formData.append("stok", form.stok || 0);
      formData.append("category_id", form.category_id);
      if (imageFile) formData.append("gambar", imageFile);

      if (editProduct) {
        await axios.put(`${API_URL}/api/products/${editProduct.id}`, formData, {
          headers: { ...getHeaders(), "Content-Type": "multipart/form-data" },
        });
        toast.success("Produk berhasil diupdate!");
      } else {
        await axios.post(`${API_URL}/api/products`, formData, {
          headers: { ...getHeaders(), "Content-Type": "multipart/form-data" },
        });
        toast.success("Produk berhasil ditambahkan!");
      }

      setShowModal(false);
      fetchData();
    } catch (error) {
      toast.error("Gagal menyimpan produk");
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/api/products/${id}`, {
        headers: getHeaders(),
      });
      setProducts(products.filter((p) => p.id !== id));
      setDeleteId(null);
      toast.success("Produk berhasil dihapus!");
    } catch {
      toast.error("Gagal menghapus produk");
    }
  };

  const formatPrice = (price) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price);

  const filtered = products.filter((p) =>
    p.nama.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <AdminLayout>
      <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Manajemen Produk</h2>
          <p className="text-gray-500 text-sm">
            {products.length} produk total
          </p>
        </div>
        <button className="btn-primary" onClick={openAdd}>
          + Tambah Produk
        </button>
      </div>

      <input
        className="input-field max-w-sm mb-6"
        type="text"
        placeholder="🔍 Cari produk..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {loading ? (
        <div className="text-center py-20 text-gray-500">⏳ Memuat...</div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-800">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-dark-100">
                {["Produk", "Kategori", "Harga", "Stok", "Aksi"].map((h) => (
                  <th
                    key={h}
                    className="px-4 py-4 text-left text-primary font-bold whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    className="px-4 py-16 text-center text-gray-500"
                  >
                    📭 Tidak ada produk
                  </td>
                </tr>
              ) : (
                filtered.map((product, i) => (
                  <tr
                    key={product.id}
                    className={`border-t border-gray-800 hover:bg-dark-100 transition-colors ${i % 2 === 0 ? "bg-dark-200" : "bg-dark-300"}`}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-dark-100 rounded-lg overflow-hidden flex-shrink-0">
                          {product.gambar ? (
                            <img
                              src={`${API_URL}/uploads/${product.gambar}`}
                              alt={product.nama}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-lg">
                              🛍️
                            </div>
                          )}
                        </div>
                        <span className="text-white font-medium line-clamp-1">
                          {product.nama}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="badge bg-primary/10 text-primary">
                        {product.category_nama || "-"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-300">
                      {formatPrice(product.harga)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`badge ${product.stok <= 5 ? "bg-red-900/40 text-red-400" : "bg-green-900/40 text-green-400"}`}
                      >
                        {product.stok}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          className="bg-blue-900/40 text-blue-400 border border-blue-800 px-3 py-1.5 rounded-lg text-xs hover:bg-blue-800 hover:text-white transition-all"
                          onClick={() => openEdit(product)}
                        >
                          ✏️ Edit
                        </button>
                        <button
                          className="bg-red-900/40 text-red-400 border border-red-800 px-3 py-1.5 rounded-lg text-xs hover:bg-red-800 hover:text-white transition-all"
                          onClick={() => setDeleteId(product.id)}
                        >
                          🗑️ Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Tambah/Edit */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-6">
          <div className="bg-dark-100 rounded-2xl p-8 max-w-lg w-full border border-gray-800 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-primary">
                {editProduct ? "✏️ Edit Produk" : "➕ Tambah Produk"}
              </h3>
              <button
                className="text-gray-500 hover:text-white text-2xl"
                onClick={() => setShowModal(false)}
              >
                ✕
              </button>
            </div>

            <div className="flex flex-col gap-4">
              {/* Upload Gambar */}
              <div>
                <label className="block text-gray-400 text-sm font-semibold mb-2">
                  Gambar Produk
                </label>
                <div
                  className="border-2 border-dashed border-gray-700 rounded-xl p-4 text-center cursor-pointer hover:border-primary transition-colors"
                  onClick={() => fileRef.current.click()}
                >
                  {preview ? (
                    <img
                      src={preview}
                      alt="preview"
                      className="w-32 h-32 object-cover rounded-lg mx-auto"
                    />
                  ) : (
                    <div>
                      <div className="text-4xl mb-2">📷</div>
                      <p className="text-gray-500 text-sm">
                        Klik untuk upload gambar
                      </p>
                      <p className="text-gray-600 text-xs">
                        JPG, PNG, WebP max 2MB
                      </p>
                    </div>
                  )}
                </div>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageChange}
                />
              </div>

              <div>
                <label className="block text-gray-400 text-sm font-semibold mb-2">
                  Nama Produk *
                </label>
                <input
                  className="input-field"
                  type="text"
                  placeholder="Nama produk"
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-gray-400 text-sm font-semibold mb-2">
                  Deskripsi
                </label>
                <textarea
                  className="input-field resize-none"
                  rows="3"
                  placeholder="Deskripsi produk"
                  value={form.deskripsi}
                  onChange={(e) =>
                    setForm({ ...form, deskripsi: e.target.value })
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-400 text-sm font-semibold mb-2">
                    Harga *
                  </label>
                  <input
                    className="input-field"
                    type="number"
                    placeholder="50000"
                    value={form.harga}
                    onChange={(e) =>
                      setForm({ ...form, harga: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="block text-gray-400 text-sm font-semibold mb-2">
                    Stok
                  </label>
                  <input
                    className="input-field"
                    type="number"
                    placeholder="0"
                    value={form.stok}
                    onChange={(e) => setForm({ ...form, stok: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-400 text-sm font-semibold mb-2">
                  Kategori
                </label>
                <select
                  className="input-field cursor-pointer"
                  value={form.category_id}
                  onChange={(e) =>
                    setForm({ ...form, category_id: e.target.value })
                  }
                >
                  <option value="">Pilih kategori</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.nama}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3 justify-end mt-2">
                <button
                  className="px-5 py-2.5 rounded-lg border border-gray-600 text-gray-400 text-sm hover:border-gray-400 transition-colors"
                  onClick={() => setShowModal(false)}
                >
                  Batal
                </button>
                <button
                  className="btn-primary px-5 py-2.5 text-sm"
                  onClick={handleSubmit}
                >
                  {editProduct ? "💾 Update" : "➕ Tambah"}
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
              Yakin ingin menghapus produk ini?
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

export default Products;
