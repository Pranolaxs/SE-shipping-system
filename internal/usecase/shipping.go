package usecase

import (
	"context"
	"fmt"
	"sms-backend/internal/domain"
	"sms-backend/internal/repository"
)

type shippingUsecase struct {
	shippingRepo repository.ShippingRepository
	orderRepo    repository.OrderRepository
}

// NewshippingUsecase creates a new shipping usecase.
func NewShippingUsecase(shippingRepo repository.ShippingRepository, orderRepo repository.OrderRepository) ShippingUsecase {
	return &shippingUsecase{
		shippingRepo: shippingRepo,
		orderRepo:    orderRepo,
	}
}

// CreateShipping implements ShippingUsecase.
func (u *shippingUsecase) CreateShipping(ctx context.Context, shipping *domain.Shipping) error {
	return u.shippingRepo.Create(ctx, shipping)
}

func (u *shippingUsecase) CreateShippingWithOrders(ctx context.Context, shipping *domain.Shipping, orderIDs []int) error {
	// Create the shipping first
	if err := u.shippingRepo.Create(ctx, shipping); err != nil {
		return fmt.Errorf("failed to create shipping: %w", err)
	}

	for _, orderID := range orderIDs {
		order, err := u.orderRepo.GetByID(ctx, orderID)
		if err != nil {
			return fmt.Errorf("failed to get order %d: %w", orderID, err)
		}

		order.ShippingID = shipping.ID
		order.Status = "shipping" // Update status to shipping
		if err := u.orderRepo.Update(ctx, order); err != nil {
			return fmt.Errorf("failed to update order %d: %w", orderID, err)
		}
	}

	return nil
}

// DeleteShipping implements ShippingUsecase.
func (u *shippingUsecase) DeleteShipping(ctx context.Context, id int) error {
	return u.shippingRepo.Delete(ctx, id)
}

// GetAllShippings implements ShippingUsecase.
func (u *shippingUsecase) GetAllShippings(ctx context.Context, limit int, offset int) ([]domain.Shipping, error) {
	return u.shippingRepo.GetAll(ctx, limit, offset)
}

// GetShippingByID implements ShippingUsecase.
func (u *shippingUsecase) GetShippingByID(ctx context.Context, id int) (*domain.Shipping, error) {
	return u.shippingRepo.GetByID(ctx, id)
}

// UpdateShipping implements ShippingUsecase.
func (u *shippingUsecase) UpdateShipping(ctx context.Context, shipping *domain.Shipping) error {
	return u.shippingRepo.Update(ctx, shipping)
}

func (u *shippingUsecase) GetShippingsByOrderID(ctx context.Context, orderID int) ([]domain.Shipping, error) {
	return u.shippingRepo.GetByOrderID(ctx, orderID)
}

func (u *shippingUsecase) GetShippingStatusByTrackingCode(ctx context.Context, trackingCode string) (string, error) {
	shipping, err := u.shippingRepo.GetByTrackingCode(ctx, trackingCode)
	if err != nil {
		return "", err
	}
	return shipping.Status, nil
}

func (u *shippingUsecase) GetShippingsByDriverID(ctx context.Context, driverID int) ([]domain.Shipping, error) {
	return u.shippingRepo.GetByDriverID(ctx, driverID)
}
