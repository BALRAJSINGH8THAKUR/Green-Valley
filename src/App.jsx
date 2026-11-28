import React, { useState, useEffect, useMemo } from 'react';
import {
  Leaf,
  ShoppingCart,
  Menu,
  X,
  MapPin,
  Phone,
  Mail,
  ArrowRight,
  CheckCircle2,
  Loader2,
  ChevronLeft,
  Search,
  Sparkles,
  Truck,
  ShieldCheck,
  HeartHandshake,
  Clock,
  Star,
  Plus,
  Minus,
  Package,
  SlidersHorizontal,
  Sun,
  Sprout,
  Award,
  CreditCard,
  Banknote,
  Send,
  Calendar,
  Receipt,
  Check
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  addDoc,
  onSnapshot
} from 'firebase/firestore';

// --- Firebase Initialization (Production Vite Env Vars + Safe Fallback) ---
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const isFirebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
let app = null;
let auth = null;
let db = null;

if (isFirebaseConfigured) {
  try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
  } catch (e) {
    console.error('Firebase initialization failed, using local storage fallback:', e);
  }
}

const appId = import.meta.env.VITE_APP_ID || 'green-valley-prod';
const LOCAL_ORDERS_KEY = 'green_valley_orders_v1';
const LOCAL_INQUIRIES_KEY = 'green_valley_inquiries_v1';

// --- Verified 16-Item Indian Organic Produce Catalog (INR ₹) ---
const PRODUCTS = [
  {
    id: 1,
    name: 'Fresh Green Cabbage (Patta Gobi)',
    price: 45,
    unit: 'pc',
    category: 'Daily Veggies',
    origin: 'Pune',
    badge: 'Fresh Harvest',
    emoji: '🥬',
    description: 'Crisp, tightly layered organic green cabbage harvested at dawn.',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Green_cabbage.jpg?width=700'
  },
  {
    id: 2,
    name: 'Nashik Red Onions (Kanda)',
    price: 55,
    unit: 'kg',
    category: 'Root & Bulb',
    origin: 'Nashik',
    badge: 'Bestseller',
    emoji: '🧅',
    description: 'Pungent, naturally cured heirloom red onions straight from Nashik farms.',
    image: 'https://images.unsplash.com/photo-1508747703725-719777637510?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 3,
    name: 'Desi Vine Tomatoes',
    price: 60,
    unit: 'kg',
    category: 'Daily Veggies',
    origin: 'Satara',
    badge: 'Bestseller',
    emoji: '🍅',
    description: 'Sun-ripened tangy desi tomatoes grown without synthetic sprays.',
    image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 4,
    name: 'Organic Baby Spinach (Palak)',
    price: 40,
    unit: 'bunch',
    category: 'Leafy Greens',
    origin: 'Pune',
    badge: 'Organic Certified',
    emoji: '🌿',
    description: 'Iron-rich, tender dark-green palak leaves triple-washed in spring water.',
    image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 5,
    name: 'Fresh Fenugreek (Methi)',
    price: 35,
    unit: 'bunch',
    category: 'Leafy Greens',
    origin: 'Satara',
    badge: 'Fresh Harvest',
    emoji: '🌱',
    description: 'Aromatic, earthy methi bunches hand-tied every morning at 5 AM.',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Methi_leaves.jpg?width=700'
  },
  {
    id: 6,
    name: 'Organic Cauliflower (Phool Gobi)',
    price: 55,
    unit: 'pc',
    category: 'Daily Veggies',
    origin: 'Pune',
    badge: 'Organic Certified',
    emoji: '🥦',
    description: 'Creamy-white, compact florets protected naturally by outer green leaves.',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Cauliflower.jpg?width=700'
  },
  {
    id: 7,
    name: 'Tender Ladyfinger (Bhindi)',
    price: 65,
    unit: '500g',
    category: 'Daily Veggies',
    origin: 'Nanded',
    badge: 'Fresh Harvest',
    emoji: '🫛',
    description: 'Snappy, bright-green young bhindi pods hand-graded for zero bitterness.',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Okra_--_Abelmoschus_esculentus.jpg?width=700'
  },
  {
    id: 8,
    name: 'Farm Fresh Potatoes (Batata)',
    price: 45,
    unit: 'kg',
    category: 'Root & Bulb',
    origin: 'Pune',
    badge: 'Bestseller',
    emoji: '🥔',
    description: 'Naturally earthy, thin-skinned organic potatoes ideal for daily cooking.',
    image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 9,
    name: 'Sweet Carrots (Gajar)',
    price: 70,
    unit: 'kg',
    category: 'Root & Bulb',
    origin: 'Mahabaleshwar',
    badge: 'Organic Certified',
    emoji: '🥕',
    description: 'Crunchy, beta-carotene rich mountain-grown sweet carrots.',
    image: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 10,
    name: 'Green Capsicum (Shimla Mirch)',
    price: 60,
    unit: '500g',
    category: 'Daily Veggies',
    origin: 'Satara',
    badge: 'Fresh Harvest',
    emoji: '🫑',
    description: 'Thick-walled, glossy bell peppers bursting with crisp natural crunch.',
    image: 'https://images.unsplash.com/photo-1563514227147-6d2ff665a6a0?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 11,
    name: 'Fresh Broccoli',
    price: 95,
    unit: 'pc',
    category: 'Exotic & Herbs',
    origin: 'Mahabaleshwar',
    badge: 'Organic Certified',
    emoji: '🥦',
    description: 'Nutrient-dense, cool-climate emerald broccoli florets.',
    image: 'https://images.unsplash.com/photo-1584270354949-c26b0d5b4a0c?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 12,
    name: 'Organic Garlic (Lasun)',
    price: 120,
    unit: '250g',
    category: 'Root & Bulb',
    origin: 'Nashik',
    badge: 'Fresh Harvest',
    emoji: '🧄',
    description: 'Bold, aromatic desi garlic bulbs rich in natural allicin.',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Garlic.jpg?width=700'
  },
  {
    id: 13,
    name: 'Ratnagiri Alphonso Mangoes',
    price: 650,
    unit: 'half dozen',
    category: 'Seasonal Fruits',
    origin: 'Ratnagiri',
    badge: 'Bestseller',
    emoji: '🥭',
    description: 'GI-tagged, carbide-free hay-ripened Ratnagiri Hapus mangoes.',
    image: 'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 14,
    name: 'Bhagwa Pomegranates (Dalimb)',
    price: 180,
    unit: 'kg',
    category: 'Seasonal Fruits',
    origin: 'Solapur',
    badge: 'Organic Certified',
    emoji: '🍎',
    description: 'Ruby-red, soft-seeded sweet Bhagwa pomegranates packed with antioxidants.',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Pomegranate_fruit_-_whole_and_piece_with_arils.jpg?width=700'
  },
  {
    id: 15,
    name: 'Nashik Green Grapes',
    price: 110,
    unit: '500g',
    category: 'Seasonal Fruits',
    origin: 'Nashik',
    badge: 'Fresh Harvest',
    emoji: '🍇',
    description: 'Crisp, seedless export-grade green grapes with balanced sweetness.',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/White_grapes.jpg?width=700'
  },
  {
    id: 16,
    name: 'Fresh Coriander & Mint Combo',
    price: 30,
    unit: 'combo',
    category: 'Exotic & Herbs',
    origin: 'Pune',
    badge: 'Fresh Harvest',
    emoji: '🌿',
    description: 'Fragrant desi kothimbir and cooling pudina harvested fresh daily.',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Coriander_Leaves.jpg?width=700'
  }
];

const CATEGORIES = [
  'All',
  'Leafy Greens',
  'Daily Veggies',
  'Root & Bulb',
  'Seasonal Fruits',
  'Exotic & Herbs'
];

const TESTIMONIALS = [
  {
    name: 'Sneha Kulkarni',
    location: 'Kothrud, Pune',
    quote: 'The palak and methi actually smell like real farm greens! My kids finally enjoy eating vegetables, and knowing 80% goes to Maharashtra farmers makes it priceless.',
    rating: 5
  },
  {
    name: 'Rohan Deshmukh',
    location: 'Bandra West, Mumbai',
    quote: 'Ordered Ratnagiri Alphonso mangoes and Nashik onions. Zero plastic packaging, arrived chilled in reusable crates within hours of harvest.',
    rating: 5
  },
  {
    name: 'Meera Joshi',
    location: 'Baner, Pune',
    quote: 'Everything from the crisp green cabbage to the desi tomatoes stays fresh for days. You can genuinely taste the difference when there are no chemical sprays.',
    rating: 5
  }
];

