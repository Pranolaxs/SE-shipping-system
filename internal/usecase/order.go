package usecase

import (
	"context"
	"sms-backend/internal/domain"
	"sms-backend/internal/repository"
)

type orderUsecase struct {
	orderRepo repository.OrderRepository
}

func NewOrderUsecase(orderRepo repository.OrderRepository) OrderUsecase {
	return &orderUsecase{
		orderRepo: orderRepo,
	}
}

// CreateOrder implements OrderUsecase.
func (u *orderUsecase) CreateOrder(ctx context.Context, order *domain.Order) error {
	return u.orderRepo.Create(ctx, order)
}

// DeleteOrder implements OrderUsecase.
func (u *orderUsecase) DeleteOrder(ctx context.Context, id int) error {
	return u.orderRepo.Delete(ctx, id)
}

// GetAllOrders implements OrderUsecase.
func (u *orderUsecase) GetAllOrders(ctx context.Context, limit int, offset int) ([]domain.Order, error) {
	return u.orderRepo.GetAll(ctx, limit, offset)
}

// GetOrderByID implements OrderUsecase.
func (u *orderUsecase) GetOrderByID(ctx context.Context, id int) (*domain.Order, error) {
	return u.orderRepo.GetByID(ctx, id)
}

// GetOrdersByCustomerID implements OrderUsecase.
func (u *orderUsecase) GetOrdersByCustomerID(ctx context.Context, customerID int) ([]domain.Order, error) {
	return u.orderRepo.GetByCustomerID(ctx, customerID)
}

// UpdateOrder implements OrderUsecase.
func (u *orderUsecase) UpdateOrder(ctx context.Context, order *domain.Order) error {
	return u.orderRepo.Update(ctx, order)
}

// UpdateOrderStatus updates only the status of an order
func (u *orderUsecase) UpdateOrderStatus(ctx context.Context, orderID int, status string) error {
	order, err := u.orderRepo.GetByID(ctx, orderID)
	if err != nil {
		return err
	}
	order.Status = status
	return u.orderRepo.Update(ctx, order)
}

func (u *orderUsecase) GetOrdersByDriverID(ctx context.Context, driverID int) ([]domain.Order, error) {
	return u.orderRepo.GetByDriverID(ctx, driverID)
}
