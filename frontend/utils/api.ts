import { API_BASE_URL } from "./config";
export { API_BASE_URL };

// MOCK DATA FALLBACKS
export const MOCK_CATEGORIES = [
  { id: 1, name: "Smartphones", slug: "smartphones", description: "Derniers smartphones & tablettes haut de gamme" },
  { id: 2, name: "Ordinateurs", slug: "ordinateurs", description: "Laptops professionnels et ordinateurs de bureau" },
  { id: 3, name: "Réseaux & Wifi", slug: "reseaux", description: "Routeurs Wi-Fi, répéteurs et solutions Internet" },
  { id: 4, name: "Accessoires", slug: "accessoires", description: "Câbles, chargeurs, supports et connectique" },
];

export const MOCK_PRODUCTS = [
  {
    id: 1,
    name: "iPhone 15 Pro Max - 256GB",
    slug: "iphone-15-pro-max-256gb",
    description: "Le tout dernier smartphone d'Apple avec écran Super Retina XDR de 6,7 pouces, puce A17 Pro ultra-puissante et système photo triple objectif pro.",
    short_description: "iPhone 15 Pro Max avec puce A17 Pro et châssis Titane.",
    price: 15500000, // GNF
    currency: "GNF",
    stock: 5,
    is_active: true,
    is_featured: true,
    brand: "Apple",
    model_number: "A3106",
    category_id: 1,
    category: { name: "Smartphones", slug: "smartphones" },
    images: [{ image_url: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600&auto=format&fit=crop&q=80" }],
    variants: [
      { id: 101, name: "Titane Naturel", sku: "IP15PM-256-NAT", price_modifier: 0, stock: 3 },
      { id: 102, name: "Titane Noir", sku: "IP15PM-256-BLK", price_modifier: 0, stock: 2 }
    ]
  },
  {
    id: 2,
    name: "MacBook Pro 16\" M3 Max",
    slug: "macbook-pro-16-m3-max",
    description: "Ordinateur portable ultime pour créateurs et développeurs. Puce M3 Max, 36 Go de mémoire unifiée, 1 To SSD. Écran Liquid Retina XDR exceptionnel.",
    short_description: "MacBook Pro 16 pouces avec puce Apple M3 Max.",
    price: 42000000,
    currency: "GNF",
    stock: 2,
    is_active: true,
    is_featured: true,
    brand: "Apple",
    model_number: "M3-Max-16",
    category_id: 2,
    category: { name: "Ordinateurs", slug: "ordinateurs" },
    images: [{ image_url: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&auto=format&fit=crop&q=80" }],
    variants: []
  },
  {
    id: 3,
    name: "Routeur Wi-Fi TP-Link Archer AX55",
    slug: "tp-link-archer-ax55",
    description: "Routeur bi-bande Gigabit Wi-Fi 6 AX3000. Profitez de débits ultra-rapides et d'une couverture stable pour tous vos appareils connectés à domicile ou au bureau.",
    short_description: "Routeur TP-Link Wi-Fi 6 double bande ultra-rapide.",
    price: 1800000,
    currency: "GNF",
    stock: 12,
    is_active: true,
    is_featured: true,
    brand: "TP-Link",
    model_number: "AX55",
    category_id: 3,
    category: { name: "Réseaux & Wifi", slug: "reseaux" },
    images: [{ image_url: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=600&auto=format&fit=crop&q=80" }],
    variants: []
  },
  {
    id: 4,
    name: "Samsung Galaxy S24 Ultra - 512GB",
    slug: "samsung-galaxy-s24-ultra-512gb",
    description: "Smartphone Android premium avec cadre en titane, écran QHD+ de 6,8 pouces, processeur Snapdragon 8 Gen 3 et stylet S Pen intégré. Module photo 200 Mpx.",
    short_description: "Samsung S24 Ultra avec IA intégrée Galaxy AI.",
    price: 16200000,
    currency: "GNF",
    stock: 4,
    is_active: true,
    is_featured: false,
    brand: "Samsung",
    model_number: "SM-S928B",
    category_id: 1,
    category: { name: "Smartphones", slug: "smartphones" },
    images: [{ image_url: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=600&auto=format&fit=crop&q=80" }],
    variants: []
  }
];

export const MOCK_SERVICES = [
  {
    id: 1,
    name: "Maintenance Informatique Logicielle",
    slug: "maintenance-informatique-logicielle",
    description: "Diagnostic complet, nettoyage système, suppression de virus, réinstallation optimisée de Windows ou Linux avec toutes vos licences de travail.",
    short_description: "Réinstallation système, nettoyage et optimisation logicielle.",
    base_price: 350000,
    currency: "GNF",
    is_active: true,
    is_featured: true,
    methodology: "1. Diagnostic -> 2. Sauvegarde des données -> 3. Formatage/Réinstallation -> 4. Restauration & Tests",
    duration: "2 à 4 heures"
  },
  {
    id: 2,
    name: "Installation & Configuration de Réseaux",
    slug: "installation-configuration-reseaux",
    description: "Câblage structuré, configuration de routeurs Wi-Fi professionnels, création de VPN sécurisés, pare-feu et optimisation de la bande passante Internet.",
    short_description: "Configuration de routeurs, répéteurs et câblage réseau.",
    base_price: 1500000,
    currency: "GNF",
    is_active: true,
    is_featured: true,
    methodology: "1. Audit sur site -> 2. Plan d'architecture -> 3. Pose & Câblage -> 4. Configuration logicielle & Tests",
    duration: "1 à 3 jours"
  },
  {
    id: 3,
    name: "Création de Sites Web Professionnels",
    slug: "creation-sites-web-professionnels",
    description: "Conception et développement de sites vitrines haut de gamme, boutiques e-commerce, ou plateformes sur-mesure optimisées pour le SEO et le mobile.",
    short_description: "Développement de sites internet modernes et sur-mesure.",
    base_price: 5000000,
    currency: "GNF",
    is_active: true,
    is_featured: true,
    methodology: "1. Cahier des charges -> 2. Design UI/UX -> 3. Développement et intégration -> 4. Mise en ligne & Formation",
    duration: "2 à 4 semaines"
  }
];

export const MOCK_TESTIMONIALS = [
  { id: 1, client_name: "Mamadou Sylla", company: "Sylla Corp", role: "Directeur Général", content: "Service client exceptionnel. J'ai acheté 5 ordinateurs pour nos bureaux avec installation réseau complète. Tout fonctionne parfaitement !", rating: 5 },
  { id: 2, client_name: "Fatoumata Barry", company: "Freelance", role: "Web Designer", content: "Mon MacBook Pro avait un problème de ralentissement. Le diagnostic et la maintenance logicielle ont été faits en 3 heures. Il est comme neuf !", rating: 5 },
  { id: 3, client_name: "Amadou Diallo", company: "Particulier", role: "Étudiant", content: "Super rapport qualité-prix sur les accessoires de téléphone et très bon accueil. Je recommande vivement AOD Mobile !", rating: 4 }
];

export const MOCK_BLOG_POSTS = [
  {
    id: 1,
    title: "Comment sécuriser votre réseau Wi-Fi de bureau à Conakry ?",
    slug: "securiser-reseau-wifi-bureau",
    summary: "Découvrez les étapes clés et les protocoles indispensables pour protéger vos données professionnelles contre les intrusions et le vol de bande passante.",
    content: "Dans un monde de plus en plus connecté, la sécurité réseau est primordiale pour les entreprises guinéennes...",
    image_url: "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=600&auto=format&fit=crop&q=80",
    is_published: true,
    published_at: "2026-07-01T10:00:00Z",
    author: { full_name: "Diallo Super Admin" }
  },
  {
    id: 2,
    title: "5 conseils indispensables pour prolonger la durée de vie de votre ordinateur portable",
    slug: "conseils-prolonger-duree-vie-ordinateur",
    summary: "Nettoyage physique, gestion de la batterie, mises à jour logicielles : suivez notre guide simple pour faire durer votre machine plusieurs années.",
    content: "Votre laptop est votre outil de travail principal. Pourtant, quelques gestes simples de maintenance sont souvent négligés...",
    image_url: "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80",
    is_published: true,
    published_at: "2026-07-05T14:30:00Z",
    author: { full_name: "Diallo Super Admin" }
  }
];

export const MOCK_FAQ = [
  { id: 1, question: "Quels sont vos horaires d'ouverture ?", answer: "La boutique AOD Mobile Connect & Tech est ouverte du lundi au samedi de 8h30 à 19h00.", position: 1 },
  { id: 2, question: "Proposez-vous une garantie sur vos produits ?", answer: "Oui, tous nos smartphones et ordinateurs neufs bénéficient d'une garantie constructeur de 6 à 12 mois. Les accessoires ont une garantie de 1 à 3 mois.", position: 2 },
  { id: 3, question: "Comment se déroule la commande sans paiement en ligne ?", answer: "C'est très simple : vous ajoutez les articles ou services qui vous intéressent, cliquez sur 'Demander un devis' pour remplir notre formulaire, ou sur 'Contacter sur WhatsApp' pour échanger directement avec un conseiller. Nous finalisons la vente par paiement à la livraison ou en boutique.", position: 3 },
  { id: 4, question: "Pouvez-vous configurer le réseau Wi-Fi directement à mon domicile ?", answer: "Absolument. Nos techniciens se déplacent partout à Conakry pour auditer vos locaux, installer le matériel (câblage, routeur, répéteurs) et configurer votre connexion internet.", position: 4 }
];

export const MOCK_SETTINGS = {
  store_address: "Kaloum, Conakry, République de Guinée",
  store_phone: "+224 629 19 52 03",
  store_whatsapp: "+224629195203",
  store_email: "contact@aodmobileconnect.com",
  store_hours: "Lundi - Samedi : 08h30 - 19h00"
};

// API FUNCTIONS
export async function getCategories() {
  try {
    const res = await fetch(`${API_BASE_URL}/categories/`, { next: { revalidate: 60 } });
    if (!res.ok) return MOCK_CATEGORIES;
    return await res.json();
  } catch {
    return MOCK_CATEGORIES;
  }
}

export async function getProducts(filters?: { category_slug?: string; featured?: boolean }) {
  try {
    let url = `${API_BASE_URL}/products/`;
    const params = new URLSearchParams();
    if (filters?.category_slug) params.append("category_slug", filters.category_slug);
    if (filters?.featured !== undefined) params.append("featured", String(filters.featured));
    
    if (params.toString()) {
      url += `?${params.toString()}`;
    }
    
    const res = await fetch(url, { next: { revalidate: 60 } });
    if (!res.ok) {
      let filtered = [...MOCK_PRODUCTS];
      if (filters?.featured) filtered = filtered.filter(p => p.is_featured);
      if (filters?.category_slug) filtered = filtered.filter(p => p.category.slug === filters.category_slug);
      return filtered;
    }
    return await res.json();
  } catch {
    let filtered = [...MOCK_PRODUCTS];
    if (filters?.featured) filtered = filtered.filter(p => p.is_featured);
    if (filters?.category_slug) filtered = filtered.filter(p => p.category.slug === filters.category_slug);
    return filtered;
  }
}

export async function getProductBySlug(slug: string) {
  try {
    const res = await fetch(`${API_BASE_URL}/products/${slug}`, { next: { revalidate: 60 } });
    if (!res.ok) return MOCK_PRODUCTS.find(p => p.slug === slug) || null;
    return await res.json();
  } catch {
    return MOCK_PRODUCTS.find(p => p.slug === slug) || null;
  }
}

export async function getServices(filters?: { featured?: boolean }) {
  try {
    let url = `${API_BASE_URL}/services/`;
    if (filters?.featured) {
      url += "featured";
    }
    const res = await fetch(url, { next: { revalidate: 60 } });
    if (!res.ok) {
      let filtered = [...MOCK_SERVICES];
      if (filters?.featured) filtered = filtered.filter(s => s.is_featured);
      return filtered;
    }
    return await res.json();
  } catch {
    let filtered = [...MOCK_SERVICES];
    if (filters?.featured) filtered = filtered.filter(s => s.is_featured);
    return filtered;
  }
}

export async function getServiceBySlug(slug: string) {
  try {
    const res = await fetch(`${API_BASE_URL}/services/${slug}`, { next: { revalidate: 60 } });
    if (!res.ok) return MOCK_SERVICES.find(s => s.slug === slug) || null;
    return await res.json();
  } catch {
    return MOCK_SERVICES.find(s => s.slug === slug) || null;
  }
}

export async function getTestimonials() {
  try {
    const res = await fetch(`${API_BASE_URL}/testimonials/`, { next: { revalidate: 60 } });
    if (!res.ok) return MOCK_TESTIMONIALS;
    return await res.json();
  } catch {
    return MOCK_TESTIMONIALS;
  }
}

export async function getBlogPosts() {
  try {
    const res = await fetch(`${API_BASE_URL}/blog/posts`, { next: { revalidate: 60 } });
    if (!res.ok) return MOCK_BLOG_POSTS;
    return await res.json();
  } catch {
    return MOCK_BLOG_POSTS;
  }
}

export async function getBlogPostBySlug(slug: string) {
  try {
    const res = await fetch(`${API_BASE_URL}/blog/posts/${slug}`, { next: { revalidate: 60 } });
    if (!res.ok) return MOCK_BLOG_POSTS.find(p => p.slug === slug) || null;
    return await res.json();
  } catch {
    return MOCK_BLOG_POSTS.find(p => p.slug === slug) || null;
  }
}

export async function getFAQ() {
  try {
    const res = await fetch(`${API_BASE_URL}/faq/`, { next: { revalidate: 60 } });
    if (!res.ok) return MOCK_FAQ;
    return await res.json();
  } catch {
    return MOCK_FAQ;
  }
}

export async function getSettings() {
  try {
    const res = await fetch(`${API_BASE_URL}/settings/`, { next: { revalidate: 60 } });
    if (!res.ok) return MOCK_SETTINGS;
    return await res.json();
  } catch {
    return MOCK_SETTINGS;
  }
}
