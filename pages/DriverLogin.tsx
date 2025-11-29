"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { useShippingsByDriver, useUpdateOrderStatus } from "@/lib/hooks";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import {
  Truck,
  MapPin,
  Clock,
  CheckCircle,
  Package,
  Navigation,
  LogOut,
  Smartphone,
  Eye,
  EyeOff,
  Loader2,
} from "lucide-react";

export function DriverLogin() {
  const { user, login, logout, isAuthenticated } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const { toast } = useToast();

  // Get driver's shippings if user is authenticated and has driver_id
  const driverId = user?.driver_id || 0;
  const { data: shippings, isLoading: isLoadingShippings } =
    useShippingsByDriver(driverId);
  const updateOrderStatusMutation = useUpdateOrderStatus();

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleLogin = async () => {
    if (!loginForm.username || !loginForm.password) return;

    setIsLoggingIn(true);
    try {
      await login(loginForm.username, loginForm.password);

      // Check if user is a driver
      if (user && user.role !== "driver") {
        toast({
          title: "Access Denied",
          description: "Only drivers can access this portal",
          variant: "destructive",
        });
        logout();
        return;
      }

      toast({
        title: "Success",
        description: "Logged in successfully",
      });
    } catch (error) {
      toast({
        title: "Login Failed",
        description:
          error instanceof Error ? error.message : "Invalid credentials",
        variant: "destructive",
      });
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = () => {
    logout();
    setLoginForm({ username: "", password: "" });
    toast({
      title: "Logged Out",
      description: "You have been logged out successfully",
    });
  };

  const markOrderAsShipped = async (orderId: number) => {
    try {
      await updateOrderStatusMutation.mutateAsync({
        id: orderId,
        status: "shipped",
      });

      toast({
        title: "Success",
        description: "Order marked as shipped successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description:
          error instanceof Error
            ? error.message
            : "Failed to update order status",
        variant: "destructive",
      });
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority?.toLowerCase()) {
      case "high":
      case "urgent":
        return "bg-red-500 text-white";
      case "medium":
        return "bg-yellow-500 text-black";
      case "low":
        return "bg-green-500 text-white";
      default:
        return "bg-gray-500 text-white";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case "in_transit":
        return "border-l-blue-500";
      case "planned":
        return "border-l-orange-500";
      case "completed":
        return "border-l-green-500";
      case "cancelled":
        return "border-l-red-500";
      default:
        return "border-l-gray-500";
    }
  };

  // Filter orders by status
  const currentOrders =
    shippings?.flatMap(
      (shipping) =>
        shipping.orders?.filter((order) => order.status === "shipping") || []
    ) || [];

  const completedOrders =
    shippings?.flatMap(
      (shipping) =>
        shipping.orders?.filter((order) => order.status === "shipped") || []
    ) || [];

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md mx-auto shadow-lg">
          <CardHeader className="text-center space-y-4 pb-4">
            <div className="mx-auto w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center">
              <Truck className="h-8 w-8 text-white" />
            </div>
            <div>
              <CardTitle className="text-2xl font-bold text-gray-800">
                Driver Portal
              </CardTitle>
              <p className="text-gray-600 text-sm mt-1">
                Sign in to manage your deliveries
              </p>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username" className="text-sm font-medium">
                  Driver ID
                </Label>
                <Input
                  id="username"
                  type="text"
                  placeholder="Enter your driver ID"
                  value={loginForm.username}
                  onChange={(e) =>
                    setLoginForm((prev) => ({
                      ...prev,
                      username: e.target.value,
                    }))
                  }
                  onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                  className="h-12 text-base"
                  disabled={isLoggingIn}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-medium">
                  Password
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={loginForm.password}
                    onChange={(e) =>
                      setLoginForm((prev) => ({
                        ...prev,
                        password: e.target.value,
                      }))
                    }
                    onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                    className="h-12 text-base pr-12"
                    disabled={isLoggingIn}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 p-0"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            </div>

            <Button
              onClick={handleLogin}
              className="w-full h-12 text-base font-medium bg-blue-600 hover:bg-blue-700"
              disabled={
                !loginForm.username || !loginForm.password || isLoggingIn
              }
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Signing In...
                </>
              ) : (
                "Sign In"
              )}
            </Button>

            <div className="text-center">
              <p className="text-xs text-gray-500">
                Need help? Contact dispatch at (555) 000-0000
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoadingShippings) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading your deliveries...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                <Truck className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="font-semibold text-gray-800">
                  {user?.driver?.driver_name || user?.username || "Driver"}
                </h1>
                <p className="text-xs text-gray-500">
                  {user?.driver?.phone_number || "Driver Portal"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="text-right text-xs text-gray-500">
                <div>{currentTime.toLocaleTimeString()}</div>
                <div>{currentTime.toLocaleDateString()}</div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="h-8 w-8 p-0"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* Current Delivery Orders */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Navigation className="h-5 w-5 text-blue-600" />
            <h2 className="text-lg font-semibold text-gray-800">
              Current Deliveries
            </h2>
            {currentOrders.length > 0 && (
              <Badge className="bg-blue-100 text-blue-800">
                {currentOrders.length} Active
              </Badge>
            )}
          </div>

          {currentOrders.length === 0 ? (
            <Card className="bg-gray-50">
              <CardContent className="p-6 text-center">
                <Package className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-500">No current deliveries</p>
                <p className="text-xs text-gray-400">
                  All orders have been delivered!
                </p>
              </CardContent>
            </Card>
          ) : (
            currentOrders.map((order) => (
              <Card key={order.id} className="border-l-4 border-l-blue-500">
                <CardContent className="p-4 space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-gray-800">
                          Order #{order.id}
                        </h3>
                        <Badge className={getPriorityColor(order.priority)}>
                          {order.priority}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600">
                        {order.customer?.customer_name || "Unknown Customer"}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-start gap-2">
                      <MapPin className="h-4 w-4 text-gray-400 mt-0.5" />
                      <div>
                        <div className="font-medium text-gray-800">
                          To:{" "}
                          {order.customer?.address || "Address not available"}
                        </div>
                        <div className="text-gray-500">
                          Contact: {order.customer?.tel_num || "N/A"}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Package className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-600">
                        Weight: {order.total_weight} kg
                      </span>
                    </div>

                    {order.tracking_code && (
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          Tracking: {order.tracking_code}
                        </Badge>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Button
                      size="sm"
                      className="flex-1 bg-green-600 hover:bg-green-700"
                      onClick={() => markOrderAsShipped(order.id)}
                      disabled={updateOrderStatusMutation.isPending}
                    >
                      {updateOrderStatusMutation.isPending ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                          Updating...
                        </>
                      ) : (
                        <>
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Mark as Shipped
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Completed Orders */}
        {completedOrders.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <h2 className="text-lg font-semibold text-gray-800">
                Completed Today
              </h2>
              <Badge className="bg-green-100 text-green-800">
                {completedOrders.length} Delivered
              </Badge>
            </div>

            {completedOrders.map((order) => (
              <Card
                key={order.id}
                className="border-l-4 border-l-green-500 bg-gray-50"
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-gray-700">
                          Order #{order.id}
                        </h3>
                        <Badge className="bg-green-500 text-white">
                          Shipped
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600">
                        {order.customer?.customer_name || "Unknown Customer"}
                      </p>
                    </div>
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Shipping Info Summary */}
        {shippings && shippings.length > 0 && (
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="p-4 space-y-2">
              <h3 className="font-semibold text-blue-900">Active Shipments</h3>
              {shippings.map((shipping) => (
                <div
                  key={shipping.id}
                  className="flex items-center justify-between text-sm"
                >
                  <div>
                    <span className="text-blue-700">
                      Shipment #{shipping.id}
                    </span>
                    <span className="mx-2 text-blue-400">•</span>
                    <span className="text-blue-600">
                      {shipping.car?.car_type || "Vehicle"} (
                      {shipping.car?.license_plate})
                    </span>
                  </div>
                  <Badge
                    variant="outline"
                    className={`${
                      shipping.shipping_status === "in_transit"
                        ? "bg-blue-100 text-blue-700"
                        : shipping.shipping_status === "completed"
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {shipping.shipping_status}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Contact Info */}
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <Smartphone className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-blue-900">
                  Need Support?
                </p>
                <p className="text-xs text-blue-700">
                  Dispatch: (555) 000-0000
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default DriverLogin;
