
export type Language = 'es';

export type LocalizedString = Record<Language, string>;

export interface MenuItem {
  id: string;
  name: LocalizedString;
  description: LocalizedString;
  price: number;
  image: string;
}

export interface MenuCategory {
  id: string;
  title: LocalizedString;
  items: MenuItem[];
}

export interface HeroConfig {
  image: string;
  title: LocalizedString;
  subtitle: LocalizedString;
  badge: LocalizedString;
}

export interface SocialLinks {
  instagram: string;
  facebook: string;
  delivery?: string;
  googleMaps?: string;
}

export interface RestaurantData {
  name: LocalizedString;
  tagline: LocalizedString;
  address: LocalizedString;
  phone: string;
  socials: SocialLinks;
  hero: HeroConfig;
  categories: MenuCategory[];
}
