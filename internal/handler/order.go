package handler

import (
	"sms-backend/internal/domain"
	"sms-backend/internal/usecase"
	"strconv"

	"github.com/gofiber/fiber/v2"
)

// OrderHandler handles HTTP requests for order-related operations.
type OrderHandler struct {
	orderUsecase usecase.OrderUsecase
}

func NewOrderHandler(orderUsecase usecase.OrderUsecase) *OrderHandler {
	return &OrderHandler{
		orderUsecase: orderUsecase,
	}
}

// CreateOrder handles POST /Order requests to create a new Order.
func (h *OrderHandler) CreateOrder(c *fiber.Ctx) error {
	var order domain.Order
	if err := c.BodyParser(&order); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": ErrInvalidRequestBody})
	}

	if err := h.orderUsecase.CreateOrder(c.UserContext(), &order); err != nil {
		// Log the actual error for debugging
		c.Context().Logger().Printf("CreateOrder failed: %v", err)
		return c.Status(500).JSON(fiber.Map{"error": err.Error()})
	}

	return c.Status(201).JSON(order)
}

// GetOrderHandler handles GET /Order/:id requests to retrieve a specific Order.
func (h *OrderHandler) GetOrder(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.Atoi(idParam)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"error": ErrInvalidOrderID})
	}

	order, err := h.orderUsecase.GetOrderByID(c.UserContext(), id)
	if err != nil {
		return c.Status(404).JSON(fiber.Map{"error": "Order not found"})
	}

	return c.JSON(order)
}

// GetAllOrder handles GET /Order requests to retrieve a paginated list of Orders.
// For drivers, automatically filters to show only orders for their assigned cars
func (h *OrderHandler) GetAllOrders(c *fiber.Ctx) error {
	limitStr := c.Query("limit", "500")
	offsetStr := c.Query("offset", "0")

	limit, _ := strconv.Atoi(limitStr)
	offset, _ := strconv.Atoi(offsetStr)

	orders, err := h.orderUsecase.GetAllOrders(c.UserContext(), limit, offset)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(orders)
}

func (h *OrderHandler) GetOrdersByCustomerID(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.Atoi(idParam)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"error": ErrInvalidCustomerID})
	}
	ordersByID, err := h.orderUsecase.GetOrdersByCustomerID(c.UserContext(), id)
	if err != nil {
		return c.Status(404).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(ordersByID)

}

// GetOrdersByDriverID handles GET /orders/driver/:id requests to retrieve orders for a specific driver
func (h *OrderHandler) GetOrdersByDriverID(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.Atoi(idParam)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"error": ErrInvalidDriverID})
	}

	orders, err := h.orderUsecase.GetOrdersByDriverID(c.UserContext(), id)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(orders)
}

// UpdateOrder handles PUT /Order/:id requests to update an existing Order.
func (h *OrderHandler) UpdateOrder(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.Atoi(idParam)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"error": ErrInvalidOrderID})
	}

	var order domain.Order
	if err := c.BodyParser(&order); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": ErrInvalidRequestBody})
	}

	order.ID = uint(id)
	if err := h.orderUsecase.UpdateOrder(c.UserContext(), &order); err != nil {
		return c.Status(500).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(order)
}

// UpdateOrderStatus handles PATCH /Order/:id/status to update only the status of an order
func (h *OrderHandler) UpdateOrderStatus(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.Atoi(idParam)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"error": ErrInvalidOrderID})
	}

	var req struct {
		Status string `json:"status"`
	}
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": ErrInvalidRequestBody})
	}

	if err := h.orderUsecase.UpdateOrderStatus(c.UserContext(), id, req.Status); err != nil {
		return c.Status(500).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(fiber.Map{"message": "Order status updated successfully", "status": req.Status})
}

// DeleteOrder handles DELETE /Order/:id requests to remove a Order.
func (h *OrderHandler) DeleteOrder(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.Atoi(idParam)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"error": ErrInvalidOrderID})
	}

	if err := h.orderUsecase.DeleteOrder(c.UserContext(), id); err != nil {
		return c.Status(500).JSON(fiber.Map{"error": err.Error()})
	}

	return c.Status(204).Send(nil)
}
