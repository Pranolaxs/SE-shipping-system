// Base types matching GORM Model fields
export interface BaseModel {
  id: number;
  CreatedAt: string;
  UpdatedAt: string;
  DeletedAt?: string | null;
}

// Auth types
export type UserRole = 'admin' | 'staff' | 'driver';

export interface User extends BaseModel {
  username: string;
  role: UserRole;
  driver_id?: number;
  driver?: Driver;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface CreateUserRequest  {
	username: string   
	password: string
	role: UserRole
	driver_id: number | null
}

export interface UpdateUserRequest  {
	username: string
	password: string
	role: UserRole
	driver_id: number | null
}


// Domain Models matching backend Go structs

export interface Customer extends BaseModel {
  customer_name: string;
  address: string;
  tel_num: string;
  orders?: Order[];
}

export interface Driver extends BaseModel {
  driver_name: string;
  phone_number: string;
  cars?: Car[];
}

export interface Car extends BaseModel {
  car_type: string;
  car_capacity: number;
  license_plate: string;
  last_service?: string; // ISO date string
  driver_id: number;
  driver?: Driver;
  shippings?: Shipping[];
}

export type OrderStatus = 'pending' | 'shipping' | 'shipped' | 'cancelled';
export type OrderPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Order extends BaseModel {
  shipping_id?: number;
  total_weight: number;
  priority: string;
  status: OrderStatus;
  customer_id: number;
  tracking_code?: string;
  customer?: Customer;
  shipping?: Shipping;
}

export type ShippingStatus = 'planned' | 'in_transit' | 'completed' | 'cancelled';

export interface Shipping extends BaseModel {
  car_id: number;
  total_capacity: number;
  shipping_status: ShippingStatus;
  delivery_date?: string; // ISO date string
  loading_date?: string; // ISO date string
  car?: Car;
  orders?: Order[];
}

// API Response types
export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface ApiError {
  error: string;
  message: string;
  status: number;
}

// Request types for creating/updating entities
export type CreateCustomerRequest = Omit<Customer, keyof BaseModel | 'orders'>;
export type UpdateCustomerRequest = Partial<CreateCustomerRequest>;

export type CreateDriverRequest = Omit<Driver, keyof BaseModel | 'cars'>;
export type UpdateDriverRequest = Partial<CreateDriverRequest>;

export type CreateCarRequest = Omit<Car, keyof BaseModel | 'driver' | 'shippings'>;
export type UpdateCarRequest = Partial<CreateCarRequest>;

export type CreateOrderRequest = Omit<Order, keyof BaseModel | 'customer' | 'shipping'>;
export type UpdateOrderRequest = Partial<CreateOrderRequest>;

export type CreateShippingRequest = Omit<Shipping, keyof BaseModel | 'car' | 'orders'> & {
  order_ids?: number[];
};
export type UpdateShippingRequest = Partial<CreateShippingRequest>;

