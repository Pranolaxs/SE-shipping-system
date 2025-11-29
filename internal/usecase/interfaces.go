// Package usecase defines the business logic interfaces for the SMS Backend API.
// These interfaces abstract the business operations and can be implemented
// by concrete usecase classes that handle the actual business logic and orchestration.
package usecase

import (
	"context"
	"sms-backend/internal/domain"
)

// CustomerUsecase defines the business operations for managing customers.
type CustomerUsecase interface {
	CreateCustomer(ctx context.Context, customer *domain.Customer) error
	GetCustomerByID(ctx context.Context, id int) (*domain.Customer, error)
	GetAllCustomers(ctx context.Context, limit, offset int) ([]domain.Customer, error)
	UpdateCustomer(ctx context.Context, customer *domain.Customer) error
	DeleteCustomer(ctx context.Context, id int) error
}

// DriverUsecase defines the business operations for managing drivers.
type DriverUsecase interface {
	CreateDriver(ctx context.Context, driver *domain.Driver) error
	GetDriverByID(ctx context.Context, id int) (*domain.Driver, error)
	GetAllDrivers(ctx context.Context, limit, offset int) ([]domain.Driver, error)
	UpdateDriver(ctx context.Context, driver *domain.Driver) error
	DeleteDriver(ctx context.Context, id int) error
}

// CarUsecase defines the business operations for managing cars.
type CarUsecase interface {
	CreateCar(ctx context.Context, car *domain.Car) error
	GetCarByID(ctx context.Context, id int) (*domain.Car, error)
	GetAllCars(ctx context.Context, limit, offset int) ([]domain.Car, error)
	GetCarsByDriverID(ctx context.Context, driverID int) ([]domain.Car, error)
	GetAvailableCars(ctx context.Context) ([]domain.Car, error)
	UpdateCar(ctx context.Context, car *domain.Car) error
	DeleteCar(ctx context.Context, id int) error
}

// OrderUsecase defines the business operations for managing orders.
type OrderUsecase interface {
	CreateOrder(ctx context.Context, order *domain.Order) error
	GetOrderByID(ctx context.Context, id int) (*domain.Order, error)
	GetAllOrders(ctx context.Context, limit, offset int) ([]domain.Order, error)
	GetOrdersByCustomerID(ctx context.Context, customerID int) ([]domain.Order, error)
	UpdateOrder(ctx context.Context, order *domain.Order) error
	UpdateOrderStatus(ctx context.Context, orderID int, status string) error
	DeleteOrder(ctx context.Context, id int) error
	GetOrdersByDriverID(ctx context.Context, driverID int) ([]domain.Order, error)
}

// ShippingUsecase defines the business operations for managing shippings.
type ShippingUsecase interface {
	CreateShipping(ctx context.Context, shipping *domain.Shipping) error
	CreateShippingWithOrders(ctx context.Context, shipping *domain.Shipping, orderIDs []int) error
	GetShippingByID(ctx context.Context, id int) (*domain.Shipping, error)
	GetAllShippings(ctx context.Context, limit, offset int) ([]domain.Shipping, error)
	UpdateShipping(ctx context.Context, shipping *domain.Shipping) error
	DeleteShipping(ctx context.Context, id int) error
	GetShippingsByOrderID(ctx context.Context, orderID int) ([]domain.Shipping, error)
	GetShippingStatusByTrackingCode(ctx context.Context, trackingCode string) (string, error)
	GetShippingsByDriverID(ctx context.Context, driverID int) ([]domain.Shipping, error)
}
