/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, createContext, useContext } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShoppingBag, 
  Menu, 
  X, 
  Globe, 
  Scissors, 
  Instagram, 
  MessageSquare, 
  Phone, 
  MapPin, 
  ShieldCheck, 
  RotateCcw, 
  ArrowRight,
  ChevronRight,
  TrendingUp,
  Award
} from 'lucide-react';
import { Language, Product, TranslationDict, CartItem } from './types';
import { translations } from './i18n/translations';

// --- Context & State ---
const LanguageContext = createContext<{
  lang: Language;
  setLang: (l: Language) => void;
  t: TranslationDict;
}>({
  lang: 'pl',
  setLang: () => {},
  t: translations.pl
});

const CartContext = createContext<{
  cart: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, delta: number) => void;
  cartCount: number;
  totalPrice: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
}>({
  cart: [],
  addToCart: () => {},
  removeFromCart: () => {},
  updateQuantity: () => {},
  cartCount: 0,
  totalPrice: 0,
  isCartOpen: false,
  setIsCartOpen: () => {}
});

const CartProvider = ({ children }: { children: React.ReactNode }) => {
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('hair_family_cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('hair_family_cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product: Product, selectedVariant?: string) => {
    setCart(prev => {
      const cartItemId = selectedVariant ? `${product.id}-${selectedVariant}` : product.id;
      const existing = prev.find(item => {
        const itemId = item.selectedVariant ? `${item.id}-${item.selectedVariant}` : item.id;
        return itemId === cartItemId;
      });

      if (existing) {
        return prev.map(item => {
          const itemId = item.selectedVariant ? `${item.id}-${item.selectedVariant}` : item.id;
          return itemId === cartItemId ? { ...item, quantity: item.quantity + 1 } : item;
        });
      }
      return [...prev, { ...product, quantity: 1, selectedVariant }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (cartItemId: string) => {
    setCart(prev => prev.filter(item => {
      const itemId = item.selectedVariant ? `${item.id}-${item.selectedVariant}` : item.id;
      return itemId !== cartItemId;
    }));
  };

  const updateQuantity = (cartItemId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      const itemId = item.selectedVariant ? `${item.id}-${item.selectedVariant}` : item.id;
      if (itemId === cartItemId) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const totalPrice = cart.reduce((acc, item) => acc + (item.discountPrice || item.pricePln) * item.quantity, 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, cartCount, totalPrice, isCartOpen, setIsCartOpen }}>
      {children}
    </CartContext.Provider>
  );
};

// --- Mock Data ---
const PRODUCTS: Product[] = [
  {
    id: 'h1',
    name: 'Delux Slavic Hair',
    category: 'extensions',
    pricePln: 12,
    priceEur: 3,
    image: 'https://images.unsplash.com/photo-1620331311520-246d655f0561?q=80&w=2070&auto=format&fit=crop',
    variants: ['40cm', '50cm', '60cm'],
    weight: '100g'
  },
  {
    id: 'a1',
    name: 'Professional Scissors',
    category: 'accessories',
    pricePln: 100,
    priceEur: 24,
    image: 'https://images.unsplash.com/photo-1590540178970-13f9f8c6e26b?q=80&w=2080&auto=format&fit=crop'
  },
  {
    id: 'w1',
    name: 'Premium Virgin Wig',
    category: 'wigs',
    pricePln: 2000,
    priceEur: 470,
    discountPrice: 1700,
    image: 'https://images.unsplash.com/photo-1550481002-1436fd113885?q=80&w=1780&auto=format&fit=crop',
    length: '55cm',
    weight: '176g'
  },
  {
    id: 'a2',
    name: 'Extension Tools Set',
    category: 'accessories',
    pricePln: 200,
    priceEur: 49,
    image: 'https://images.unsplash.com/photo-1614741400262-67509c3132cc?q=80&w=2070&auto=format&fit=crop'
  }
];

// --- Components ---

const Navbar = () => {
  const { lang, setLang, t } = useContext(LanguageContext);
  const { cartCount, setIsCartOpen } = useContext(CartContext);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${isScrolled ? 'glass py-3 shadow-sm' : 'bg-transparent py-5'}`}>
      <div className="container mx-auto px-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-brand-pink flex items-center justify-center rounded-full text-white shadow-lg">
            <Scissors size={20} />
          </div>
          <span className="text-xl font-bold tracking-tighter text-brand-dark font-serif">HAIR FAMILY</span>
        </div>

        {/* Desktop Nav */}
        <div className="hidden lg:flex items-center gap-8">
          {Object.entries(t.nav).filter(([key]) => key !== 'categories').map(([key, label]) => (
            <a key={key} href={`#${key}`} className="text-sm font-medium hover:text-brand-magenta transition-colors">
              {String(label)}
            </a>
          ))}
        </div>

        <div className="hidden lg:flex items-center gap-4">
          <div className="flex items-center gap-1 glass px-3 py-1.5 rounded-full border border-gray-200">
            <Globe size={14} className="text-gray-400" />
            <select 
              value={lang} 
              onChange={(e) => setLang(e.target.value as Language)}
              className="bg-transparent text-xs font-semibold outline-none cursor-pointer"
            >
              <option value="pl">PL</option>
              <option value="ua">UA</option>
              <option value="en">EN</option>
              <option value="ru">RU</option>
            </select>
          </div>
          <button 
            onClick={() => setIsCartOpen(true)}
            className="p-2 hover:bg-brand-pink/10 rounded-full transition-colors relative"
          >
            <ShoppingBag size={20} />
            <span className="absolute top-1 right-1 w-4 h-4 bg-brand-magenta text-[10px] text-white flex items-center justify-center rounded-full">
              {cartCount}
            </span>
          </button>
        </div>

        {/* Mobile Toggle */}
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="lg:hidden p-2">
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full left-0 w-full bg-white shadow-xl border-t border-gray-100 p-6 lg:hidden"
          >
            <div className="flex flex-col gap-6">
              {Object.entries(t.nav).filter(([key]) => key !== 'categories').map(([key, label]) => (
                <a key={key} href={`#${key}`} onClick={() => setIsMobileMenuOpen(false)} className="text-lg font-medium">
                  {String(label)}
                </a>
              ))}
              <hr />
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Language</span>
                <div className="flex gap-2">
                   {['pl', 'ua', 'en', 'ru'].map((l) => (
                     <button 
                      key={l} 
                      onClick={() => { setLang(l as Language); setIsMobileMenuOpen(false); }}
                      className={`px-3 py-1 rounded-md text-xs font-bold ${lang === l ? 'bg-brand-pink text-white' : 'bg-gray-100'}`}
                     >
                       {l.toUpperCase()}
                     </button>
                   ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const ProductCard = ({ product }: { product: Product, key?: string }) => {
  const { t } = useContext(LanguageContext);
  const { addToCart } = useContext(CartContext);
  const [selectedVariant, setSelectedVariant] = useState<string | undefined>(
    product.variants && product.variants.length > 0 ? product.variants[0] : undefined
  );
  
  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className="group relative bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 border border-gray-100 flex flex-col h-full"
    >
      {product.discountPrice && (
        <div className="absolute top-4 left-4 z-10 bg-brand-magenta text-white px-3 py-1 rounded-full text-xs font-bold">
          SALE
        </div>
      )}
      <div className="relative aspect-[4/5] overflow-hidden">
        <img 
          src={product.image} 
          alt={product.name} 
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
          <button 
            onClick={() => addToCart(product, selectedVariant)}
            className="w-full bg-white py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 hover:bg-brand-pink hover:text-white transition-colors"
          >
            <ShoppingBag size={14} />
            {t.products.addToCart}
          </button>
        </div>
      </div>
      <div className="p-5 flex flex-col flex-1">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-semibold text-gray-900 group-hover:text-brand-magenta transition-colors line-clamp-1">{product.name}</h3>
          <p className="font-bold text-lg whitespace-nowrap">
            {product.discountPrice ? (
              <span className="flex flex-col items-end">
                <span className="text-xs text-gray-400 line-through">{product.pricePln} PLN</span>
                <span className="text-brand-magenta">{product.discountPrice} PLN</span>
              </span>
            ) : (
              <span>{product.pricePln} <span className="text-xs font-normal text-gray-500">PLN</span></span>
            )}
          </p>
        </div>

        {product.variants && product.variants.length > 0 && (
          <div className="mt-2 mb-3">
            <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-1.5">{t.products.variants}</p>
            <div className="flex flex-wrap gap-2">
              {product.variants.map((v) => (
                <button
                  key={v}
                  onClick={() => setSelectedVariant(v)}
                  className={`px-3 py-1 rounded-md text-[10px] font-bold transition-all border ${
                    selectedVariant === v 
                    ? 'bg-brand-pink border-brand-pink text-white shadow-sm' 
                    : 'bg-white border-gray-200 text-gray-400 hover:border-brand-pink hover:text-brand-pink'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-2 mt-auto">
          {product.length && <span className="text-[10px] text-gray-400 uppercase tracking-widest">{product.length} / {product.weight}</span>}
        </div>
      </div>
    </motion.div>
  );
};

const Hero = () => {
  const { t } = useContext(LanguageContext);
  
  return (
    <section className="relative min-h-[90vh] flex items-center pt-20 overflow-hidden bg-[#FFF5F8]">
      {/* Abstract Background Shapes */}
      <div className="absolute top-0 right-0 w-1/2 h-full bg-brand-pink/5 rounded-l-full blur-3xl -z-10" />
      <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-brand-magenta/5 rounded-full blur-3xl -z-10 text-brand-pink" />
      
      <div className="container mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <motion.div
           initial={{ opacity: 0, x: -50 }}
           animate={{ opacity: 1, x: 0 }}
           transition={{ duration: 0.8 }}
        >
          <div className="inline-flex items-center gap-2 bg-white px-4 py-1.5 rounded-full shadow-sm mb-6 border border-brand-pink/20">
             <TrendingUp size={16} className="text-brand-magenta" />
             <span className="text-xs font-bold text-brand-magenta tracking-wider uppercase">Official Wholesale Partner</span>
          </div>
          <h1 className="text-5xl lg:text-7xl font-bold leading-tight mb-6 font-serif text-brand-dark">
            {t.hero.title}
          </h1>
          <p className="text-lg text-gray-600 mb-10 max-w-lg leading-relaxed">
            {t.hero.subtitle} Explore the finest selection of hair extensions and professional tools.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <button className="bg-brand-magenta text-white px-8 py-4 rounded-full font-bold shadow-xl shadow-brand-magenta/20 hover:scale-105 transition-transform flex items-center justify-center gap-2">
              {t.hero.shopNow} <ArrowRight size={18} />
            </button>
            <button className="bg-white border-2 border-brand-pink/30 text-brand-dark px-8 py-4 rounded-full font-bold hover:bg-brand-pink/5 transition-colors">
              {t.hero.bookSalon}
            </button>
          </div>
          
          <div className="mt-12 flex items-center gap-8">
            <div>
              <p className="text-2xl font-bold text-brand-dark font-serif">1000kg+</p>
              <p className="text-xs uppercase tracking-widest text-gray-400">Stock Ready</p>
            </div>
            <div className="w-px h-8 bg-gray-200" />
            <div>
              <p className="text-2xl font-bold text-brand-dark font-serif">Worldwide</p>
              <p className="text-xs uppercase tracking-widest text-gray-400">Shipping</p>
            </div>
            <div className="w-px h-8 bg-gray-200" />
            <div>
               <div className="flex -space-x-2">
                 {[
                   "https://images.unsplash.com/photo-1580618672591-eb180b1a973f?q=80&w=100&auto=format&fit=crop",
                   "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=100&auto=format&fit=crop",
                   "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?q=80&w=100&auto=format&fit=crop"
                 ].map((src, i) => (
                   <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-gray-200 overflow-hidden">
                     <img src={src} alt="customer review avatar" loading="lazy" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                   </div>
                 ))}
               </div>
               <p className="text-xs uppercase tracking-widest text-gray-400 mt-1">5k+ Reviews</p>
            </div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1 }}
          className="relative"
        >
          <div className="relative rounded-[40px] overflow-hidden shadow-2xl z-10 aspect-[4/5] lg:aspect-auto lg:h-[600px]">
            <img 
              src="https://images.unsplash.com/photo-1519699047748-de8e457a634e?q=80&w=2069&auto=format&fit=crop" 
              className="w-full h-full object-cover" 
              alt="Premium hair salon showcase with long flowing hair" 
              referrerPolicy="no-referrer"
            />
            {/* Overlay badge */}
            <div className="absolute bottom-8 left-8 glass p-6 rounded-3xl max-w-[200px] shadow-lg animate-bounce-slow">
              <div className="text-brand-magenta mb-2">
                <Award size={24} />
              </div>
              <p className="text-sm font-bold leading-tight">Best Quality Virgin Hair 2024</p>
            </div>
          </div>
          {/* Subtle Pinkish Overlay for Text Readability Logic (Visual check) */}
          <div className="absolute inset-0 bg-brand-pink/5 z-0 rounded-[40px]" />
          {/* Background circles */}
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-brand-pink rounded-full mix-blend-multiply filter blur-2xl opacity-30 animate-pulse" />
          <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-brand-magenta rounded-full mix-blend-multiply filter blur-2xl opacity-30 animate-pulse delay-700" />
        </motion.div>
      </div>
    </section>
  );
};

const CategoriesGrid = () => {
  const { t } = useContext(LanguageContext);
  const categories = [
    { title: t.nav.categories.extensions, img: 'https://images.unsplash.com/photo-1492106087820-71f1a00d2b11?q=80&w=1974&auto=format&fit=crop', count: '800+ Products', alt: 'Healthy blonde waves hair extensions' },
    { title: t.nav.categories.accessories, img: 'https://images.unsplash.com/photo-1633681926015-ec1cb951f392?q=80&w=2070&auto=format&fit=crop', count: '150+ Products', alt: 'Professional hair salon tools and accessories' },
    { title: t.nav.categories.wigs, img: 'https://images.unsplash.com/photo-1550481001-4436fd113885?q=80&w=2070&auto=format&fit=crop', count: '50+ Products', alt: 'Premium human hair wigs display' }
  ];

  return (
    <section className="py-20 bg-white" id="shop">
      <div className="container mx-auto px-6">
        <div className="flex justify-between items-end mb-12">
          <div>
            <h2 className="text-3xl font-bold font-serif mb-2">Top Categories</h2>
            <div className="h-1.5 w-12 bg-brand-pink rounded-full" />
          </div>
          <button className="text-brand-magenta font-bold flex items-center gap-2 group">
            View All Shop <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {categories.map((cat, idx) => (
            <motion.div 
              key={idx}
              whileHover={{ y: -10 }}
              className="relative rounded-3xl overflow-hidden aspect-video md:aspect-[3/4] group cursor-pointer shadow-lg"
            >
              <img 
                src={cat.img} 
                alt={cat.alt} 
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-8 flex flex-col justify-end">
                <p className="text-brand-pink text-xs font-bold tracking-widest uppercase mb-2">{cat.count}</p>
                <h3 className="text-white text-2xl font-bold font-serif mb-4">{cat.title}</h3>
                <button className="w-fit bg-white/20 backdrop-blur-md text-white px-6 py-2 rounded-full text-sm font-semibold hover:bg-white hover:text-brand-dark transition-colors border border-white/30">
                  Browse
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const AffiliateProgram = () => {
  const { t } = useContext(LanguageContext);
  
  return (
    <section className="py-20 relative overflow-hidden" id="affiliate">
      <div className="container mx-auto px-6">
        <div className="bg-brand-dark rounded-[40px] p-8 lg:p-20 relative overflow-hidden text-white shadow-2xl">
          <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-brand-magenta/20 via-transparent to-transparent" />
          
          <div className="max-w-2xl relative z-10">
            <div className="w-12 h-12 bg-brand-pink/20 rounded-2xl flex items-center justify-center text-brand-pink mb-8 border border-brand-pink/30">
              <Award size={24} />
            </div>
            <h2 className="text-4xl lg:text-5xl font-bold font-serif mb-6 leading-tight">
              {t.affiliate.title}
            </h2>
            <p className="text-xl text-gray-300 mb-10 leading-relaxed">
              {t.affiliate.desc}
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mb-12">
              <div className="flex gap-4">
                <div className="w-10 h-10 bg-brand-pink rounded-full flex items-center justify-center text-white shrink-0">
                  <span className="font-bold">3%</span>
                </div>
                <div>
                  <p className="font-bold text-lg">Client Discount</p>
                  <p className="text-sm text-gray-400">Offered through your unique code</p>
                </div>
              </div>
              <div className="flex gap-4">
                 <div className="w-10 h-10 bg-brand-magenta rounded-full flex items-center justify-center text-white shrink-0">
                  <span className="font-bold">5%</span>
                </div>
                <div>
                  <p className="font-bold text-lg">Your Cashback</p>
                  <p className="text-sm text-gray-400">Earn from every referral order</p>
                </div>
              </div>
            </div>
            
            <button className="bg-white text-brand-dark px-10 py-4 rounded-full font-bold hover:scale-105 transition-transform">
              {t.affiliate.cta}
            </button>
          </div>

          {/* Floating Element */}
          <div className="hidden lg:block absolute top-1/2 -right-40 -translate-y-1/2 w-[500px] h-[500px] border border-white/10 rounded-full animate-spin-slow">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-4 h-4 bg-brand-pink rounded-full" />
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-4 bg-brand-magenta rounded-full shadow-[0_0_20px_rgba(216,27,96,0.8)]" />
          </div>
        </div>
      </div>
    </section>
  );
};

const TrustSection = () => {
  const { t } = useContext(LanguageContext);
  
  return (
    <section className="py-20 bg-[#F9F9F9]">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2">
            <div className="inline-flex items-center gap-2 text-brand-magenta font-bold mb-4">
              <ShieldCheck size={20} />
              <span className="text-sm uppercase tracking-widest">{t.trust.badge}</span>
            </div>
            <h2 className="text-4xl font-bold font-serif mb-6 leading-tight">{t.trust.title}</h2>
            <p className="text-lg text-gray-600 mb-10 leading-relaxed max-w-2xl">
              {t.trust.desc}
            </p>
            <div className="flex flex-wrap gap-6">
               <div className="flex items-center gap-3">
                 <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-brand-magenta">
                   <RotateCcw size={20} />
                 </div>
                 <span className="font-semibold">Fast Refunds</span>
               </div>
               <div className="flex items-center gap-3">
                 <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-brand-magenta">
                   <Award size={20} />
                 </div>
                 <span className="font-semibold">Quality Verified</span>
               </div>
            </div>
          </div>
          <div className="bg-white p-8 rounded-[30px] shadow-sm border border-gray-100 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-1 text-yellow-400 mb-4">
                {[1,2,3,4,5].map(i => <Award key={i} size={16} fill="currentColor" />)}
              </div>
              <p className="italic text-gray-500 mb-6 font-serif">
                "Absolutely the best hair I've ever worked with. The structure is flawless and the service is unmatched in Warsaw."
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-100">
                <img src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=150&auto=format&fit=crop" alt="Smiling customer with beautiful long hair" loading="lazy" referrerPolicy="no-referrer" />
              </div>
              <div>
                <p className="font-bold text-brand-dark">Anna Kowalska</p>
                <p className="text-xs text-brand-magenta font-semibold">Salon Owner</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const Footer = () => {
  const { t } = useContext(LanguageContext);
  
  return (
    <footer className="bg-brand-dark text-white pt-20 pb-10" id="contact">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          <div>
            <div className="flex items-center gap-2 mb-6">
              <div className="w-8 h-8 bg-brand-pink flex items-center justify-center rounded-full text-white">
                <Scissors size={16} />
              </div>
              <span className="text-xl font-bold font-serif whitespace-nowrap">HAIR FAMILY</span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed mb-6">
              Premium hair extensions wholesaler and retail parlor. Specializing in high-quality Slavic and Virgin hair.
            </p>
            <div className="flex gap-4">
              <a href="https://www.instagram.com/hair_family_official?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==" target="_blank" rel="noopener noreferrer" className="p-2 bg-white/5 rounded-lg hover:bg-brand-magenta transition-colors">
                <Instagram size={20} />
              </a>
              <a href="https://t.me/Hair_Family_bot?fbclid=PAZXh0bgNhZW0CMTEAc3J0YwZhcHBfaWQMMjU2MjgxMDQwNTU4AAGn5HhTvhYWVaBfnoRcskkJmSlP7Zo10VQuozF0pxOVRAor0Y7jD1r_eKfb7OU_aem_dCDty8w3VmJi1pUQq4Chew" target="_blank" rel="noopener noreferrer" className="p-2 bg-white/5 rounded-lg hover:bg-brand-magenta transition-colors text-brand-pink">
                <MessageSquare size={20} />
              </a>
            </div>
          </div>
          
          <div>
            <h4 className="font-bold mb-6 text-lg">Contact Us</h4>
            <div className="space-y-4">
              <div className="flex gap-3 text-gray-400 items-start">
                <MapPin size={18} className="text-brand-pink shrink-0" />
                <span className="text-sm">{t.footer.address}</span>
              </div>
              <div className="flex gap-3 text-gray-400 items-start">
                <Phone size={18} className="text-brand-pink shrink-0" />
                <span className="text-sm">+48 123 456 789</span>
              </div>
              <div className="flex gap-3 text-gray-400 items-start">
                <Instagram size={18} className="text-brand-pink shrink-0" />
                <a href="https://www.instagram.com/hairfamily_salon/" target="_blank" rel="noopener noreferrer" className="text-sm hover:text-brand-pink transition-colors">@hairfamily_salon</a>
              </div>
            </div>
          </div>
          
          <div>
            <h4 className="font-bold mb-6 text-lg">Quick Links</h4>
            <ul className="space-y-3 text-sm text-gray-400">
              <li><a href="#shop" className="hover:text-brand-pink transition-colors">{t.nav.shop}</a></li>
              <li><a href="#" className="hover:text-brand-pink transition-colors">{t.footer.shipping}</a></li>
              <li><a href="#" className="hover:text-brand-pink transition-colors">Returns Policy</a></li>
              <li><a href="#" className="hover:text-brand-pink transition-colors">{t.footer.privacy}</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-bold mb-6 text-lg">Official Bot</h4>
            <div className="bg-brand-pink/10 p-5 rounded-2xl border border-brand-pink/20">
               <p className="text-xs text-gray-300 mb-4 font-medium uppercase tracking-widest">{t.footer.bot}</p>
               <a 
                 href="https://t.me/Hair_Family_bot?fbclid=PAZXh0bgNhZW0CMTEAc3J0YwZhcHBfaWQMMjU2MjgxMDQwNTU4AAGn5HhTvhYWVaBfnoRcskkJmSlP7Zo10VQuozF0pxOVRAor0Y7jD1r_eKfb7OU_aem_dCDty8w3VmJi1pUQq4Chew" 
                 target="_blank" 
                 rel="noopener noreferrer" 
                 className="w-full bg-brand-pink text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:scale-105 transition-transform text-sm"
               >
                 <MessageSquare size={16} /> HAIR FAMILY BOT
               </a>
            </div>
          </div>
        </div>
        
        <div className="pt-10 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-xs text-gray-500">
            &copy; 2024 HAIR FAMILY. All rights reserved.
          </p>
          <div className="flex gap-6">
            <img src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg" alt="Visa payment secure" className="h-4 grayscale opacity-30 invert" />
            <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" alt="Mastercard payment secure" className="h-4 grayscale opacity-30 invert" />
          </div>
        </div>
      </div>
    </footer>
  );
};

// --- Main App ---

const CartOverlay = () => {
  const { t } = useContext(LanguageContext);
  const { cart, removeFromCart, updateQuantity, totalPrice, isCartOpen, setIsCartOpen } = useContext(CartContext);

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100]"
          />
          <motion.div 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-white z-[101] shadow-2xl flex flex-col"
          >
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-2xl font-bold font-serif">{t.cart.title}</h2>
              <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                <X size={24} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center gap-6">
                  <div className="w-24 h-24 bg-brand-pink/10 rounded-full flex items-center justify-center text-brand-pink">
                    <ShoppingBag size={48} strokeWidth={1.5} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-2">{t.cart.empty}</h3>
                    <p className="text-gray-400 text-sm max-w-[200px]">Our premium collection is waiting for you to explore.</p>
                  </div>
                  <button 
                    onClick={() => setIsCartOpen(false)}
                    className="mt-4 px-8 py-3 bg-brand-magenta text-white rounded-full font-bold shadow-lg shadow-brand-magenta/20 hover:scale-105 transition-transform"
                  >
                    Start Shopping
                  </button>
                </div>
              ) : (
                cart.map(item => {
                  const cartItemId = item.selectedVariant ? `${item.id}-${item.selectedVariant}` : item.id;
                  return (
                    <div key={cartItemId} className="flex gap-4 group">
                      <div className="w-20 h-24 rounded-xl overflow-hidden bg-gray-100 shrink-0">
                        <img src={item.image} alt={item.name} loading="lazy" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between mb-1">
                          <h4 className="font-semibold text-sm line-clamp-1">{item.name}</h4>
                          <button onClick={() => removeFromCart(cartItemId)} className="text-gray-400 hover:text-brand-magenta">
                            <X size={16} />
                          </button>
                        </div>
                        {item.selectedVariant && (
                          <p className="text-[10px] font-bold text-brand-pink uppercase tracking-widest mb-1">{item.selectedVariant}</p>
                        )}
                        <p className="text-brand-magenta font-bold mb-3">{item.discountPrice || item.pricePln} PLN</p>
                        <div className="flex items-center gap-3">
                          <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                            <button onClick={() => updateQuantity(cartItemId, -1)} className="px-2 py-1 hover:bg-gray-50">-</button>
                            <span className="px-3 py-1 text-xs font-bold border-x border-gray-200">{item.quantity}</span>
                            <button onClick={() => updateQuantity(cartItemId, 1)} className="px-2 py-1 hover:bg-gray-50">+</button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-6 border-t border-gray-100 space-y-4">
                <div className="flex justify-between items-center text-lg font-bold">
                  <span>{t.cart.total}</span>
                  <span className="text-brand-magenta">{totalPrice} PLN</span>
                </div>
                <button className="w-full bg-brand-magenta text-white py-4 rounded-xl font-bold shadow-lg shadow-brand-magenta/20 hover:scale-[1.02] transition-transform">
                  {t.cart.checkout}
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default function App() {
  const [lang, setLang] = useState<Language>('pl');

  const contextValue = {
    lang,
    setLang,
    t: translations[lang]
  };

  return (
    <LanguageContext.Provider value={contextValue}>
      <CartProvider>
        <div className="min-h-screen">
          <Navbar />
          <CartOverlay />
          
          <main>
          <Hero />
          
          <div className="container mx-auto px-6 py-20" id="shop">
            <div className="flex flex-col md:flex-row justify-between items-baseline mb-12 gap-4">
              <div>
                 <h2 className="text-4xl font-bold font-serif mb-4 text-brand-dark">Our Shop</h2>
                 <p className="text-gray-500 max-w-sm">Explore our curated collections of premium hair and professional accessories.</p>
              </div>
              <div className="flex gap-2">
                 {['extensions', 'accessories', 'wigs'].map((cat) => (
                   <button 
                    key={cat} 
                    className="px-6 py-2 rounded-full border border-gray-200 text-xs font-bold uppercase tracking-widest hover:bg-brand-pink hover:border-brand-pink hover:text-white transition-all shadow-sm"
                   >
                     {contextValue.t.nav.categories[cat as keyof typeof contextValue.t.nav.categories]}
                   </button>
                 ))}
              </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {PRODUCTS.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>

          <CategoriesGrid />
          <AffiliateProgram />
          <TrustSection />
        </main>
        
        <Footer />

        {/* Floating Contact Widget */}
        <div className="fixed bottom-6 right-6 flex flex-col gap-3 z-40">
           <a href="#" className="w-12 h-12 bg-[#25D366] text-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform">
             <MessageSquare size={24} />
           </a>
           <a href="#contact" className="w-12 h-12 bg-brand-magenta text-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform">
             <Phone size={24} />
           </a>
        </div>
      </div>
      </CartProvider>
    </LanguageContext.Provider>
  );
}
