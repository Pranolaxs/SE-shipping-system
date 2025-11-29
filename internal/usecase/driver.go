package usecase

import (
	"context"
	"sms-backend/internal/domain"
	"sms-backend/internal/repository"
)

type driverUsecase struct {
	driverRepo repository.DriverRepository
}

// NewDriverUsecase creates a new driver usecase.
func NewDriverUsecase(driverRepo repository.DriverRepository) DriverUsecase {
	return &driverUsecase{
		driverRepo: driverRepo,
	}
}

func (u *driverUsecase) CreateDriver(ctx context.Context, driver *domain.Driver) error {
	return u.driverRepo.Create(ctx, driver)
}

func (u *driverUsecase) GetDriverByID(ctx context.Context, id int) (*domain.Driver, error) {
	return u.driverRepo.GetByID(ctx, id)
}

func (u *driverUsecase) GetAllDrivers(ctx context.Context, limit, offset int) ([]domain.Driver, error) {
	return u.driverRepo.GetAll(ctx, limit, offset)
}

func (u *driverUsecase) UpdateDriver(ctx context.Context, driver *domain.Driver) error {
	return u.driverRepo.Update(ctx, driver)
}

func (u *driverUsecase) DeleteDriver(ctx context.Context, id int) error {
	return u.driverRepo.Delete(ctx, id)
}