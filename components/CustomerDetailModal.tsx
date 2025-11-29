"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Phone, ShoppingCart, User, Edit, Trash2 } from "lucide-react";
import { OrderStatusBadge } from "@/components/OrderStatusBadge";
import type { Customer, Order } from "@/lib/types";

interface CustomerDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  customer: Customer | null;
  onEdit: (customer: Customer) => void;
  onDelete: (customerId: number) => void;
}

export function CustomerDetailModal({
  isOpen,
  onClose,
  customer,
  onEdit,
  onDelete,
}: CustomerDetailModalProps) {
  if (!customer) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="h-4 w-4" />
            Customer Details
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Customer Info */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold">{customer.customer_name}</h3>
                <Badge variant="secondary" className="mt-2">
                  ID: {customer.id}
                </Badge>
              </div>
            </div>

            <div className="grid gap-4 pt-4">
              <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
                <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-muted-foreground">
                    Address
                  </p>
                  <p className="text-base mt-1">{customer.address}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
                <Phone className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-muted-foreground">
                    Phone Number
                  </p>
                  <p className="text-base mt-1">{customer.tel_num}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
                <ShoppingCart className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-muted-foreground">
                    Total Orders
                  </p>
                  <p className="text-base mt-1">
                    {customer.orders?.length || 0} order(s)
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Order History */}
          {customer.orders && customer.orders.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-semibold text-lg">Order History</h4>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {customer.orders.map((order: Order) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between p-3 rounded-lg border"
                  >
                    <div>
                      <p className="font-medium">Order #{order.id}</p>
                    </div>
                    <OrderStatusBadge status={order.status} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Timestamps */}
          <div className="pt-4 border-t space-y-2 text-sm text-muted-foreground">
            <p>Created: {new Date(customer.CreatedAt).toLocaleString()}</p>
            <p>Last Updated: {new Date(customer.UpdatedAt).toLocaleString()}</p>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => {
              onEdit(customer);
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
                  `Are you sure you want to delete customer "${customer.customer_name}"?`
                )
              ) {
                onDelete(customer.id);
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
