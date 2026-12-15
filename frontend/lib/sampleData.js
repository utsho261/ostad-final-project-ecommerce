// Fallback catalogue shown when the Django API is offline, so every page
// still renders for demo/review. Mirrors backend seed_data output.
export const sampleCategories = [
  { id: 1, name: "Electronics", slug: "electronics", description: "Phones, laptops, audio and everyday gadgets." },
  { id: 2, name: "Fashion", slug: "fashion", description: "Clothing, shoes and accessories." },
  { id: 3, name: "Home & Living", slug: "home-living", description: "Furniture and essentials for your home." },
  { id: 4, name: "Sports", slug: "sports", description: "Fitness gear and outdoor equipment." },
];

const cat = (slug) => sampleCategories.find((c) => c.slug === slug);

export const sampleProducts = [
  { id: 1, name: "Wireless Bluetooth Headphones", slug: "wireless-bluetooth-headphones", price: "2490.00", stock: 40, is_featured: true, category: cat("electronics"), image_url: "https://picsum.photos/seed/headphones/800/600", description: "Over-ear Bluetooth 5.3 headphones with 40-hour battery, deep bass and a built-in microphone." },
  { id: 2, name: "Smartphone X12 (8GB/128GB)", slug: "smartphone-x12-8gb128gb", price: "18990.00", stock: 25, is_featured: true, category: cat("electronics"), image_url: "https://picsum.photos/seed/smartphone/800/600", description: "6.7-inch 120Hz display, 50MP triple camera, 5000mAh battery and fast charging." },
  { id: 3, name: "Mechanical Gaming Keyboard", slug: "mechanical-gaming-keyboard", price: "4250.00", stock: 30, is_featured: false, category: cat("electronics"), image_url: "https://picsum.photos/seed/keyboard/800/600", description: "Hot-swappable mechanical switches, RGB backlight and aluminium frame." },
  { id: 4, name: "Classic Cotton T-Shirt", slug: "classic-cotton-t-shirt", price: "650.00", stock: 120, is_featured: true, category: cat("fashion"), image_url: "https://picsum.photos/seed/tshirt/800/600", description: "Premium 180 GSM combed cotton tee with a regular fit. Pre-shrunk and bio-washed." },
  { id: 5, name: "Running Shoes AirFlex", slug: "running-shoes-airflex", price: "3450.00", stock: 55, is_featured: false, category: cat("fashion"), image_url: "https://picsum.photos/seed/shoes/800/600", description: "Lightweight breathable running shoes with responsive foam cushioning." },
  { id: 6, name: "Leather Wallet", slug: "leather-wallet", price: "890.00", stock: 80, is_featured: false, category: cat("fashion"), image_url: "https://picsum.photos/seed/wallet/800/600", description: "Genuine leather bifold wallet with RFID protection and 8 card slots." },
  { id: 7, name: "Modern Desk Lamp", slug: "modern-desk-lamp", price: "1350.00", stock: 45, is_featured: true, category: cat("home-living"), image_url: "https://picsum.photos/seed/lamp/800/600", description: "LED desk lamp with 3 colour temperatures, touch dimmer and USB charging port." },
  { id: 8, name: "Ceramic Dinner Set (16 pcs)", slug: "ceramic-dinner-set-16-pcs", price: "2890.00", stock: 20, is_featured: false, category: cat("home-living"), image_url: "https://picsum.photos/seed/dinner/800/600", description: "16-piece glazed ceramic dinner set, microwave and dishwasher safe." },
  { id: 9, name: "Adjustable Dumbbell 10kg", slug: "adjustable-dumbbell-10kg", price: "2190.00", stock: 35, is_featured: false, category: cat("sports"), image_url: "https://picsum.photos/seed/dumbbell/800/600", description: "Space-saving adjustable dumbbell from 2.5kg to 10kg with one-hand adjustment." },
  { id: 10, name: "Yoga Mat Pro 6mm", slug: "yoga-mat-pro-6mm", price: "950.00", stock: 70, is_featured: true, category: cat("sports"), image_url: "https://picsum.photos/seed/yogamat/800/600", description: "Extra-thick 6mm anti-slip yoga mat with carry strap, 183 x 61 cm." },
];
