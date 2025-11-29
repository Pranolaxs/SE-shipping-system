"use client";

import {
  useCustomers,
  useOrders,
  useShippings,
  useCars,
  useDrivers,
  useDashboardObserver,
} from "@/lib/hooks";
import { StatusBadge } from "@/components/StatusBadge";
import { CarCapacityHeatmap } from "@/components/CarCapacityHeatmap";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Package,
  Truck,
  Users,
  Plus,
  MapPin,
  Loader2,
  AlertCircle,
  ShoppingCart,
} from "lucide-react";
import Link from "next/link";

export function Dashboard() {
  // Observer Pattern: Observe all data sources
  const {
    data: customers,
    isLoading: customersLoading,
    error: customersError,
  } = useCustomers();
  const { data: orders, isLoading: ordersLoading } = useOrders();
  const {
    data: shippings,
    isLoading: shippingsLoading,
    error: shippingsError,
  } = useShippings();
  const { data: cars, isLoading: carsLoading } = useCars();
  const { data: drivers, isLoading: driversLoading } = useDrivers();

  // NEW: Real-time Observer Pattern - Automatically updates when data changes
  const stats = useDashboardObserver(
    customers,
    orders,
    shippings,
    cars,
    drivers
  );

  const isLoading =
    customersLoading ||
    ordersLoading ||
    shippingsLoading ||
    carsLoading ||
    driversLoading;
  const hasError = customersError || shippingsError;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="flex items-center justify-center h-96">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertCircle className="h-5 w-5" />
              Failed to Load Dashboard
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Unable to fetch dashboard data. Please check your connection and
              try again.
            </p>
            <Button
              onClick={() => window.location.reload()}
              variant="outline"
              className="w-full"
            >
              Retry
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // If stats not yet calculated by observer, show loading
  if (!stats) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">
            Calculating dashboard statistics...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 bg-black-500 p-2 rounded-xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        </div>
        <Button className="bg-gradient-primary hover:bg-primary/90">
          <Plus className="h-4 w-4 mr-2" />
          New Shipment
        </Button>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <Badge
                variant="secondary"
                className="bg-green-500/10 text-green-500"
              >
                +{stats.newCustomersThisMonth} this month
              </Badge>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Customers</p>
              <p className="text-3xl font-bold text-foreground">
                {stats.totalCustomers}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {stats.activeCustomersThisMonth} active this month
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="w-12 h-12 bg-success/10 rounded-lg flex items-center justify-center">
                <ShoppingCart className="h-6 w-6 text-success" />
              </div>
              <Badge
                variant="secondary"
                className={
                  stats.monthlyOrderGrowth.startsWith("+")
                    ? "bg-green-500/10 text-green-500"
                    : "bg-red-500/10 text-red-500"
                }
              >
                {stats.monthlyOrderGrowth}
              </Badge>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Orders This Month</p>
              <p className="text-3xl font-bold text-foreground">
                {stats.ordersThisMonth}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {stats.ordersThisYear} this year • {stats.pendingOrders} pending
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="w-12 h-12 bg-status-in-transit/10 rounded-lg flex items-center justify-center">
                <Package className="h-6 w-6 text-status-in-transit" />
              </div>
              <Badge variant="secondary">{stats.activeShippings} active</Badge>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Shippings</p>
              <p className="text-3xl font-bold text-foreground">
                {stats.totalShippings}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="w-12 h-12 bg-warning/10 rounded-lg flex items-center justify-center">
                <Truck className="h-6 w-6 text-warning" />
              </div>
              <div className="flex items-center gap-1">
                <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse"></div>
              </div>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Fleet Size</p>
              <p className="text-3xl font-bold text-foreground">
                {stats.totalVehicles}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {stats.availableVehicles} available
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Shipments */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Recent Shipments</span>
              <Button variant="ghost" size="sm">
                View All
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.recentShippings.map((shipment) => (
                <div
                  key={shipment.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Package className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-sm text-foreground">
                        {shipment.id}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {shipment.customer}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <StatusBadge
                      status={
                        shipment.status as
                          | "pending"
                          | "in-transit"
                          | "delivered"
                          | "exception"
                      }
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      {shipment.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Active Vehicles */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Active Vehicles ({stats.currentActiveVehicles})</span>
              <Link href="/vehicles">
                <Button variant="ghost" size="sm">
                  Manage Fleet
                </Button>
              </Link>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.activeVehiclesList.length > 0 ? (
                stats.activeVehiclesList.map((vehicle) => (
                  <div
                    key={vehicle.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-success/10 rounded-lg flex items-center justify-center">
                        <Truck className="h-4 w-4 text-success" />
                      </div>
                      <div>
                        <p className="font-medium text-sm text-foreground">
                          {vehicle.id} - {vehicle.driver}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <MapPin className="h-3 w-3" />
                          <span>{vehicle.location}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-medium text-success">
                        {vehicle.status}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Load: {vehicle.capacity}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No vehicles currently in transit
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Car Capacity Heatmap - Weekly View */}
      <CarCapacityHeatmap cars={cars || []} shippings={shippings || []} />

    </div>
  );
}
