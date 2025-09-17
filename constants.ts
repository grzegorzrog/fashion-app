import React from 'react';
import type { FilterType, Filter } from './types';

export const FASHION_STYLES: string[] = [
    'Editorial High-Fashion', 
    'Streetwear Lookbook', 
    'Vintage Retro', 
    'Ethereal & Dreamy', 
    'Minimalist Chic',
    'Cyberpunk Noir',
    'Bohemian Wanderer',
    'Gothic Romance',
    'Y2K Revival',
    'Futuristic Athleisure'
];

export const LIGHTING_STYLES: string[] = [
    'Studio Lighting', 
    'Golden Hour', 
    'Dramatic Shadows', 
    'Neon Glow', 
    'Natural Daylight',
    'Soft Diffused Light',
    'Backlit Silhouette',
    'Split Lighting',
    'Cinematic Color Grade',
    'Underwater Caustics'
];

export const BACKGROUNDS: string[] = [
    'Minimalist Studio', 
    'Urban Cityscape', 
    'Enchanted Forest', 
    'Beach Sunset', 
    'Industrial Loft',
    'Neo-Tokyo Alley',
    'Rooftop Garden',
    'Baroque Palace Interior',
    'Surreal Desert Landscape'
];

export const GENDERS: string[] = ['Female', 'Male'];

export const CAMERA_ANGLES: string[] = [
    'Full Body Shot',
    'Closeup Portrait',
    'Medium Shot',
    'Cowboy Shot',
    'Low Angle',
    'High Angle',
    'Dutch Angle',
];

export const FILTERS: Filter[] = [
    { name: 'None', style: { filter: 'none' } },
    { name: 'Clarendon', style: { filter: 'contrast(1.2) saturate(1.35)' } },
    { name: 'Gingham', style: { filter: 'brightness(1.05) hue-rotate(-10deg)' } },
    { name: 'Moon', style: { filter: 'grayscale(1) contrast(1.1) brightness(1.1)' } },
    { name: 'Lark', style: { filter: 'contrast(.9) saturate(1.1)' } },
    { name: 'Reyes', style: { filter: 'sepia(.22) brightness(1.1) contrast(.85) saturate(.75)' } },
    { name: 'Juno', style: { filter: 'contrast(1.2) brightness(1.1) saturate(1.4) hue-rotate(-10deg)' } },
    { name: 'Slumber', style: { filter: 'saturate(0.66) brightness(1.05)' } },
    { name: 'Crema', style: { filter: 'sepia(.1) contrast(1.1) brightness(1.05) saturate(0.9)' } },
    { name: 'Ludwig', style: { filter: 'brightness(1.05) contrast(0.95) saturate(1.2)' } },
    { name: 'Aden', style: { filter: 'hue-rotate(-20deg) contrast(0.9) saturate(0.85) brightness(1.2)' } },
    { name: 'Perpetua', style: { filter: 'contrast(1.1) saturate(1.2) brightness(1.05)' } },
];

export const POST_STYLES: string[] = [
    'Minimalist Clean', 
    'Bold & Graphic', 
    'Vintage Film', 
    'Y2K Aesthetic', 
    'Luxury Editorial',
    'Artsy & Abstract',
    'Scrapbook Collage',
    'Trendy & Viral'
];

export const OVERLAY_STYLES: string[] = [
    'Clean Sans-Serif', 
    'Elegant Serif', 
    'Handwritten Script', 
    'Modern Blocky', 
    'Neon Glow Text',
    'Retro Pixelated',
    'Subtle Watermark'
];

export const CTAS: string[] = [
    'Shop Now', 
    'Link in Bio', 
    'New Arrivals', 
    'Swipe Up', 
    'DM to Purchase',
    'Limited Drop',
    'Explore the Collection',
    'No CTA'
];

export const getFilterStyle = (filterName: FilterType): React.CSSProperties => {
  const filter = FILTERS.find(f => f.name === filterName);
  return filter ? filter.style : { filter: 'none' };
};