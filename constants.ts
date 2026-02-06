import { Product } from './types';

export const STYLES = [
  'Modern',
  'Minimalist',
  'Bohemian',
  'Industrial',
  'Scandinavian',
  'Mid-Century Modern',
  'Luxury',
  'Farmhouse'
];

export const ROOM_CATEGORIES = {
  'Indoor': [
    'Living Room',
    'Bedroom',
    'Kitchen',
    'Dining Room',
    'Home Office',
    'Bathroom',
    'Closet',
    'Game Room',
    'Nursery',
    'Entryway',
    'Basement',
    'Attic'
  ],
  'Outdoor': [
    'Patio',
    'Garden',
    'Sunroom',
    'Gazebo',
    'Pergola',
    'Courtyard',
    'Lanai',
    'Playground',
    'Putting Green',
    'Porch',
    'Balcony',
    'Rooftop'
  ]
};

// Flattened list for utility usage
export const ROOM_TYPES = [...ROOM_CATEGORIES['Indoor'], ...ROOM_CATEGORIES['Outdoor']];

export const BUDGET_RANGES = [
  '$ (Under $1,000)',
  '$$ ($1,000 - $5,000)',
  '$$$ ($5,000 - $15,000)',
  '$$$$ (Unlimited)'
];

// Enhanced Database simulating a unified catalog from multiple retailers
export const MOCK_PRODUCT_DATABASE: Product[] = [
  // WAYFAIR ITEMS
  {
    id: 'wf-001',
    retailer: 'Wayfair',
    sku: 'W001234567',
    name: 'Astrid Mid-Century Modern Chair',
    category: 'Chair',
    style: 'Mid-Century Modern',
    dimensions: '32"w x 37"d x 40"h',
    dimensions_metric: [81, 94, 101],
    price: 349.00,
    currency: 'USD',
    image_url: 'https://images.unsplash.com/photo-1567538096630-e994850fa636?auto=format&fit=crop&w=400&q=80',
    model_3d_url: 'https://modelviewer.dev/shared-assets/models/Astronaut.glb', // Placeholder
    affiliate_link: '#',
    description: 'A classic mid-century wingback chair with a modern twist and durable upholstery.',
    stock_status: 'In Stock',
    rating: 4.8,
    ar_placement: { scale: [1, 1, 1], rotation: [0, 0, 0], placementHint: 'floor' }
  },
  {
    id: 'wf-002',
    retailer: 'Wayfair',
    sku: 'W009876543',
    name: 'Mercury Row Velvet Sofa',
    category: 'Sofa',
    style: 'Modern',
    dimensions: '88"w x 36"d x 34"h',
    dimensions_metric: [223, 91, 86],
    price: 1150.00,
    currency: 'USD',
    image_url: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=400&q=80',
    model_3d_url: 'https://modelviewer.dev/shared-assets/models/Chair.glb', 
    affiliate_link: '#',
    description: 'Deep, comfortable seating with a modern silhouette and luxe velvet.',
    stock_status: 'In Stock',
    rating: 4.5,
    ar_placement: { scale: [1.5, 1.5, 1.5], rotation: [0, 0, 0], placementHint: 'floor' }
  },
  
  // IKEA ITEMS
  {
    id: 'ikea-001',
    retailer: 'IKEA',
    sku: 'I-LANDSKRONA',
    name: 'LANDSKRONA Sofa',
    category: 'Sofa',
    style: 'Modern',
    dimensions: '80 3/8"',
    dimensions_metric: [204, 89, 78],
    price: 899.00,
    currency: 'USD',
    image_url: 'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&w=400&q=80',
    model_3d_url: 'https://modelviewer.dev/shared-assets/models/Chair.glb',
    affiliate_link: '#',
    description: 'Warm, welcoming, and neat. LANDSKRONA sofa has a precise fit.',
    stock_status: 'In Stock',
    rating: 4.6
  },
  {
    id: 'ikea-002',
    retailer: 'IKEA',
    sku: 'I-LISABO',
    name: 'LISABO Coffee Table',
    category: 'Table',
    style: 'Scandinavian',
    dimensions: '46 1/2x23 5/8"',
    dimensions_metric: [118, 60, 45],
    price: 199.99,
    currency: 'USD',
    image_url: 'https://images.unsplash.com/photo-1532372320572-cda25653a26d?auto=format&fit=crop&w=400&q=80',
    affiliate_link: '#',
    description: 'Ash veneer coffee table with a distinct, natural look.',
    stock_status: 'Low Stock',
    rating: 4.8
  },
  
  // AMAZON ITEMS
  {
    id: 'amz-001',
    retailer: 'Amazon',
    sku: 'AMZ-RIVET-LAMP',
    name: 'Rivet Mid-Century Floor Lamp',
    category: 'Lighting',
    style: 'Mid-Century Modern',
    dimensions: '60"H',
    dimensions_metric: [30, 30, 152],
    price: 89.99,
    currency: 'USD',
    image_url: 'https://images.unsplash.com/photo-1507473888900-52e1ad145986?auto=format&fit=crop&w=400&q=80',
    affiliate_link: '#',
    description: 'Matte black metal floor lamp with brass accents.',
    stock_status: 'In Stock',
    rating: 4.4
  },
  {
    id: 'amz-002',
    retailer: 'Amazon',
    sku: 'AMZ-STONE-BEAM-RUG',
    name: 'Stone & Beam Modern Rug',
    category: 'Rug',
    style: 'Modern',
    dimensions: '5x8',
    dimensions_metric: [152, 243, 2],
    price: 142.50,
    currency: 'USD',
    image_url: 'https://images.unsplash.com/photo-1505567745926-ba89000d255a?auto=format&fit=crop&w=400&q=80',
    affiliate_link: '#',
    description: 'Hand-woven wool rug with geometric patterns.',
    stock_status: 'In Stock',
    rating: 4.3
  },

  // WEST ELM
  {
    id: 'we-001',
    retailer: 'West Elm',
    sku: 'WE-MCM-PLANTER',
    name: 'Mid-Century Turned Wood Planter',
    category: 'Decor',
    style: 'Mid-Century Modern',
    dimensions: '12" diam',
    dimensions_metric: [30, 30, 40],
    price: 160.00,
    currency: 'USD',
    image_url: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=400&q=80',
    affiliate_link: '#',
    description: 'Solid wood legs with a ceramic bowl.',
    stock_status: 'In Stock',
    rating: 4.9
  },

  // CB2
  {
    id: 'cb2-001',
    retailer: 'CB2',
    sku: 'CB2-ACRYLIC-TABLE',
    name: 'Peekaboo Acrylic Side Table',
    category: 'Table',
    style: 'Modern',
    dimensions: '13.5"w x 18"d',
    dimensions_metric: [34, 45, 40],
    price: 249.00,
    currency: 'USD',
    image_url: 'https://images.unsplash.com/photo-1604061986761-d9d64147680b?auto=format&fit=crop&w=400&q=80',
    affiliate_link: '#',
    description: 'Transparent acrylic C-table that floats in the room.',
    stock_status: 'Backordered',
    rating: 4.7
  },

  // ARTICLE
  {
    id: 'art-001',
    retailer: 'Article',
    sku: 'ART-SVEN-LEATHER',
    name: 'Sven Charme Tan Sofa',
    category: 'Sofa',
    style: 'Mid-Century Modern',
    dimensions: '88"w',
    dimensions_metric: [223, 91, 86],
    price: 1899.00,
    currency: 'USD',
    image_url: 'https://images.unsplash.com/photo-1540574163026-643ea20ade25?auto=format&fit=crop&w=400&q=80',
    model_3d_url: 'https://modelviewer.dev/shared-assets/models/Chair.glb',
    affiliate_link: '#',
    description: 'The classic mid-century leather sofa everyone loves.',
    stock_status: 'Low Stock',
    rating: 4.9
  },

  // Mock duplicates for shop population
  {
    id: 'wf-007',
    retailer: 'Wayfair',
    sku: 'W009988776',
    name: 'Industrial Bookshelf',
    category: 'Storage',
    style: 'Industrial',
    dimensions: '72"h x 30"w',
    dimensions_metric: [76, 35, 182],
    price: 215.00,
    currency: 'USD',
    image_url: 'https://images.unsplash.com/photo-1594620302200-9a762244a156?auto=format&fit=crop&w=400&q=80',
    affiliate_link: '#',
    description: 'Metal pipe and wood shelving unit.',
    stock_status: 'Backordered',
    rating: 4.3
  },
  {
    id: 'wf-008',
    retailer: 'Wayfair',
    sku: 'W006655443',
    name: 'Boucle Swivel Chair',
    category: 'Chair',
    style: 'Modern',
    dimensions: '30"w',
    dimensions_metric: [76, 76, 76],
    price: 899.00,
    currency: 'USD',
    image_url: 'https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?auto=format&fit=crop&w=400&q=80',
    model_3d_url: 'https://modelviewer.dev/shared-assets/models/Chair.glb',
    affiliate_link: '#',
    description: 'Trendy white boucle fabric on a swivel base.',
    stock_status: 'In Stock',
    rating: 4.9,
    ar_placement: { scale: [1, 1, 1], rotation: [0, 0, 0], placementHint: 'floor' }
  }
];