"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  Truck,
  Calendar,
  Edit,
  Trash2,
  Package,
  Weight,
  User,
  FileText,
} from "lucide-react";
import type { Shipping, Car } from "@/lib/types";

interface ShippingDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  shipping: Shipping | null;
  car?: Car;
  onEdit: (shipping: Shipping) => void;
  onDelete: (shippingId: number) => void;
}

const getStatusColor = (status: string) => {
  switch (status) {
    case "planned":
      return "bg-blue-500/10 text-blue-500 border-blue-500/20";
    case "in_transit":
      return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
    case "completed":
      return "bg-green-500/10 text-green-500 border-green-500/20";
    case "cancelled":
      return "bg-red-500/10 text-red-500 border-red-500/20";
    default:
      return "bg-gray-500/10 text-gray-500 border-gray-500/20";
  }
};

const getStatusLabel = (status: string) => {
  switch (status) {
    case "planned":
      return "Planned";
    case "in_transit":
      return "In Transit";
    case "completed":
      return "Completed";
    case "cancelled":
      return "Cancelled";
    default:
      return status;
  }
};

export function ShippingDetailModal({
  isOpen,
  onClose,
  shipping,
  car,
  onEdit,
  onDelete,
}: ShippingDetailModalProps) {
  if (!shipping) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Truck className="h-4 w-4" />
            Shipping #{shipping.id}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Status Badge */}
          <div>
            <Badge
              variant="outline"
              className={getStatusColor(shipping.shipping_status)}
            >
              {getStatusLabel(shipping.shipping_status)}
            </Badge>
          </div>

          <Separator />

          {/* Car Information */}
          {car && (
            <div className="space-y-3">
              <h3 className="font-semibold flex items-center gap-2">
                <Truck className="h-4 w-4" />
                Vehicle Information
              </h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">License Plate</p>
                  <p className="font-medium">{car.license_plate}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Car Type</p>
                  <p className="font-medium">{car.car_type}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Capacity</p>
                  <p className="font-medium">{car.car_capacity} kg</p>
                </div>
                {car.driver && (
                  <div>
                    <p className="text-muted-foreground">Driver</p>
                    <p className="font-medium">{car.driver.driver_name}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          <Separator />

          {/* Shipping Details */}
          <div className="space-y-3">
            <h3 className="font-semibold flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Shipping Details
            </h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground flex items-center gap-1">
                  <Weight className="h-3 w-3" />
                  Total Capacity
                </p>
                <p className="font-medium">{shipping.total_capacity} kg</p>
              </div>
              {shipping.delivery_date && (
                <div>
                  <p className="text-muted-foreground flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    Delivery Date
                  </p>
                  <p className="font-medium">
                    {new Date(shipping.delivery_date).toLocaleDateString()}
                  </p>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Orders Information */}
          {shipping.orders && shipping.orders.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-semibold flex items-center gap-2">
                <Package className="h-4 w-4" />
                Orders ({shipping.orders.length})
              </h3>
              <div className="space-y-2">
                {shipping.orders.map((order) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <div>
                        <p className="font-medium">Order #{order.id}</p>
                        <p className="text-sm text-muted-foreground">
                          Weight: {order.total_weight} kg
                        </p>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {order.priority}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Timeline */}
          <Separator />
          <div className="space-y-3">
            <h3 className="font-semibold">Timeline</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Created:</span>
                <span>{new Date(shipping.CreatedAt).toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Last Updated:</span>
                <span>{new Date(shipping.UpdatedAt).toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => {
              onEdit(shipping);
              onClose();
            }}
            className="gap-2"
          >
            <Edit className="h-4 w-4" />
            Edit
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              if (
                confirm(
                  `Are you sure you want to delete shipping #${shipping.id}?`
                )
              ) {
                onDelete(shipping.id);
                onClose();
              }
            }}
            className="gap-2"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </Button>
          <Button onClick={onClose}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
