package postgres

import (
	"context"
	"sms-backend/internal/domain"
	"sms-backend/internal/repository"

	"gorm.io/gorm"
)

type orderRepository struct {
	db *gorm.DB
}

func NewOrderRepository(db *gorm.DB) repository.OrderRepository {
	return &orderRepository{db: db}
}

// Create implements repository.OrderRepository.
func (r *orderRepository) Create(ctx context.Context, order *domain.Order) error {
	return r.db.WithContext(ctx).Create(order).Error
}

// Delete implements repository.OrderRepository.
func (r *orderRepository) Delete(ctx context.Context, id int) error {
	return r.db.WithContext(ctx).Delete(&domain.Order{}, "id = ?", id).Error
}

// GetAll implements repository.OrderRepository.
func (r *orderRepository) GetAll(ctx context.Context, limit int, offset int) ([]domain.Order, error) {
	var orders []domain.Order
	err := r.db.WithContext(ctx).Preload("Customer").Limit(limit).Offset(offset).Find(&orders).Error
	return orders, err
}

// GetByCustomerID implements repository.OrderRepository.
func (r *orderRepository) GetByCustomerID(ctx context.Context, customerID int) ([]domain.Order, error) {
	var orders []domain.Order
	err := r.db.WithContext(ctx).Preload("Customer").Where("customer_id = ?", customerID).Find(&orders).Error

	return orders, err
}

// GetByID implements repository.OrderRepository.
func (r *orderRepository) GetByID(ctx context.Context, id int) (*domain.Order, error) {
	var order domain.Order
	err := r.db.WithContext(ctx).Preload("Customer").First(&order, "id = ?", id).Error
	if err != nil {
		return nil, err
	}
	return &order, nil
}

// Update implements repository.OrderRepository.
func (r *orderRepository) Update(ctx context.Context, order *domain.Order) error {
	return r.db.WithContext(ctx).Save(order).Error
}

func (r *orderRepository) GetByDriverID(ctx context.Context, driverID int) ([]domain.Order, error) {
	var orders []domain.Order
	err := r.db.WithContext(ctx).
		Preload("Customer").
		Preload("Shipping.Car.Driver").
		Where("shipping_id IN (?)",
			r.db.Table("shipping").
				Select("shipping.id").
				Joins("JOIN car ON car.id = shipping.car_id").
				Where("car.driver_id = ?", driverID),
		).
		Find(&orders).Error
	return orders, err
}
