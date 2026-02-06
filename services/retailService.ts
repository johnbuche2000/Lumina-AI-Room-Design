import { Product } from '../types';
import { MOCK_PRODUCT_DATABASE } from '../constants';

/**
 * Simulates a complex query to a Unified Retail API (Wayfair, Amazon, IKEA, etc.).
 * 
 * Rules for ranking:
 * 1. Text Similarity (Name/Category)
 * 2. 3D Model Availability (+50 points)
 * 3. In Stock Status (+30 points)
 * 4. Style Match (if style provided) (+20 points)
 */
export const searchRetailerProducts = async (
    query: string, 
    category: string, 
    preferredStyle?: string,
    limit: number = 5
): Promise<Product[]> => {
    // Simulate network latency for external API calls
    await new Promise(resolve => setTimeout(resolve, 600));

    const lowerQuery = query.toLowerCase();
    const lowerCategory = category.toLowerCase();
    const lowerStyle = preferredStyle?.toLowerCase();

    // 1. Filter candidates first
    const candidates = MOCK_PRODUCT_DATABASE.filter(p => {
        const matchesCategory = p.category.toLowerCase().includes(lowerCategory) || lowerCategory.includes(p.category.toLowerCase());
        // Broad search: If it matches category, we consider it a candidate
        return matchesCategory;
    });

    // 2. Score candidates
    const scoredCandidates = candidates.map(p => {
        let score = 0;

        // Name match (0-20 points)
        if (p.name.toLowerCase().includes(lowerQuery)) score += 20;

        // 3D Availability (High priority for AR)
        if (p.model_3d_url) score += 50;

        // Stock Status (High priority for Commerce)
        if (p.stock_status === 'In Stock') score += 30;
        else if (p.stock_status === 'Low Stock') score += 15;
        else score -= 10; // Penalize out of stock

        // Style Match
        if (lowerStyle && p.style?.toLowerCase() === lowerStyle) score += 20;
        
        // Retailer Diversity Bonus (Random small jitter to shuffle retailers if scores are tied)
        score += Math.random() * 5;

        return { product: p, score };
    });

    // 3. Sort by score descending
    scoredCandidates.sort((a, b) => b.score - a.score);

    // Return top N products
    return scoredCandidates.slice(0, limit).map(item => item.product);
};

/**
 * "Smart Match" finds the closest real product to an AI-suggested item.
 * Preserves the AI-detected bounding box but enriches with retailer data.
 */
export const findClosestMatch = async (aiItem: {name: string, category: string, suggestedPrice: number, boundingBox?: [number, number, number, number]}): Promise<Product | null> => {
    
    // Call our simulated Unified Retail API
    // We try to infer a style, or default to Modern if not known
    const styleContext = 'Modern'; 
    const matches = await searchRetailerProducts(aiItem.name, aiItem.category, styleContext, 5); // Fetch top 5 to check diversity

    if (matches.length > 0) {
        // Simple heuristic: randomly pick one of the top 3 matches to simulate diversity in retailers if scores are close
        // This prevents everything from always being "Wayfair" if Wayfair items are first in the array
        const pickIndex = Math.floor(Math.random() * Math.min(3, matches.length));
        const match = matches[pickIndex];
        
        // Return match but carry over specific details from the AI detection (like bounding box)
        return {
            ...match,
            boundingBox: aiItem.boundingBox,
        };
    }
    
    return null;
};

// Legacy support
export const fetchProductsFromExternalAPIs = async (query: string, category?: string): Promise<Product[]> => {
    return searchRetailerProducts(query, category || '', undefined);
};