// --- Custom Inline SVG Vectors ---
const BotanicalLeafSVG = ({ className = 'w-16 h-16' }) => (
  <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
    <path
      d="M18 102C20 55 52 22 104 16C98 68 65 100 18 102Z"
      fill="currentColor"
      fillOpacity="0.18"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M18 102C45 75 72 48 104 16"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M46 74L38 56M64 56L56 40M82 38L74 26M56 64L74 70M74 46L88 50"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      opacity="0.7"
    />
  </svg>
);

const OrganicSealSVG = ({ className = 'w-28 h-28' }) => (
  <svg viewBox="0 0 160 160" className={className} aria-hidden="true">
    <defs>
      <path
        id="sealCirclePath"
        d="M 80, 80 m -56, 0 a 56,56 0 1,1 112,0 a 56,56 0 1,1 -112,0"
      />
    </defs>
    <circle cx="80" cy="80" r="74" fill="#ecfdf5" stroke="#059669" strokeWidth="2.5" strokeDasharray="5 4" />
    <circle cx="80" cy="80" r="66" fill="none" stroke="#10b981" strokeWidth="1" opacity="0.5" />
    <text fill="#065f46" fontSize="11.5" fontWeight="700" letterSpacing="2.4">
      <textPath href="#sealCirclePath" startOffset="4%">
        • 100% CERTIFIED ORGANIC • MAHARASHTRA
      </textPath>
    </text>
    <path
      d="M64 92C65 72 78 58 98 55C96 76 82 90 64 92Z"
      fill="#10b981"
      fillOpacity="0.25"
      stroke="#047857"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <path d="M64 92L92 62" stroke="#047857" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

const HeroWaveDivider = () => (
  <div className="absolute bottom-0 left-0 right-0 overflow-hidden leading-none pointer-events-none">
    <svg
      viewBox="0 0 1440 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="relative block w-full h-14 sm:h-20 md:h-24"
      preserveAspectRatio="none"
    >
      <path
        d="M0 64C240 120 480 10 720 58C960 106 1200 24 1440 64V120H0V64Z"
        fill="#faf9f5"
        fillOpacity="0.45"
      />
      <path
        d="M0 86C280 28 560 116 860 72C1120 34 1300 76 1440 90V120H0V86Z"
        fill="#faf9f5"
      />
    </svg>
  </div>
);

// --- Reusable Product Image with Graceful Fallback ---
const ProductImage = ({ src, alt, emoji, className }) => {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-emerald-50 via-stone-50 to-amber-50 flex flex-col items-center justify-center p-4 text-center">
        <span className="text-5xl mb-2" role="img" aria-label={alt}>{emoji || '🥬'}</span>
        <span className="text-xs font-semibold text-emerald-800 bg-emerald-100/80 px-2.5 py-1 rounded-full">
          Fresh Farm Produce
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setHasError(true)}
      className={className}
    />
  );
};

