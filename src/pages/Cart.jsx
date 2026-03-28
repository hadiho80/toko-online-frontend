import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useCart } from "../context/CartContext";
import API_URL from "../config";

function Cart() {
  const { cart, removeFromCart, updateQty, clearCart, totalItems, totalPrice } =
    useCart();

  const formatPrice = (price) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price);

  const handleRemove = (id, nama) => {
    removeFromCart(id);
    toast.success(`${nama} dihapus dari keranjang`);
  };

  const handleCheckout = () => {
    toast.success("Fitur checkout segera hadir! 🎉");
  };

  return (
    <div className="min-h-screen bg-dark-300">
      <Navbar />

      <div className="max-w-6xl mx-auto px-6 py-10">
        <h1 className="section-title mb-2">Keranjang Belanja</h1>
        <p className="text-gray-500 mb-8">{totalItems} item</p>

        {cart.length === 0 ? (
          <div className="text-center py-32">
            <div className="text-8xl mb-6">🛒</div>
            <p className="text-gray-400 text-xl mb-3">Keranjang kamu kosong</p>
            <p className="text-gray-600 mb-8">
              Yuk mulai belanja produk pilihan!
            </p>
            <Link to="/catalog" className="btn-primary">
              Mulai Belanja
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 flex flex-col gap-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-400 text-sm">
                  {totalItems} produk
                </span>
                <button
                  className="text-red-400 text-sm hover:text-red-300 transition-colors"
                  onClick={() => {
                    clearCart();
                    toast.success("Keranjang dikosongkan");
                  }}
                >
                  🗑️ Kosongkan Keranjang
                </button>
              </div>

              {cart.map((item, i) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.05 }}
                  className="card p-4 flex gap-4 items-center"
                >
                  {/* Gambar */}
                  <div className="w-20 h-20 bg-dark-300 rounded-lg overflow-hidden flex-shrink-0">
                    {item.gambar ? (
                      <img
                        src={`${API_URL}/uploads/${item.gambar}`}
                        alt={item.nama}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-3xl">
                        🛍️
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/product/${item.id}`}
                      className="text-white font-semibold hover:text-primary transition-colors line-clamp-1"
                    >
                      {item.nama}
                    </Link>
                    <p className="text-primary font-bold mt-1">
                      {formatPrice(item.harga)}
                    </p>
                  </div>

                  {/* Qty */}
                  <div className="flex items-center gap-2 bg-dark-300 rounded-lg border border-gray-700 p-1">
                    <button
                      className="w-7 h-7 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
                      onClick={() => updateQty(item.id, item.qty - 1)}
                    >
                      −
                    </button>
                    <span className="w-6 text-center text-white text-sm font-semibold">
                      {item.qty}
                    </span>
                    <button
                      className="w-7 h-7 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
                      onClick={() => updateQty(item.id, item.qty + 1)}
                    >
                      +
                    </button>
                  </div>

                  {/* Subtotal */}
                  <div className="text-right flex-shrink-0">
                    <p className="text-white font-bold text-sm">
                      {formatPrice(item.harga * item.qty)}
                    </p>
                    <button
                      className="text-red-400 text-xs hover:text-red-300 transition-colors mt-1"
                      onClick={() => handleRemove(item.id, item.nama)}
                    >
                      Hapus
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Summary */}
            <div className="lg:col-span-1">
              <div className="card p-6 sticky top-24">
                <h3 className="text-white font-bold text-lg mb-6">
                  Ringkasan Pesanan
                </h3>

                <div className="flex flex-col gap-3 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">
                      Subtotal ({totalItems} item)
                    </span>
                    <span className="text-white">
                      {formatPrice(totalPrice)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Ongkos Kirim</span>
                    <span className="text-green-400 font-medium">Gratis</span>
                  </div>
                  <div className="border-t border-gray-700 pt-3 flex justify-between">
                    <span className="text-white font-bold">Total</span>
                    <span className="text-primary font-bold text-xl">
                      {formatPrice(totalPrice)}
                    </span>
                  </div>
                </div>

                <button
                  className="btn-primary w-full mb-3 text-center"
                  onClick={handleCheckout}
                >
                  Checkout Sekarang →
                </button>
                <Link
                  to="/catalog"
                  className="btn-outline w-full text-center block"
                >
                  Lanjut Belanja
                </Link>

                <div className="mt-6 flex flex-col gap-2">
                  {[
                    "🔒 Pembayaran 100% Aman",
                    "🚚 Gratis Ongkir",
                    "↩️ Garansi 7 Hari",
                  ].map((item, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-2 text-xs text-gray-500"
                    >
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}

export default Cart;
