import type { Customer, Order, Shipping, Car, Driver } from "../types";

export interface DashboardStats {
  // Totals
  totalCustomers: number;
  totalOrders: number;
  totalShippings: number;
  totalVehicles: number;
  totalDrivers: number;

  // Active counts
  pendingOrders: number;
  activeShippings: number;
  availableVehicles: number;
  busyVehicles: number;

  // Alerts
  highPriorityPending: number;
  overdueDeliveries: number;
  vehiclesNeedingMaintenance: number;

  // Performance metrics
  deliveryRate: string;
  fleetUtilization: string;
  averageCapacityUsage: string;
  onTimeDeliveryRate: string;

  // Status breakdowns
  ordersByStatus: {
    pending: number;
    shipping: number;
    shipped: number;
    cancelled: number;
  };

  shippingsByStatus: {
    planned: number;
    in_transit: number;
    completed: number;
    cancelled: number;
  };

  // Recent activity
  recentShippings: Array<{
    id: string;
    customer: string;
    status: string;
    packageCount: number;
    time: string;
  }>;

  recentOrders: Array<{
    id: string;
    customer: string;
    priority: string;
    weight: number;
    time: string;
  }>;

  // Active vehicles
  activeVehiclesList: Array<{
    id: string;
    licensePlate: string;
    driver: string;
    location: string;
    capacity: string;
    status: string;
  }>;

  // Trends
  customersWithActiveOrders: number;
  averageOrderWeight: number;
  totalCapacityInUse: number;
  totalFleetCapacity: number;

  // Monthly/Yearly Analytics
  ordersThisMonth: number;
  ordersThisYear: number;
  orderAmountThisMonth: number; // Total weight/value
  orderAmountThisYear: number;
  newCustomersThisMonth: number;
  activeCustomersThisMonth: number; // Customers with orders this month
  currentActiveVehicles: number; // Vehicles in transit right now
  
  // Monthly trends
  monthlyOrderGrowth: string; // Percentage change from last month
  monthlyCustomerGrowth: string;
}

export class AnalyticsService {

