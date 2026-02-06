export enum UserRole {
  CONSUMER = 'CONSUMER',
  RENTER = 'RENTER',
  PRO = 'PRO',
}

export interface User {
  email: string;
  name: string;
  role?: UserRole;
  avatar?: string;
  isGuest?: boolean;
}

export interface ARPlacement {
  scale: [number, number, number]; // x, y, z
  rotation: [number, number, number]; // pitch, yaw, roll
  placementHint: 'floor' | 'wall' | 'ceiling' | 'surface';
}

export interface Product {
  id: string;
  retailer: string; // Changed from restricted union to string to support all online stores
  sku: string;
  name: string;
  category: string;
  style?: string; // e.g., Modern, Industrial
  dimensions: string; // Display string
  dimensions_metric?: [number, number, number]; // L, W, H in cm for logic matching
  price: number;
  currency: string;
  image_url: string;
  model_3d_url?: string; // URL to .glb or .usdz file
  affiliate_link: string;
  description: string;
  stock_status: 'In Stock' | 'Low Stock' | 'Backordered' | 'Out of Stock';
  rating?: number;
  boundingBox?: [number, number, number, number]; // ymin, xmin, ymax, xmax (0-100 scale)
  ar_placement?: ARPlacement;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface UserPreferences {
  colorPalette: string;
  furnitureStyle: string;
  vibe: string;
}

export interface DesignRequest {
  originalImage: string; // Base64
  roomType: string;
  style: string;
  budget: string;
  constraints: string[];
  userPreferences?: UserPreferences;
}

export interface DesignResult {
  id: string;
  generatedImageUrl: string;
  products: Product[];
  timestamp: number;
  request: DesignRequest;
  name?: string;
}

export interface RetailerAPIResponse {
  products: Product[];
  total_count: number;
}