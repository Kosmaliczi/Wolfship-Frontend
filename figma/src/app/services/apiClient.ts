/**
 * API Client for Wolfship Backend
 * Base URL: http://localhost:8080
 */

const API_BASE_URL = 'http://localhost:8080/api/v1';

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

interface LoginRequest {
  email: string;
  password: string;
}

interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    roles: string[];
    forcePasswordChange: boolean;
  };
}

const normalizeAuthResponse = (data: any): LoginResponse => {
  const payload = data?.data ?? data;
  const user = payload?.user ?? {
    id: payload?.id,
    email: payload?.email,
    firstName: payload?.firstName,
    lastName: payload?.lastName,
    roles: payload?.roles ?? [],
    forcePasswordChange: payload?.forcePasswordChange ?? false,
  };

  return {
    accessToken: payload?.accessToken,
    refreshToken: payload?.refreshToken,
    user: {
      ...user,
      forcePasswordChange: user.forcePasswordChange ?? payload?.forcePasswordChange ?? false,
    },
  };
};

interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

interface AdminUserRequest {
  email: string;
  firstName: string;
  lastName: string;
  roles: string[];
}

// Token management
export const tokenManager = {
  getAccessToken: () => localStorage.getItem('accessToken'),
  getRefreshToken: () => localStorage.getItem('refreshToken'),
  setTokens: (accessToken: string, refreshToken: string) => {
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
  },
  clearTokens: () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
  },
  getUser: () => {
    const user = localStorage.getItem('user');
    if (!user || user === 'undefined' || user === 'null') return null;

    try {
      return JSON.parse(user);
    } catch {
      localStorage.removeItem('user');
      return null;
    }
  },
  setUser: (user: any) => {
    localStorage.setItem('user', JSON.stringify(user));
  },
};

// Fetch helper with auth
const fetchWithAuth = async (
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> => {
  const accessToken = tokenManager.getAccessToken();

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  // If token expired, try to refresh
  if (response.status === 401) {
    const refreshToken = tokenManager.getRefreshToken();
    if (refreshToken) {
      try {
        const newTokens = await authService.refreshToken();
        if (newTokens) {
          // Retry with new token
          return fetchWithAuth(endpoint, options);
        }
      } catch (error) {
        tokenManager.clearTokens();
      }
    }
  }

  return response;
};

// Auth Service
export const authService = {
  login: async (
    email: string,
    password: string
  ): Promise<LoginResponse | null> => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password } as LoginRequest),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Login failed');
      }

      const data = await response.json();
      const loginData = normalizeAuthResponse(data);

      // Store tokens and user
      tokenManager.setTokens(loginData.accessToken, loginData.refreshToken);
      tokenManager.setUser(loginData.user);

      return loginData;
    } catch (error) {
      console.error('Login error:', error);
      return null;
    }
  },

  register: async (
    email: string,
    password: string,
    firstName: string,
    lastName: string
  ): Promise<LoginResponse | null> => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password,
          firstName,
          lastName,
        } as RegisterRequest),
      });

      if (!response.ok) {
        throw new Error('Registration failed');
      }

      const data = await response.json();
      const loginData = normalizeAuthResponse(data);

      tokenManager.setTokens(loginData.accessToken, loginData.refreshToken);
      tokenManager.setUser(loginData.user);

      return loginData;
    } catch (error) {
      console.error('Registration error:', error);
      return null;
    }
  },

  logout: async (): Promise<void> => {
    try {
      await fetchWithAuth('/auth/logout', { method: 'POST' });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      tokenManager.clearTokens();
    }
  },

  refreshToken: async (): Promise<{ accessToken: string } | null> => {
    const refreshToken = tokenManager.getRefreshToken();
    if (!refreshToken) return null;

    try {
      const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });

      if (!response.ok) {
        tokenManager.clearTokens();
        return null;
      }

      const data = await response.json();
      const { accessToken, refreshToken: newRefreshToken } = data.data || data;

      tokenManager.setTokens(accessToken, newRefreshToken);
      return { accessToken };
    } catch (error) {
      console.error('Token refresh error:', error);
      tokenManager.clearTokens();
      return null;
    }
  },

  changePassword: async (email: string, currentPassword: string, newPassword: string): Promise<boolean> => {
    try {
      const response = await fetchWithAuth('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ email, currentPassword, newPassword }),
      });
      return response.ok;
    } catch (error) {
      console.error('Change password error:', error);
      return false;
    }
  },

  isAuthenticated: (): boolean => {
    return !!tokenManager.getAccessToken();
  },

  getUserRole: (): string | null => {
    const user = tokenManager.getUser();
    return user?.roles?.[0] || null;
  },
};