  static calculateDashboardStats(
    customers?: Customer[],
    orders?: Order[],
    shippings?: Shipping[],
    cars?: Car[],
    drivers?: Driver[]
  ): DashboardStats {
    // Default empty arrays if data not loaded
    const safeCustomers = customers || [];
    const safeOrders = orders || [];
    const safeShippings = shippings || [];
    const safeCars = cars || [];
    const safeDrivers = drivers || [];

    // === OBSERVE TOTALS ===
    const totalCustomers = safeCustomers.length;
    const totalOrders = safeOrders.length;
    const totalShippings = safeShippings.length;
    const totalVehicles = safeCars.length;
    const totalDrivers = safeDrivers.length;

    // === OBSERVE ORDER STATUS ===
    const ordersByStatus = {
      pending: safeOrders.filter((o) => o.status === "pending").length,
      shipping: safeOrders.filter((o) => o.status === "shipping").length,
      shipped: safeOrders.filter((o) => o.status === "shipped").length,
      cancelled: safeOrders.filter((o) => o.status === "cancelled").length,
    };

    const pendingOrders = ordersByStatus.pending;

    // === OBSERVE SHIPPING STATUS ===
    const shippingsByStatus = {
      planned: safeShippings.filter((s) => s.shipping_status === "planned").length,
      in_transit: safeShippings.filter((s) => s.shipping_status === "in_transit").length,
      completed: safeShippings.filter((s) => s.shipping_status === "completed").length,
      cancelled: safeShippings.filter((s) => s.shipping_status === "cancelled").length,
    };

    const activeShippings = shippingsByStatus.in_transit;

    // === OBSERVE VEHICLE STATUS ===
    const vehiclesInTransit = new Set(
      safeShippings
        .filter((s) => s.shipping_status === "in_transit")
        .map((s) => s.car_id)
    );

    const busyVehicles = vehiclesInTransit.size;
    const availableVehicles = totalVehicles - busyVehicles;

    // === OBSERVE ALERTS ===
    const highPriorityPending = safeOrders.filter(
      (o) => o.status === "pending" && (o.priority === "high" || o.priority === "urgent")
    ).length;

    // Overdue deliveries (deliveries scheduled in the past but not completed)
    const now = new Date();
    const overdueDeliveries = safeShippings.filter((s) => {
      if (s.shipping_status === "completed" || s.shipping_status === "cancelled") return false;
      if (!s.delivery_date) return false;
      const deliveryDate = new Date(s.delivery_date);
      return deliveryDate < now;
    }).length;

    // Vehicles needing maintenance (last service > 90 days ago)
    const vehiclesNeedingMaintenance = safeCars.filter((car) => {
      if (!car.last_service) return true;
      const lastService = new Date(car.last_service);
      const daysSince = Math.floor((now.getTime() - lastService.getTime()) / (1000 * 60 * 60 * 24));
      return daysSince > 90;
    }).length;

    // === OBSERVE PERFORMANCE METRICS ===
    const completedShippings = shippingsByStatus.completed;
    const deliveryRate = totalShippings > 0
      ? `${Math.round((completedShippings / totalShippings) * 100)}%`
      : "0%";

    const fleetUtilization = totalVehicles > 0
      ? `${Math.round((busyVehicles / totalVehicles) * 100)}%`
      : "0%";

    // Average capacity usage
    const totalCapacityInUse = safeShippings
      .filter((s) => s.shipping_status === "in_transit")
      .reduce((sum, s) => sum + s.total_capacity, 0);

    const totalFleetCapacity = safeCars.reduce((sum, car) => sum + car.car_capacity, 0);

    const averageCapacityUsage = totalFleetCapacity > 0
      ? `${Math.round((totalCapacityInUse / totalFleetCapacity) * 100)}%`
      : "0%";

    // On-time delivery rate (completed shippings before deadline)
    const onTimeShippings = safeShippings.filter((s) => {
      if (s.shipping_status !== "completed") return false;
      if (!s.delivery_date || !s.UpdatedAt) return false;
      const deliveryDate = new Date(s.delivery_date);
      const completedDate = new Date(s.UpdatedAt);
      return completedDate <= deliveryDate;
    }).length;

    const onTimeDeliveryRate = completedShippings > 0
      ? `${Math.round((onTimeShippings / completedShippings) * 100)}%`
      : "100%";

    // === OBSERVE RECENT ACTIVITY ===
    // Recent shippings (last 5, sorted by creation date)
    const recentShippings = safeShippings
      .sort((a, b) => new Date(b.CreatedAt).getTime() - new Date(a.CreatedAt).getTime())
      .slice(0, 5)
      .map((shipping) => {
        const car = safeCars.find((c) => c.id === shipping.car_id);
        const driver = car ? safeDrivers.find((d) => d.id === car.driver_id) : undefined;
        const orderCount = safeOrders.filter((o) => o.shipping_id === shipping.id).length;

        return {
          id: `S-${String(shipping.id).padStart(4, "0")}`,
          customer: driver?.driver_name || "Unassigned",
          status: shipping.shipping_status,
          packageCount: orderCount,
          time: this.formatTimeAgo(new Date(shipping.CreatedAt)),
        };
      });

    // Recent orders (last 5, sorted by creation date)
    const recentOrders = safeOrders
      .sort((a, b) => new Date(b.CreatedAt).getTime() - new Date(a.CreatedAt).getTime())
      .slice(0, 5)
      .map((order) => {
        const customer = safeCustomers.find((c) => c.id === order.customer_id);

        return {
          id: `#${order.id}`,
          customer: customer?.customer_name || "Unknown",
          priority: order.priority,
          weight: order.total_weight,
          time: this.formatTimeAgo(new Date(order.CreatedAt)),
        };
      });

    // === OBSERVE ACTIVE VEHICLES ===
    const activeVehiclesList = safeCars
      .filter((car) => vehiclesInTransit.has(car.id))
      .map((car) => {
        const driver = safeDrivers.find((d) => d.id === car.driver_id);
        const shipping = safeShippings.find(
          (s) => s.car_id === car.id && s.shipping_status === "in_transit"
        );

        return {
          id: `V-${String(car.id).padStart(3, "0")}`,
          licensePlate: car.license_plate,
          driver: driver?.driver_name || "Unassigned",
          location: "In Transit", // Could be enhanced with real location data
          capacity: `${shipping?.total_capacity || 0}/${car.car_capacity} kg`,
          status: "In Transit",
        };
      });

    // === OBSERVE CUSTOMER ENGAGEMENT ===
    const customersWithActiveOrders = new Set(
      safeOrders
        .filter((o) => o.status !== "shipped" && o.status !== "cancelled")
        .map((o) => o.customer_id)
    ).size;

    // Average order weight
    const averageOrderWeight = totalOrders > 0
      ? safeOrders.reduce((sum, o) => sum + o.total_weight, 0) / totalOrders
      : 0;

    // === OBSERVE MONTHLY/YEARLY TRENDS ===
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    // Get date ranges
    const startOfThisMonth = new Date(currentYear, currentMonth, 1);
    const startOfLastMonth = new Date(currentYear, currentMonth - 1, 1);
    const startOfThisYear = new Date(currentYear, 0, 1);
    
    // Orders this month
    const ordersThisMonth = safeOrders.filter((o) => {
      const orderDate = new Date(o.CreatedAt);
      return orderDate >= startOfThisMonth;
    }).length;
    
    // Orders last month (for growth calculation)
    const ordersLastMonth = safeOrders.filter((o) => {
      const orderDate = new Date(o.CreatedAt);
      return orderDate >= startOfLastMonth && orderDate < startOfThisMonth;
    }).length;
    
    // Orders this year
    const ordersThisYear = safeOrders.filter((o) => {
      const orderDate = new Date(o.CreatedAt);
      return orderDate >= startOfThisYear;
    }).length;
    
    // Order amount (total weight) this month
    const orderAmountThisMonth = safeOrders
      .filter((o) => {
        const orderDate = new Date(o.CreatedAt);
        return orderDate >= startOfThisMonth;
      })
      .reduce((sum, o) => sum + o.total_weight, 0);
    
    // Order amount (total weight) this year
    const orderAmountThisYear = safeOrders
      .filter((o) => {
        const orderDate = new Date(o.CreatedAt);
        return orderDate >= startOfThisYear;
      })
      .reduce((sum, o) => sum + o.total_weight, 0);
    
    // New customers this month
    const newCustomersThisMonth = safeCustomers.filter((c) => {
      const joinDate = new Date(c.CreatedAt);
      return joinDate >= startOfThisMonth;
    }).length;
    
    // Customers last month (for growth calculation)
    const newCustomersLastMonth = safeCustomers.filter((c) => {
      const joinDate = new Date(c.CreatedAt);
      return joinDate >= startOfLastMonth && joinDate < startOfThisMonth;
    }).length;
    
    // Active customers this month (customers with orders this month)
    const activeCustomersThisMonth = new Set(
      safeOrders
        .filter((o) => {
          const orderDate = new Date(o.CreatedAt);
          return orderDate >= startOfThisMonth;
        })
        .map((o) => o.customer_id)
    ).size;
    
    // Current active vehicles (in transit right now)
    const currentActiveVehicles = busyVehicles; // Same as vehicles in transit
    
    // Monthly order growth
    const monthlyOrderGrowth = ordersLastMonth > 0
      ? `${Math.round(((ordersThisMonth - ordersLastMonth) / ordersLastMonth) * 100)}%`
      : ordersThisMonth > 0 ? "+100%" : "0%";
    
    // Monthly customer growth
    const monthlyCustomerGrowth = newCustomersLastMonth > 0
      ? `${Math.round(((newCustomersThisMonth - newCustomersLastMonth) / newCustomersLastMonth) * 100)}%`
      : newCustomersThisMonth > 0 ? "+100%" : "0%";

    return {
      // Totals
      totalCustomers,
      totalOrders,
      totalShippings,
      totalVehicles,
      totalDrivers,

      // Active counts
      pendingOrders,
      activeShippings,
      availableVehicles,
      busyVehicles,

      // Alerts
      highPriorityPending,
      overdueDeliveries,
      vehiclesNeedingMaintenance,

      // Performance metrics
      deliveryRate,
      fleetUtilization,
      averageCapacityUsage,
      onTimeDeliveryRate,

      // Status breakdowns
      ordersByStatus,
      shippingsByStatus,

      // Recent activity
      recentShippings,
      recentOrders,

      // Active vehicles
      activeVehiclesList,

      // Trends
      customersWithActiveOrders,
      averageOrderWeight,
      totalCapacityInUse,
      totalFleetCapacity,

      // Monthly/Yearly Analytics
      ordersThisMonth,
      ordersThisYear,
      orderAmountThisMonth,
      orderAmountThisYear,
      newCustomersThisMonth,
      activeCustomersThisMonth,
      currentActiveVehicles,
      monthlyOrderGrowth,
      monthlyCustomerGrowth,
    };
  }

