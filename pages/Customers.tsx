"use client";

import {
  useCreateCustomer,
  useCustomers,
  useUpdateCustomer,
  useDeleteCustomer,
} from "@/lib/hooks";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { CustomerDetailModal } from "@/components/CustomerDetailModal";
import {
  Users,
  MapPin,
  Phone,
  Search,
  Plus,
  ShoppingCart,
  Loader2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { useState } from "react";
import type { Customer} from "@/lib/types";

export function Customers() {
  const { data: customers, isLoading, error, refetch } = useCustomers();
  const createCustomerMutation = useCreateCustomer();
  const updateCustomerMutation = useUpdateCustomer();
  const deleteCustomerMutation = useDeleteCustomer();
  const { toast } = useToast();
  
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    null
  );
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(
    null
  );

  const ITEMS_PER_PAGE = 10;

  // Form state
  const [formData, setFormData] = useState({
    customer_name: "",
    address: "",
    tel_num: "",
  });

  // Reset form
  const resetForm = () => {
    setFormData({
      customer_name: "",
      address: "",
      tel_num: "",
    });
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await createCustomerMutation.mutateAsync(formData);

      toast({
        title: "Success",
        description: "Customer has been created successfully.",
      });

      setIsAddDialogOpen(false);
      resetForm();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description:
          error instanceof Error ? error.message : "Failed to create customer",
      });
    }
  };

  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer);
    setFormData({
      customer_name: customer.customer_name,
      address: customer.address,
      tel_num: customer.tel_num,
    });
    setIsEditDialogOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCustomer) return;

    try {
      await updateCustomerMutation.mutateAsync({
        id: editingCustomer.id,
        customer: formData,
      });

      toast({
        title: "Success",
        description: "Customer has been updated successfully.",
      });

      setIsEditDialogOpen(false);
      setEditingCustomer(null);
      resetForm();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description:
          error instanceof Error ? error.message : "Failed to update customer",
      });
    }
  };

  // Handle delete customer
  const handleDelete = async (customerId: number) => {
    try {
      await deleteCustomerMutation.mutateAsync(customerId);

      toast({
        title: "Success",
        description: "Customer has been deleted successfully.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description:
          error instanceof Error ? error.message : "Failed to delete customer",
      });
    }
  };

  // Filter customers by search query
  const filteredCustomers =
    customers?.filter(
      (customer) =>
        customer.customer_name?.toLowerCase().includes(search.toLowerCase()) ||
        customer.address?.toLowerCase().includes(search.toLowerCase()) ||
        customer.tel_num?.toLowerCase().includes(search.toLowerCase()) ||
        String(customer.id).includes(search)
    ) || [];

  // Pagination
  const totalPages = Math.ceil(filteredCustomers.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const paginatedCustomers = filteredCustomers.slice(startIndex, endIndex);

  // Reset to page 1 when search changes
  const handleSearchChange = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading customers...</p>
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
              Failed to Load Customers
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              {error instanceof Error
                ? error.message
                : "An error occurred while fetching customers"}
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Customers
          </h1>
          <p className="text-muted-foreground"></p>
        </div>
        <Button
          className="gap-2"
          onClick={() => {
            setIsAddDialogOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          New Customer
        </Button>
      </div>

      {/* Search and Filter */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search customers by name, address, phone, or ID..."
            className="pl-10"
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
        </div>
      </div>

      {/* Customers List */}
      <div className="grid gap-4">
        {!paginatedCustomers || paginatedCustomers.length === 0 ? (
          <Card className="hover:shadow-[0_8px_30px_rgb(34,197,94,0.3)] hover:scale-[1.01] transition-all duration-300">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Users className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">
                {search ? "No customers found" : "No customers yet"}
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                {search
                  ? "Try adjusting your search terms"
                  : "Get started by adding your first customer"}
              </p>
              {!search && (
                <Button
                  className="gap-2"
                  onClick={() => {
                    setIsAddDialogOpen(true);
                  }}
                >
                  <Plus className="h-4 w-4" />
                  Add Customer
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          paginatedCustomers.map((customer) => (
            <Card
              key={customer.id}
              className="hover:shadow-[0_8px_30px_rgb(34,197,94,0.3)] hover:scale-[1.01] hover:border-green-500/50 transition-all duration-300 cursor-pointer"
              onClick={() => {
                setSelectedCustomer(customer);
                setIsDetailDialogOpen(true);
              }}
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="space-y-1">
                    <h3 className="text-lg font-semibold">
                      {customer.customer_name}
                    </h3>
                    <Badge variant="secondary">ID: {customer.id}</Badge>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="font-medium">Address</p>
                      <p className="text-muted-foreground">
                        {customer.address}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <Phone className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="font-medium">Phone</p>
                      <p className="text-muted-foreground">
                        {customer.tel_num}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <ShoppingCart className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="font-medium">Orders</p>
                      <p className="text-muted-foreground">
                        {customer.orders?.length || 0} order(s)
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Pagination */}
      {filteredCustomers.length > 0 && (
        <div className="flex items-center justify-between border-t pt-4">
          <div className="text-sm text-muted-foreground">
            Showing {startIndex + 1} to{" "}
            {Math.min(endIndex, filteredCustomers.length)} of{" "}
            {filteredCustomers.length} customers
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="gap-1"
            >
              <ChevronLeft className="h-4 w-4" />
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
                    className="w-9"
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
              className="gap-1"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Add Customer Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Add New Customer</DialogTitle>
            <DialogDescription></DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="customer_name">
                  Customer Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="customer_name"
                  placeholder="Enter customer name"
                  value={formData.customer_name}
                  onChange={(e) =>
                    setFormData({ ...formData, customer_name: e.target.value })
                  }
                  required
                  disabled={createCustomerMutation.isPending}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="address">
                  Address <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="address"
                  placeholder="Enter customer address"
                  value={formData.address}
                  onChange={(e) =>
                    setFormData({ ...formData, address: e.target.value })
                  }
                  required
                  disabled={createCustomerMutation.isPending}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="tel_num">
                  Phone Number <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="tel_num"
                  type="tel"
                  placeholder="Enter phone number"
                  value={formData.tel_num}
                  onChange={(e) =>
                    setFormData({ ...formData, tel_num: e.target.value })
                  }
                  required
                  disabled={createCustomerMutation.isPending}
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsAddDialogOpen(false);
                  resetForm();
                }}
                disabled={createCustomerMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createCustomerMutation.isPending}
                className="gap-2"
              >
                {createCustomerMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    Create Customer
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Customer Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Customer</DialogTitle>
            <DialogDescription></DialogDescription>
          </DialogHeader>

          <form onSubmit={handleEditSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="edit_customer_name">
                  Customer Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="edit_customer_name"
                  placeholder="Enter customer name"
                  value={formData.customer_name}
                  onChange={(e) =>
                    setFormData({ ...formData, customer_name: e.target.value })
                  }
                  required
                  disabled={updateCustomerMutation.isPending}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="edit_address">
                  Address <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="edit_address"
                  placeholder="Enter customer address"
                  value={formData.address}
                  onChange={(e) =>
                    setFormData({ ...formData, address: e.target.value })
                  }
                  required
                  disabled={updateCustomerMutation.isPending}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="edit_tel_num">
                  Phone Number <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="edit_tel_num"
                  type="tel"
                  placeholder="Enter phone number"
                  value={formData.tel_num}
                  onChange={(e) =>
                    setFormData({ ...formData, tel_num: e.target.value })
                  }
                  required
                  disabled={updateCustomerMutation.isPending}
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsEditDialogOpen(false);
                  setEditingCustomer(null);
                  resetForm();
                }}
                disabled={updateCustomerMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={updateCustomerMutation.isPending}
                className="gap-2"
              >
                {updateCustomerMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  "Update Customer"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Customer Details Modal */}
      <CustomerDetailModal
        isOpen={isDetailDialogOpen}
        onClose={() => {
          setIsDetailDialogOpen(false);
          setSelectedCustomer(null);
        }}
        customer={selectedCustomer}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
    </div>
  );
}
export default Customers;
