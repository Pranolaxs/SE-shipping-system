package postgres

import (
	"context"
	"sms-backend/internal/domain"
	"sms-backend/internal/repository"
	"gorm.io/gorm"
)

type carRepository struct {
	db *gorm.DB
}

// NewCarRepository creates a new PostgreSQL-based CarRepository.
func NewCarRepository(db *gorm.DB) repository.CarRepository {
	return &carRepository{db: db}
}

func (r *carRepository) Create(ctx context.Context, car *domain.Car) error {
	return r.db.WithContext(ctx).Create(car).Error
}

func (r *carRepository) GetByID(ctx context.Context, id int) (*domain.Car, error) {
	var car domain.Car
	err := r.db.WithContext(ctx).Preload("Driver").Preload("Shippings").First(&car, "id = ?", id).Error
	if err != nil {
		return nil, err
	}
	return &car, nil
}

func (r *carRepository) GetAll(ctx context.Context, limit, offset int) ([]domain.Car, error) {
	var cars []domain.Car
	err := r.db.WithContext(ctx).Preload("Driver").Limit(limit).Offset(offset).Find(&cars).Error
	return cars, err
}

func (r *carRepository) GetByDriverID(ctx context.Context, driverID int) ([]domain.Car, error) {
	var cars []domain.Car
	err := r.db.WithContext(ctx).Preload("Driver").Where("driver_id = ?", driverID).Find(&cars).Error
	return cars, err
}

func (r *carRepository) GetAvailable(ctx context.Context) ([]domain.Car, error) {
	var cars []domain.Car
	err := r.db.WithContext(ctx).Preload("Driver").Where("driver_id IS NULL").Find(&cars).Error
	return cars, err
}

func (r *carRepository) Update(ctx context.Context, car *domain.Car) error {
	return r.db.WithContext(ctx).Save(car).Error
}

func (r *carRepository) Delete(ctx context.Context, id int) error {
	return r.db.WithContext(ctx).Delete(&domain.Car{}, "id = ?", id).Error
}