// Shipments Service
export const shipmentService = {
  getMyShipments: async () => {
    try {
      const response = await fetchWithAuth('/shipments', { method: 'GET' });
      if (!response.ok) throw new Error('Failed to fetch shipments');
      return await response.json();
    } catch (error) {
      console.error('Error fetching shipments:', error);
      return null;
    }
  },

  getShipmentTracking: async (trackingNumber: string) => {
    try {
      const response = await fetchWithAuth(`/shipments/${trackingNumber}`, { method: 'GET' });
      if (!response.ok) throw new Error('Failed to fetch shipment');
      return await response.json();
    } catch (error) {
      console.error('Error fetching shipment:', error);
      return null;
    }
  },

  createShipment: async (shipmentData: any) => {
    try {
      const response = await fetchWithAuth('/shipments', {
        method: 'POST',
        body: JSON.stringify(shipmentData),
      });
      if (!response.ok) throw new Error('Failed to create shipment');
      return await response.json();
    } catch (error) {
      console.error('Error creating shipment:', error);
      return null;
    }
  },

  getLabel: async (trackingNumber: string) => {
    try {
      const response = await fetchWithAuth(
        `/shipments/${trackingNumber}/label`,
        { method: 'GET' }
      );
      if (!response.ok) throw new Error('Failed to get label');
      return await response.blob();
    } catch (error) {
      console.error('Error getting label:', error);
      return null;
    }
  },

  cancelShipment: async (trackingNumber: string) => {
    try {
      const response = await fetchWithAuth(`/shipments/${trackingNumber}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to cancel shipment');
      return true;
    } catch (error) {
      console.error('Error cancelling shipment:', error);
      return null;
    }
  },
};

// Tracking Service
export const trackingService = {
  getTrackingHistory: async (trackingNumber: string) => {
    try {
      const response = await fetchWithAuth(`/tracking/${trackingNumber}/history`, { method: 'GET' });
      if (!response.ok) throw new Error('Failed to fetch tracking history');
      return await response.json();
    } catch (error) {
      console.error('Error fetching tracking history:', error);
      return null;
    }
  },
};

// Operations Service (for Couriers)
export const operationsService = {
  getMyTasks: async () => {
    try {
      const response = await fetchWithAuth('/operations/my-tasks', { method: 'GET' });
      if (response.status === 404) return [];
      if (!response.ok) throw new Error('Failed to fetch tasks');
      const data = await response.json();
      if (Array.isArray(data)) return data;
      if (Array.isArray(data?.data)) return data.data;
      return [];
    } catch (error) {
      console.error('Error fetching tasks:', error);
      return null;
    }
  },

  scan: async (scanData: any) => {
    try {
      const response = await fetchWithAuth('/operations/scan', {
        method: 'POST',
        body: JSON.stringify(scanData),
      });
      if (!response.ok) throw new Error('Failed to scan');
      return await response.json();
    } catch (error) {
      console.error('Error scanning:', error);
      return null;
    }
  },
};

// Admin Service
export const adminService = {
  createUser: async (userData: AdminUserRequest) => {
    try {
      const response = await fetchWithAuth('/users', {
        method: 'POST',
        body: JSON.stringify(userData),
      });
      if (!response.ok) throw new Error('Failed to create user');
      return await response.json();
    } catch (error) {
      console.error('Error creating user:', error);
      return null;
    }
  },

  getUnassignedTasks: async () => {
    try {
      const response = await fetchWithAuth('/operations/unassigned-tasks', { method: 'GET' });
      if (response.status === 404) return [];
      if (!response.ok) throw new Error('Failed to fetch unassigned tasks');
      const data = await response.json();
      if (Array.isArray(data)) return data;
      if (Array.isArray(data?.data)) return data.data;
      return [];
    } catch (error) {
      console.error('Error fetching unassigned tasks:', error);
      return null;
    }
  },

  getAllUsers: async () => {
    try {
      const response = await fetchWithAuth('/users', { method: 'GET' });
      if (!response.ok) throw new Error('Failed to fetch users');
      const data = await response.json();
      if (Array.isArray(data)) return data;
      if (Array.isArray(data?.data)) return data.data;
      return [];
    } catch (error) {
      console.error('Error fetching users:', error);
      return null;
    }
  },

  getUser: async (userId: string) => {
    try {
      const response = await fetchWithAuth(`/users/${userId}`, {
        method: 'GET',
      });
      if (!response.ok) throw new Error('Failed to fetch user');
      return await response.json();
    } catch (error) {
      console.error('Error fetching user:', error);
      return null;
    }
  },

  updateUser: async (userId: string, userData: any) => {
    try {
      const response = await fetchWithAuth(`/users/${userId}`, {
        method: 'PUT',
        body: JSON.stringify(userData),
      });
      if (!response.ok) throw new Error('Failed to update user');
      return await response.json();
    } catch (error) {
      console.error('Error updating user:', error);
      return null;
    }
  },

  deleteUser: async (userId: string) => {
    try {
      const response = await fetchWithAuth(`/users/${userId}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete user');
      return true;
    } catch (error) {
      console.error('Error deleting user:', error);
      return null;
    }
  },

  getRoute: async (shipmentId: string) => {
    try {
      const response = await fetchWithAuth(
        `/routing/shipments/${shipmentId}/route`,
        { method: 'GET' }
      );
      if (!response.ok) throw new Error('Failed to fetch route');
      return await response.json();
    } catch (error) {
      console.error('Error fetching route:', error);
      return null;
    }
  },

  assignCourier: async (data: {
    userId: string;
    courierType: 'LOCAL' | 'INTERCITY' | 'INTERNATIONAL';
    zoneId?: string;
    sourceHubId?: string;
    targetHubId?: string;
  }) => {
    try {
      const response = await fetchWithAuth('/operations/couriers', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to assign courier');
      return await response.json();
    } catch (error) {
      console.error('Error assigning courier:', error);
      return null;
    }
  },

  getCourier: async (courierId: string) => {
    try {
      const response = await fetchWithAuth(`/operations/couriers/${courierId}`, {
        method: 'GET',
      });
      if (!response.ok) throw new Error('Failed to get courier');
      return await response.json();
    } catch (error) {
      console.error('Error getting courier:', error);
      return null;
    }
  },
};
