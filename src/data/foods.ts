export type Food = {
  name: string;
  emoji: string;
};

// The full pool. Every time the app opens, a random handful is picked from here.
export const FOODS: Food[] = [
  { name: 'Pizza', emoji: '🍕' },
  { name: 'Burger', emoji: '🍔' },
  { name: 'Sushi', emoji: '🍣' },
  { name: 'Tacos', emoji: '🌮' },
  { name: 'Ramen', emoji: '🍜' },
  { name: 'Pasta', emoji: '🍝' },
  { name: 'Curry', emoji: '🍛' },
  { name: 'Salad', emoji: '🥗' },
  { name: 'Steak', emoji: '🥩' },
  { name: 'Dumplings', emoji: '🥟' },
  { name: 'Kebab', emoji: '🥙' },
  { name: 'Burrito', emoji: '🌯' },
  { name: 'Hot dog', emoji: '🌭' },
  { name: 'Chicken', emoji: '🍗' },
  { name: 'Paella', emoji: '🥘' },
  { name: 'Falafel', emoji: '🧆' },
  { name: 'Pancakes', emoji: '🥞' },
  { name: 'Sandwich', emoji: '🥪' },
  { name: 'Fried rice', emoji: '🍚' },
  { name: 'Shrimp', emoji: '🍤' },
  { name: 'Bento', emoji: '🍱' },
  { name: 'Fondue', emoji: '🫕' },
  { name: 'Waffles', emoji: '🧇' },
  { name: 'Bagels', emoji: '🥯' },
  { name: 'Omelette', emoji: '🍳' },
  { name: 'Hot pot', emoji: '🍲' },
  { name: 'Pie', emoji: '🥧' },
  { name: 'Tamales', emoji: '🫔' },
  { name: 'Flatbread', emoji: '🫓' },
  { name: 'Lobster', emoji: '🦞' },
  { name: 'Crab', emoji: '🦀' },
  { name: 'BBQ ribs', emoji: '🍖' },
  { name: 'Mac n cheese', emoji: '🧀' },
  { name: 'Soup', emoji: '🥣' },
];

/** Picks `count` different foods at random (Fisher–Yates shuffle). */
export function pickRandomFoods(count: number): Food[] {
  const pool = [...FOODS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}
