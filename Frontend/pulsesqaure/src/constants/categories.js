export const CATEGORIES = [
    'Food & Drinks',
    'Beauty & Barbers',
    'Health & Wellness',
    'Technology Gadgets',
    'Design',
    'Repairs & Trades',
    'Accommodation',
];

export const categoryLink = (c) => `/search?category=${encodeURIComponent(c)}`;