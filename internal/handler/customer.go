// Package handler provides HTTP request handlers for the SMS Backend API.
// This file contains the CustomerHandler which processes HTTP requests related to
// customer management, including CRUD operations and request/response validation.
package handler

import (
	"sms-backend/internal/domain"
	"sms-backend/internal/usecase"
	"strconv"

	"github.com/gofiber/fiber/v2"
)

// CustomerHandler handles HTTP requests for customer-related operations.
type CustomerHandler struct {
	customerUsecase usecase.CustomerUsecase
}

// NewCustomerHandler creates a new instance of CustomerHandler.
func NewCustomerHandler(customerUsecase usecase.CustomerUsecase) *CustomerHandler {
	return &CustomerHandler{
		customerUsecase: customerUsecase,
	}
}

// CreateCustomer handles POST /customers requests to create a new customer.
func (h *CustomerHandler) CreateCustomer(c *fiber.Ctx) error {
	var customer domain.Customer
	if err := c.BodyParser(&customer); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": ErrInvalidRequestBody})
	}

	if err := h.customerUsecase.CreateCustomer(c.UserContext(), &customer); err != nil {
		return c.Status(500).JSON(fiber.Map{"error": err.Error()})
	}

	return c.Status(201).JSON(customer)
}

// GetCustomer handles GET /customers/:id requests to retrieve a specific customer.
func (h *CustomerHandler) GetCustomer(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.Atoi(idParam)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"error": ErrInvalidCustomerID})
	}

	customer, err := h.customerUsecase.GetCustomerByID(c.UserContext(), id)
	if err != nil {
		return c.Status(404).JSON(fiber.Map{"error": "Customer not found"})
	}

	return c.JSON(customer)
}

// GetAllCustomers handles GET /customers requests to retrieve a paginated list of customers.
func (h *CustomerHandler) GetAllCustomers(c *fiber.Ctx) error {
	limitStr := c.Query("limit", "100")
	offsetStr := c.Query("offset", "0")

	limit, _ := strconv.Atoi(limitStr)
	offset, _ := strconv.Atoi(offsetStr)

	customers, err := h.customerUsecase.GetAllCustomers(c.UserContext(), limit, offset)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(customers)
}

// UpdateCustomer handles PUT /customers/:id requests to update an existing customer.
func (h *CustomerHandler) UpdateCustomer(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.Atoi(idParam)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"error": ErrInvalidCustomerID})
	}

	var customer domain.Customer
	if err := c.BodyParser(&customer); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": ErrInvalidRequestBody})
	}

	customer.ID = uint(id)
	if err := h.customerUsecase.UpdateCustomer(c.UserContext(), &customer); err != nil {
		return c.Status(500).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(customer)
}

// DeleteCustomer handles DELETE /customers/:id requests to remove a customer.
func (h *CustomerHandler) DeleteCustomer(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.Atoi(idParam)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"error": ErrInvalidCustomerID})
	}

	if err := h.customerUsecase.DeleteCustomer(c.UserContext(), id); err != nil {
		return c.Status(500).JSON(fiber.Map{"error": err.Error()})
	}

	return c.Status(204).Send(nil)
}
