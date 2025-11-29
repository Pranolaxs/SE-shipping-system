"use client";

import { useState } from "react";
import {
  useShippingFacade,
  type EnrichedShipping,
} from "@/lib/hooks";
import { StatusBadge } from "@/components/StatusBadge";
import { CreateShippingDialog } from "@/components/CreateShippingDialog";
import { ShippingDetailModal } from "@/components/ShippingDetailModal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Package,
  MapPin,
  Clock,
  Search,
  Plus,
  Filter,
  Truck,
  Loader2,
  AlertCircle,
} from "lucide-react";

export function Shippings() {
  const {
    filteredShippings,
    isLoading,
    error,
    refetch,
    stats,
    search,
    setSearch,
    deleteShipping,
  } = useShippingFacade();

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedShipping, setSelectedShipping] = useState<EnrichedShipping | null>(
    null
  );
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);

  const handleViewShipping = (shipping: EnrichedShipping) => {
    setSelectedShipping(shipping);
    setIsDetailModalOpen(true);
    setIsEditMode(false);
  };

  const handleEditShipping = (shipping: EnrichedShipping) => {
    setSelectedShipping(shipping);
    setIsEditMode(true);
    setIsDetailModalOpen(false);
    setIsAddDialogOpen(true);
  };

  const handleDeleteShipping = async (shippingId: number) => {
    const success = await deleteShipping(shippingId);
    if (success) {
      setIsDetailModalOpen(false);
    }
  };

  const handleCloseDetailModal = () => {
    setIsDetailModalOpen(false);
    setSelectedShipping(null);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading Shippings...</p>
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
              Failed to Load Shippings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              {error instanceof Error
                ? error.message
                : "An error occurred while fetching Shippings"}
            </p>
            <Button
              onClick={() => refetch()}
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
          <h1 className="text-3xl font-bold text-foreground">
            Shipping Management
          </h1>
        </div>
        <Button
          className="bg-gradient-primary hover:bg-primary/90"
          onClick={() => setIsAddDialogOpen(true)}
        >
          <Plus className="h-4 w-4 mr-2" />
          New Shipping
        </Button>
      </div>

      {/* Shipping Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-warning/10 rounded-lg flex items-center justify-center">
                <Clock className="h-5 w-5 text-warning" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Planned</p>
                <p className="text-xl font-bold text-foreground">
                  {stats.planned}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-status-in-transit/10 rounded-lg flex items-center justify-center">
                <Truck className="h-5 w-5 text-status-in-transit" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">In Transit</p>
                <p className="text-xl font-bold text-foreground">
                  {stats.inTransit}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-success/10 rounded-lg flex items-center justify-center">
                <Package className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-xl font-bold text-foreground">
                  {stats.completed}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                <Package className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total</p>
                <p className="text-xl font-bold text-foreground">
                  {stats.total}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filter */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by shipping id, customer, or vehicle..."
            className="pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button variant="outline">
          <Filter className="h-4 w-4 mr-2" />
          Filter
        </Button>
      </div>

      {/* Shippings List */}
      <Card>
        <CardHeader>
          <CardTitle>All Shippings ({filteredShippings.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredShippings.length > 0 ? (
            <div className="space-y-4">
              {filteredShippings.map((shipping) => (
                <div
                  key={shipping.id}
                  role="button"
                  tabIndex={0}
                  className="p-4 border border-border rounded-lg hover:shadow-[0_8px_30px_rgb(34,197,94,0.3)] hover:scale-[1.02] hover:border-primary/50 transition-all duration-300 cursor-pointer"
                  onClick={() => handleViewShipping(shipping)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleViewShipping(shipping);
                    }
                  }}
                  aria-label={`View shipping details for ${shipping.id}`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                        <Package className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground">
                          SH{String(shipping.id).padStart(3, "0")}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {shipping.customer?.customer_name || "Unknown Customer"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <StatusBadge status={shipping.shipping_status} />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="flex items-center gap-2 text-sm">
                      <Truck className="h-4 w-4 text-muted-foreground" />
                      <span className="text-foreground">
                        {shipping.car?.license_plate || "N/A"} -{" "}
                        {shipping.driver?.driver_name || "Unassigned"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span className="text-foreground">
                        To: {shipping.customer?.address || "N/A"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="text-foreground">
                        Delivery:{" "}
                        {shipping.delivery_date
                          ? new Date(
                              shipping.delivery_date
                            ).toLocaleDateString()
                          : "TBD"}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex gap-4 text-sm text-muted-foreground">
                      <span>
                        Order: ORD{String(shipping.order?.id || 0).padStart(3, "0")}
                      </span>
                      <span>
                        Vehicle: V{String(shipping.car?.id || 0).padStart(3, "0")}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Package className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No Shippings found</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Shipping Dialog */}
      <CreateShippingDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
      />

      {/* Shipping Detail Modal */}
      <ShippingDetailModal
        isOpen={isDetailModalOpen}
        onClose={handleCloseDetailModal}
        shipping={selectedShipping}
        car={selectedShipping?.car}
        onEdit={handleEditShipping}
        onDelete={handleDeleteShipping}
      />
    </div>
  );
}
export default Shippings;
