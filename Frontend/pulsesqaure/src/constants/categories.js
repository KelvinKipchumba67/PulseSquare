// src/constants/categories.js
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

// Businesses store a free-text category (e.g. "Barber", "Coffee Shop"), so the
// broader groups above are matched by keyword as well as by exact name.
const CATEGORY_KEYWORDS = {
    'Food & Drinks': ['food', 'drink', 'restaurant', 'cafe', 'coffee', 'bakery', 'eatery', 'bar', 'grill', 'kitchen'],
    'Beauty & Barbers': ['beauty', 'barber', 'salon', 'hair', 'spa', 'nail', 'makeup'],
    'Health & Wellness': ['health', 'wellness', 'yoga', 'gym', 'fitness', 'clinic', 'pharmacy', 'dental'],
    'Technology Gadgets': ['tech', 'gadget', 'electronic', 'phone', 'computer', 'laptop'],
    Design: ['design', 'graphic', 'print', 'branding', 'studio'],
    'Repairs & Trades': ['repair', 'mechanic', 'garage', 'plumb', 'electric', 'tailor', 'carpent', 'welding'],
    Accommodation: ['accommodation', 'hotel', 'lodge', 'guest', 'hostel', 'bnb', 'apartment'],
};

export const matchesCategory = (businessCategory = '', group) => {
    const value = businessCategory.toLowerCase();
    if (value === group.toLowerCase()) return true;
    return (CATEGORY_KEYWORDS[group] || []).some((k) => value.includes(k));
};