package postgres

import (
	"context"
	"sms-backend/internal/domain"
	"sms-backend/internal/repository"
	"gorm.io/gorm"
)

type driverRepository struct {
	db *gorm.DB
}

// NewDriverRepository creates a new PostgreSQL-based DriverRepository.
func NewDriverRepository(db *gorm.DB) repository.DriverRepository {
	return &driverRepository{db: db}
}

func (r *driverRepository) Create(ctx context.Context, driver *domain.Driver) error {
	return r.db.WithContext(ctx).Create(driver).Error
}

func (r *driverRepository) GetByID(ctx context.Context, id int) (*domain.Driver, error) {
	var driver domain.Driver
	err := r.db.WithContext(ctx).Preload("Cars").First(&driver, "id = ?", id).Error
	if err != nil {
		return nil, err
	}
	return &driver, nil
}

func (r *driverRepository) GetAll(ctx context.Context, limit, offset int) ([]domain.Driver, error) {
	var drivers []domain.Driver
	err := r.db.WithContext(ctx).Preload("Cars").Limit(limit).Offset(offset).Find(&drivers).Error
	return drivers, err
}

func (r *driverRepository) Update(ctx context.Context, driver *domain.Driver) error {
	return r.db.WithContext(ctx).Save(driver).Error
}

func (r *driverRepository) Delete(ctx context.Context, id int) error {
	return r.db.WithContext(ctx).Delete(&domain.Driver{}, "id = ?", id).Error
}