package usecase

import (
	"context"
	"sms-backend/internal/domain"
	"sms-backend/internal/repository"
)

type customerUsecase struct {
	customerRepo repository.CustomerRepository
}

// NewCustomerUsecase creates a new customer usecase.
func NewCustomerUsecase(customerRepo repository.CustomerRepository) CustomerUsecase {
	return &customerUsecase{
		customerRepo: customerRepo,
	}
}

func (u *customerUsecase) CreateCustomer(ctx context.Context, customer *domain.Customer) error {
	return u.customerRepo.Create(ctx, customer)
}

func (u *customerUsecase) GetCustomerByID(ctx context.Context, id int) (*domain.Customer, error) {
	return u.customerRepo.GetByID(ctx, id)
}

func (u *customerUsecase) GetAllCustomers(ctx context.Context, limit, offset int) ([]domain.Customer, error) {
	return u.customerRepo.GetAll(ctx, limit, offset)
}

func (u *customerUsecase) UpdateCustomer(ctx context.Context, customer *domain.Customer) error {
	return u.customerRepo.Update(ctx, customer)
}

func (u *customerUsecase) DeleteCustomer(ctx context.Context, id int) error {
	return u.customerRepo.Delete(ctx, id)
}