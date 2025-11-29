// Package handler provides HTTP request handlers for the SMS Backend API.
// This file contains the ShippingHandler which processes HTTP requests related to
// Shipping management, including CRUD operations and request/response validation.
package handler

import (
	"sms-backend/internal/domain"
	"sms-backend/internal/usecase"
	"strconv"

	"github.com/gofiber/fiber/v2"
)

// ShippingHandler handles HTTP requests for Shipping-related operations.
type ShippingHandler struct {
	shippingUsecase usecase.ShippingUsecase
}

// NewShippingHandler creates a new instance of ShippingHandler.
func NewShippingHandler(shippingUsecase usecase.ShippingUsecase) *ShippingHandler {
	return &ShippingHandler{
		shippingUsecase: shippingUsecase,
	}
}

// CreateShipping handles POST /Shippings requests to create a new Shipping.
func (h *ShippingHandler) CreateShipping(c *fiber.Ctx) error {
	var req struct {
		domain.Shipping
		OrderIDs []int `json:"order_ids"`
	}

	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": ErrInvalidRequestBody})
	}

	// If order_ids are provided, use CreateShippingWithOrders
	if len(req.OrderIDs) > 0 {
		if err := h.shippingUsecase.CreateShippingWithOrders(c.UserContext(), &req.Shipping, req.OrderIDs); err != nil {
			return c.Status(500).JSON(fiber.Map{"error": err.Error()})
		}
	} else {
		// Otherwise use the regular CreateShipping
		if err := h.shippingUsecase.CreateShipping(c.UserContext(), &req.Shipping); err != nil {
			return c.Status(500).JSON(fiber.Map{"error": err.Error()})
		}
	}

	return c.Status(201).JSON(req.Shipping)
}

// GetShipping handles GET /Shippings/:id requests to retrieve a specific Shipping.
func (h *ShippingHandler) GetShipping(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.Atoi(idParam)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid shipping ID"})
	}

	shipping, err := h.shippingUsecase.GetShippingByID(c.UserContext(), id)
	if err != nil {
		return c.Status(404).JSON(fiber.Map{"error": "Shipping not found"})
	}

	return c.JSON(shipping)
}

// GetAllShippings handles GET /Shippings requests to retrieve a paginated list of Shippings.
func (h *ShippingHandler) GetAllShippings(c *fiber.Ctx) error {
	limitStr := c.Query("limit", "100")
	offsetStr := c.Query("offset", "0")

	limit, _ := strconv.Atoi(limitStr)
	offset, _ := strconv.Atoi(offsetStr)

	shippings, err := h.shippingUsecase.GetAllShippings(c.UserContext(), limit, offset)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(shippings)
}

// UpdateShipping handles PUT /Shippings/:id requests to update an existing Shipping.
func (h *ShippingHandler) UpdateShipping(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.Atoi(idParam)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid shipping ID"})
	}

	var shipping domain.Shipping
	if err := c.BodyParser(&shipping); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": ErrInvalidRequestBody})
	}

	shipping.ID = uint(id)
	if err := h.shippingUsecase.UpdateShipping(c.UserContext(), &shipping); err != nil {
		return c.Status(500).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(shipping)
}

// DeleteShipping handles DELETE /Shippings/:id requests to remove a Shipping.
func (h *ShippingHandler) DeleteShipping(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.Atoi(idParam)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid shipping ID"})
	}

	if err := h.shippingUsecase.DeleteShipping(c.UserContext(), id); err != nil {
		return c.Status(500).JSON(fiber.Map{"error": err.Error()})
	}

	return c.Status(204).Send(nil)
}

func (h *ShippingHandler) GetShippingsByOrderID(c *fiber.Ctx) error {
	orderIDParam := c.Params("order_id")
	orderID, err := strconv.Atoi(orderIDParam)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"error": ErrInvalidOrderID})
	}

	shippings, err := h.shippingUsecase.GetShippingsByOrderID(c.UserContext(), orderID)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(shippings)
}

func (h *ShippingHandler) GetShippingStatusByTrackingCode(c *fiber.Ctx) error {
	trackingCode := c.Params("tracking_code")

	status, err := h.shippingUsecase.GetShippingStatusByTrackingCode(c.UserContext(), trackingCode)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(status)
}

// GetShippingsByDriverID handles GET /shippings/driver/:driver_id requests to retrieve shippings for a specific driver
func (h *ShippingHandler) GetShippingsByDriverID(c *fiber.Ctx) error {
	driverIDParam := c.Params("driver_id")
	driverID, err := strconv.Atoi(driverIDParam)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"error": ErrInvalidDriverID})
	}

	shippings, err := h.shippingUsecase.GetShippingsByDriverID(c.UserContext(), driverID)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(shippings)
}
