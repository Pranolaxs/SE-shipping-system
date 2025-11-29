"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Plus, Loader2, AlertCircle, Package } from "lucide-react";
import { useCreateShipping, useCars, useOrders } from "@/lib/hooks";
import { useToast } from "@/hooks/use-toast";
import { ShippingStatus } from "@/lib/types";

interface CreateShippingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateShippingDialog({
  open,
  onOpenChange,
}: CreateShippingDialogProps) {
  const createShippingMutation = useCreateShipping();
  const { data: cars } = useCars();
  const { data: orders } = useOrders();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    car_id: "",
    shipping_status: "planned" as ShippingStatus,
    delivery_date: "",
  });
  const [selectedOrderIds, setSelectedOrderIds] = useState<number[]>([]);

  const selectedCar = useMemo(() => {
    if (!formData.car_id || !cars) return null;
    return cars.find((car) => car.id === parseInt(formData.car_id));
  }, [formData.car_id, cars]);

  const pendingOrders = useMemo(() => {
    if (!orders) return [];
    return orders.filter((order) => order.status === "pending");
  }, [orders]);

  // Calculate total weight of selected orders
  const totalWeight = useMemo(() => {
    if (!orders || selectedOrderIds.length === 0) return 0;
    return selectedOrderIds.reduce((sum, orderId) => {
      const order = orders.find((o) => o.id === orderId);
      return sum + (order?.total_weight || 0);
    }, 0);
  }, [selectedOrderIds, orders]);

  // Check if weight exceeds capacity
  const exceedsCapacity = useMemo(() => {
    if (!selectedCar) return false;
    return totalWeight > selectedCar.car_capacity;
  }, [totalWeight, selectedCar]);

  const handleOrderToggle = (orderId: number) => {
    setSelectedOrderIds((prev) => {
      if (prev.includes(orderId)) {
        return prev.filter((id) => id !== orderId);
      } else {
        return [...prev, orderId];
      }
    });
  };

  const handleSubmit = () => {
    if (!formData.car_id || !formData.delivery_date) {
      toast({
        title: "Error",
        description: "Please select a vehicle and delivery date",
        variant: "destructive",
      });
      return;
    }

    if (selectedOrderIds.length === 0) {
      toast({
        title: "Error",
        description: "Please select at least one order",
        variant: "destructive",
      });
      return;
    }

    if (exceedsCapacity) {
      toast({
        title: "Error",
        description: "Total weight exceeds vehicle capacity",
        variant: "destructive",
      });
      return;
    }

    createShippingMutation.mutate(
      {
        car_id: parseInt(formData.car_id),
        total_capacity: totalWeight,
        shipping_status: formData.shipping_status,
        delivery_date: new Date(formData.delivery_date).toISOString(),
        order_ids: selectedOrderIds,
      },
      {
        onSuccess: () => {
          toast({
            title: "Success",
            description: `Shipping created successfully with ${selectedOrderIds.length} order(s)`,
          });
          resetForm();
          onOpenChange(false);
        },
        onError: (error) => {
          toast({
            title: "Error",
            description: `Failed to create shipping: ${error.message}`,
            variant: "destructive",
          });
        },
      }
    );
  };

  const resetForm = () => {
    setFormData({
      car_id: "",
      shipping_status: "planned",
      delivery_date: "",
    });
    setSelectedOrderIds([]);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Create New Shipping
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="car">Vehicle *</Label>
            <select
              id="car"
              className="w-full rounded-md border border-gray-300 bg-gray px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              value={formData.car_id}
              onChange={(e) => {
                setFormData({ ...formData, car_id: e.target.value });
                setSelectedOrderIds([]); // Reset selected orders when vehicle changes
              }}
            >
              <option value="">Select a vehicle</option>
              {cars?.map((car) => (
                <option key={car.id} value={car.id}>
                  {car.car_type} - {car.license_plate} (Capacity:{" "}
                  {car.car_capacity} kg)
                </option>
              ))}
            </select>
          </div>

          {selectedCar && (
            <>
              <div className="rounded-lg border border-green-300 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-green-800">
                      Vehicle Capacity
                    </p>
                    <p className="text-2xl font-bold text-green-700">
                      {selectedCar.car_capacity} kg
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-green-800">
                      Selected Weight
                    </p>
                    <p
                      className={`text-2xl font-bold ${
                        exceedsCapacity ? "text-red-600" : "text-green-700"
                      }`}
                    >
                      {totalWeight.toFixed(2)} kg
                    </p>
                  </div>
                </div>
                {exceedsCapacity && (
                  <div className="mt-3 flex items-center gap-2 rounded-md bg-red-100 p-2 text-sm text-red-800">
                    <AlertCircle className="h-4 w-4" />
                    <span>
                      Weight exceeds capacity by{" "}
                      {(totalWeight - selectedCar.car_capacity).toFixed(2)} kg
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label>Select Pending Orders</Label>
                <div className="rounded-lg border border-gray-700 bg-gray">
                  {pendingOrders.length === 0 ? (
                    <div className="p-4 text-center text-sm text-gray-400">
                      No pending orders available
                    </div>
                  ) : (
                    <div className="max-h-64 overflow-y-auto">
                      {pendingOrders.map((order) => {
                        const isSelected = selectedOrderIds.includes(order.id);
                        return (
                          <div
                            key={order.id}
                            className={`flex items-center gap-3 border-b border-gray-800 p-3 transition-colors hover:bg-gray-800 ${
                              isSelected ? "bg-green-900/20" : ""
                            }`}
                          >
                            <input
                              type="checkbox"
                              id={`order-${order.id}`}
                              checked={isSelected}
                              onChange={() => handleOrderToggle(order.id)}
                              className="h-4 w-4 rounded border-gray-600 text-primary focus:ring-2 focus:ring-primary/20"
                            />
                            <label
                              htmlFor={`order-${order.id}`}
                              className="flex flex-1 cursor-pointer items-center justify-between"
                            >
                              <div className="flex items-center gap-2">
                                <Package className="h-4 w-4 text-gray-400" />
                                <span className="text-sm font-medium text-gray-100">
                                  Order #{order.id}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Badge variant="outline" className="text-xs">
                                  {order.total_weight} kg
                                </Badge>
                              </div>
                            </label>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <select
              id="status"
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              value={formData.shipping_status}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  shipping_status: e.target.value as ShippingStatus,
                })
              }
            >
              <option value="planned">Planned</option>
              <option value="in_transit">In Transit</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="delivery_date">Delivery Date *</Label>
            <Input
              id="delivery_date"
              type="date"
              value={formData.delivery_date}
              onChange={(e) =>
                setFormData({ ...formData, delivery_date: e.target.value })
              }
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            type="submit"
            onClick={handleSubmit}
            disabled={
              createShippingMutation.isPending ||
              !selectedCar ||
              selectedOrderIds.length === 0 ||
              exceedsCapacity
            }
            className="w-full"
          >
            {createShippingMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Plus className="mr-2 h-4 w-4" />
                Create Shipping ({selectedOrderIds.length} order
                {selectedOrderIds.length !== 1 ? "s" : ""})
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
