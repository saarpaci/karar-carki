export type Meal = 'breakfast' | 'lunch' | 'dinner';

export type Food = {
  name: string;
  emoji: string;
  meals: Meal[];
  /** OpenStreetMap cuisine values that serve this dish (a regular expression), for nearby places. */
  cuisine: string;
};

export const MEALS: { id: Meal; label: string }[] = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
];

// The full pool. Each food lists the meals it fits; a spin only uses foods for the chosen meal.
export const FOODS: Food[] = [
  // Breakfast
  {
    name: 'Pancakes',
    emoji: '🥞',
    meals: ['breakfast'],
    cuisine: 'breakfast|brunch|pancake',
  },
  {
    name: 'Waffles',
    emoji: '🧇',
    meals: ['breakfast'],
    cuisine: 'breakfast|brunch|waffle',
  },
  {
    name: 'Bagels',
    emoji: '🥯',
    meals: ['breakfast', 'lunch'],
    cuisine: 'bagel|breakfast|deli',
  },
  {
    name: 'Omelette',
    emoji: '🍳',
    meals: ['breakfast'],
    cuisine: 'breakfast|brunch',
  },
  {
    name: 'Full English',
    emoji: '🥓',
    meals: ['breakfast'],
    cuisine: 'breakfast|british|brunch',
  },
  {
    name: 'Avo toast',
    emoji: '🥑',
    meals: ['breakfast'],
    cuisine: 'breakfast|brunch',
  },
  {
    name: 'Porridge',
    emoji: '🥣',
    meals: ['breakfast'],
    cuisine: 'breakfast|brunch',
  },
  {
    name: 'Croissant',
    emoji: '🥐',
    meals: ['breakfast'],
    cuisine: 'french|bakery|breakfast|coffee_shop',
  },
  {
    name: 'French toast',
    emoji: '🍞',
    meals: ['breakfast'],
    cuisine: 'breakfast|brunch',
  },
  {
    name: 'Eggs Benny',
    emoji: '🥚',
    meals: ['breakfast'],
    cuisine: 'breakfast|brunch',
  },
  {
    name: 'Fruit bowl',
    emoji: '🍓',
    meals: ['breakfast'],
    cuisine: 'breakfast|brunch|juice|healthy',
  },
  {
    name: 'Shakshuka',
    emoji: '🍅',
    meals: ['breakfast', 'lunch'],
    cuisine: 'middle_eastern|israeli|lebanese|breakfast|brunch',
  },

  // Lunch and dinner
  {
    name: 'Sandwich',
    emoji: '🥪',
    meals: ['lunch'],
    cuisine: 'sandwich|deli|coffee_shop',
  },
  {
    name: 'Salad',
    emoji: '🥗',
    meals: ['lunch'],
    cuisine: 'salad|healthy|vegan|vegetarian',
  },
  {
    name: 'Soup',
    emoji: '🍵',
    meals: ['lunch'],
    cuisine: 'soup|vietnamese|noodle',
  },
  {
    name: 'Bento',
    emoji: '🍱',
    meals: ['lunch'],
    cuisine: 'japanese|bento|sushi',
  },
  {
    name: 'Falafel',
    emoji: '🧆',
    meals: ['lunch'],
    cuisine: 'falafel|lebanese|middle_eastern|mediterranean',
  },
  {
    name: 'Hot dog',
    emoji: '🌭',
    meals: ['lunch'],
    cuisine: 'hot_dog|american',
  },
  {
    name: 'Fish & chips',
    emoji: '🐟',
    meals: ['lunch', 'dinner'],
    cuisine: 'fish_and_chips|fish|british',
  },
  {
    name: 'Burger',
    emoji: '🍔',
    meals: ['lunch', 'dinner'],
    cuisine: 'burger|american',
  },
  {
    name: 'Sushi',
    emoji: '🍣',
    meals: ['lunch', 'dinner'],
    cuisine: 'sushi|japanese',
  },
  {
    name: 'Ramen',
    emoji: '🍜',
    meals: ['lunch', 'dinner'],
    cuisine: 'ramen|japanese|noodle',
  },
  {
    name: 'Burrito',
    emoji: '🌯',
    meals: ['lunch', 'dinner'],
    cuisine: 'mexican|burrito|tex-mex',
  },
  {
    name: 'Kebab',
    emoji: '🥙',
    meals: ['lunch', 'dinner'],
    cuisine: 'kebab|turkish|middle_eastern',
  },
  {
    name: 'Tacos',
    emoji: '🌮',
    meals: ['lunch', 'dinner'],
    cuisine: 'mexican|taco|tex-mex',
  },
  {
    name: 'Pasta',
    emoji: '🍝',
    meals: ['lunch', 'dinner'],
    cuisine: 'italian|pasta',
  },
  {
    name: 'Flatbread',
    emoji: '🫓',
    meals: ['lunch', 'dinner'],
    cuisine: 'lebanese|turkish|middle_eastern|greek|mediterranean',
  },

  // Dinner
  { name: 'Pizza', emoji: '🍕', meals: ['dinner'], cuisine: 'pizza|italian' },
  {
    name: 'Curry',
    emoji: '🍛',
    meals: ['dinner'],
    cuisine: 'indian|curry|nepalese|bangladeshi|pakistani|thai|sri_lankan',
  },
  {
    name: 'Steak',
    emoji: '🥩',
    meals: ['dinner'],
    cuisine: 'steak_house|steak|grill|argentinian|brazilian',
  },
  {
    name: 'Dumplings',
    emoji: '🥟',
    meals: ['dinner'],
    cuisine: 'chinese|dumpling|dim_sum|asian',
  },
  { name: 'Paella', emoji: '🥘', meals: ['dinner'], cuisine: 'spanish|tapas' },
  {
    name: 'Fondue',
    emoji: '🫕',
    meals: ['dinner'],
    cuisine: 'swiss|fondue|french',
  },
  { name: 'Lobster', emoji: '🦞', meals: ['dinner'], cuisine: 'seafood|fish' },
  {
    name: 'BBQ ribs',
    emoji: '🍖',
    meals: ['dinner'],
    cuisine: 'bbq|barbecue|american|grill',
  },
  {
    name: 'Fried rice',
    emoji: '🍚',
    meals: ['dinner'],
    cuisine: 'chinese|asian|thai|indonesian',
  },
  {
    name: 'Shrimp',
    emoji: '🍤',
    meals: ['dinner'],
    cuisine: 'seafood|fish|thai',
  },
  {
    name: 'Hot pot',
    emoji: '🍲',
    meals: ['dinner'],
    cuisine: 'chinese|hot_pot|sichuan|asian',
  },
  {
    name: 'Chicken',
    emoji: '🍗',
    meals: ['dinner'],
    cuisine: 'chicken|fried_chicken|portuguese|peri_peri',
  },
  {
    name: 'Mac n cheese',
    emoji: '🧀',
    meals: ['dinner'],
    cuisine: 'american|diner',
  },
  { name: 'Pie', emoji: '🥧', meals: ['dinner'], cuisine: 'pie|british|pub' },
];

/** Breakfast until 11:00, lunch until 16:00, dinner after that and through the night. */
export function mealForTime(date = new Date()): Meal {
  const hour = date.getHours();
  if (hour >= 4 && hour < 11) return 'breakfast';
  if (hour >= 11 && hour < 16) return 'lunch';
  return 'dinner';
}

/** Picks `count` different foods for a meal at random (Fisher–Yates shuffle). */
export function pickRandomFoods(meal: Meal, count: number): Food[] {
  const pool = FOODS.filter((food) => food.meals.includes(meal));
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}
