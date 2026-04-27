export type Language = 'pl' | 'ua' | 'en' | 'ru';

export interface Product {
  id: string;
  name: string;
  category: 'extensions' | 'accessories' | 'wigs';
  pricePln: number;
  priceEur: number;
  image: string;
  variants?: string[];
  weight?: string;
  length?: string;
  discountPrice?: number;
}

export interface CartItem extends Product {
  quantity: number;
  selectedVariant?: string;
}

export interface TranslationDict {
  nav: {
    home: string;
    shop: string;
    salon: string;
    affiliate: string;
    contact: string;
    categories: {
      extensions: string;
      accessories: string;
      wigs: string;
    };
  };
  hero: {
    title: string;
    subtitle: string;
    shopNow: string;
    bookSalon: string;
  };
  affiliate: {
    title: string;
    desc: string;
    cta: string;
  };
  trust: {
    title: string;
    desc: string;
    badge: string;
  };
  products: {
    addToCart: string;
    perGram: string;
    variants: string;
  };
  cart: {
    title: string;
    empty: string;
    total: string;
    checkout: string;
    remove: string;
  };
  footer: {
    address: string;
    bot: string;
    privacy: string;
    shipping: string;
  };
}
