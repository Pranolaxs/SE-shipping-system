"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRegisterUser, useDrivers } from "@/lib/hooks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  UserPlus,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Users,
  Truck,
  Shield,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/hooks/use-toast";
import type { UserRole } from "@/lib/types";

export function Register() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { data: drivers } = useDrivers();
  const registerMutation = useRegisterUser();

  const [formData, setFormData] = useState({
    username: "",
    password: "",
    confirmPassword: "",
    role: "staff" as UserRole,
    driver_id: "",
  });

  // Only admin can access this page
  if (user?.role !== "admin") {
    return (
      <div className="flex items-center justify-center h-96">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertCircle className="h-5 w-5" />
              Access Denied
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Only administrators can access the user registration page.
            </p>
            <Button
              onClick={() => window.history.back()}
              variant="outline"
              className="w-full"
            >
              Go Back
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (formData.password !== formData.confirmPassword) {
      toast({
        title: "Error",
        description: "Passwords do not match",
        variant: "destructive",
      });
      return;
    }

    if (formData.password.length < 6) {
      toast({
        title: "Error",
        description: "Password must be at least 6 characters long",
        variant: "destructive",
      });
      return;
    }

    if (formData.role === "driver" && !formData.driver_id) {
      toast({
        title: "Error",
        description: "Please select a driver for driver accounts",
        variant: "destructive",
      });
      return;
    }

    try {
      const userData = {
        username: formData.username,
        password: formData.password,
        role: formData.role,
        driver_id:
          formData.role === "driver" && formData.driver_id
            ? parseInt(formData.driver_id)
            : null,
      };

      await registerMutation.mutateAsync(userData);

      toast({
        title: "Success",
        description: `User account created successfully for ${formData.username}`,
        variant: "default",
      });

      // Reset form
      setFormData({
        username: "",
        password: "",
        confirmPassword: "",
        role: "staff",
        driver_id: "",
      });
    } catch (error) {
      toast({
        title: "Error",
        description:
          error instanceof Error
            ? error.message
            : "Failed to create user account. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleRoleChange = (role: UserRole) => {
    setFormData({
      ...formData,
      role,
      driver_id: role === "driver" ? formData.driver_id : "",
    });
  };

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-8rem)] py-8">
      <div className="w-full max-w-3xl space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2">
            <UserPlus className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              User Registration
            </h1>
          </div>
          <Badge variant="secondary" className="gap-1">
            <Shield className="h-3 w-3" />
            Admin Only
          </Badge>
        </div>

        {/* Registration Form */}
        <Card>
          <CardHeader>
            <CardTitle>Create New User Account</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Role Selection */}
              <div className="space-y-2">
                <Label>
                  Account Type <span className="text-destructive">*</span>
                </Label>
                <div className="grid grid-cols-2 gap-4">
                  <Card
                    className={`cursor-pointer transition-all ${
                      formData.role === "staff"
                        ? "border-primary bg-primary/5 ring-2 ring-primary"
                        : "hover:border-primary/50"
                    }`}
                    onClick={() => handleRoleChange("staff")}
                  >
                    <CardContent className="p-6 text-center">
                      <Users className="h-8 w-8 mx-auto mb-2 text-primary" />
                      <h3 className="font-semibold">Staff</h3>
                    </CardContent>
                  </Card>

                  <Card
                    className={`cursor-pointer transition-all ${
                      formData.role === "driver"
                        ? "border-primary bg-primary/5 ring-2 ring-primary"
                        : "hover:border-primary/50"
                    }`}
                    onClick={() => handleRoleChange("driver")}
                  >
                    <CardContent className="p-6 text-center">
                      <Truck className="h-8 w-8 mx-auto mb-2 text-primary" />
                      <h3 className="font-semibold">Driver</h3>
                      <p className="text-xs text-muted-foreground mt-1">
                        Delivery driver account
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </div>

              {/* Username */}
              <div className="space-y-2">
                <Label htmlFor="username">
                  Username <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="username"
                  type="text"
                  placeholder="Enter username"
                  value={formData.username}
                  onChange={(e) =>
                    setFormData({ ...formData, username: e.target.value })
                  }
                  required
                  disabled={registerMutation.isPending}
                  autoComplete="off"
                />
              </div>

              {/* Driver Selection (only for driver role) */}
              {formData.role === "driver" && (
                <div className="space-y-2">
                  <Label htmlFor="driver_id">
                    Assign to Driver <span className="text-destructive">*</span>
                  </Label>
                  <select
                    id="driver_id"
                    value={formData.driver_id}
                    onChange={(e) =>
                      setFormData({ ...formData, driver_id: e.target.value })
                    }
                    required={formData.role === "driver"}
                    disabled={registerMutation.isPending}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="">Select a driver</option>
                    {drivers?.map((driver) => (
                      <option key={driver.id} value={driver.id}>
                        {driver.driver_name} - {driver.phone_number}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-muted-foreground">
                    Link this account to an existing driver profile
                  </p>
                </div>
              )}

              {/* Password */}
              <div className="space-y-2">
                <Label htmlFor="password">
                  Password <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter password"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  required
                  disabled={registerMutation.isPending}
                  autoComplete="new-password"
                />
                <p className="text-xs text-muted-foreground">
                  Must be at least 6 characters long
                </p>
              </div>

              {/* Confirm Password */}
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">
                  Confirm Password <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="Re-enter password"
                  value={formData.confirmPassword}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      confirmPassword: e.target.value,
                    })
                  }
                  required
                  disabled={registerMutation.isPending}
                  autoComplete="new-password"
                />
                {formData.confirmPassword &&
                  formData.password !== formData.confirmPassword && (
                    <p className="text-xs text-destructive flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      Passwords do not match
                    </p>
                  )}
                {formData.confirmPassword &&
                  formData.password === formData.confirmPassword && (
                    <p className="text-xs text-green-600 flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      Passwords match
                    </p>
                  )}
              </div>

              {/* Submit Button */}
              <div className="flex gap-4">
                <Button
                  type="submit"
                  className="flex-1 gap-2"
                  onClick={handleSubmit}
                  disabled={
                    registerMutation.isPending ||
                    !formData.username ||
                    !formData.password ||
                    !formData.confirmPassword ||
                    formData.password !== formData.confirmPassword ||
                    (formData.role === "driver" && !formData.driver_id)
                  }
                >
                  {registerMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Creating Account...
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-4 w-4" />
                      Create {formData.role === "staff"
                        ? "Staff"
                        : "Driver"}{" "}
                      Account
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setFormData({
                      username: "",
                      password: "",
                      confirmPassword: "",
                      role: "staff",
                      driver_id: "",
                    });
                  }}
                  disabled={registerMutation.isPending}
                >
                  Reset
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default Register;
