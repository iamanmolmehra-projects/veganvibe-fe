/**
 * Restaurant & Dish type definitions.
 */

export interface Restaurant {
  id: string;
  name: string;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  rating: number;
  imageUrl?: string;
  cuisineTypes: string[];
  veganOptionsCount: number;
  isVerified: boolean;
}

export interface Dish {
  id: string;
  name: string;
  description?: string;
  price: number;
  currency: string;
  imageUrl?: string;
  restaurantId: string;
  isVegan: boolean;
  isVerified: boolean;
  ingredients: string[];
  allergens: string[];
  tags: string[];
}
