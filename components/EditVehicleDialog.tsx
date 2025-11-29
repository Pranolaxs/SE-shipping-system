"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Save, Loader2 } from "lucide-react";
import { useUpdateCar, useDrivers } from "@/lib/hooks";
import { useToast } from "@/hooks/use-toast";
import { Car } from "@/lib/types";

interface EditVehicleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  vehicle: Car | null;
}

export function EditVehicleDialog({
  open,
  onOpenChange,
  vehicle,
}: EditVehicleDialogProps) {
  const { data: drivers } = useDrivers();
  const updateCarMutation = useUpdateCar(vehicle?.id || 0);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    car_type: "",
    license_plate: "",
    car_capacity: "",
    driver_id: "",
    last_service: "",
  });

  useEffect(() => {
    if (vehicle?.last_service) {
      const dateObj = new Date(vehicle.last_service);
      const year = dateObj.getFullYear();
      const month = String(dateObj.getMonth() + 1).padStart(2, "0");
      const day = String(dateObj.getDate()).padStart(2, "0");
      const formattedDate = `${year}-${month}-${day}`;

      setFormData({
        car_type: vehicle.car_type,
        license_plate: vehicle.license_plate,
        car_capacity: vehicle.car_capacity.toString(),
        driver_id: vehicle.driver_id.toString(),
        last_service: formattedDate,
      });
    }
  }, [vehicle]);

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!vehicle) return;

    try {
      const lastServiceDate = new Date(formData.last_service);
      const isoDate = lastServiceDate.toISOString();

      await updateCarMutation.mutateAsync({
        car_type: formData.car_type,
        license_plate: formData.license_plate,
        car_capacity: parseInt(formData.car_capacity),
        driver_id: parseInt(formData.driver_id),
        last_service: isoDate,
      });

      toast({
        title: "Success",
        description: "Vehicle updated successfully",
      });

      onOpenChange(false);
    } catch (error) {
      toast({
        title: "Error",
        description:
          error instanceof Error
            ? error.message
            : "Failed to update vehicle. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle>Edit Vehicle</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleEditSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit_car_type">
                Vehicle Type <span className="text-destructive">*</span>
              </Label>
              <Input
                id="edit_car_type"
                placeholder="e.g., Truck, Van, Pickup"
                value={formData.car_type}
                onChange={(e) =>
                  setFormData({ ...formData, car_type: e.target.value })
                }
                required
                disabled={updateCarMutation.isPending}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="edit_license_plate">
                License Plate <span className="text-destructive">*</span>
              </Label>
              <Input
                id="edit_license_plate"
                placeholder="e.g., ABC-1234"
                value={formData.license_plate}
                onChange={(e) =>
                  setFormData({ ...formData, license_plate: e.target.value })
                }
                required
                disabled={updateCarMutation.isPending}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="edit_car_capacity">
                Capacity (kg) <span className="text-destructive">*</span>
              </Label>
              <Input
                id="edit_car_capacity"
                type="number"
                placeholder="e.g., 1000"
                min="0"
                value={formData.car_capacity}
                onChange={(e) =>
                  setFormData({ ...formData, car_capacity: e.target.value })
                }
                required
                disabled={updateCarMutation.isPending}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="edit_driver_id">
                Driver <span className="text-destructive">*</span>
              </Label>
              <select
                id="edit_driver_id"
                value={formData.driver_id}
                onChange={(e) =>
                  setFormData({ ...formData, driver_id: e.target.value })
                }
                required
                disabled={updateCarMutation.isPending}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">Select a driver</option>
                {drivers?.map((driver) => (
                  <option key={driver.id} value={driver.id}>
                    {driver.driver_name} - {driver.phone_number}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="edit_last_service">
                Last Service Date <span className="text-destructive">*</span>
              </Label>
              <Input
                id="edit_last_service"
                type="date"
                value={formData.last_service}
                onChange={(e) =>
                  setFormData({ ...formData, last_service: e.target.value })
                }
                required
                disabled={updateCarMutation.isPending}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={updateCarMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={updateCarMutation.isPending}
              className="gap-2"
            >
              {updateCarMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Changes
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
