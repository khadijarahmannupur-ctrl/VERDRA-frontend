export type UserRole = 'USER' | 'ADMIN';
export type ProductStatus = 'ACTIVE' | 'INACTIVE';
export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
  products?: Product[];
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  stock: number;
  categoryId: string;
  status: ProductStatus;
  createdAt: string;
  updatedAt: string;
  category?: Category;
  reviews?: Review[];
}

export interface Review {
  id: string;
  rating: number;
  comment: string;
  userId: string;
  productId: string;
  createdAt: string;
  updatedAt: string;
  user?: { id: string; name: string };
  product?: { id: string; name: string };
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  price: number;
  createdAt: string;
  updatedAt: string;
  product?: {
    id: string;
    name: string;
    price: number;
    image: string;
  };
}

export interface Order {
  id: string;
  userId: string;
  totalAmount: number;
  status: OrderStatus;
  shippingAddress: string;
  createdAt: string;
  updatedAt: string;
  user?: { id: string; name: string; email: string };
  orderItems: OrderItem[];
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// Format base URL properly. Ensure it doesn't end with a slash, and contains /api prefix if not present.
const getBaseUrl = () => {
  let url = API_BASE_URL;
  if (!url.endsWith('/api')) {
    url = url.replace(/\/$/, '') + '/api';
  }
  return url;
};

class ApiClient {
  private getHeaders(customHeaders: HeadersInit = {}): HeadersInit {
    const headers = new Headers();
    headers.set('Content-Type', 'application/json');

    if (customHeaders instanceof Headers) {
      customHeaders.forEach((value, key) => headers.set(key, value));
    } else if (Array.isArray(customHeaders)) {
      customHeaders.forEach(([key, value]) => headers.set(key, value));
    } else if (customHeaders) {
      Object.entries(customHeaders).forEach(([key, value]) => {
        if (value !== undefined) headers.set(key, value);
      });
    }

    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('verdra_token');
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
    }

    return headers;
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    const contentType = response.headers.get('content-type');
    let body: any = {};
    if (contentType && contentType.includes('application/json')) {
      body = await response.json();
    }

    if (!response.ok) {
      const message = body.message || 'An unexpected error occurred';
      throw new Error(message);
    }

    return body;
  }

  async get<T>(path: string, headers: HeadersInit = {}): Promise<T> {
    const res = await fetch(`${getBaseUrl()}${path}`, {
      method: 'GET',
      headers: this.getHeaders(headers),
    });
    return this.handleResponse<T>(res);
  }

  async post<T>(path: string, data: any, headers: HeadersInit = {}): Promise<T> {
    const res = await fetch(`${getBaseUrl()}${path}`, {
      method: 'POST',
      headers: this.getHeaders(headers),
      body: JSON.stringify(data),
    });
    return this.handleResponse<T>(res);
  }

  async put<T>(path: string, data: any, headers: HeadersInit = {}): Promise<T> {
    const res = await fetch(`${getBaseUrl()}${path}`, {
      method: 'PUT',
      headers: this.getHeaders(headers),
      body: JSON.stringify(data),
    });
    return this.handleResponse<T>(res);
  }

  async delete<T>(path: string, headers: HeadersInit = {}): Promise<T> {
    const res = await fetch(`${getBaseUrl()}${path}`, {
      method: 'DELETE',
      headers: this.getHeaders(headers),
    });
    return this.handleResponse<T>(res);
  }
}

export const api = new ApiClient();
