package usecase

import (
	"context"
	"sms-backend/internal/domain"
	"sms-backend/internal/repository"
)

type carUsecase struct {
	carRepo repository.CarRepository
}

func NewCarUsecase(carRepo repository.CarRepository) CarUsecase {
	return &carUsecase{
		carRepo: carRepo,
	}
}

func (u *carUsecase) CreateCar(ctx context.Context, car *domain.Car) error {
	return u.carRepo.Create(ctx, car)
}

func (u *carUsecase) GetCarByID(ctx context.Context, id int) (*domain.Car, error) {
	return u.carRepo.GetByID(ctx, id)
}

func (u *carUsecase) GetAllCars(ctx context.Context, limit, offset int) ([]domain.Car, error) {
	return u.carRepo.GetAll(ctx, limit, offset)
}
func (u *carUsecase) GetCarsByDriverID(ctx context.Context, driverID int) ([]domain.Car, error){
	return u.carRepo.GetByDriverID(ctx, driverID)
}

func (u *carUsecase) GetAvailableCars(ctx context.Context) ([]domain.Car, error){
	return u.carRepo.GetAvailable(ctx)
}
func (u *carUsecase) UpdateCar(ctx context.Context, car *domain.Car) error {
	return u.carRepo.Update(ctx, car)
}

func (u *carUsecase) DeleteCar(ctx context.Context, id int) error {
	return u.carRepo.Delete(ctx, id)
}