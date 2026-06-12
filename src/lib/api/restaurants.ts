/**
 * Restaurants API endpoints
 */

import { apiClient } from './client';

export interface ApiRestaurant {
  id: number;
  name: string;
  googlePlaceId: string | null;
  address: string;
  city: string;
  state: string;
  country: string;
  zipCode: string | null;
  latitude: string;
  longitude: string;
  phoneNumber: string;
  websiteUrl: string | null;
  cuisineType: string[];
  priceRange: number;
  rating: string;
  totalReviews: number;
  openingHours: Record<string, string> | null;
  photos: string[] | null;
  description: string;
  tags: string[];
  source: string;
  isVerified: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RestaurantsResponse {
  data: ApiRestaurant[];
  total: number;
  page: number;
  limit: number;
  hasNextPage: boolean;
}

export interface ApiDish {
  id: number;
  restaurantId: number;
  name: string;
  description: string;
  foodType: string;
  imageUrl: string | null;
  ingredients: string[];
  menuCategory: string;
  cuisineType: string;
  isVegan: boolean;
  ratings: number;
  tags: string;
  price: number;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApiRestaurantDetail extends ApiRestaurant {
  dishes: ApiDish[];
}

export const restaurantsApi = {
  async getAll(params: {
    page?: number;
    limit?: number;
    search?: string;
    city?: string;
    cuisineType?: string;
    isVerified?: boolean;
    minRating?: number;
  } = {}): Promise<RestaurantsResponse> {
    const response = await apiClient.get<RestaurantsResponse>('/restaurants', {
      params: {
        page: params.page ?? 1,
        limit: params.limit ?? 10,
        ...(params.search && { search: params.search }),
        ...(params.city && { city: params.city }),
        ...(params.cuisineType && { cuisineType: params.cuisineType }),
        ...(params.isVerified !== undefined && { isVerified: params.isVerified }),
        ...(params.minRating && { minRating: params.minRating }),
      },
    });
    return response.data;
  },

  async getById(id: number): Promise<ApiRestaurantDetail> {
    const response = await apiClient.get<ApiRestaurantDetail>(`/restaurants/${id}`);
    return response.data;
  },
};