  /**
   * Format time ago helper
   */
  private static formatTimeAgo(date: Date): string {
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (seconds < 60) return "Just now";
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
    
    return date.toLocaleDateString();
  }

  /**
   * Observe changes and trigger updates 
   */
  static observeChanges(
    onUpdate: (stats: DashboardStats) => void,
    customers?: Customer[],
    orders?: Order[],
    shippings?: Shipping[],
    cars?: Car[],
    drivers?: Driver[]
  ): void {
    // Calculate and emit stats whenever data changes
    const stats = this.calculateDashboardStats(customers, orders, shippings, cars, drivers);
    onUpdate(stats);
  }
}
export class DashboardObserver {
  private subscribers: Set<(stats: DashboardStats) => void> = new Set();
  private currentStats: DashboardStats | null = null;
  
  private previousData = {
    customers: [] as Customer[],
    orders: [] as Order[],
    shippings: [] as Shipping[],
    cars: [] as Car[],
    drivers: [] as Driver[],
  };

  subscribe(callback: (stats: DashboardStats) => void): () => void {
    this.subscribers.add(callback);
    
    if (this.currentStats) {
      callback(this.currentStats);
    }
    
    return () => {
      this.subscribers.delete(callback);
    };
  }

  private notify(stats: DashboardStats): void {
    this.currentStats = stats;
    this.subscribers.forEach((callback) => {
      callback(stats);
    });
  }

