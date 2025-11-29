"use client";

import { useState } from "react";
import { useCars, useDrivers, useShippings, useDeleteCar } from "@/lib/hooks";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import {
  Truck,
  MapPin,
  User,
  Fuel,
  Settings,
  Search,
  Plus,
  Filter,
  Loader2,
  AlertCircle,
} from "lucide-react";
import type { Car } from "@/lib/types";
import { VehicleDetailModal } from "@/components/VehicleDetailModal";
import { CreateVehicleDialog } from "@/components/CreateVehicleDialog";
import { EditVehicleDialog } from "@/components/EditVehicleDialog";

export default function Vehicles() {
  const { data: cars, isLoading, error } = useCars();
  const { data: drivers } = useDrivers();
  const { data: shippings } = useShippings();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<Car | null>(null);
  const [editingVehicle, setEditingVehicle] = useState<Car | null>(null);
  const deleteCarMutation = useDeleteCar();

  const handleEdit = (vehicle: Car) => {
    setEditingVehicle(vehicle);
    setIsEditDialogOpen(true);
  };

  const handleDelete = async (vehicleId: number) => {
    try {
      await deleteCarMutation.mutateAsync(vehicleId);

      toast({
        title: "Success",
        description: "Vehicle deleted successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description:
          error instanceof Error
            ? error.message
            : "Failed to delete vehicle. Please try again.",
        variant: "destructive",
      });
    }
  };

  const ITEMS_PER_PAGE = 12;

  const filteredVehicles =
    cars?.filter(
      (car) =>
        String(car.id).includes(searchQuery) ||
        car.car_type?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        car.license_plate?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        drivers
          ?.find((d) => d.id === car.driver_id)
          ?.driver_name?.toLowerCase()
          .includes(searchQuery.toLowerCase())
    ) || [];

  // Pagination logic
  const totalPages = Math.ceil(filteredVehicles.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const paginatedVehicles = filteredVehicles.slice(startIndex, endIndex);

  // Reset to page 1 when search changes
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading vehicles...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertCircle className="h-5 w-5" />
              Failed to Load Vehicles
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              {error instanceof Error
                ? error.message
                : "An error occurred while fetching vehicles"}
            </p>
            <Button
              onClick={() => window.location.reload()}
              variant="outline"
              className="w-full"
            >
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 bg-black-500 p-2 rounded-xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Vehicle</h1>
        </div>
        <Button
          className="bg-gradient-primary hover:bg-primary/90 gap-2"
          onClick={() => setIsAddDialogOpen(true)}
        >
          <Plus className="h-4 w-4" />
          Add Vehicle
        </Button>
      </div>

      {/* Search and Filter */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search vehicles by id, type, plate, or driver..."
            className="pl-10"
            value={searchQuery}
            onChange={handleSearchChange}
          />
        </div>
        <Button variant="outline">
          <Filter className="h-4 w-4 mr-2" />
          Filter
        </Button>
      </div>

      {/* Vehicles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {paginatedVehicles.length > 0 ? (
          paginatedVehicles.map((car) => {
            const driver = drivers?.find((d) => d.id === car.driver_id);
            const lastServiceDate = car.last_service
              ? new Date(car.last_service)
              : null;
            const daysSinceService = lastServiceDate
              ? Math.floor(
                  (Date.now() - lastServiceDate.getTime()) /
                    (1000 * 60 * 60 * 24)
                )
              : null;

            // Check if this vehicle has an active shipping (in_transit status)
            const activeShipping = shippings?.find(
              (s) => s.car_id === car.id && s.shipping_status === "in_transit"
            );
            const isInTransit = !!activeShipping;

            return (
              <Card
                key={car.id}
                className="hover:shadow-[0_8px_30px_rgb(34,197,94,0.3)] hover:scale-[1.02] hover:border-primary/50 transition-all duration-300 cursor-pointer relative"
                onClick={() => {
                  setSelectedVehicle(car);
                  setIsDetailDialogOpen(true);
                }}
              >
                {/* Active/In-Transit Indicator */}
                {isInTransit && (
                  <div className="absolute top-3 right-3 flex items-center gap-2">
                    <div className="relative flex items-center justify-center">
                      <div className="absolute h-3 w-3 bg-green-500 rounded-full animate-ping opacity-75"></div>
                      <div className="relative h-3 w-3 bg-green-500 rounded-full border-2 border-white shadow-lg"></div>
                    </div>
                    <Badge className="bg-green-500/10 text-green-500 border-green-500/20 text-xs font-medium">
                      In Transit
                    </Badge>
                  </div>
                )}

                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">
                        V{String(car.id).padStart(3, "0")}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground">
                        {car.car_type || "Unknown Type"}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span className="text-foreground">
                        {driver?.driver_name || "Unassigned"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-sm">
                      <Truck className="h-4 w-4 text-muted-foreground" />
                      <span className="text-foreground">
                        {car.license_plate || "N/A"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span className="text-foreground">
                        Capacity: {car.car_capacity || 0} kg
                      </span>
                    </div>

                    {daysSinceService !== null && (
                      <div className="flex items-center gap-2 text-sm">
                        <Settings className="h-4 w-4 text-muted-foreground" />
                        <span className="text-foreground">
                          Last service: {daysSinceService} days ago
                        </span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })
        ) : (
          <div className="col-span-full text-center py-12 text-muted-foreground">
            <Truck className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p className="text-sm">No vehicles found</p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {filteredVehicles.length > 0 && (
        <div className="flex items-center justify-between border-t pt-4">
          <p className="text-sm text-muted-foreground">
            Showing {startIndex + 1} to{" "}
            {Math.min(endIndex, filteredVehicles.length)} of{" "}
            {filteredVehicles.length} vehicles
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
            >
              Previous
            </Button>
            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (page) => (
                  <Button
                    key={page}
                    variant={currentPage === page ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCurrentPage(page)}
                    className="w-10"
                  >
                    {page}
                  </Button>
                )
              )}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                setCurrentPage((prev) => Math.min(totalPages, prev + 1))
              }
              disabled={currentPage === totalPages}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Add Vehicle Dialog */}
      <CreateVehicleDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
      />

      {/* Vehicle Detail Modal */}
      <VehicleDetailModal
        isOpen={isDetailDialogOpen}
        onClose={() => {
          setIsDetailDialogOpen(false);
          setSelectedVehicle(null);
        }}
        vehicle={selectedVehicle}
        driver={drivers?.find((d) => d.id === selectedVehicle?.driver_id)}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {/* Edit Vehicle Dialog */}
      <EditVehicleDialog
        open={isEditDialogOpen}
        onOpenChange={(open) => {
          setIsEditDialogOpen(open);
          if (!open) setEditingVehicle(null);
        }}
        vehicle={editingVehicle}
      />
    </div>
  );
}
