/**
 * Scans API endpoints
 */

import { apiClient } from './client';

export interface ScanDish {
  id: number;
  restaurantId: number;
  scanId: number;
  name: string;
  description: string;
  foodType: string;
  menuCategory: string;
  cuisineType: string;
  isVegan: boolean;
  price: number;
  status: string;
  imageUrl: string | null;
  ingredients: string | null;
  ratings: number;
  tags: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ScanResponse {
  scan_id: number;
  restaurant_id: number;
  restaurant_name: string;
  dishes_created: number;
  status: string;
  dishes: ScanDish[];
}

export interface ScanHistoryItem {
  id: number;
  userId: number;
  restaurantId: number;
  imageUrl: string[];
  ocrRawText: string;
  parsedJson: {
    restaurant_name?: string;
    dishes: Array<{
      name: string;
      tags: string | null;
      price: number;
      is_vegan: boolean;
      food_type: string;
      description: string;
      cuisine_type: string;
      menu_category: string;
    }>;
  };
  status: string;
  restaurant?: {
    id: number;
    name: string;
    city: string | null;
  };
  createdAt: string;
  updatedAt: string;
}

export interface ScanHistoryResponse {
  data: ScanHistoryItem[];
  total: number;
  page: number;
  limit: number;
  hasNextPage: boolean;
}

export const scansApi = {
  async uploadScan(params: {
    images: string[];
    latitude: number;
    longitude: number;
  }): Promise<ScanResponse> {
    const formData = new FormData();

    params.images.forEach((uri, index) => {
      const filename = `menu_page_${index + 1}.jpg`;
      formData.append('images', {
        uri,
        name: filename,
        type: 'image/jpeg',
      } as any);
    });

    formData.append('latitude', String(params.latitude));
    formData.append('longitude', String(params.longitude));

    const response = await apiClient.post<ScanResponse>('/scans/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 120000,
    });

    return response.data;
  },

  async getHistory(page = 1, limit = 10): Promise<ScanHistoryResponse> {
    const response = await apiClient.get<ScanHistoryResponse>('/scans', {
      params: { page, limit },
    });
    return response.data;
  },

  async getById(id: number): Promise<ScanHistoryItem> {
    // The listing API returns all data, find the scan by ID
    const response = await apiClient.get<ScanHistoryResponse>('/scans', {
      params: { page: 1, limit: 100 },
    });
    const scan = response.data.data.find(s => s.id === id);
    if (!scan) throw new Error('Scan not found');
    return scan;
  },
};
