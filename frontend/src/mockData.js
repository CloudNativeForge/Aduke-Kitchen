// Mock data for Aduke's Kitchen

export const menuItems = [
  {
    id: 1,
    name: "Jollof Rice",
    category: "Bulk/Trays",
    description: "Authentic West African jollof rice cooked to perfection with aromatic spices",
    price: 60,
    sizePrices: { Small: 50, Medium: 60, Large: 70 },
    image: "https://images.unsplash.com/photo-1666190092689-e3968aa0c32c?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NzR8MHwxfHNlYXJjaHw0fHxqb2xsb2YlMjByaWNlfGVufDB8fHx8MTc3MjkyNjI0MXww&ixlib=rb-4.1.0&q=85",
    sizes: ["Small", "Medium", "Large"],
    popular: true
  },
  {
    id: 2,
    name: "Nigerian Fried Rice",
    category: "Bulk/Trays",
    description: "Colorful fried rice with mixed vegetables, liver, and authentic Nigerian flavors",
    price: 70,
    sizePrices: { Small: 60, Medium: 70, Large: 80 },
    image: "/images/fried-rice.png",
    sizes: ["Small", "Medium", "Large"],
    popular: true
  },
  {
    id: 3,
    name: "Egusi Soup",
    category: "Soups",
    description: "Rich melon seed soup with assorted meat and fresh vegetables",
    price: 100,
    sizePrices: { Small: 85, Medium: 100, Large: 120 },
    image: "https://images.unsplash.com/photo-1763048443535-1243379234e2?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NTJ8MHwxfHNlYXJjaHwzfHxhZnJpY2FuJTIwc291cHxlbnwwfHx8fDE3NzI5MjYyNjF8MA&ixlib=rb-4.1.0&q=85",
    sizes: ["Small", "Medium", "Large"],
    popular: true
  },
  {
    id: 4,
    name: "Efo-Riro Soup",
    category: "Soups",
    description: "Traditional Nigerian spinach stew with assorted meat and stockfish",
    price: 100,
    sizePrices: { Small: 85, Medium: 100, Large: 120 },
    image: "https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1ODB8MHwxfHNlYXJjaHwxfHxuaWdlcmlhbiUyMGZvb2R8ZW58MHx8fHwxNzcyOTI2MjU1fDA&ixlib=rb-4.1.0&q=85",
    sizes: ["Small", "Medium", "Large"],
    popular: false
  },
  {
    id: 5,
    name: "Vegetable Soup",
    category: "Soups",
    description: "Healthy vegetable soup packed with nutrients and traditional flavors",
    price: 90,
    sizePrices: { Small: 75, Medium: 90, Large: 105 },
    image: "/images/vegetable-soup.png",
    sizes: ["Small", "Medium", "Large"],
    popular: false
  },
  {
    id: 8,
    name: "Puff Puff",
    category: "Finger Foods",
    description: "Sweet deep-fried dough balls, perfect as a snack or dessert",
    price: 30,
    sizePrices: { Small: 25, Medium: 30 },
    image: "/images/puff-puff.png",
    sizes: ["Small", "Medium"],
    popular: true
  },
  {
    id: 9,
    name: "Sausage Roll",
    category: "Finger Foods",
    description: "Flaky pastry wrapped around seasoned sausage, perfect as a snack",
    price: 25,
    sizePrices: { Small: 20, Medium: 25 },
    image: "/images/sausage-roll.png",
    sizes: ["Small", "Medium"],
    popular: false
  },
  {
    id: 11,
    name: "Meatpie",
    category: "Finger Foods",
    description: "Flaky pastry filled with seasoned minced meat and vegetables, a Nigerian favourite",
    price: 28,
    sizePrices: { Small: 22, Medium: 28 },
    image: "/images/meatpie.png",
    sizes: ["Small", "Medium"],
    popular: false
  },
  {
    id: 10,
    name: "Plantains",
    category: "Sides",
    description: "Sweet fried plantains, the perfect side dish",
    price: 15,
    sizePrices: { Small: 12, Large: 18 },
    image: "/images/plantains.png",
    sizes: ["Small", "Large"],
    popular: true
  }
];

export const categories = [
  {
    id: 1,
    name: "Bulk/Trays",
    description: "Perfect for parties and events",
    icon: "UtensilsCrossed"
  },
  {
    id: 2,
    name: "Finger Foods",
    description: "Delicious snacks and appetizers",
    icon: "Cookie"
  },
  {
    id: 3,
    name: "Soups",
    description: "Hearty traditional soups",
    icon: "Soup"
  },
  {
    id: 4,
    name: "Sides",
    description: "Perfect accompaniments",
    icon: "ChefHat"
  }
];

export const testimonials = [
  {
    id: 1,
    name: "Sarah Johnson",
    location: "Oshawa, ON",
    rating: 5,
    text: "Aduke's Kitchen has the best Jollof rice I've ever tasted! The flavors are authentic and remind me of home. Highly recommend!",
    date: "2024-02-15"
  },
  {
    id: 2,
    name: "Michael Chen",
    location: "Whitby, ON",
    rating: 5,
    text: "The Egusi soup is absolutely delicious! Great portions and fast delivery. Will definitely order again.",
    date: "2024-02-10"
  },
  {
    id: 3,
    name: "Aisha Mohammed",
    location: "Ajax, ON",
    rating: 5,
    text: "Finally found authentic Nigerian food in Durham region! The Efo-Riro is perfect, just like my mom makes it.",
    date: "2024-02-05"
  },
  {
    id: 4,
    name: "David Brown",
    location: "Pickering, ON",
    rating: 5,
    text: "Ordered for my office party and everyone loved it! The variety and quality were outstanding.",
    date: "2024-01-28"
  }
];

export const aboutContent = {
  story: "Aduke's Kitchen was born from a passion for sharing authentic West African flavors with the Durham region community. Founded by Chef Aduke, our kitchen brings traditional Nigerian recipes passed down through generations, prepared with love and the finest ingredients.",
  mission: "Our mission is to provide authentic, delicious African cuisine that brings people together and creates lasting memories around the dinner table.",
  values: [
    "Authenticity in every dish",
    "Fresh, quality ingredients",
    "Customer satisfaction",
    "Community connection"
  ]
};

export const contactInfo = {
  phone: "+1 (437) 410-5630",
  email: "akinsolaolufunmilola@gmail.com",
  location: "Durham Region, Ontario",
  hours: "Monday - Sunday: 10:00 AM - 8:00 PM",
  tiktok: "https://www.tiktok.com/@adukehkitchen"
};
// Towns offered for Delivery. "Other" lets Customers outside Durham Region ask.
export const OUTSIDE_DURHAM = "Other, outside Durham (Aduke will confirm)";
export const deliveryTowns = [
  "Oshawa",
  "Whitby",
  "Ajax",
  "Pickering",
  "Clarington (Bowmanville/Courtice)",
  "Scugog",
  "Uxbridge",
  "Brock",
  OUTSIDE_DURHAM,
];
