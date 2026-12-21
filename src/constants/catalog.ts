export const GROCERY_CATEGORIES = [
  'Fresh Produce',
  'Seasonal Fruits',
  'Dairy & Eggs',
  'Bakery',
  'Pantry Staples',
  'Beverages',
  'Meat & Seafood',
  'Snacks',
  'Household',
] as const;

export const SORT_OPTIONS = [
  { label: 'Relevance', value: 'relevance' },
  { label: 'Newest Arrivals', value: 'newest' },
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
] as const;
