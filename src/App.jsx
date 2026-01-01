import React, { useState, useEffect, createContext, useContext, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Toaster, toast } from 'react-hot-toast';

// ======================= CONTEXTS =======================
const CartContext = createContext();
const UserContext = createContext();

export const useCart = () => useContext(CartContext);
export const useUser = () => useContext(UserContext);

const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [showCartSidebar, setShowCartSidebar] = useState(false);

  useEffect(() => {
    const savedCart = localStorage.getItem('ritva_cart');
    if (savedCart) setCartItems(JSON.parse(savedCart));
  }, []);

  useEffect(() => {
    localStorage.setItem('ritva_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (product, quantity = 1) => {
    setCartItems(prev => {
      const existingItemIndex = prev.findIndex(item => item.id === product.id);
      if (existingItemIndex >= 0) {
        const updatedCart = [...prev];
        updatedCart[existingItemIndex] = {
          ...updatedCart[existingItemIndex],
          quantity: updatedCart[existingItemIndex].quantity + quantity
        };
        return updatedCart;
      } else {
        return [...prev, { ...product, quantity }];
      }
    });
    toast.success('Added to cart');
  };

  const removeFromCart = (productId) => {
    setCartItems(prev => prev.filter(item => item.id !== productId));
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity < 1) {
      removeFromCart(productId);
      return;
    }
    setCartItems(prev => prev.map(item => item.id === productId ? { ...item, quantity } : item));
  };

  const clearCart = () => {
    setCartItems([]);
    localStorage.removeItem('ritva_cart');
  };

  const getCartTotal = () => cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  const getCartCount = () => cartItems.reduce((total, item) => total + item.quantity, 0);

  return (
    <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, updateQuantity, clearCart, getCartTotal, getCartCount, showCartSidebar, setShowCartSidebar }}>
      {children}
    </CartContext.Provider>
  );
};

