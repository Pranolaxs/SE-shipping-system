// Package repository defines the data access interfaces for the SMS Backend API.
// These interfaces abstract database operations and can be implemented by
// different storage backends (PostgreSQL, MySQL, etc.) without affecting business logic.
package repository

import (
	"context"
	"sms-backend/internal/domain"
)

// UserRepository defines the data access operations for user entities.
type UserRepository interface {
	Create(user *domain.User) error
	GetByID(id uint) (*domain.User, error)
	GetByUsername(username string) (*domain.User, error)
	GetAll() ([]domain.User, error)
	Update(id uint, user *domain.User) error
	Delete(id uint) error
}

// CustomerRepository defines the data access operations for customer entities.
type CustomerRepository interface {
	Create(ctx context.Context, customer *domain.Customer) error
	GetByID(ctx context.Context, id int) (*domain.Customer, error)
	GetAll(ctx context.Context, limit, offset int) ([]domain.Customer, error)
	Update(ctx context.Context, customer *domain.Customer) error
	Delete(ctx context.Context, id int) error
}

// DriverRepository defines the data access operations for driver entities.
type DriverRepository interface {
	Create(ctx context.Context, driver *domain.Driver) error
	GetByID(ctx context.Context, id int) (*domain.Driver, error)
	GetAll(ctx context.Context, limit, offset int) ([]domain.Driver, error)
	Update(ctx context.Context, driver *domain.Driver) error
	Delete(ctx context.Context, id int) error
}

// CarRepository defines the data access operations for car entities.
type CarRepository interface {
	Create(ctx context.Context, car *domain.Car) error
	GetByID(ctx context.Context, id int) (*domain.Car, error)
	GetAll(ctx context.Context, limit, offset int) ([]domain.Car, error)
	GetByDriverID(ctx context.Context, driverID int) ([]domain.Car, error)
	GetAvailable(ctx context.Context) ([]domain.Car, error)
	Update(ctx context.Context, car *domain.Car) error
	Delete(ctx context.Context, id int) error
}

// OrderRepository defines the data access operations for order entities.
type OrderRepository interface {
	Create(ctx context.Context, order *domain.Order) error
	GetByID(ctx context.Context, id int) (*domain.Order, error)
	GetAll(ctx context.Context, limit, offset int) ([]domain.Order, error)
	GetByCustomerID(ctx context.Context, customerID int) ([]domain.Order, error)
	Update(ctx context.Context, order *domain.Order) error
	Delete(ctx context.Context, id int) error
	GetByDriverID(ctx context.Context, driverID int) ([]domain.Order, error)
}

// ShippingRepository defines the data access operations for shipping entities.
type ShippingRepository interface {
	Create(ctx context.Context, shipping *domain.Shipping) error
	GetByID(ctx context.Context, id int) (*domain.Shipping, error)
	GetAll(ctx context.Context, limit, offset int) ([]domain.Shipping, error)
	Update(ctx context.Context, shipping *domain.Shipping) error
	Delete(ctx context.Context, id int) error
	GetByOrderID(ctx context.Context, orderID int) ([]domain.Shipping, error)
	GetByTrackingCode(ctx context.Context, trackingCode string) (*domain.Shipping, error)
	GetByDriverID(ctx context.Context, driverID int) ([]domain.Shipping, error)
}
