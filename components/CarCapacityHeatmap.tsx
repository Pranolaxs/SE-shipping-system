"use client";

import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Truck } from "lucide-react";
import { Car, Shipping } from "@/lib/types";

interface CarCapacityData {
  carId: number;
  licensePlate: string;
  carType: string;
  capacity: number;
  date: string;
  usedCapacity: number;
  utilizationRate: number;
}

interface CarCapacityHeatmapProps {
  cars: Car[];
  shippings: Shipping[];
}

export function CarCapacityHeatmap({
  cars,
  shippings,
}: CarCapacityHeatmapProps) {
  const [currentWeekIndex, setCurrentWeekIndex] = useState(0);

  // Process data to calculate capacity usage per car per day
  const capacityData = useMemo(() => {
    const dataMap = new Map<string, CarCapacityData>();

    // Initialize data for all cars
    cars.forEach((car) => {
      car.shippings?.forEach((shipping) => {
        if (shipping.delivery_date) {
          const date = new Date(shipping.delivery_date)
            .toISOString()
            .split("T")[0];
          const key = `${car.id}-${date}`;

          if (!dataMap.has(key)) {
            dataMap.set(key, {
              carId: car.id,
              licensePlate: car.license_plate,
              carType: car.car_type,
              capacity: car.car_capacity,
              date: date,
              usedCapacity: 0,
              utilizationRate: 0,
            });
          }

          const data = dataMap.get(key)!;
          data.usedCapacity += shipping.total_capacity || 0;
          data.utilizationRate = Math.min(
            (data.usedCapacity / car.car_capacity) * 100,
            100
          );
        }
      });
    });

    // Also check shippings array
    shippings.forEach((shipping) => {
      const car = cars.find((c) => c.id === shipping.car_id);
      if (car && shipping.delivery_date) {
        const date = new Date(shipping.delivery_date)
          .toISOString()
          .split("T")[0];
        const key = `${car.id}-${date}`;

        if (!dataMap.has(key)) {
          dataMap.set(key, {
            carId: car.id,
            licensePlate: car.license_plate,
            carType: car.car_type,
            capacity: car.car_capacity,
            date: date,
            usedCapacity: 0,
            utilizationRate: 0,
          });
        }

        const data = dataMap.get(key)!;
        data.usedCapacity += shipping.total_capacity || 0;
        data.utilizationRate = Math.min(
          (data.usedCapacity / car.car_capacity) * 100,
          100
        );
      }
    });

    return Array.from(dataMap.values());
  }, [cars, shippings]);

  // Group data by weeks
  const weeklyData = useMemo(() => {
    const weeks: Map<string, CarCapacityData[]> = new Map();

    capacityData.forEach((data) => {
      const date = new Date(data.date);
      const weekStart = new Date(date);
      weekStart.setDate(date.getDate() - date.getDay()); // Start of week (Sunday)
      const weekKey = weekStart.toISOString().split("T")[0];

      if (!weeks.has(weekKey)) {
        weeks.set(weekKey, []);
      }
      weeks.get(weekKey)!.push(data);
    });

    // Sort weeks by date (most recent first)
    return Array.from(weeks.entries())
      .sort(([a], [b]) => new Date(b).getTime() - new Date(a).getTime())
      .map(([weekStart, data]) => ({
        weekStart,
        data,
      }));
  }, [capacityData]);

  const currentWeek = weeklyData[currentWeekIndex];

  // Get color based on utilization rate
  const getColor = (rate: number): string => {
    if (rate === 0) return "bg-gray-200 dark:bg-gray-700";
    if (rate < 25) return "bg-green-200 dark:bg-green-900";
    if (rate < 50) return "bg-yellow-200 dark:bg-yellow-700";
    if (rate < 75) return "bg-orange-300 dark:bg-orange-600";
    if (rate < 90) return "bg-red-400 dark:bg-red-500";
    return "bg-red-600 dark:bg-red-700";
  };

  // Format week display
  const getWeekDisplay = (weekStart: string) => {
    const start = new Date(weekStart);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);

    return `${start.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    })} - ${end.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })}`;
  };

  // Group by car and date within the current week
  const carGrid = useMemo(() => {
    if (!currentWeek) return [];

    const carMap = new Map<
      number,
      { car: CarCapacityData; days: Map<string, CarCapacityData> }
    >();

    currentWeek.data.forEach((data) => {
      if (!carMap.has(data.carId)) {
        carMap.set(data.carId, {
          car: data,
          days: new Map(),
        });
      }
      carMap.get(data.carId)!.days.set(data.date, data);
    });

    // Generate all 7 days of the week
    const weekStart = new Date(currentWeek.weekStart);
    const days: string[] = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(weekStart);
      day.setDate(weekStart.getDate() + i);
      days.push(day.toISOString().split("T")[0]);
    }

    return Array.from(carMap.values()).map((carEntry) => ({
      ...carEntry.car,
      days: days.map((date) => ({
        date,
        data: carEntry.days.get(date) || null,
      })),
    }));
  }, [currentWeek]);

  if (weeklyData.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Truck className="h-5 w-5" />
            Car Capacity Usage
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-8">
            No capacity data available
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Truck className="h-5 w-5" />
            Car Capacity Usage - Weekly View
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                setCurrentWeekIndex(
                  Math.min(currentWeekIndex + 1, weeklyData.length - 1)
                )
              }
              disabled={currentWeekIndex >= weeklyData.length - 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm font-medium min-w-[200px] text-center">
              {currentWeek && getWeekDisplay(currentWeek.weekStart)}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                setCurrentWeekIndex(Math.max(0, currentWeekIndex - 1))
              }
              disabled={currentWeekIndex === 0}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Legend */}
        <div className="flex items-center gap-4 flex-wrap text-xs">
          <span className="font-medium">Capacity Usage:</span>
          <div className="flex items-center gap-1">
            <div className="w-4 h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
            <span className="text-muted-foreground">0%</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-4 h-4 bg-green-200 dark:bg-green-900 rounded"></div>
            <span className="text-muted-foreground">1-25%</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-4 h-4 bg-yellow-200 dark:bg-yellow-700 rounded"></div>
            <span className="text-muted-foreground">25-50%</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-4 h-4 bg-orange-300 dark:bg-orange-600 rounded"></div>
            <span className="text-muted-foreground">50-75%</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-4 h-4 bg-red-400 dark:bg-red-500 rounded"></div>
            <span className="text-muted-foreground">75-90%</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-4 h-4 bg-red-600 dark:bg-red-700 rounded"></div>
            <span className="text-muted-foreground">90-100%</span>
          </div>
        </div>

        {/* Day Headers */}
        <div className="grid grid-cols-8 gap-2 items-center">
          <div className="text-xs font-medium text-muted-foreground">
            Vehicle
          </div>
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div
              key={day}
              className="text-xs font-medium text-center text-muted-foreground"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Car Grid */}
        <div className="space-y-2">
          {carGrid.map((car) => (
            <div
              key={car.carId}
              className="grid grid-cols-8 gap-2 items-center"
            >
              <div
                className="text-xs truncate"
                title={`${car.licensePlate} (${car.carType})`}
              >
                <div className="font-medium">{car.licensePlate}</div>
                <div className="text-muted-foreground text-[10px]">
                  {car.carType}
                </div>
              </div>
              {car.days.map(({ date, data }) => (
                <div key={date} className="flex justify-center">
                  <div
                    className={`w-10 h-10 rounded ${
                      data
                        ? getColor(data.utilizationRate)
                        : "bg-gray-100 dark:bg-gray-800"
                    } 
                      hover:ring-2 hover:ring-primary transition-all cursor-pointer`}
                    title={
                      data
                        ? `${new Date(date).toLocaleDateString()}\n${
                            car.licensePlate
                          }\nUsed: ${data.usedCapacity}kg / ${
                            car.capacity
                          }kg\nUtilization: ${data.utilizationRate.toFixed(1)}%`
                        : `${new Date(date).toLocaleDateString()}\n${
                            car.licensePlate
                          }\nNo shipments`
                    }
                  >
                    {data && (
                      <div className="w-full h-full flex items-center justify-center text-[10px] font-bold text-gray-800 dark:text-gray-100">
                        {data.utilizationRate.toFixed(0)}%
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Summary Stats */}
        {currentWeek && (
          <div className="mt-4 pt-4 border-t grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Total Shipments</p>
              <p className="text-lg font-bold">{currentWeek.data.length}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Avg. Utilization</p>
              <p className="text-lg font-bold">
                {(
                  currentWeek.data.reduce(
                    (sum, d) => sum + d.utilizationRate,
                    0
                  ) / Math.max(currentWeek.data.length, 1)
                ).toFixed(1)}
                %
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Active Vehicles</p>
              <p className="text-lg font-bold">
                {new Set(currentWeek.data.map((d) => d.carId)).size}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Total Capacity Used</p>
              <p className="text-lg font-bold">
                {currentWeek.data
                  .reduce((sum, d) => sum + d.usedCapacity, 0)
                  .toLocaleString()}
                kg
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