// --- Main Application Component ---
export default function App() {
  const [currentView, setCurrentView] = useState('home');
  const [cart, setCart] = useState([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartPulse, setCartPulse] = useState(false);

  // Shop Filter & Search States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('featured');

  // Firebase Auth & Orders State
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  // Checkout States
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutStatus, setCheckoutStatus] = useState('idle'); // idle, processing, success, error
  const [lastOrderRef, setLastOrderRef] = useState(null);
  const [checkoutForm, setCheckoutForm] = useState({
    name: '',
    phone: '',
    address: '',
    city: 'Pune',
    pincode: '',
    paymentMode: 'UPI'
  });

  // Contact Form States
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    topic: 'General Inquiry',
    message: ''
  });
  const [contactStatus, setContactStatus] = useState('idle'); // idle, sending, success, error

  // Newsletter State
  const [newsletterEmail, setNewsletterEmail] = useState('');

  // Toast Notification State
  const [toasts, setToasts] = useState([]);

  const showToast = (message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  };

  // --- Firebase Auth Initialization (with Offline/Local Fallback) ---
  useEffect(() => {
    if (!auth) {
      setUser({ uid: 'local-guest', isLocal: true });
      return;
    }
    const initAuth = async () => {
      try {
        await signInAnonymously(auth);
      } catch (error) {
        console.error('Firebase Authentication Failed:', error);
        setUser({ uid: 'local-guest', isLocal: true });
      }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser || { uid: 'local-guest', isLocal: true });
    });
    return () => unsubscribe();
  }, []);

  // --- Real-Time Orders Listener (Firestore or LocalStorage Fallback) ---
  useEffect(() => {
    if (!user) return;
    setOrdersLoading(true);

    if (!db || user.isLocal) {
      try {
        const saved = JSON.parse(localStorage.getItem(LOCAL_ORDERS_KEY) || '[]');
        setOrders(saved);
      } catch {
        setOrders([]);
      }
      setOrdersLoading(false);
      return;
    }

    const ordersRef = collection(db, 'artifacts', appId, 'users', user.uid, 'orders');
    const unsubscribe = onSnapshot(
      ordersRef,
      (snapshot) => {
        const fetched = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data()
        }));
        fetched.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        setOrders(fetched);
        setOrdersLoading(false);
      },
      (error) => {
        console.error('Error listening to orders:', error);
        setOrdersLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  // --- Navigation & Cart Helpers ---
  const navigateTo = (view) => {
    setCurrentView(view);
    setIsMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getCartQuantity = (productId) => {
    const found = cart.find((item) => item.id === productId);
    return found ? found.quantity : 0;
  };

  const addToCart = (product, openDrawer = false) => {
    setCart((prev) => {
      const existing = prev.find((p) => p.id === product.id);
      if (existing) {
        return prev.map((p) =>
          p.id === product.id ? { ...p, quantity: p.quantity + 1 } : p
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });

    // Pulse cart badge
    setCartPulse(true);
    setTimeout(() => setCartPulse(false), 500);

    showToast(`Added ${product.name} to basket`);
    if (openDrawer) {
      setIsCartOpen(true);
    }
    setCheckoutStatus('idle');
  };

  const updateQuantity = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            return { ...item, quantity: Math.max(0, item.quantity + delta) };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const freeDeliveryThreshold = 499;
  const deliveryFee = cart.length === 0 ? 0 : cartSubtotal >= freeDeliveryThreshold ? 0 : 40;
  const cartTotal = cartSubtotal + deliveryFee;
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // --- Filtered & Sorted Shop Catalog ---
  const filteredProducts = useMemo(() => {
    let list = PRODUCTS.filter((p) => {
      const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.origin.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [searchQuery, selectedCategory, sortBy]);

  // --- Checkout Submission to Firestore ---
  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!user || cart.length === 0) return;

    setCheckoutStatus('processing');
    try {
      const orderPayload = {
        items: cart.map(({ id, name, price, unit, quantity, origin, image }) => ({
          id,
          name,
          price,
          unit,
          quantity,
          origin,
          image
        })),
        subtotal: cartSubtotal,
        deliveryFee,
        total: cartTotal,
        deliveryDetails: {
          name: checkoutForm.name,
          phone: checkoutForm.phone,
          address: checkoutForm.address,
          city: checkoutForm.city,
          pincode: checkoutForm.pincode
        },
        paymentMode: checkoutForm.paymentMode,
        status: 'Confirmed • Preparing Harvest',
        createdAt: new Date().toISOString()
      };

      if (!db || user.isLocal) {
        const localId = 'GV' + Date.now().toString(36).toUpperCase();
        const newOrder = { id: localId, ...orderPayload };
        const updated = [newOrder, ...orders];
        localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(updated));
        setOrders(updated);
        setLastOrderRef(localId.slice(0, 8).toUpperCase());
      } else {
        const ordersRef = collection(db, 'artifacts', appId, 'users', user.uid, 'orders');
        const docRef = await addDoc(ordersRef, orderPayload);
        setLastOrderRef(docRef.id.slice(0, 8).toUpperCase());
      }
      setCart([]);
      setCheckoutForm({
        name: '',
        phone: '',
        address: '',
        city: 'Pune',
        pincode: '',
        paymentMode: 'UPI'
      });
      setCheckoutStatus('success');
      showToast('Order placed! Fresh harvest reserved for you.');
    } catch (error) {
      console.error('Error placing order:', error);
      setCheckoutStatus('error');
      showToast('Could not place order. Please try again.', 'error');
    }
  };

  // --- Contact Inquiry Submission to Firestore ---
  const handleContactSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      showToast('Connecting to server, please try again in a moment.', 'error');
      return;
    }

    setContactStatus('sending');
    try {
      const inquiryPayload = {
        ...contactForm,
        userId: user.uid,
        createdAt: new Date().toISOString()
      };
      if (!db || user.isLocal) {
        const saved = JSON.parse(localStorage.getItem(LOCAL_INQUIRIES_KEY) || '[]');
        localStorage.setItem(LOCAL_INQUIRIES_KEY, JSON.stringify([inquiryPayload, ...saved]));
      } else {
        const inquiriesRef = collection(db, 'artifacts', appId, 'public', 'data', 'inquiries');
        await addDoc(inquiriesRef, inquiryPayload);
      }
      setContactStatus('success');
      setContactForm({
        name: '',
        email: '',
        phone: '',
        topic: 'General Inquiry',
        message: ''
      });
      showToast('Thank you! Your message has been sent to our Pune farm team.');
    } catch (error) {
      console.error('Error submitting contact inquiry:', error);
      setContactStatus('error');
      showToast('Failed to send message. Please try again.', 'error');
    }
  };

  // --- Newsletter Handler ---
  const handleNewsletter = (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterEmail('');
    showToast('Subscribed to weekly 5 AM harvest alerts!');
  };

  // --- Product Card Component ---
  const ProductCard = ({ product }) => {
    const qty = getCartQuantity(product.id);

    const badgeStyle =
      product.badge === 'Bestseller'
        ? 'bg-amber-500/95 text-white'
        : product.badge === 'Organic Certified'
        ? 'bg-emerald-700/95 text-white'
        : 'bg-white/95 text-emerald-800';

    return (
      <div className="bg-white rounded-2xl border border-stone-200/80 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden group flex flex-col h-full">
        <div className="relative aspect-[4/3] overflow-hidden bg-stone-100">
          <ProductImage
            src={product.image}
            alt={product.name}
            emoji={product.emoji}
            className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-900/35 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide shadow-sm backdrop-blur-sm ${badgeStyle}`}>
              {product.badge}
            </span>
          </div>
          <div className="absolute bottom-3 left-3 bg-stone-900/75 backdrop-blur-md text-white px-2.5 py-1 rounded-full text-[11px] font-medium flex items-center gap-1">
            <MapPin size={11} className="text-amber-400" />
            {product.origin} Farm
          </div>
        </div>

        <div className="p-5 flex flex-col flex-grow">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 mb-1">
            {product.category}
          </div>
          <h3 className="text-base font-bold text-stone-900 leading-snug mb-1.5 group-hover:text-emerald-800 transition-colors">
            {product.name}
          </h3>
          <p className="text-xs text-stone-500 leading-relaxed mb-4 line-clamp-2">
            {product.description}
          </p>

          <div className="mt-auto pt-3 border-t border-stone-100 flex items-center justify-between gap-3">
            <div>
              <span className="text-xl font-extrabold text-stone-900">₹{product.price}</span>
              <span className="text-xs text-stone-500 font-medium"> / {product.unit}</span>
            </div>

            {qty === 0 ? (
              <button
                onClick={() => addToCart(product)}
                className="bg-emerald-700 hover:bg-emerald-800 active:scale-95 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm hover:shadow-md flex items-center gap-1.5"
              >
                <Plus size={16} /> Add
              </button>
            ) : (
              <div className="flex items-center bg-emerald-50 border border-emerald-200 rounded-xl p-1 gap-2">
                <button
                  onClick={() => updateQuantity(product.id, -1)}
                  aria-label="Decrease quantity"
                  className="w-7 h-7 rounded-lg bg-white text-emerald-800 hover:bg-emerald-100 flex items-center justify-center shadow-xs transition-colors"
                >
                  <Minus size={14} />
                </button>
                <span className="w-5 text-center text-sm font-bold text-emerald-900">{qty}</span>
                <button
                  onClick={() => updateQuantity(product.id, 1)}
                  aria-label="Increase quantity"
                  className="w-7 h-7 rounded-lg bg-emerald-700 text-white hover:bg-emerald-800 flex items-center justify-center shadow-xs transition-colors"
                >
                  <Plus size={14} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  // --- Navbar ---
  const Navbar = () => {
    const navItems = [
      { id: 'home', label: 'Home' },
      { id: 'shop', label: 'Shop Produce' },
      { id: 'about', label: 'Our Story' },
      { id: 'orders', label: 'My Orders' },
      { id: 'contact', label: 'Contact' }
    ];

    return (
      <nav className="sticky top-0 z-50 bg-[#faf9f5]/90 backdrop-blur-lg border-b border-stone-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Brand Logo */}
            <button
              onClick={() => navigateTo('home')}
              className="flex items-center gap-3 group text-left"
            >
              <div className="relative bg-gradient-to-br from-emerald-600 to-emerald-800 text-white p-2.5 rounded-2xl shadow-md shadow-emerald-900/15 group-hover:scale-105 transition-transform">
                <Leaf size={24} strokeWidth={2.4} />
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-amber-400 rounded-full border-2 border-[#faf9f5]" />
              </div>
              <div>
                <span className="block text-xl font-extrabold text-stone-900 tracking-tight leading-none">
                  Green Valley
                </span>
                <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-700 mt-0.5">
                  Maharashtra Organic
                </span>
              </div>
            </button>

            {/* Desktop Links */}
            <div className="hidden md:flex items-center space-x-1 lg:space-x-2">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => navigateTo(item.id)}
                  className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                    currentView === item.id
                      ? 'bg-emerald-900 text-white shadow-sm'
                      : 'text-stone-600 hover:text-emerald-800 hover:bg-emerald-50'
                  }`}
                >
                  {item.label}
                  {item.id === 'orders' && orders.length > 0 && (
                    <span
                      className={`ml-1.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                        currentView === 'orders'
                          ? 'bg-amber-400 text-stone-900'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {orders.length}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Cart + Mobile Menu */}
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                onClick={() => {
                  setIsCartOpen(true);
                  setIsCheckingOut(false);
                }}
                className={`relative flex items-center gap-2 bg-stone-900 hover:bg-emerald-800 text-white px-4 py-2.5 rounded-full text-sm font-semibold transition-all shadow-md ${
                  cartPulse ? 'scale-105 ring-4 ring-emerald-400/40' : ''
                }`}
              >
                <ShoppingCart size={18} />
                <span className="hidden sm:inline">Basket</span>
                {cartItemCount > 0 && (
                  <span className="bg-amber-400 text-stone-950 text-xs font-extrabold px-2 py-0.5 rounded-full">
                    {cartItemCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                aria-label="Toggle Menu"
                className="md:hidden p-2.5 rounded-xl text-stone-700 hover:bg-stone-200/70 transition-colors"
              >
                {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Drawer */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-stone-200 px-4 pt-2 pb-5 space-y-1 shadow-lg">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => navigateTo(item.id)}
                className={`flex items-center justify-between w-full text-left px-4 py-3 rounded-xl text-base font-semibold transition-colors ${
                  currentView === item.id
                    ? 'bg-emerald-50 text-emerald-900'
                    : 'text-stone-700 hover:bg-stone-50'
                }`}
              >
                <span>{item.label}</span>
                {item.id === 'orders' && orders.length > 0 && (
                  <span className="bg-emerald-700 text-white text-xs px-2 py-0.5 rounded-full">
                    {orders.length}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </nav>
    );
  };

  // --- Home View ---
  const HomeView = () => (
    <div>
      {/* 1. Redesigned Sunlit Layered Hero (No Solid Green Background!) */}
      <section className="relative overflow-hidden bg-stone-950 min-h-[640px] lg:min-h-[700px] flex items-center pb-24 pt-12">
        {/* Sunlit Farm Harvest Photography */}
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=2000&q=85"
            alt="Sunlit organic vegetable harvest"
            className="w-full h-full object-cover object-center scale-105"
          />
          {/* Rich Emerald-to-Amber Botanical Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-stone-950/90 via-emerald-950/75 to-amber-950/60" />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-transparent to-stone-950/30" />
        </div>

        {/* Soft Floating Radial Light Glows */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-emerald-400/20 rounded-full blur-3xl pointer-events-none animate-pulse-slow" />
        <div className="absolute top-1/3 right-0 w-[28rem] h-[28rem] bg-amber-400/20 rounded-full blur-3xl pointer-events-none animate-float-slow" />

        {/* Subtle Botanical Dot Grid */}
        <div className="absolute inset-0 bg-dot-pattern opacity-20 pointer-events-none" />

        {/* Floating Vector Botanical Leaves */}
        <div className="absolute top-14 left-8 text-emerald-300/40 animate-float pointer-events-none hidden lg:block">
          <BotanicalLeafSVG className="w-24 h-24 -rotate-12" />
        </div>
        <div className="absolute bottom-28 right-12 text-amber-300/35 animate-float-reverse pointer-events-none hidden lg:block">
          <BotanicalLeafSVG className="w-28 h-28 rotate-45" />
        </div>

        {/* Hero Content Grid */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-7">
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 text-amber-200 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold animate-fade-in-up">
                <Sparkles size={15} className="text-amber-300" />
                <span>Harvested Today at 5:00 AM • Direct from Maharashtra Farms</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.08] animate-fade-in-up delay-100">
                Pure Organic Harvest, <br />
                <span className="bg-gradient-to-r from-emerald-300 via-lime-200 to-amber-300 bg-clip-text text-transparent">
                  Rooted in Family Trust.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-stone-200 max-w-xl leading-relaxed font-normal animate-fade-in-up delay-200">
                Experience pesticide-free Indian vegetables, leafy greens, and GI-tagged seasonal fruits grown by 120+ partner farming families across Pune, Nashik, Satara, and Ratnagiri.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 pt-2 animate-fade-in-up delay-300">
                <button
                  onClick={() => navigateTo('shop')}
                  className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white px-8 py-4 rounded-full font-bold text-base shadow-xl shadow-emerald-950/40 hover:shadow-emerald-500/25 transition-all flex items-center justify-center gap-2 active:scale-95"
                >
                  Shop Today&apos;s Harvest <ArrowRight size={19} />
                </button>
                <button
                  onClick={() => navigateTo('about')}
                  className="bg-white/10 hover:bg-white/20 text-white border border-white/25 backdrop-blur-md px-8 py-4 rounded-full font-bold text-base transition-all flex items-center justify-center gap-2"
                >
                  Meet Our Farmers
                </button>
              </div>

              {/* Compact Trust Strip */}
              <div className="flex flex-wrap items-center gap-6 pt-4 text-xs sm:text-sm text-stone-300 animate-fade-in-up delay-400">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-emerald-400" />
                  <span>Zero Chemical Sprays</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-emerald-400" />
                  <span>Free Delivery Over ₹499</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-emerald-400" />
                  <span>UPI &amp; Cash on Delivery</span>
                </div>
              </div>
            </div>

            {/* Right Glassmorphic Floating Trust Cards */}
            <div className="lg:col-span-5 relative hidden sm:block">
              <div className="relative space-y-4 max-w-md mx-auto">
                {/* Card 1 */}
                <div className="bg-white/12 backdrop-blur-xl border border-white/20 rounded-3xl p-5 shadow-2xl animate-float">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-500/25 border border-emerald-400/30 flex items-center justify-center text-emerald-300 shrink-0">
                      <ShieldCheck size={24} />
                    </div>
                    <div>
                      <h3 className="text-white font-bold text-base">100% Certified Organic</h3>
                      <p className="text-stone-300 text-xs mt-0.5">
                        Soil &amp; produce lab-tested monthly in Pune for zero pesticide residue.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Card 2 */}
                <div className="bg-white/12 backdrop-blur-xl border border-white/20 rounded-3xl p-5 shadow-2xl ml-6 animate-float-slow">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-amber-500/25 border border-amber-400/30 flex items-center justify-center text-amber-300 shrink-0">
                      <Sun size={24} />
                    </div>
                    <div>
                      <h3 className="text-white font-bold text-base">Harvested at 5:00 AM</h3>
                      <p className="text-stone-300 text-xs mt-0.5">
                        Picked at sunrise and delivered to your kitchen within 12 hours.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Card 3 */}
                <div className="bg-white/12 backdrop-blur-xl border border-white/20 rounded-3xl p-5 shadow-2xl animate-float-reverse">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-lime-500/25 border border-lime-400/30 flex items-center justify-center text-lime-300 shrink-0">
                      <HeartHandshake size={24} />
                    </div>
                    <div>
                      <h3 className="text-white font-bold text-base">Direct from Maharashtra Farms</h3>
                      <p className="text-stone-300 text-xs mt-0.5">
                        80% of every ₹100 you spend goes directly to our partner farming families.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Curved Botanical Wave */}
        <HeroWaveDivider />
      </section>

      {/* 2. Vector-Illustrated "Farm to Kitchen in 12 Hours" 3-Step Process */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-emerald-700 bg-emerald-100/80 px-3.5 py-1.5 rounded-full mb-3">
            How Green Valley Works
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-900">
            Farm to Kitchen in 12 Hours
          </h2>
          <p className="text-stone-600 mt-3 text-base">
            No cold-storage warehouses, no middlemen. Just pure, living nutrition harvested to order.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {[
            {
              step: '01',
              time: '5:00 AM',
              title: 'Dawn Harvest',
              desc: 'Partner farmers in Pune, Nashik & Satara hand-pick ripe veggies and leafy greens at peak morning moisture.',
              icon: Sun,
              accent: 'from-amber-100 to-amber-50 text-amber-700 border-amber-200'
            },
            {
              step: '02',
              time: '9:00 AM',
              title: 'Natural Sorting & Grading',
              desc: 'Produce is gently cleaned with spring water, quality-checked, and packed in breathable zero-plastic crates.',
              icon: Sprout,
              accent: 'from-emerald-100 to-emerald-50 text-emerald-700 border-emerald-200'
            },
            {
              step: '03',
              time: '2:00 PM',
              title: 'Doorstep Delivery',
              desc: 'Our temperature-controlled electric vans deliver straight to your home with full farm-origin traceability.',
              icon: Truck,
              accent: 'from-teal-100 to-teal-50 text-teal-700 border-teal-200'
            }
          ].map((item) => {
            const IconComp = item.icon;
            return (
              <div
                key={item.step}
                className="relative bg-white rounded-3xl p-8 border border-stone-200/80 shadow-sm hover:shadow-lg transition-all group"
              >
                <div className="flex items-center justify-between mb-6">
                  <div
                    className={`w-14 h-14 rounded-2xl bg-gradient-to-br border flex items-center justify-center group-hover:scale-110 transition-transform ${item.accent}`}
                  >
                    <IconComp size={26} />
                  </div>
                  <span className="text-xs font-bold text-stone-500 bg-stone-100 px-3 py-1 rounded-full flex items-center gap-1">
                    <Clock size={12} /> {item.time}
                  </span>
                </div>
                <span className="text-5xl font-black text-stone-100 absolute top-6 right-8 pointer-events-none select-none">
                  {item.step}
                </span>
                <h3 className="text-xl font-bold text-stone-900 mb-2">{item.title}</h3>
                <p className="text-stone-600 text-sm leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Featured Bestsellers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
              Picked Fresh This Morning
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-900 mt-1">
              Weekly Farm Bestsellers
            </h2>
          </div>
          <button
            onClick={() => navigateTo('shop')}
            className="inline-flex items-center gap-2 text-emerald-800 font-bold hover:text-emerald-600 transition-colors group"
          >
            Explore All 16+ Organic Items
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {PRODUCTS.slice(0, 8).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 4. Family & Trust Impact Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="relative rounded-[2.25rem] overflow-hidden bg-gradient-to-br from-emerald-950 via-stone-900 to-emerald-900 text-white p-8 sm:p-12 lg:p-16 shadow-2xl">
          <div className="absolute top-0 right-0 text-emerald-400/15 pointer-events-none">
            <BotanicalLeafSVG className="w-64 h-64 rotate-12" />
          </div>
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-4">
              <div className="inline-flex items-center gap-2 bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
                <Award size={14} /> Our Social Impact
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold leading-tight">
                Nourishing Urban Homes, Empowering Rural Maharashtra.
              </h2>
              <p className="text-stone-300 text-sm sm:text-base leading-relaxed">
                Every basket you order supports regenerative soil practices and fair, guaranteed income for smallholder farming families.
              </p>
              <button
                onClick={() => navigateTo('about')}
                className="mt-2 inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-stone-950 font-bold px-6 py-3 rounded-full text-sm transition-colors"
              >
                Read Our Family Story <ArrowRight size={16} />
              </button>
            </div>

            <div className="lg:col-span-7 grid grid-cols-2 gap-4 sm:gap-6">
              {[
                { value: '120+', label: 'Farming Families', sub: 'Across 7 Maharashtra districts' },
                { value: '100%', label: 'Chemical-Free', sub: 'Lab-verified zero residue' },
                { value: '4,500+', label: 'Happy Households', sub: 'Trusted across Pune & Mumbai' },
                { value: '80%', label: 'Direct to Growers', sub: 'Fair-trade farmgate pricing' }
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-5 sm:p-6 hover:bg-white/15 transition-colors"
                >
                  <div className="text-3xl sm:text-4xl font-black text-amber-300">{stat.value}</div>
                  <div className="text-sm sm:text-base font-bold text-white mt-1">{stat.label}</div>
                  <div className="text-xs text-stone-300 mt-1">{stat.sub}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Customer Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
            Loved by Indian Families
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-900 mt-1">
            What Our Community Says
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.name}
              className="bg-white rounded-3xl p-7 border border-stone-200/80 shadow-sm hover:shadow-md transition-shadow flex flex-col"
            >
              <div className="flex gap-1 text-amber-400 mb-4">
                {Array.from({ length: t.rating }).map((_, idx) => (
                  <Star key={idx} size={16} fill="currentColor" />
                ))}
              </div>
              <p className="text-stone-700 text-sm leading-relaxed flex-grow italic">
                &ldquo;{t.quote}&rdquo;
              </p>
              <div className="mt-6 pt-4 border-t border-stone-100 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-sm">
                  {t.name.charAt(0)}
                </div>
                <div>
                  <div className="text-sm font-bold text-stone-900">{t.name}</div>
                  <div className="text-xs text-stone-500">{t.location}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );

  // --- Shop View (Full 16+ Catalog with Search, Filter, Sort) ---
  const ShopView = () => (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-emerald-700 bg-emerald-100/80 px-3 py-1 rounded-full mb-2">
            <Sprout size={13} /> Fresh Daily Catalog
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-stone-900">
            Shop Organic Produce
          </h1>
          <p className="text-stone-600 mt-2 max-w-2xl text-sm sm:text-base">
            All prices in Indian Rupees (₹). Enjoy free doorstep delivery on orders above ₹499.
          </p>
        </div>

        {/* Search & Sort Controls */}
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <div className="relative flex-grow sm:w-64">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search palak, cabbage, Nashik..."
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-stone-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none shadow-xs"
            />
          </div>

          <div className="relative flex items-center">
            <SlidersHorizontal size={16} className="absolute left-3.5 text-stone-500 pointer-events-none" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="pl-9 pr-8 py-2.5 bg-white border border-stone-200 rounded-xl text-sm font-medium text-stone-700 focus:ring-2 focus:ring-emerald-500 outline-none shadow-xs appearance-none cursor-pointer"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2 mb-8">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
              selectedCategory === cat
                ? 'bg-emerald-800 text-white shadow-md shadow-emerald-900/15'
                : 'bg-white text-stone-600 border border-stone-200 hover:border-emerald-400 hover:text-emerald-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Results Count */}
      <div className="text-xs font-semibold text-stone-500 mb-5">
        Showing {filteredProducts.length} of {PRODUCTS.length} fresh organic items
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white rounded-3xl border border-stone-200 p-14 text-center">
          <Sprout size={44} className="mx-auto text-stone-300 mb-3" />
          <h3 className="text-lg font-bold text-stone-800">No matching produce found</h3>
          <p className="text-sm text-stone-500 mt-1">
            Try clearing your search or selecting another category.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
            }}
            className="mt-5 px-5 py-2.5 bg-emerald-700 text-white rounded-full text-sm font-semibold hover:bg-emerald-800 transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );

  // --- Our Story View (Family, Trust & Maharashtra Impact) ---
  const AboutView = () => (
    <div className="pb-20">
      {/* Editorial Hero */}
      <div className="bg-gradient-to-b from-emerald-50/90 to-[#faf9f5] border-b border-stone-200/70 py-16 sm:py-24 relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center relative z-10">
          <div className="flex justify-center mb-6">
            <OrganicSealSVG className="w-28 h-28 animate-spin-very-slow" />
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-stone-900 tracking-tight mb-5">
            Our Story: Family, Soil &amp; Trust in Maharashtra
          </h1>
          <p className="text-lg sm:text-xl text-stone-600 leading-relaxed">
            Green Valley began with a simple promise between a Pune family and 12 organic farmers in Satara: grow clean food without chemicals, pay farmers fairly, and deliver it straight to kitchen tables.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-24">
        {/* Section 1: Partner Farming Families */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-5">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
              Direct Fair-Trade Collective
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-900">
              80% of Every Rupee Goes Directly to Farming Families
            </h2>
            <p className="text-stone-600 text-base leading-relaxed">
              In traditional mandis, farmers often receive less than 30% of the retail price while bearing all weather and crop risks. At Green Valley, we partner directly with 120+ smallholder families across Vidarbha, Marathwada, Nashik, and Satara.
            </p>
            <p className="text-stone-600 text-base leading-relaxed">
              By eliminating layers of middlemen, our partner families enjoy stable, year-round income—funding children&apos;s education, drip irrigation, and regenerative composting.
            </p>

            {/* Transparent Payout Breakdown */}
            <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs space-y-3 pt-4">
              <div className="flex justify-between text-xs font-bold text-stone-700">
                <span>Where Your ₹100 Goes</span>
                <span className="text-emerald-700">100% Transparent</span>
              </div>
              <div className="w-full h-3.5 bg-stone-100 rounded-full overflow-hidden flex">
                <div className="bg-emerald-600 h-full" style={{ width: '80%' }} title="80% Direct to Farmer" />
                <div className="bg-amber-400 h-full" style={{ width: '12%' }} title="12% Cold-Chain & Packaging" />
                <div className="bg-stone-400 h-full" style={{ width: '8%' }} title="8% Soil Testing & Platform" />
              </div>
              <div className="flex flex-wrap gap-4 text-xs text-stone-600">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" /> 80% Farmer Families
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> 12% Eco-Delivery
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-stone-400" /> 8% Lab Testing
                </span>
              </div>
            </div>
          </div>

          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1605000797499-95a51c5269ae?auto=format&fit=crop&w=1000&q=80"
              alt="Maharashtra farming community"
              className="rounded-3xl shadow-2xl object-cover h-[420px] w-full"
            />
            <div className="absolute -bottom-5 -left-5 bg-white p-5 rounded-2xl shadow-xl border border-stone-100 hidden sm:block">
              <div className="text-2xl font-black text-emerald-700">120+ Families</div>
              <div className="text-xs font-semibold text-stone-500">Empowered Across Maharashtra</div>
            </div>
          </div>
        </div>

        {/* Section 2: Regenerative Soil Health */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="order-2 lg:order-1">
            <img
              src="https://images.unsplash.com/photo-1592424001806-2eb4d90ce36c?auto=format&fit=crop&w=1000&q=80"
              alt="Rich organic soil and seedlings"
              className="rounded-3xl shadow-2xl object-cover h-[420px] w-full"
            />
          </div>
          <div className="order-1 lg:order-2 space-y-5">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
              Living Soil, Honest Food
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-900">
              Unbreakable Trust &amp; Lab-Tested Purity
            </h2>
            <p className="text-stone-600 text-base leading-relaxed">
              Healthy food starts with living soil. Our farms practice traditional Jeevamrut natural fertilizing, crop rotation, and neem-based pest protection—restoring earthworms and natural micronutrients to Maharashtra&apos;s farmland.
            </p>
            <ul className="space-y-3 pt-2">
              {[
                'Zero synthetic pesticides, urea, or artificial ripening agents',
                'Monthly independent residue & soil testing at certified Pune labs',
                'Harvested fresh daily—never stored in chemical cold rooms',
                'Reusable cloth & bamboo-fiber crates to eliminate single-use plastic'
              ].map((point) => (
                <li key={point} className="flex items-start gap-3 text-stone-700 text-sm sm:text-base font-medium">
                  <CheckCircle2 className="text-emerald-600 shrink-0 mt-0.5" size={19} />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );

  // --- My Orders View (Real-Time Firestore History) ---
  const OrdersView = () => (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
            Live Firebase Order Tracking
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-stone-900 mt-1">
            My Orders
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            Your placed orders sync in real time with our Pune farm dispatch center.
          </p>
        </div>
        <button
          onClick={() => navigateTo('shop')}
          className="inline-flex items-center justify-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white px-5 py-2.5 rounded-full text-sm font-semibold transition-colors"
        >
          Order More Fresh Produce <ArrowRight size={16} />
        </button>
      </div>

      {ordersLoading ? (
        <div className="bg-white rounded-3xl border border-stone-200 p-16 text-center">
          <Loader2 size={36} className="animate-spin text-emerald-600 mx-auto mb-3" />
          <p className="text-stone-600 font-medium">Loading your order history...</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-stone-200 p-16 text-center">
          <Package size={48} className="text-stone-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-stone-900">No orders placed yet</h3>
          <p className="text-stone-500 text-sm mt-2 max-w-md mx-auto">
            Fill your basket with fresh Maharashtra organic veggies and fruits, and your orders will appear right here.
          </p>
          <button
            onClick={() => navigateTo('shop')}
            className="mt-6 bg-stone-900 hover:bg-emerald-800 text-white px-7 py-3 rounded-full text-sm font-bold transition-colors"
          >
            Browse Fresh Harvest
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-3xl border border-stone-200/90 shadow-sm overflow-hidden"
            >
              {/* Order Header */}
              <div className="bg-stone-50/90 px-6 py-4 border-b border-stone-200/70 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-4 text-sm">
                  <div className="flex items-center gap-1.5 font-bold text-stone-900">
                    <Receipt size={16} className="text-emerald-700" />
                    Order #{order.id.slice(0, 8).toUpperCase()}
                  </div>
                  <div className="flex items-center gap-1.5 text-stone-500 text-xs">
                    <Calendar size={14} />
                    {order.createdAt
                      ? new Date(order.createdAt).toLocaleString('en-IN', {
                          dateStyle: 'medium',
                          timeStyle: 'short'
                        })
                      : 'Just now'}
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                    {order.status || 'Confirmed'}
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-900">
                    {order.paymentMode || 'COD'}
                  </span>
                </div>
              </div>

              {/* Order Items + Delivery Details */}
              <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
                <div className="md:col-span-7 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400">
                    Items Ordered ({order.items?.length || 0})
                  </h4>
                  <div className="space-y-2.5">
                    {(order.items || []).map((item, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between text-sm bg-stone-50/70 px-3.5 py-2.5 rounded-xl"
                      >
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md text-xs">
                            {item.quantity}×
                          </span>
                          <span className="font-semibold text-stone-800">{item.name}</span>
                        </div>
                        <span className="font-bold text-stone-900">
                          ₹{(item.price * item.quantity).toFixed(0)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="md:col-span-5 bg-stone-50 rounded-2xl p-4 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5 text-xs text-stone-600">
                    <div className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-1">
                      Delivery Address
                    </div>
                    <div className="font-bold text-stone-900 text-sm">
                      {order.deliveryDetails?.name}
                    </div>
                    <div>{order.deliveryDetails?.address}</div>
                    <div>
                      {order.deliveryDetails?.city}
                      {order.deliveryDetails?.pincode ? ` - ${order.deliveryDetails.pincode}` : ''}
                    </div>
                    <div className="text-emerald-700 font-semibold pt-1">
                      {order.deliveryDetails?.phone}
                    </div>
                  </div>

                  <div className="border-t border-stone-200 pt-3 space-y-1 text-sm">
                    <div className="flex justify-between text-stone-500 text-xs">
                      <span>Subtotal</span>
                      <span>₹{order.subtotal ?? order.total}</span>
                    </div>
                    <div className="flex justify-between text-stone-500 text-xs">
                      <span>Delivery Fee</span>
                      <span>{order.deliveryFee === 0 ? 'FREE' : `₹${order.deliveryFee ?? 0}`}</span>
                    </div>
                    <div className="flex justify-between font-extrabold text-stone-900 text-base pt-1">
                      <span>Total Paid / Payable</span>
                      <span className="text-emerald-700">₹{order.total}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  // --- Contact View (Firestore Integrated Form) ---
  const ContactView = () => (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
          We&apos;re Here to Help
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-stone-900 mt-1">
          Contact Green Valley
        </h1>
        <p className="text-stone-600 mt-2 text-base">
          Questions about farm visits, weekly family subscription boxes, or bulk organic orders? Drop us a message below.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Info Panel */}
        <div className="lg:col-span-5 bg-gradient-to-br from-emerald-950 to-stone-900 text-white rounded-3xl p-8 flex flex-col justify-between shadow-xl">
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">Pune Farm Dispatch &amp; Office</h2>
            <p className="text-stone-300 text-sm leading-relaxed">
              Visit our weekend organic farmers&apos; market or schedule a guided family visit to our partner farms in Mulshi and Satara.
            </p>

            <div className="space-y-4 pt-2">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-amber-300 shrink-0">
                  <MapPin size={19} />
                </div>
                <div>
                  <div className="text-sm font-bold">Address</div>
                  <div className="text-xs text-stone-300 mt-0.5">
                    Green Valley Organic Collective, Baner Road, Pune, Maharashtra 411045
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-amber-300 shrink-0">
                  <Phone size={19} />
                </div>
                <div>
                  <div className="text-sm font-bold">Phone &amp; WhatsApp</div>
                  <div className="text-xs text-stone-300 mt-0.5">+91 98233 82828 (6 AM – 8 PM IST)</div>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-amber-300 shrink-0">
                  <Mail size={19} />
                </div>
                <div>
                  <div className="text-sm font-bold">Email</div>
                  <div className="text-xs text-stone-300 mt-0.5">namaste@greenvalley.in</div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-white/15 text-xs text-emerald-300 flex items-center gap-2">
            <ShieldCheck size={16} />
            <span>Every inquiry is saved directly to our support desk.</span>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-stone-200 p-8 shadow-sm">
          {contactStatus === 'success' ? (
            <div className="py-12 text-center space-y-4">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 size={34} />
              </div>
              <h3 className="text-2xl font-bold text-stone-900">Message Received!</h3>
              <p className="text-stone-600 text-sm max-w-md mx-auto">
                Namaste! Our Pune farm support team has received your inquiry and will get back to you within 4 hours.
              </p>
              <button
                onClick={() => setContactStatus('idle')}
                className="mt-4 px-6 py-2.5 bg-emerald-700 text-white rounded-full text-sm font-semibold hover:bg-emerald-800 transition-colors"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleContactSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                    Your Name
                  </label>
                  <input
                    required
                    type="text"
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    placeholder="e.g. Priya Deshpande"
                    className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                    Phone Number
                  </label>
                  <input
                    required
                    type="tel"
                    value={contactForm.phone}
                    onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                    placeholder="+91 98XXX XXXXX"
                    className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                    Email Address
                  </label>
                  <input
                    required
                    type="email"
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                    placeholder="priya@example.com"
                    className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                    Topic
                  </label>
                  <select
                    value={contactForm.topic}
                    onChange={(e) => setContactForm({ ...contactForm, topic: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:ring-2 focus:ring-emerald-500 outline-none text-sm bg-white"
                  >
                    <option>General Inquiry</option>
                    <option>Weekly Family Basket</option>
                    <option>Farm Visit Request</option>
                    <option>Bulk / Society Order</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                  Message
                </label>
                <textarea
                  required
                  rows="4"
                  value={contactForm.message}
                  onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  placeholder="How can our farm team help your family today?"
                  className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:ring-2 focus:ring-emerald-500 outline-none text-sm resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={contactStatus === 'sending'}
                className="w-full bg-emerald-700 hover:bg-emerald-800 text-white py-3.5 rounded-xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 disabled:bg-stone-400"
              >
                {contactStatus === 'sending' ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <>
                    <Send size={16} /> Send Message
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );

  // --- Slide-Over Cart & Firebase Checkout Drawer ---
  const CartModal = () => {
    if (!isCartOpen) return null;

    const progressPct = Math.min(100, (cartSubtotal / freeDeliveryThreshold) * 100);
    const amountForFreeDelivery = Math.max(0, freeDeliveryThreshold - cartSubtotal);

    return (
      <div className="fixed inset-0 z-[100] flex justify-end">
        <div
          className="absolute inset-0 bg-stone-950/60 backdrop-blur-sm"
          onClick={() => setIsCartOpen(false)}
        />

        <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-slide-in-right">
          {/* Header */}
          <div className="px-6 py-5 border-b border-stone-200 flex justify-between items-center bg-[#faf9f5]">
            {isCheckingOut && checkoutStatus !== 'success' ? (
              <button
                onClick={() => setIsCheckingOut(false)}
                className="flex items-center text-stone-700 hover:text-emerald-800 font-semibold text-sm transition-colors"
              >
                <ChevronLeft size={20} className="mr-1" /> Back to Basket
              </button>
            ) : (
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                  <ShoppingCart size={18} />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-stone-900 leading-none">Your Harvest Basket</h2>
                  <span className="text-xs text-stone-500">{cartItemCount} item(s)</span>
                </div>
              </div>
            )}
            <button
              onClick={() => setIsCartOpen(false)}
              aria-label="Close Cart"
              className="p-2 hover:bg-stone-200/80 rounded-full transition-colors text-stone-600"
            >
              <X size={20} />
            </button>
          </div>

          {/* Free Delivery Progress Bar */}
          {cart.length > 0 && !isCheckingOut && checkoutStatus !== 'success' && (
            <div className="px-6 py-3 bg-emerald-50/80 border-b border-emerald-100">
              <div className="flex items-center justify-between text-xs font-semibold text-emerald-900 mb-1.5">
                {amountForFreeDelivery > 0 ? (
                  <span>Add ₹{amountForFreeDelivery} more for FREE delivery!</span>
                ) : (
                  <span className="flex items-center gap-1 text-emerald-700">
                    <Check size={14} /> Yay! You unlocked FREE farm delivery!
                  </span>
                )}
                <span>{Math.round(progressPct)}%</span>
              </div>
              <div className="w-full h-1.5 bg-emerald-200/70 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-600 rounded-full transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}

          {/* Body */}
          <div className="flex-grow overflow-y-auto p-6">
            {checkoutStatus === 'success' ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center">
                  <CheckCircle2 size={42} />
                </div>
                <h3 className="text-2xl font-extrabold text-stone-900">Order Confirmed!</h3>
                {lastOrderRef && (
                  <span className="text-xs font-bold bg-stone-100 text-stone-700 px-3 py-1 rounded-full">
                    Reference #{lastOrderRef}
                  </span>
                )}
                <p className="text-stone-600 text-sm px-2 leading-relaxed">
                  Thank you for supporting Maharashtra&apos;s organic farmers. Your fresh harvest is reserved and scheduled for delivery!
                </p>
                <div className="flex flex-col w-full gap-2.5 pt-4">
                  <button
                    onClick={() => {
                      setIsCartOpen(false);
                      setIsCheckingOut(false);
                      setCheckoutStatus('idle');
                      navigateTo('orders');
                    }}
                    className="w-full py-3.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-sm shadow-md transition-colors"
                  >
                    Track in My Orders
                  </button>
                  <button
                    onClick={() => {
                      setIsCartOpen(false);
                      setIsCheckingOut(false);
                      setCheckoutStatus('idle');
                      navigateTo('shop');
                    }}
                    className="w-full py-3 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl font-semibold text-sm transition-colors"
                  >
                    Continue Shopping
                  </button>
                </div>
              </div>
            ) : isCheckingOut ? (
              <form id="checkout-form" onSubmit={handlePlaceOrder} className="space-y-4">
                <h3 className="text-lg font-extrabold text-stone-900">Delivery &amp; Payment</h3>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                    Full Name
                  </label>
                  <input
                    required
                    type="text"
                    value={checkoutForm.name}
                    onChange={(e) => setCheckoutForm({ ...checkoutForm, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                    placeholder="e.g. Rahul Sharma"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                    Phone Number
                  </label>
                  <input
                    required
                    type="tel"
                    value={checkoutForm.phone}
                    onChange={(e) => setCheckoutForm({ ...checkoutForm, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                    placeholder="+91 98XXX XXXXX"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                    Flat / House &amp; Street Address
                  </label>
                  <textarea
                    required
                    rows="2"
                    value={checkoutForm.address}
                    onChange={(e) => setCheckoutForm({ ...checkoutForm, address: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 focus:ring-2 focus:ring-emerald-500 outline-none text-sm resize-none"
                    placeholder="Flat 402, Green Park Residency, Baner"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                      City
                    </label>
                    <input
                      required
                      type="text"
                      value={checkoutForm.city}
                      onChange={(e) => setCheckoutForm({ ...checkoutForm, city: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                      placeholder="Pune"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                      Pincode
                    </label>
                    <input
                      required
                      type="text"
                      maxLength="6"
                      value={checkoutForm.pincode}
                      onChange={(e) => setCheckoutForm({ ...checkoutForm, pincode: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                      placeholder="411045"
                    />
                  </div>
                </div>

                {/* Payment Mode Selector */}
                <div className="pt-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-2">
                    Payment Mode
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {[
                      { id: 'UPI', label: 'UPI / GPay', icon: CreditCard },
                      { id: 'Cash on Delivery', label: 'Cash on Delivery', icon: Banknote }
                    ].map((pm) => {
                      const PmIcon = pm.icon;
                      const active = checkoutForm.paymentMode === pm.id;
                      return (
                        <button
                          key={pm.id}
                          type="button"
                          onClick={() => setCheckoutForm({ ...checkoutForm, paymentMode: pm.id })}
                          className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs font-bold transition-all ${
                            active
                              ? 'border-emerald-600 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20'
                              : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                          }`}
                        >
                          <PmIcon size={16} /> {pm.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {checkoutStatus === 'error' && (
                  <p className="text-red-600 text-xs bg-red-50 border border-red-200 p-3 rounded-xl">
                    Unable to place order right now. Please check your connection and try again.
                  </p>
                )}
                {!user && (
                  <p className="text-amber-700 text-xs bg-amber-50 border border-amber-200 p-3 rounded-xl">
                    Connecting securely to Green Valley server...
                  </p>
                )}
              </form>
            ) : cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-stone-500">
                <div className="w-16 h-16 rounded-full bg-stone-100 flex items-center justify-center mb-4">
                  <ShoppingCart size={28} className="text-stone-400" />
                </div>
                <p className="font-semibold text-stone-800">Your basket is empty</p>
                <p className="text-xs text-stone-500 mt-1">Add fresh organic veggies &amp; fruits to begin.</p>
                <button
                  onClick={() => {
                    setIsCartOpen(false);
                    navigateTo('shop');
                  }}
                  className="mt-5 px-6 py-2.5 bg-emerald-700 text-white rounded-full text-sm font-semibold hover:bg-emerald-800 transition-colors"
                >
                  Explore Fresh Harvest
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-3.5 items-center bg-stone-50/70 border border-stone-100 p-3 rounded-2xl"
                  >
                    <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-stone-200">
                      <ProductImage
                        src={item.image}
                        alt={item.name}
                        emoji={item.emoji}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-grow min-w-0">
                      <h4 className="font-bold text-stone-900 text-sm truncate">{item.name}</h4>
                      <p className="text-emerald-700 font-semibold text-xs mt-0.5">
                        ₹{item.price} <span className="text-stone-400 font-normal">/ {item.unit}</span>
                      </p>
                      <div className="flex items-center gap-2.5 mt-2">
                        <button
                          onClick={() => updateQuantity(item.id, -1)}
                          className="w-7 h-7 flex items-center justify-center bg-white border border-stone-200 hover:bg-stone-100 rounded-lg text-stone-700"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="font-bold text-sm w-4 text-center">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, 1)}
                          className="w-7 h-7 flex items-center justify-center bg-emerald-700 hover:bg-emerald-800 rounded-lg text-white"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    </div>
                    <div className="text-right font-extrabold text-stone-900 text-sm">
                      ₹{item.price * item.quantity}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer Summary & Action */}
          {cart.length > 0 && checkoutStatus !== 'success' && (
            <div className="p-6 border-t border-stone-200 bg-[#faf9f5] space-y-3">
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-stone-500">
                  <span>Subtotal</span>
                  <span>₹{cartSubtotal}</span>
                </div>
                <div className="flex justify-between text-stone-500">
                  <span>Farm Delivery</span>
                  <span className={deliveryFee === 0 ? 'text-emerald-700 font-bold' : ''}>
                    {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
                  </span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-stone-200 text-base">
                  <span className="font-bold text-stone-900">Total Payable</span>
                  <span className="font-extrabold text-2xl text-emerald-800">₹{cartTotal}</span>
                </div>
              </div>

              {isCheckingOut ? (
                <button
                  type="submit"
                  form="checkout-form"
                  disabled={!user || checkoutStatus === 'processing'}
                  className="w-full bg-emerald-700 hover:bg-emerald-800 text-white py-3.5 rounded-xl font-bold text-base transition-colors shadow-lg shadow-emerald-900/20 flex justify-center items-center gap-2 disabled:bg-stone-400"
                >
                  {checkoutStatus === 'processing' ? (
                    <Loader2 className="animate-spin" size={20} />
                  ) : (
                    `Place Order • ₹${cartTotal}`
                  )}
                </button>
              ) : (
                <button
                  onClick={() => setIsCheckingOut(true)}
                  className="w-full bg-stone-900 hover:bg-emerald-800 text-white py-3.5 rounded-xl font-bold text-base transition-colors shadow-lg flex items-center justify-center gap-2"
                >
                  Proceed to Checkout <ArrowRight size={18} />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  // --- Footer ---
  const Footer = () => (
    <footer className="bg-stone-950 text-stone-300 pt-16 pb-10 border-t border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-stone-800/80">
        <div>
          <div className="flex items-center gap-2.5 text-white mb-4">
            <div className="bg-emerald-600 p-2 rounded-xl">
              <Leaf size={20} />
            </div>
            <span className="text-xl font-extrabold tracking-tight">Green Valley</span>
          </div>
          <p className="text-sm text-stone-400 leading-relaxed">
            100% certified organic produce sourced directly from 120+ partner farming families across Maharashtra.
          </p>
        </div>

        <div>
          <h3 className="text-white font-bold text-sm uppercase tracking-wider mb-4">Explore</h3>
          <ul className="space-y-2.5 text-sm">
            <li><button onClick={() => navigateTo('home')} className="hover:text-emerald-400 transition-colors">Home</button></li>
            <li><button onClick={() => navigateTo('shop')} className="hover:text-emerald-400 transition-colors">Shop Produce</button></li>
            <li><button onClick={() => navigateTo('about')} className="hover:text-emerald-400 transition-colors">Our Story &amp; Impact</button></li>
            <li><button onClick={() => navigateTo('orders')} className="hover:text-emerald-400 transition-colors">My Orders</button></li>
            <li><button onClick={() => navigateTo('contact')} className="hover:text-emerald-400 transition-colors">Contact Us</button></li>
          </ul>
        </div>

        <div>
          <h3 className="text-white font-bold text-sm uppercase tracking-wider mb-4">Pune Dispatch</h3>
          <ul className="space-y-3 text-sm text-stone-400">
            <li className="flex items-start gap-2">
              <MapPin size={16} className="text-emerald-500 shrink-0 mt-0.5" />
              <span>Baner Road, Pune, Maharashtra 411045</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone size={16} className="text-emerald-500 shrink-0" />
              <span>+91 98233 82828</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail size={16} className="text-emerald-500 shrink-0" />
              <span>namaste@greenvalley.in</span>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-white font-bold text-sm uppercase tracking-wider mb-4">5 AM Harvest Alerts</h3>
          <p className="text-xs text-stone-400 mb-3 leading-relaxed">
            Get notified when seasonal Ratnagiri Alphonsos and fresh leafy greens arrive.
          </p>
          <form onSubmit={handleNewsletter} className="flex gap-2">
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Your email"
              className="bg-stone-900 border border-stone-800 text-sm px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-emerald-500 w-full text-white"
            />
            <button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 rounded-xl text-sm font-bold transition-colors shrink-0"
            >
              Join
            </button>
          </form>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-stone-500">
        <p>© {new Date().getFullYear()} Green Valley Organic Collective. Grown with love in Maharashtra.</p>
        <p>All prices inclusive of fair farmer payouts (INR ₹)</p>
      </div>
    </footer>
  );

  return (
    <div className="min-h-screen flex flex-col font-sans bg-[#faf9f5] text-stone-800 selection:bg-emerald-200 selection:text-emerald-950">
      {/* Custom Keyframe Animations & Patterns */}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        @keyframes floatSlow {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          50% { transform: translateY(-14px) translateX(6px); }
        }
        @keyframes floatReverse {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(10px); }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideInRight {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        @keyframes toastIn {
          from { opacity: 0; transform: translateY(16px) scale(0.95); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes spinVerySlow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-float { animation: float 5.5s ease-in-out infinite; }
        .animate-float-slow { animation: floatSlow 7.5s ease-in-out infinite; }
        .animate-float-reverse { animation: floatReverse 6.5s ease-in-out infinite; }
        .animate-fade-in-up { animation: fadeInUp 0.65s ease-out both; }
        .animate-slide-in-right { animation: slideInRight 0.28s cubic-bezier(0.16, 1, 0.3, 1) both; }
        .animate-toast-in { animation: toastIn 0.25s ease-out both; }
        .animate-spin-very-slow { animation: spinVerySlow 28s linear infinite; }
        .animate-pulse-slow { animation: pulse 6s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
        .delay-100 { animation-delay: 100ms; }
        .delay-200 { animation-delay: 200ms; }
        .delay-300 { animation-delay: 300ms; }
        .delay-400 { animation-delay: 400ms; }
        .group:hover .group-hover\\:scale-108 { transform: scale(1.08); }
        .bg-dot-pattern {
          background-image: radial-gradient(rgba(255, 255, 255, 0.28) 1px, transparent 1px);
          background-size: 24px 24px;
        }
      `}</style>

      {Navbar()}

      <main className="flex-grow">
        {currentView === 'home' && HomeView()}
        {currentView === 'shop' && ShopView()}
        {currentView === 'about' && AboutView()}
        {currentView === 'orders' && OrdersView()}
        {currentView === 'contact' && ContactView()}
      </main>

      {Footer()}
      {CartModal()}

      {/* Toast Notifications */}
      <div className="fixed bottom-5 right-5 z-[120] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto animate-toast-in flex items-center gap-3 px-4 py-3.5 rounded-2xl shadow-xl border text-sm font-semibold ${
              toast.type === 'error'
                ? 'bg-red-950 text-red-50 border-red-800'
                : 'bg-stone-900 text-white border-emerald-500/40'
            }`}
          >
            <CheckCircle2
              size={18}
              className={toast.type === 'error' ? 'text-red-400 shrink-0' : 'text-emerald-400 shrink-0'}
            />
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}