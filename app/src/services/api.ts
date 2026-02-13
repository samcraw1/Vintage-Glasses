import { API_BASE_URL } from '../utils/constants';
import type { StyleId } from '../utils/constants';

interface ApiResponse<T> {
  data?: T;
  error?: string;
}

interface ProcessedImageResult {
  processed_image: string;
  style: string;
  processing_time: number;
}

interface BatchProcessResult {
  results: ProcessedImageResult[];
}

interface AuthResult {
  token: string;
  user: {
    id: string;
    email: string;
    is_pro: boolean;
  };
}

class ApiClient {
  private baseUrl: string;
  private token: string | null = null;

  constructor() {
    this.baseUrl = API_BASE_URL;
  }

  setToken(token: string | null) {
    this.token = token;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(options.headers as Record<string, string>),
      };

      if (this.token) {
        headers['Authorization'] = `Bearer ${this.token}`;
      }

      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        return { error: errorData.detail || `HTTP ${response.status}` };
      }

      const data = await response.json();
      return { data };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'Network error' };
    }
  }

  async register(email: string, password: string): Promise<ApiResponse<AuthResult>> {
    return this.request<AuthResult>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async login(email: string, password: string): Promise<ApiResponse<AuthResult>> {
    return this.request<AuthResult>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async processImage(
    imageBase64: string,
    style: StyleId
  ): Promise<ApiResponse<ProcessedImageResult>> {
    return this.request<ProcessedImageResult>('/api/process-image', {
      method: 'POST',
      body: JSON.stringify({ image: imageBase64, style }),
    });
  }

  async processImageBatch(
    imageBase64: string,
    styles: StyleId[]
  ): Promise<ApiResponse<BatchProcessResult>> {
    return this.request<BatchProcessResult>('/api/process-image/batch', {
      method: 'POST',
      body: JSON.stringify({ image: imageBase64, styles }),
    });
  }

  async getGallery(): Promise<ApiResponse<any[]>> {
    return this.request<any[]>('/api/gallery');
  }

  async getSubscription(): Promise<ApiResponse<{ is_pro: boolean; expires_at: string }>> {
    return this.request('/api/user/subscription');
  }

  async verifySubscription(receipt: string): Promise<ApiResponse<{ is_pro: boolean }>> {
    return this.request('/api/user/subscription/verify', {
      method: 'POST',
      body: JSON.stringify({ receipt }),
    });
  }
}

export const apiClient = new ApiClient();
