import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

class AxiosClient {
  private client: AxiosInstance;
  private isRefreshing = false;
  private refreshTokenPromise: Promise<string> | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: API_URL,
      headers: {
        'Content-Type': 'application/json',
      },
      withCredentials: true,
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    this.client.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const accessToken = this.getAccessToken();
        if (accessToken && config.headers) {
          config.headers.Authorization = `Bearer ${accessToken}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

        if (error.response?.status === 401 && !originalRequest._retry) {
          if (this.isRefreshing) {
            try {
              const token = await this.refreshTokenPromise!;
              if (originalRequest.headers) {
                originalRequest.headers.Authorization = `Bearer ${token}`;
              }
              return this.client(originalRequest);
            } catch {
              this.handleAuthError();
              return Promise.reject(error);
            }
          }

          originalRequest._retry = true;
          this.isRefreshing = true;

          try {
            const token = await this.refreshAccessToken();
            this.refreshTokenPromise = Promise.resolve(token);
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${token}`;
            }
            return this.client(originalRequest);
          } catch {
            this.handleAuthError();
            return Promise.reject(error);
          } finally {
            this.isRefreshing = false;
            this.refreshTokenPromise = null;
          }
        }

        return Promise.reject(this.normalizeError(error));
      }
    );
  }

  private getAccessToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('accessToken');
    }
    return null;
  }

  private setAccessToken(token: string): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('accessToken', token);
    }
  }

  private clearTokens(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('accessToken');
    }
  }

  private async refreshAccessToken(): Promise<string> {
    try {
      const response = await axios.post<{ accessToken: string }>(
        `${API_URL}/auth/refresh`,
        {},
        { withCredentials: true }
      );
      const { accessToken } = response.data;
      this.setAccessToken(accessToken);
      return accessToken;
    } catch {
      this.clearTokens();
      throw new Error('Session expired. Please log in again.');
    }
  }

  private handleAuthError(): void {
    this.clearTokens();
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
  }

  private normalizeError(error: AxiosError): Error & { statusCode?: number; details?: Record<string, string[]> } {
    const normalizedError = new Error(
      (error.response?.data as { message?: string })?.message || error.message || 'An unexpected error occurred'
    ) as Error & { statusCode?: number; details?: Record<string, string[]> };

    normalizedError.statusCode = error.response?.status;
    normalizedError.details = (error.response?.data as { details?: Record<string, string[]> })?.details;

    return normalizedError;
  }

  getClient(): AxiosInstance {
    return this.client;
  }
}

export const axiosClient = new AxiosClient().getClient();