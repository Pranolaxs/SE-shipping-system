package postgres

import (
	"context"
	"sms-backend/internal/domain"
	"sms-backend/internal/repository"

	"gorm.io/gorm"
)

type shippingRepository struct {
	db *gorm.DB
}

// NewshippingRepository creates a new PostgreSQL-based shippingRepository.
func NewShippingRepository(db *gorm.DB) repository.ShippingRepository {
	return &shippingRepository{db: db}
}

// Create implements repository.ShippingRepository.
func (s *shippingRepository) Create(ctx context.Context, shipping *domain.Shipping) error {
	return s.db.WithContext(ctx).Create(shipping).Error
}

// Delete implements repository.ShippingRepository.
func (s *shippingRepository) Delete(ctx context.Context, id int) error {
	return s.db.WithContext(ctx).Delete(&domain.Shipping{}, "id = ?", id).Error
}

// GetAll implements repository.ShippingRepository.
func (s *shippingRepository) GetAll(ctx context.Context, limit int, offset int) ([]domain.Shipping, error) {
	var shippings []domain.Shipping
	err := s.db.WithContext(ctx).Preload("Car").Limit(limit).Offset(offset).Find(&shippings).Error
	return shippings, err
}

// GetByID implements repository.ShippingRepository.
func (s *shippingRepository) GetByID(ctx context.Context, id int) (*domain.Shipping, error) {
	var shipping domain.Shipping
	err := s.db.WithContext(ctx).Preload("Car").First(&shipping, "id = ?", id).Error
	if err != nil {
		return nil, err
	}
	return &shipping, nil
}

// Update implements repository.ShippingRepository.
func (s *shippingRepository) Update(ctx context.Context, shipping *domain.Shipping) error {
	return s.db.WithContext(ctx).Save(shipping).Error
}

func (s *shippingRepository) GetByOrderID(ctx context.Context, orderID int) ([]domain.Shipping, error) {
	var shippings []domain.Shipping
	err := s.db.WithContext(ctx).Preload("Car").Where("order_id = ?", orderID).Find(&shippings).Error
	return shippings, err
}

func (s *shippingRepository) GetByTrackingCode(ctx context.Context, trackingCode string) (*domain.Shipping, error) {
	var shipping domain.Shipping
	err := s.db.WithContext(ctx).Preload("Car").First(&shipping, "tracking_code = ?", trackingCode).Error
	if err != nil {
		return nil, err
	}
	return &shipping, nil
}

func (s *shippingRepository) GetByDriverID(ctx context.Context, driverID int) ([]domain.Shipping, error) {
	var shippings []domain.Shipping
	// Join with cars table to filter by driver_id
	err := s.db.WithContext(ctx).
		Preload("Car").
		Preload("Car.Driver").
		Preload("Orders").
		Preload("Orders.Customer").
		Joins("JOIN cars ON cars.id = shippings.car_id").
		Where("cars.driver_id = ?", driverID).
		Find(&shippings).Error
	return shippings, err
}
