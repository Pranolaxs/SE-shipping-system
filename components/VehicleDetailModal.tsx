import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Truck,
  User,
  MapPin,
  Edit,
  Trash2,
  Calendar,
} from "lucide-react";
import type { Car, Driver } from "@/lib/types";

interface VehicleDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  vehicle: Car | null;
  driver?: Driver;
  onEdit: (vehicle: Car) => void;
  onDelete: (vehicleId: number) => void;
}

export function VehicleDetailModal({
  isOpen,
  onClose,
  vehicle,
  driver,
  onEdit,
  onDelete,
}: VehicleDetailModalProps) {
  if (!vehicle) return null;

  const lastServiceDate = vehicle.last_service
    ? new Date(vehicle.last_service)
    : null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Truck className="h-5 w-5" />
            Vehicle Details - V{String(vehicle.id).padStart(3, "0")}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Basic Information */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">
                Vehicle Type
              </p>
              <p className="text-base font-semibold">
                {vehicle.car_type || "N/A"}
              </p>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">
                License Plate
              </p>
              <p className="text-base font-semibold">
                {vehicle.license_plate || "N/A"}
              </p>
            </div>
          </div>

          {/* Capacity */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">
              Capacity
            </p>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <p className="text-base font-semibold">
                {vehicle.car_capacity || 0} kg
              </p>
            </div>
          </div>

          {/* Driver Information */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">
              Assigned Driver
            </p>
            {driver ? (
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                  <User className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">{driver.driver_name}</p>
                  <p className="text-sm text-muted-foreground">
                    {driver.phone_number}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-base text-muted-foreground">Unassigned</p>
            )}
          </div>

          {/* Last Service */}
          {lastServiceDate && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">
                Last Service
              </p>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <p className="text-base">
                  {lastServiceDate.toLocaleDateString()} 
                </p>
              </div>
            </div>
          )}

          {/* Metadata */}
          <div className="grid grid-cols-2 gap-4 pt-4 border-t">
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Created</p>
              <p className="text-sm">
                {new Date(vehicle.CreatedAt).toLocaleDateString()}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Last Updated</p>
              <p className="text-sm">
                {new Date(vehicle.UpdatedAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => {
              onEdit(vehicle);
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
                  `Are you sure you want to delete vehicle V${String(
                    vehicle.id
                  ).padStart(3, "0")}?`
                )
              ) {
                onDelete(vehicle.id);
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