const UserProvider = ({ children }) => {
  const [user, setUser] = useState({ name: 'Alex Morgan', email: 'alex@example.com' });
  const [walletBalance] = useState(2500);
  const [wishlist, setWishlist] = useState([]);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const savedOrders = localStorage.getItem('ritva_orders');
    const savedWishlist = localStorage.getItem('ritva_wishlist');
    if (savedOrders) setOrders(JSON.parse(savedOrders));
    if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
  }, []);

  useEffect(() => {
    localStorage.setItem('ritva_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  const addToWishlist = (product) => {
    setWishlist(prev => {
      if (prev.some(item => item.id === product.id)) {
        return prev.filter(item => item.id !== product.id);
      }
      return [...prev, product];
    });
  };

  const addOrder = (order) => {
    const updatedOrders = [order, ...orders];
    setOrders(updatedOrders);
    localStorage.setItem('ritva_orders', JSON.stringify(updatedOrders));
  };

  return (
    <UserContext.Provider value={{ user, walletBalance, wishlist, addToWishlist, orders, addOrder }}>
      {children}
    </UserContext.Provider>
  );
};

// ======================= DATA =======================
const ALL_PRODUCTS = [
  { id: 1, category: 'Skincare', name: 'Glow Revival Serum', price: 1299, originalPrice: 1999, discount: 35, rating: 4.5, image: 'https://images.unsplash.com/photo-1556228578-9c360e1d8d34?w=500&h=500&fit=crop', description: 'Antioxidant-rich serum for radiant skin' },
  { id: 2, category: 'Makeup', name: 'Velvet Matte Lipstick', price: 899, originalPrice: 1499, discount: 40, rating: 4.7, image: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=500&h=500&fit=crop', description: 'Weightless matte finish with 12-hour wear' },
  { id: 3, category: 'Haircare', name: 'Scalp Revival Oil', price: 699, originalPrice: 1199, discount: 42, rating: 4.3, image: 'https://images.unsplash.com/photo-1552902865-b72c031ac5ea?w=500&h=500&fit=crop', description: 'Stimulating blend for hair growth' },
  { id: 4, category: 'Makeup', name: 'Skin Perfect CC Cream', price: 999, originalPrice: 1699, discount: 41, rating: 4.6, image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=500&h=500&fit=crop', description: 'SPF 50 with color correction' },
  { id: 5, category: 'Fragrance', name: 'Nuit Blanche Eau de Parfum', price: 2499, originalPrice: 3500, discount: 28, rating: 4.9, image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=500&h=500&fit=crop', description: 'Jasmine and sandalwood evening scent' },
  { id: 6, category: 'Skincare', name: 'Ceramide Repair Moisturizer', price: 1599, originalPrice: 2200, discount: 27, rating: 4.8, image: 'https://images.unsplash.com/photo-1556228578-9c360e1d8d34?w=500&h=500&fit=crop', description: 'Barrier repair for sensitive skin' },
  { id: 7, category: 'Haircare', name: 'Volume Boost Shampoo', price: 799, originalPrice: 1200, discount: 33, rating: 4.4, image: 'https://images.unsplash.com/photo-1552902865-b72c031ac5ea?w=500&h=500&fit=crop', description: 'Sulfate-free formula for fine hair' },
  { id: 8, category: 'Makeup', name: 'Lash Amplifier Mascara', price: 699, originalPrice: 1100, discount: 36, rating: 4.5, image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=500&h=500&fit=crop', description: 'Smudge-proof volumizing mascara' },
];

// ======================= FOOTER COMPONENT =======================
const Footer = () => {
  const quickLinks = [
    { path: '/', label: 'Home' },
    { path: '/skincare', label: 'Skincare' },
    { path: '/makeup', label: 'Makeup' },
    { path: '/haircare', label: 'Haircare' },
    { path: '/fragrance', label: 'Fragrance' },
    { path: '/about', label: 'About' },
  ];

  const policyLinks = [
    { path: '/privacy', label: 'Privacy Policy' },
    { path: '/terms', label: 'Terms of Service' },
    { path: '/shipping', label: 'Shipping Policy' },
    { path: '/returns', label: 'Returns & Exchanges' },
  ];

  return (
    <footer className="border-t border-gray-100 bg-gradient-to-b from-white to-gray-50">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand Section */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <span className="text-3xl font-cursive tracking-tight text-gray-800 relative">
                RITVA
                <div className="absolute -bottom-1 left-0 right-0 h-0.5 bg-gradient-to-r from-rose-300 to-amber-300"></div>
              </span>
            </div>
            <p className="text-sm text-gray-500 leading-relaxed max-w-xs">
              Where beauty meets intention. Curated rituals for your skin, hair, and soul.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-medium text-gray-900 uppercase tracking-wider mb-6">Quick Links</h3>
            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="text-sm text-gray-500 hover:text-gray-900 transition-colors flex items-center group"
                  >
                    <span className="w-1 h-1 bg-gray-300 rounded-full mr-2 group-hover:bg-gray-600"></span>
                    <span>{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Policies */}
          <div>
            <h3 className="text-sm font-medium text-gray-900 uppercase tracking-wider mb-6">Policies</h3>
            <ul className="space-y-3">
              {policyLinks.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="text-sm text-gray-500 hover:text-gray-900 transition-colors flex items-center group"
                  >
                    <span className="w-1 h-1 bg-gray-300 rounded-full mr-2 group-hover:bg-gray-600"></span>
                    <span>{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Social */}
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-medium text-gray-900 uppercase tracking-wider mb-6">Contact</h3>
              <div className="space-y-2 text-sm text-gray-500">
                <p className="flex items-start">
                  <svg className="w-4 h-4 mr-2 mt-0.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span>123 Beauty Street, Bandra West<br />Mumbai 400050, India</span>
                </p>
                <p className="flex items-center">
                  <svg className="w-4 h-4 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <span>hello@ritva.co</span>
                </p>
                <p className="flex items-center">
                  <svg className="w-4 h-4 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  <span>+91 98765 43210</span>
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-900 uppercase tracking-wider mb-4">Follow Us</h3>
              <div className="flex space-x-3">
                <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors text-gray-700 hover:text-pink-600">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                  </svg>
                </a>
                <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors text-gray-700 hover:text-blue-600">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                </a>
                <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors text-gray-700 hover:text-blue-400">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.213c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
                  </svg>
                </a>
                <a href="https://pinterest.com" target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors text-gray-700 hover:text-red-600">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 0C5.373 0 0 5.372 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738a.36.36 0 01.083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.631-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12 0-6.628-5.373-12-12-12z"/>
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-100 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-xs text-gray-400 mb-4 md:mb-0">
            © {new Date().getFullYear()} Ritva Beauty. All rights reserved.
          </p>
          <div className="flex items-center space-x-4">
            <span className="text-xs text-gray-400">Secure Payment</span>
            <span className="text-xs text-gray-400">•</span>
            <span className="text-xs text-gray-400">30-Day Return</span>
            <span className="text-xs text-gray-400">•</span>
            <span className="text-xs text-gray-400">Free Shipping</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

// ======================= UNIQUE COMPONENTS =======================
const FloatingNav = () => {
  const location = useLocation();
  const { wishlist } = useUser();
  const { cartItems } = useCart();
  
  const navItems = [
    { path: '/', label: 'Home' },
    { path: '/skincare', label: 'Skincare' },
    { path: '/makeup', label: 'Makeup' },
    { path: '/haircare', label: 'Haircare' },
    { path: '/fragrance', label: 'Fragrance' },
  ];

  return (
    <div className="fixed top-1/2 left-4 -translate-y-1/2 z-50 hidden md:block">
      <div className="relative">
        <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-px h-32 bg-gradient-to-b from-transparent via-gray-300 to-transparent"></div>
        <div className="space-y-8 pl-4">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path || 
              (item.path !== '/' && location.pathname.startsWith(item.path));
            
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`group relative flex items-center ${isActive ? 'text-rose-500' : 'text-gray-400 hover:text-gray-600'}`}
              >
                <span className={`text-xs font-medium transition-all duration-300 ${isActive ? 'scale-125' : 'group-hover:scale-110'}`}>
                  {item.label.charAt(0)}
                </span>
                <span className="absolute left-8 whitespace-nowrap text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-white px-2 py-1 rounded shadow-lg">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const Header = () => {
  const { cartItems } = useCart();
  const { wishlist } = useUser();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-100">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Menu Button and Logo */}
          <div className="flex items-center space-x-4">
            {/* Menu Button */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 rounded-full transition-colors lg:hidden"
            >
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            {/* Logo - Cursive */}
            <Link to="/" className="group">
              <span className="text-2xl font-cursive tracking-tight text-gray-800 relative">
                RITVA
                <div className="absolute -bottom-1 left-0 right-0 h-0.5 bg-gradient-to-r from-rose-300 to-amber-300 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-8">
            <Link to="/skincare" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">Skincare</Link>
            <Link to="/makeup" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">Makeup</Link>
            <Link to="/haircare" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">Haircare</Link>
            <Link to="/fragrance" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">Fragrance</Link>
            <Link to="/about" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">About</Link>
          </nav>

          {/* Search - Expandable */}
          <div className={`relative ${searchOpen ? 'w-64' : 'w-8'} transition-all duration-500`}>
            <div className="relative">
              <input
                type="text"
                placeholder={searchOpen ? "Search rituals..." : ""}
                className={`w-full bg-gray-50 rounded-full pl-10 pr-4 py-2 outline-none transition-all duration-500 ${searchOpen ? 'opacity-100' : 'opacity-0 w-0'}`}
              />
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="absolute left-0 top-1/2 -translate-y-1/2 p-2 text-gray-500 hover:text-gray-700 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-6">
            <Link to="/wishlist" className="relative">
              <div className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 rounded-full transition-colors">
                <svg className="w-4 h-4 text-gray-600" fill={wishlist.length > 0 ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={wishlist.length > 0 ? 0 : 1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white text-[10px] rounded-full flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <Link to="/cart" className="relative">
              <div className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 rounded-full transition-colors">
                <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              </div>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-black text-white text-[10px] rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>

            <Link to="/profile" className="relative group">
              <div className="w-8 h-8 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center">
                <span className="text-xs font-medium text-gray-600">AM</span>
              </div>
              <div className="absolute top-full right-0 mt-2 bg-white rounded-lg shadow-xl p-4 min-w-48 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300">
                <p className="text-sm font-medium">Alex Morgan</p>
                <p className="text-xs text-gray-500">Premium Member</p>
              </div>
            </Link>
          </div>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="lg:hidden mt-4 pb-4 border-t pt-4">
            <div className="flex flex-col space-y-3">
              <Link to="/skincare" className="text-sm text-gray-600 hover:text-gray-900 transition-colors py-2" onClick={() => setMenuOpen(false)}>Skincare</Link>
              <Link to="/makeup" className="text-sm text-gray-600 hover:text-gray-900 transition-colors py-2" onClick={() => setMenuOpen(false)}>Makeup</Link>
              <Link to="/haircare" className="text-sm text-gray-600 hover:text-gray-900 transition-colors py-2" onClick={() => setMenuOpen(false)}>Haircare</Link>
              <Link to="/fragrance" className="text-sm text-gray-600 hover:text-gray-900 transition-colors py-2" onClick={() => setMenuOpen(false)}>Fragrance</Link>
              <Link to="/about" className="text-sm text-gray-600 hover:text-gray-900 transition-colors py-2" onClick={() => setMenuOpen(false)}>About</Link>
              <Link to="/wishlist" className="text-sm text-gray-600 hover:text-gray-900 transition-colors py-2" onClick={() => setMenuOpen(false)}>Wishlist</Link>
              <Link to="/profile" className="text-sm text-gray-600 hover:text-gray-900 transition-colors py-2" onClick={() => setMenuOpen(false)}>Profile</Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { addToWishlist, wishlist } = useUser();
  const [isHovered, setIsHovered] = useState(false);
  const isLiked = wishlist.some(i => i.id === product.id);

  return (
    <div 
      className="group relative bg-white"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="aspect-square overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 relative">
        <img 
          src={product.image} 
          alt={product.name}
          className={`w-full h-full object-cover transition-all duration-700 ${isHovered ? 'scale-110' : 'scale-100'}`}
        />
        
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
        
        {/* Like button */}
        <button
          onClick={() => {
            addToWishlist(product);
            toast.success(isLiked ? "Removed from wishlist" : "Saved to wishlist");
          }}
          className="absolute top-3 right-3 w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110"
        >
          <svg className={`w-4 h-4 ${isLiked ? 'text-rose-500' : 'text-gray-400'}`} fill={isLiked ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>

        {/* Discount badge */}
        {product.discount > 0 && (
          <div className="absolute top-3 left-3 px-2 py-1 bg-white text-xs font-medium">
            -{product.discount}%
          </div>
        )}
      </div>

      <div className="p-3 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">
            {product.category}
          </span>
          <div className="flex items-center space-x-1">
            <svg className="w-3 h-3 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            <span className="text-xs text-gray-600">{product.rating}</span>
          </div>
        </div>

        <h3 className="text-sm font-medium text-gray-900 line-clamp-2 leading-snug">
          {product.name}
        </h3>

        <div className="flex items-end justify-between">
          <div>
            <span className="text-lg font-medium text-gray-900">₹{product.price}</span>
            {product.originalPrice > product.price && (
              <span className="ml-2 text-sm text-gray-400 line-through">₹{product.originalPrice}</span>
            )}
          </div>
          
          <button
            onClick={() => addToCart(product)}
            className="w-8 h-8 bg-black text-white rounded-full flex items-center justify-center hover:bg-gray-800 transition-colors group"
          >
            <svg className="w-4 h-4 transform group-hover:rotate-90 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
          </button>
        </div>
      </div>

      {/* Hover effect line */}
      <div className={`absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent transition-all duration-500 ${isHovered ? 'opacity-100' : 'opacity-0'}`}></div>
    </div>
  );
};

// ======================= UNIQUE PAGE COMPONENTS =======================
const HomePage = () => {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const featuredProducts = ALL_PRODUCTS.slice(0, 4);
  const categories = ['Skincare', 'Makeup', 'Haircare', 'Fragrance'];

  return (
    <div className="min-h-screen">
      {/* Hero Section with Parallax */}
      <div className="relative h-screen flex items-center justify-center overflow-hidden">
        <div 
          className="absolute inset-0 bg-gradient-to-br from-rose-50 via-white to-amber-50"
          style={{ transform: `translateY(${scrollY * 0.5}px)` }}
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,182,193,0.1)_0%,transparent_50%)]"></div>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(253,230,138,0.1)_0%,transparent_50%)]"></div>
        </div>
        
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <div className="mb-8">
            <div className="inline-block relative">
              <h1 className="text-6xl md:text-8xl font-cursive tracking-tight text-gray-900 mb-4">
                RITVA
              </h1>
              <div className="absolute -top-2 -right-2 w-4 h-4 bg-rose-400 rounded-full animate-pulse"></div>
              <div className="absolute -bottom-2 -left-2 w-3 h-3 bg-amber-400 rounded-full animate-pulse" style={{ animationDelay: '0.5s' }}></div>
            </div>
            <p className="text-lg md:text-xl text-gray-600 max-w-md mx-auto font-light">
              Where beauty meets intention. Curated rituals for your skin, hair, and soul.
            </p>
          </div>
          
          <div className="flex flex-wrap justify-center gap-4">
            <Link 
              to="/skincare" 
              className="px-8 py-3 bg-black text-white rounded-full text-sm font-medium hover:bg-gray-800 transition-colors"
            >
              Explore Rituals
            </Link>
            <Link 
              to="/about" 
              className="px-8 py-3 border border-gray-300 text-gray-700 rounded-full text-sm font-medium hover:border-gray-400 transition-colors"
            >
              Our Philosophy
            </Link>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
          <div className="animate-bounce">
            <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </div>
        </div>
      </div>

      {/* Featured Products */}
      <div className="container mx-auto px-4 py-20">
        <div className="flex items-center justify-between mb-12">
          <div>
            <h2 className="text-2xl font-light text-gray-900 mb-2">Curated Collection</h2>
            <p className="text-gray-500">Essentials for your daily ritual</p>
          </div>
          <Link to="/skincare" className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors">
            View all →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {featuredProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>

      {/* Categories */}
      <div className="container mx-auto px-4 py-20">
        <h2 className="text-2xl font-light text-gray-900 mb-12 text-center">Explore Rituals</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {categories.map((category, index) => (
            <Link
              key={category}
              to={`/${category.toLowerCase()}`}
              className="group relative aspect-square overflow-hidden rounded-2xl"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-gray-50 to-gray-100"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-4xl opacity-20 group-hover:opacity-30 transition-opacity duration-500">
                  {['S', 'M', 'H', 'F'][index]}
                </span>
              </div>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-lg font-medium text-gray-900 mb-2">{category}</span>
                <span className="text-xs text-gray-500 group-hover:text-gray-700 transition-colors">
                  Explore →
                </span>
              </div>
              <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-5 transition-opacity duration-500"></div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

const CategoryPage = ({ category }) => {
  const filtered = ALL_PRODUCTS.filter(p => p.category === category);
  const [sortBy, setSortBy] = useState('featured');

  return (
    <div className="min-h-screen">
      {/* Category Header */}
      <div className="relative py-20 overflow-hidden bg-gray-50 border-b">
        <div className="container mx-auto px-4 relative z-10 text-center md:text-left">
          <h1 className="text-5xl font-light text-gray-900 mb-4 tracking-tight">{category}</h1>
          <p className="text-gray-500 max-w-md">
            {category === 'Skincare' && 'Nourish your skin with science-backed formulations.'}
            {category === 'Makeup' && 'Enhance your natural beauty with clean, weightless formulas.'}
            {category === 'Haircare' && 'Transform your hair health with botanical extracts.'}
            {category === 'Fragrance' && 'Discover unique scents that tell your personal story.'}
          </p>
        </div>
      </div>

      {/* Products Grid */}
      <div className="container mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-12">
          <span className="text-xs font-medium uppercase tracking-widest text-gray-400">
            {filtered.length} Rituals Found
          </span>
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <span>Sort:</span>
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent font-medium focus:outline-none cursor-pointer"
            >
              <option value="featured">Featured</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-24 border border-dashed rounded-3xl">
            <div className="text-3xl mb-4 opacity-10">R</div>
            <p className="text-gray-400 font-light">No rituals available in this category yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
            {filtered.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const ProductDetailPage = () => {
  const { id } = useParams();
  const product = ALL_PRODUCTS.find(p => p.id === parseInt(id));
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const navigate = useNavigate();

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl opacity-20 mb-4">R</div>
          <h2 className="text-xl font-light mb-2">Product not found</h2>
          <button
            onClick={() => navigate('/')}
            className="text-sm text-gray-600 hover:text-gray-900"
          >
            Return home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-12">
        <button
          onClick={() => navigate(-1)}
          className="mb-8 text-sm text-gray-500 hover:text-gray-700 flex items-center"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back
        </button>

        <div className="grid md:grid-cols-2 gap-12">
          {/* Image Gallery */}
          <div>
            <div className="aspect-square overflow-hidden rounded-2xl bg-gradient-to-br from-gray-50 to-gray-100 mb-4">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Product Info */}
          <div>
            <div className="mb-6">
              <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                {product.category}
              </span>
              <h1 className="text-3xl font-light text-gray-900 mt-2 mb-4">{product.name}</h1>
              
              <div className="flex items-center space-x-4 mb-6">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <svg
                      key={i}
                      className={`w-4 h-4 ${i < Math.floor(product.rating) ? 'text-amber-400' : 'text-gray-300'}`}
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                  <span className="ml-2 text-sm text-gray-600">{product.rating}</span>
                </div>
              </div>
            </div>

            <div className="mb-8">
              <p className="text-gray-600 leading-relaxed">{product.description}</p>
            </div>

            <div className="mb-8">
              <div className="flex items-baseline mb-6">
                <span className="text-3xl font-medium text-gray-900">₹{product.price}</span>
                {product.originalPrice > product.price && (
                  <>
                    <span className="ml-3 text-lg text-gray-400 line-through">₹{product.originalPrice}</span>
                    <span className="ml-3 px-2 py-1 bg-rose-50 text-rose-600 text-xs font-medium">
                      Save {product.discount}%
                    </span>
                  </>
                )}
              </div>

              <div className="flex items-center space-x-4 mb-8">
                <div className="flex items-center border rounded-full">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-12 h-12 flex items-center justify-center text-gray-500 hover:text-gray-700"
                  >
                    −
                  </button>
                  <span className="w-12 text-center">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-12 h-12 flex items-center justify-center text-gray-500 hover:text-gray-700"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <button
                  onClick={() => addToCart(product, quantity)}
                  className="w-full py-4 bg-black text-white rounded-full font-medium hover:bg-gray-800 transition-colors"
                >
                  Add to Cart — ₹{product.price * quantity}
                </button>
                <button
                  onClick={() => {
                    addToCart(product, quantity);
                    navigate('/cart');
                  }}
                  className="w-full py-4 border border-gray-300 text-gray-700 rounded-full font-medium hover:border-gray-400 transition-colors"
                >
                  Buy Now
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const CartPage = () => {
  const { cartItems, updateQuantity, getCartTotal } = useCart();
  const navigate = useNavigate();

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl opacity-20 mb-4">R</div>
          <h2 className="text-xl font-light mb-2">Your cart is empty</h2>
          <p className="text-gray-500 mb-6">Add items to begin your ritual</p>
          <button
            onClick={() => navigate('/')}
            className="text-sm text-gray-600 hover:text-gray-900 border-b border-transparent hover:border-gray-600 pb-1"
          >
            Explore products
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-12">
        <h1 className="text-3xl font-light mb-8">Your Cart</h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-6">
            {cartItems.map(item => (
              <div key={item.id} className="flex items-center p-4 hover:bg-gray-50 rounded-2xl transition-colors">
                <div className="w-24 h-24 rounded-xl overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                </div>
                
                <div className="ml-6 flex-1">
                  <h3 className="font-medium text-gray-900">{item.name}</h3>
                  <p className="text-sm text-gray-500 mt-1">{item.category}</p>
                  
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center border rounded-full">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-gray-700"
                        >
                          −
                        </button>
                        <span className="w-8 text-center text-sm">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-gray-700"
                        >
                          +
                        </button>
                      </div>
                      
                      <button
                        onClick={() => updateQuantity(item.id, 0)}
                        className="text-sm text-gray-500 hover:text-gray-700"
                      >
                        Remove
                      </button>
                    </div>
                    
                    <div className="text-right">
                      <div className="font-medium text-gray-900">₹{item.price * item.quantity}</div>
                      <div className="text-sm text-gray-500">₹{item.price} each</div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 bg-white rounded-2xl border p-6">
              <h2 className="text-lg font-medium mb-6">Order Summary</h2>
              
              <div className="space-y-4 mb-6">
                {cartItems.map(item => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-gray-600">{item.name} × {item.quantity}</span>
                    <span>₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>
              
              <div className="border-t pt-4 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal</span>
                  <span>₹{getCartTotal()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Shipping</span>
                  <span className="text-green-600">Free</span>
                </div>
              </div>
              
              <div className="border-t pt-4 mt-4">
                <div className="flex justify-between items-center mb-6">
                  <span className="font-medium">Total</span>
                  <span className="text-xl font-medium">₹{getCartTotal()}</span>
                </div>
                
                <button
                  onClick={() => navigate('/checkout')}
                  className="w-full py-3 bg-black text-white rounded-full font-medium hover:bg-gray-800 transition-colors"
                >
                  Proceed to Checkout
                </button>
                
                <p className="text-xs text-gray-500 text-center mt-4">
                  Free shipping on all orders • 30-day return policy
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const CheckoutPage = () => {
  const { cartItems, getCartTotal, clearCart } = useCart();
  const { addOrder } = useUser();
  const navigate = useNavigate();
  const [placed, setPlaced] = useState(false);
  const [step, setStep] = useState(1);

  const handleSubmit = (e) => {
    e.preventDefault();
    const newOrder = {
      id: Math.floor(Math.random() * 900000) + 100000,
      date: new Date().toLocaleDateString('en-IN'),
      items: cartItems,
      total: getCartTotal()
    };
    addOrder(newOrder);
    setPlaced(true);
    setTimeout(() => {
      clearCart();
      navigate('/profile');
    }, 3000);
  };

  if (placed) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-green-50 to-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-xl font-light mb-2">Order Confirmed</h2>
          <p className="text-gray-500">Thank you for your purchase</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-12 max-w-2xl">
        {/* Progress Steps */}
        <div className="flex items-center justify-center mb-12">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= s ? 'bg-black text-white' : 'bg-gray-100 text-gray-400'}`}>
                {s}
              </div>
              {s < 3 && (
                <div className={`w-16 h-px ${step > s ? 'bg-black' : 'bg-gray-200'}`}></div>
              )}
            </div>
          ))}
        </div>

        {step === 1 && (
          <div className="space-y-6">
            <h2 className="text-2xl font-light mb-6">Shipping Information</h2>
            <form className="space-y-4">
              <input placeholder="Full Name" className="w-full p-3 border-b focus:outline-none focus:border-black" />
              <input placeholder="Address" className="w-full p-3 border-b focus:outline-none focus:border-black" />
              <div className="grid grid-cols-2 gap-4">
                <input placeholder="City" className="p-3 border-b focus:outline-none focus:border-black" />
                <input placeholder="PIN Code" className="p-3 border-b focus:outline-none focus:border-black" />
              </div>
              <input placeholder="Phone Number" className="w-full p-3 border-b focus:outline-none focus:border-black" />
              <button
                type="button"
                onClick={() => setStep(2)}
                className="w-full py-3 bg-black text-white rounded-full font-medium mt-8"
              >
                Continue to Payment
              </button>
            </form>
          </div>
        )}

        {step === 2 && (
          <div>
            <h2 className="text-2xl font-light mb-6">Payment Method</h2>
            <div className="space-y-4 mb-8">
              {['Cash on Delivery', 'Credit Card', 'UPI', 'Wallet'].map((method) => (
                <label key={method} className="flex items-center p-4 border rounded-2xl cursor-pointer hover:border-gray-400">
                  <input type="radio" name="payment" className="mr-3" />
                  <span>{method}</span>
                </label>
              ))}
            </div>
            <div className="border-t pt-6">
              <div className="flex justify-between items-center mb-6">
                <span className="font-medium">Total</span>
                <span className="text-xl font-medium">₹{getCartTotal()}</span>
              </div>
              <button
                onClick={handleSubmit}
                className="w-full py-3 bg-black text-white rounded-full font-medium"
              >
                Place Order
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const WishlistPage = () => {
  const { wishlist } = useUser();

  if (wishlist.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl opacity-20 mb-4">R</div>
          <h2 className="text-xl font-light mb-2">Your wishlist is empty</h2>
          <p className="text-gray-500">Save products you love here</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-12">
        <h1 className="text-3xl font-light mb-8">Wishlist ({wishlist.length})</h1>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {wishlist.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </div>
  );
};

const ProfilePage = () => {
  const { user, walletBalance, orders } = useUser();
  const [activeTab, setActiveTab] = useState('profile');

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-12">
        {/* Profile Header */}
        <div className="flex items-start justify-between mb-12">
          <div>
            <h1 className="text-3xl font-light mb-2">{user.name}</h1>
            <p className="text-gray-500">{user.email}</p>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-500 mb-1">Wallet Balance</div>
            <div className="text-2xl font-medium">₹{walletBalance}</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b mb-8">
          {[
            { id: 'profile', label: 'Profile' },
            { id: 'orders', label: 'Orders' },
            { id: 'address', label: 'Addresses' },
            { id: 'settings', label: 'Settings' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 text-sm font-medium ${activeTab === tab.id ? 'text-black border-b-2 border-black' : 'text-gray-500'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        {activeTab === 'profile' && (
          <div className="max-w-md space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
              <input value={user.name} className="w-full p-3 border rounded-lg" readOnly />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input value={user.email} className="w-full p-3 border rounded-lg" readOnly />
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-4xl opacity-20 mb-4">R</div>
                <p className="text-gray-500">No orders yet</p>
              </div>
            ) : (
              orders.map(order => (
                <div key={order.id} className="border rounded-2xl p-6 hover:shadow-sm transition-shadow">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <div className="font-medium">Order #{order.id}</div>
                      <div className="text-sm text-gray-500">{order.date}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">₹{order.total}</div>
                      <div className="text-sm text-green-600">Delivered</div>
                    </div>
                  </div>
                  <div className="border-t pt-4">
                    {order.items.map(item => (
                      <div key={item.id} className="flex items-center justify-between text-sm py-2">
                        <span>{item.name} × {item.quantity}</span>
                        <span>₹{item.price * item.quantity}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// ======================= MAIN APP =======================
function App() {
  return (
    <Router>
      <UserProvider>
        <CartProvider>
          <div className="min-h-screen bg-white text-gray-900" style={{ fontFamily: "'Inter', sans-serif" }}>
            <FloatingNav />
            <Header />
            <main>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/product/:id" element={<ProductDetailPage />} />
                <Route path="/skincare" element={<CategoryPage category="Skincare" />} />
                <Route path="/makeup" element={<CategoryPage category="Makeup" />} />
                <Route path="/haircare" element={<CategoryPage category="Haircare" />} />
                <Route path="/fragrance" element={<CategoryPage category="Fragrance" />} />
                <Route path="/wishlist" element={<WishlistPage />} />
                <Route path="/privacy" element={<PolicyPage title="Privacy Policy" />} />
                <Route path="/terms" element={<PolicyPage title="Terms of Service" />} />
                <Route path="/shipping" element={<PolicyPage title="Shipping Policy" />} />
                <Route path="/returns" element={<PolicyPage title="Returns & Exchanges" />} />
                <Route path="/about" element={
                  <div className="min-h-screen flex items-center justify-center">
                    <div className="text-center max-w-md px-4">
                      <h1 className="text-3xl font-cursive mb-6">About Ritva</h1>
                      <p className="text-gray-600 leading-relaxed">
                        We believe beauty is an intimate ritual, not a routine. 
                        Each product is crafted with intention, blending science 
                        with soul to create moments of self-care.
                      </p>
                    </div>
                  </div>
                } />
              </Routes>
            </main>
            <Footer />
            <Toaster 
              position="bottom-center"
              toastOptions={{
                duration: 2000,
                style: {
                  background: '#000',
                  color: '#fff',
                  borderRadius: '8px',
                },
              }}
            />
          </div>
        </CartProvider>
      </UserProvider>
    </Router>
  );
}

// ======================= POLICY PAGE COMPONENT =======================
const PolicyPage = ({ title }) => {
  return (
    <div className="min-h-screen py-20">
      <div className="container mx-auto px-4 max-w-3xl">
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-cursive mb-4">{title}</h1>
          <p className="text-gray-500">Last updated: {new Date().toLocaleDateString('en-IN')}</p>
        </div>
        
        <div className="prose prose-gray max-w-none">
          <div className="space-y-8">
            <section>
              <h2 className="text-xl font-medium mb-4">Introduction</h2>
              <p className="text-gray-600 leading-relaxed">
                At Ritva, we are committed to protecting your privacy and ensuring a safe online experience. 
                This policy outlines how we collect, use, and safeguard your personal information.
              </p>
            </section>
            
            <section>
              <h2 className="text-xl font-medium mb-4">Information Collection</h2>
              <p className="text-gray-600 leading-relaxed">
                We collect information you provide directly when you create an account, make a purchase, 
                or communicate with us. This includes your name, email address, shipping address, and payment information.
              </p>
            </section>
            
            <section>
              <h2 className="text-xl font-medium mb-4">Data Security</h2>
              <p className="text-gray-600 leading-relaxed">
                Your personal information is protected using industry-standard encryption and security measures. 
                We never store your complete payment details on our servers.
              </p>
            </section>
            
            <section>
              <h2 className="text-xl font-medium mb-4">Contact Us</h2>
              <p className="text-gray-600 leading-relaxed">
                If you have any questions about this policy, please contact us at:
                <br />
                <span className="font-medium">privacy@ritva.co</span>
                <br />
                <span className="font-medium">123 Beauty Street, Bandra West, Mumbai 400050</span>
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;