  updateData(
    customers: Customer[] = [],
    orders: Order[] = [],
    shippings: Shipping[] = [],
    cars: Car[] = [],
    drivers: Driver[] = []
  ): void {
    // Check if data has actually changed
    const hasChanged = 
      this.hasDataChanged(customers, this.previousData.customers) ||
      this.hasDataChanged(orders, this.previousData.orders) ||
      this.hasDataChanged(shippings, this.previousData.shippings) ||
      this.hasDataChanged(cars, this.previousData.cars) ||
      this.hasDataChanged(drivers, this.previousData.drivers);

    if (hasChanged) {
      console.log('DashboardObserver: Data changed, recalculating stats...');
      
      this.previousData = {
        customers: [...customers],
        orders: [...orders],
        shippings: [...shippings],
        cars: [...cars],
        drivers: [...drivers],
      };

      const stats = AnalyticsService.calculateDashboardStats(
        customers,
        orders,
        shippings,
        cars,
        drivers
      );

      this.notify(stats);
    }
  }

  private hasDataChanged<T extends { id: number; UpdatedAt: string }>(
    newData: T[],
    oldData: T[]
  ): boolean {
    if (newData.length !== oldData.length) return true;
    
    for (const newItem of newData) {
      const oldItem = oldData.find(item => item.id === newItem.id);
      
      if (!oldItem) return true;
      
      if (newItem.UpdatedAt !== oldItem.UpdatedAt) return true;
    }
    
    return false;
  }

  getCurrentStats(): DashboardStats | null {
    return this.currentStats;
  }

  getSubscriberCount(): number {
    return this.subscribers.size;
  }

  clearSubscribers(): void {
    this.subscribers.clear();
  }
}
