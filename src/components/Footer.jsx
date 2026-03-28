import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="bg-dark-100 border-t border-gray-800 py-10 px-6 mt-16">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <h3 className="text-xl font-bold text-primary mb-3">TokoKu</h3>
          <p className="text-gray-500 text-sm leading-relaxed">
            Toko online terpercaya dengan produk berkualitas dan harga terbaik.
          </p>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3">Menu</h4>
          <ul className="flex flex-col gap-2 list-none">
            <li>
              <Link
                to="/"
                className="text-gray-500 hover:text-primary text-sm transition-colors"
              >
                Home
              </Link>
            </li>
            <li>
              <Link
                to="/catalog"
                className="text-gray-500 hover:text-primary text-sm transition-colors"
              >
                Katalog
              </Link>
            </li>
            <li>
              <Link
                to="/cart"
                className="text-gray-500 hover:text-primary text-sm transition-colors"
              >
                Keranjang
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3">Kontak</h4>
          <ul className="flex flex-col gap-2 list-none text-sm text-gray-500">
            <li>📧 info@tokoku.com</li>
            <li>📞 +62 812 3456 7890</li>
            <li>📍 Jakarta, Indonesia</li>
          </ul>
        </div>
      </div>
      <div className="max-w-6xl mx-auto border-t border-gray-800 mt-8 pt-6 text-center text-gray-600 text-sm">
        © {new Date().getFullYear()} TokoKu. All rights reserved.
      </div>
    </footer>
  );
}

export default Footer;
