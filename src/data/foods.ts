export type Meal = 'breakfast' | 'lunch' | 'dinner';

export type Food = {
  name: string;
  emoji: string;
  meals: Meal[];
};

export const MEALS: { id: Meal; label: string }[] = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
];

// The full pool. Each food lists the meals it fits; a spin only uses foods for the chosen meal.
export const FOODS: Food[] = [
  // Breakfast
  { name: 'Pancakes', emoji: '🥞', meals: ['breakfast'] },
  { name: 'Waffles', emoji: '🧇', meals: ['breakfast'] },
  { name: 'Bagels', emoji: '🥯', meals: ['breakfast', 'lunch'] },
  { name: 'Omelette', emoji: '🍳', meals: ['breakfast'] },
  { name: 'Full English', emoji: '🥓', meals: ['breakfast'] },
  { name: 'Avo toast', emoji: '🥑', meals: ['breakfast'] },
  { name: 'Porridge', emoji: '🥣', meals: ['breakfast'] },
  { name: 'Croissant', emoji: '🥐', meals: ['breakfast'] },
  { name: 'French toast', emoji: '🍞', meals: ['breakfast'] },
  { name: 'Eggs Benny', emoji: '🥚', meals: ['breakfast'] },
  { name: 'Fruit bowl', emoji: '🍓', meals: ['breakfast'] },
  { name: 'Shakshuka', emoji: '🍅', meals: ['breakfast', 'lunch'] },

  // Lunch and dinner
  { name: 'Sandwich', emoji: '🥪', meals: ['lunch'] },
  { name: 'Salad', emoji: '🥗', meals: ['lunch'] },
  { name: 'Soup', emoji: '🍵', meals: ['lunch'] },
  { name: 'Bento', emoji: '🍱', meals: ['lunch'] },
  { name: 'Falafel', emoji: '🧆', meals: ['lunch'] },
  { name: 'Hot dog', emoji: '🌭', meals: ['lunch'] },
  { name: 'Fish & chips', emoji: '🐟', meals: ['lunch', 'dinner'] },
  { name: 'Burger', emoji: '🍔', meals: ['lunch', 'dinner'] },
  { name: 'Sushi', emoji: '🍣', meals: ['lunch', 'dinner'] },
  { name: 'Ramen', emoji: '🍜', meals: ['lunch', 'dinner'] },
  { name: 'Burrito', emoji: '🌯', meals: ['lunch', 'dinner'] },
  { name: 'Kebab', emoji: '🥙', meals: ['lunch', 'dinner'] },
  { name: 'Tacos', emoji: '🌮', meals: ['lunch', 'dinner'] },
  { name: 'Pasta', emoji: '🍝', meals: ['lunch', 'dinner'] },
  { name: 'Flatbread', emoji: '🫓', meals: ['lunch', 'dinner'] },

  // Dinner
  { name: 'Pizza', emoji: '🍕', meals: ['dinner'] },
  { name: 'Curry', emoji: '🍛', meals: ['dinner'] },
  { name: 'Steak', emoji: '🥩', meals: ['dinner'] },
  { name: 'Dumplings', emoji: '🥟', meals: ['dinner'] },
  { name: 'Paella', emoji: '🥘', meals: ['dinner'] },
  { name: 'Fondue', emoji: '🫕', meals: ['dinner'] },
  { name: 'Lobster', emoji: '🦞', meals: ['dinner'] },
  { name: 'BBQ ribs', emoji: '🍖', meals: ['dinner'] },
  { name: 'Fried rice', emoji: '🍚', meals: ['dinner'] },
  { name: 'Shrimp', emoji: '🍤', meals: ['dinner'] },
  { name: 'Hot pot', emoji: '🍲', meals: ['dinner'] },
  { name: 'Chicken', emoji: '🍗', meals: ['dinner'] },
  { name: 'Mac n cheese', emoji: '🧀', meals: ['dinner'] },
  { name: 'Pie', emoji: '🥧', meals: ['dinner'] },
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
