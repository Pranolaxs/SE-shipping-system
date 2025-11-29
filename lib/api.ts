import {
  Customer, Driver, Car, Order, Shipping, User,
  CreateCustomerRequest, UpdateCustomerRequest,
  CreateDriverRequest, UpdateDriverRequest,
  CreateCarRequest, UpdateCarRequest,
  CreateOrderRequest, UpdateOrderRequest,
  CreateShippingRequest, UpdateShippingRequest,
  LoginRequest, LoginResponse,
  ApiError,
  UpdateUserRequest,
  CreateUserRequest,
  UserRole
} from './types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

class ApiClient {
  private static instance: ApiClient;
  private baseURL: string;
  private token: string | null = null;

  private constructor(baseURL: string) {
    this.baseURL = baseURL;
    // Load token from localStorage if available
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('auth_token');
    }
  }

  static getInstance(baseURL?: string): ApiClient {
    if (!ApiClient.instance) {
      ApiClient.instance = new ApiClient(baseURL || API_BASE_URL);
    }
    return ApiClient.instance;
  }

  setToken(token: string | null) {
    this.token = token;
    if (typeof window !== 'undefined') {
      if (token) {
        localStorage.setItem('auth_token', token);
      } else {
        localStorage.removeItem('auth_token');
      }
    }
  }

  getToken(): string | null {
    return this.token;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string> || {}),
    };

    // Add Authorization header if token exists
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const config: RequestInit = {
      headers,
      ...options,
    };

    try {
      const response = await fetch(url, config);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const error: ApiError = {
          error: errorData.error || 'Request failed',
          message: errorData.message || `HTTP error! status: ${response.status}`,
          status: response.status
        };
        throw error;
      }

      if (response.status === 204) {
        return undefined as T;
      }

      return response.json();
    } catch (error) {
      if ((error as ApiError).status) {
        throw error;
      }
      throw {
        error: 'Network Error',
        message: 'Failed to connect to server',
        status: 0
      } as ApiError;
    }
  }

  // Auth methods
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const response = await this.request<LoginResponse>('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    
    // Store token
    this.setToken(response.token);
    
    return response;
  }

  async register(userData: { username: string; password: string; role: UserRole; driver_id?: number | null }): Promise<User> {
    return this.request<User>('/api/v1/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async getCurrentUser(): Promise<User> {
    return this.request<User>('/api/v1/me');
  }

  async logout(): Promise<void> {
    this.setToken(null);
  }

  async getAllUsers(): Promise<User[]> {
    return this.request<User[]>('/api/v1/users');
  }

  async getUser(id: number): Promise<User> {
    return this.request<User>(`/api/v1/users/${id}`);
  }

  async updateUser(id: number, userData: Partial<User>): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/api/v1/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  }

  async deleteUser(id: number): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/api/v1/users/${id}`, {
      method: 'DELETE',
    });
  }

  // Customer methods
  async getCustomers(): Promise<Customer[]> {
    return this.request<Customer[]>('/api/v1/customers');
  }

  async getCustomer(id: number): Promise<Customer> {
    return this.request<Customer>(`/api/v1/customers/${id}`);
  }

  async createCustomer(customer: CreateCustomerRequest): Promise<Customer> {
    return this.request<Customer>('/api/v1/customers', {
      method: 'POST',
      body: JSON.stringify(customer),
    });
  }

  async updateCustomer(id: number, customer: UpdateCustomerRequest): Promise<Customer> {
    return this.request<Customer>(`/api/v1/customers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(customer),
    });
  }

  async deleteCustomer(id: number): Promise<void> {
    return this.request<void>(`/api/v1/customers/${id}`, {
      method: 'DELETE',
    });
  }

  // Driver methods
  async getDrivers(): Promise<Driver[]> {
    return this.request<Driver[]>('/api/v1/drivers');
  }

  async getDriver(id: number): Promise<Driver> {
    return this.request<Driver>(`/api/v1/drivers/${id}`);
  }

  async createDriver(driver: CreateDriverRequest): Promise<Driver> {
    return this.request<Driver>('/api/v1/drivers', {
      method: 'POST',
      body: JSON.stringify(driver),
    });
  }

  async updateDriver(id: number, driver: UpdateDriverRequest): Promise<Driver> {
    return this.request<Driver>(`/api/v1/drivers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(driver),
    });
  }

  async deleteDriver(id: number): Promise<void> {
    return this.request<void>(`/api/v1/drivers/${id}`, {
      method: 'DELETE',
    });
  }

  // Car methods
  async getCars(): Promise<Car[]> {
    return this.request<Car[]>('/api/v1/cars');
  }

  async getCar(id: number): Promise<Car> {
    return this.request<Car>(`/api/v1/cars/${id}`);
  }

  async getAvailableCars(): Promise<Car[]> {
    return this.request<Car[]>('/api/v1/cars/available');
  }

  async getCarsByDriverId(driverId: number): Promise<Car[]> {
    return this.request<Car[]>(`/api/v1/cars/driver/${driverId}`);
  }

  async createCar(car: CreateCarRequest): Promise<Car> {
    return this.request<Car>('/api/v1/cars', {
      method: 'POST',
      body: JSON.stringify(car),
    });
  }

  async updateCar(id: number, car: UpdateCarRequest): Promise<Car> {
    return this.request<Car>(`/api/v1/cars/${id}`, {
      method: 'PUT',
      body: JSON.stringify(car),
    });
  }

  async deleteCar(id: number): Promise<void> {
    return this.request<void>(`/api/v1/cars/${id}`, {
      method: 'DELETE',
    });
  }

  // Order methods
  async getOrders(): Promise<Order[]> {
    return this.request<Order[]>('/api/v1/orders');
  }

  async getOrder(id: number): Promise<Order> {
    return this.request<Order>(`/api/v1/orders/${id}`);
  }

  async getOrdersByCustomerId(customerId: number): Promise<Order[]> {
    return this.request<Order[]>(`/api/v1/orders/customer/${customerId}`);
  }

  async createOrder(order: CreateOrderRequest): Promise<Order> {
    return this.request<Order>('/api/v1/orders', {
      method: 'POST',
      body: JSON.stringify(order),
    });
  }

  async updateOrder(id: number, order: UpdateOrderRequest): Promise<Order> {
    return this.request<Order>(`/api/v1/orders/${id}`, {
      method: 'PUT',
      body: JSON.stringify(order),
    });
  }

  async updateOrderStatus(id: number, status: string): Promise<{ message: string; status: string }> {
    return this.request<{ message: string; status: string }>(`/api/v1/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }

  async deleteOrder(id: number): Promise<void> {
    return this.request<void>(`/api/v1/orders/${id}`, {
      method: 'DELETE',
    });
  }

  async getOrdersByDriverId(driverId: number): Promise<Order[]> {
    return this.request<Order[]>(`/api/v1/orders/driver/${driverId}`);
  }

  // Shipping methods
  async getShippings(): Promise<Shipping[]> {
    return this.request<Shipping[]>('/api/v1/shippings');
  }

  async getShipping(id: number): Promise<Shipping> {
    return this.request<Shipping>(`/api/v1/shippings/${id}`);
  }

  async getShippingsByDriverId(driverId: number): Promise<Shipping[]> {

    const result = await this.request<Shipping[]>(`/api/v1/shippings/driver/${driverId}`);
    return result;
  }

  async createShipping(shipping: CreateShippingRequest): Promise<Shipping> {
    return this.request<Shipping>('/api/v1/shippings', {
      method: 'POST',
      body: JSON.stringify(shipping),
    });
  }

  async updateShipping(id: number, shipping: UpdateShippingRequest): Promise<Shipping> {
    return this.request<Shipping>(`/api/v1/shippings/${id}`, {
      method: 'PUT',
      body: JSON.stringify(shipping),
    });
  }

  async deleteShipping(id: number): Promise<void> {
    return this.request<void>(`/api/v1/shippings/${id}`, {
      method: 'DELETE',
    });
  }
}

export const apiClient = ApiClient.getInstance();