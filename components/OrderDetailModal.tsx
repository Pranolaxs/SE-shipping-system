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
import {
  User,
  Package,
  Calendar,
  Edit,
  Trash2,
  MapPin,
  Phone,
} from "lucide-react";
import { OrderStatusBadge } from "@/components/OrderStatusBadge";
import { PriorityBadge } from "@/components/PriorityBadge";
import type { Order, Customer } from "@/lib/types";

interface OrderDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: Order | null;
  customer?: Customer;
  onEdit: (order: Order) => void;
  onDelete: (orderId: number) => void;
  showActions?: boolean; // Hide edit/delete for drivers
}

export function OrderDetailModal({
  isOpen,
  onClose,
  order,
  customer,
  onEdit,
  onDelete,
  showActions = true,
}: OrderDetailModalProps) {
  if (!order) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="h-4 w-4" />
            Order #{order.id}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Status and Priority */}
          <div className="flex gap-2">
            <OrderStatusBadge status={order.status} />
            <PriorityBadge priority={order.priority} />
          </div>

          <Separator />

          {/* Customer Information */}
          {customer && (
            <div className="space-y-3">
              <h3 className="font-semibold flex items-center gap-2">
                <User className="h-4 w-4" />
                Customer Information
              </h3>
              <div className="grid gap-2 text-sm">
                <div className="flex items-start gap-2">
                  <User className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="font-medium">Name</p>
                    <p className="text-muted-foreground">
                      {customer.customer_name}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="font-medium">Phone</p>
                    <p className="text-muted-foreground">{customer.tel_num}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="font-medium">Address</p>
                    <p className="text-muted-foreground">{customer.address}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          <Separator />

          {/* Order Details */}
          <div className="space-y-3">
            <h3 className="font-semibold flex items-center gap-2">
              <Package className="h-4 w-4" />
              Order Details
            </h3>
            <div className="grid gap-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Weight</span>
                <span className="font-medium">{order.total_weight} kg</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tracking Code</span>
                <span className="font-mono text-xs">{order.tracking_code}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Created At</span>
                <span className="font-medium">
                  {new Date(order.CreatedAt).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Last Updated</span>
                <span className="font-medium">
                  {new Date(order.UpdatedAt).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          <Separator />

          {/* Timeline */}
          <div className="space-y-3">
            <h3 className="font-semibold flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Timeline
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-green-500" />
                <span className="text-muted-foreground">
                  Order Created:{" "}
                  {new Date(order.CreatedAt).toLocaleDateString()}
                </span>
              </div>
              {order.status !== "pending" && (
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-blue-500" />
                  <span className="text-muted-foreground">
                    Status Updated:{" "}
                    {new Date(order.UpdatedAt).toLocaleDateString()}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          {showActions && (
            <>
              <Button
                variant="outline"
                onClick={() => {
                  onEdit(order);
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
                      `Are you sure you want to delete order #${order.id}?`
                    )
                  ) {
                    onDelete(order.id);
                    onClose();
                  }
                }}
                className="gap-2"
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </Button>
            </>
          )}
          <Button onClick={onClose}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
