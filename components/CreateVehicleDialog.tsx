"use client";

import { useState } from "react";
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
import { Plus, Loader2 } from "lucide-react";
import { useCreateCar, useDrivers } from "@/lib/hooks";
import { useToast } from "@/hooks/use-toast";

interface CreateVehicleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateVehicleDialog({
  open,
  onOpenChange,
}: CreateVehicleDialogProps) {
  const { data: drivers } = useDrivers();
  const createCarMutation = useCreateCar();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    car_type: "",
    license_plate: "",
    car_capacity: "",
    driver_id: "",
    last_service: "",
  });

  const resetForm = () => {
    setFormData({
      car_type: "",
      license_plate: "",
      car_capacity: "",
      driver_id: "",
      last_service: "",
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const lastServiceDate = new Date(formData.last_service);
      const isoDate = lastServiceDate.toISOString();

      await createCarMutation.mutateAsync({
        car_type: formData.car_type,
        license_plate: formData.license_plate,
        car_capacity: parseInt(formData.car_capacity),
        driver_id: parseInt(formData.driver_id),
        last_service: isoDate,
      });

      toast({
        title: "Success",
        description: "Vehicle added successfully",
      });

      onOpenChange(false);
      resetForm();
    } catch (error) {
      toast({
        title: "Error",
        description:
          error instanceof Error
            ? error.message
            : "Failed to add vehicle. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle>Add New Vehicle</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="car_type">
                Vehicle Type <span className="text-destructive">*</span>
              </Label>
              <Input
                id="car_type"
                placeholder="e.g., Truck, Van, Pickup"
                value={formData.car_type}
                onChange={(e) =>
                  setFormData({ ...formData, car_type: e.target.value })
                }
                required
                disabled={createCarMutation.isPending}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="license_plate">
                License Plate <span className="text-destructive">*</span>
              </Label>
              <Input
                id="license_plate"
                placeholder="e.g., ABC-1234"
                value={formData.license_plate}
                onChange={(e) =>
                  setFormData({ ...formData, license_plate: e.target.value })
                }
                required
                disabled={createCarMutation.isPending}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="car_capacity">
                Capacity (kg) <span className="text-destructive">*</span>
              </Label>
              <Input
                id="car_capacity"
                type="number"
                placeholder="e.g., 1000"
                min="0"
                value={formData.car_capacity}
                onChange={(e) =>
                  setFormData({ ...formData, car_capacity: e.target.value })
                }
                required
                disabled={createCarMutation.isPending}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="driver_id">
                Driver <span className="text-destructive">*</span>
              </Label>
              <select
                id="driver_id"
                value={formData.driver_id}
                onChange={(e) =>
                  setFormData({ ...formData, driver_id: e.target.value })
                }
                required
                disabled={createCarMutation.isPending}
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
              <Label htmlFor="last_service">
                Last Service Date <span className="text-destructive">*</span>
              </Label>
              <Input
                id="last_service"
                type="date"
                value={formData.last_service}
                onChange={(e) =>
                  setFormData({ ...formData, last_service: e.target.value })
                }
                required
                disabled={createCarMutation.isPending}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onOpenChange(false);
                resetForm();
              }}
              disabled={createCarMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createCarMutation.isPending}
              className="gap-2"
            >
              {createCarMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  Add Vehicle
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
