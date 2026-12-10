// Where the "what now?" buttons send you after a spin.
// Google Maps has an official search link. The delivery apps don't publish one,
// so we open their UK sites: on Android these open the app if it is installed.

export function mapsSearchUrl(food: string) {
  const query = encodeURIComponent(`${food} near me`);
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

export type DeliveryApp = {
  name: string;
  color: string;
  url: (food: string) => string;
};

export const DELIVERY_APPS: DeliveryApp[] = [
  {
    name: 'Uber Eats',
    color: '#06C167',
    url: (food) => `https://www.ubereats.com/gb/search?q=${encodeURIComponent(food)}`,
  },
  {
    name: 'Just Eat',
    color: '#FF8000',
    url: () => 'https://www.just-eat.co.uk/',
  },
  {
    name: 'Deliveroo',
    color: '#00CCBC',
    url: () => 'https://deliveroo.co.uk/',
  },
];
