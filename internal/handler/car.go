package handler

import (
	"sms-backend/internal/domain"
	"sms-backend/internal/usecase"
	"strconv"

	"github.com/gofiber/fiber/v2"
)

type CarHandler struct {
	carUsecase usecase.CarUsecase
}

func NewCarHandler(carUsecase usecase.CarUsecase) *CarHandler {
	return &CarHandler{
		carUsecase: carUsecase,
	}
}

// CreateCar handles POST /Car requests to create a new Car.
func (h *CarHandler) CreateCar(c *fiber.Ctx) error {

	var car domain.Car
	if err := c.BodyParser(&car); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": ErrInvalidRequestBody})
	}

	if err := h.carUsecase.CreateCar(c.UserContext(), &car); err != nil {
		return c.Status(500).JSON(fiber.Map{"error": err.Error()})
	}

	return c.Status(201).JSON(car)
}

// GetCarHandler handles GET /Car/:id requests to retrieve a specific Car.
func (h *CarHandler) GetCar(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.Atoi(idParam)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid car ID"})
	}

	car, err := h.carUsecase.GetCarByID(c.UserContext(), id)
	if err != nil {
		return c.Status(404).JSON(fiber.Map{"error": "Car not found"})
	}

	return c.JSON(car)
}

// GetAllCar handles GET /Car requests to retrieve a paginated list of Cars.
func (h *CarHandler) GetAllCars(c *fiber.Ctx) error {
	limitStr := c.Query("limit", "100")
	offsetStr := c.Query("offset", "0")

	limit, _ := strconv.Atoi(limitStr)
	offset, _ := strconv.Atoi(offsetStr)

	cars, err := h.carUsecase.GetAllCars(c.UserContext(), limit, offset)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(cars)
}

func (h *CarHandler) GetCarsByDriverID(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.Atoi(idParam)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"error": ErrInvalidDriverID})
	}
	carsByID, err := h.carUsecase.GetCarsByDriverID(c.UserContext(), id)
	if err != nil {
		return c.Status(404).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(carsByID)

}

func (h *CarHandler) GetAvailableCars(c *fiber.Ctx) error {
	cars, err := h.carUsecase.GetAvailableCars(c.UserContext())
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(cars)
}

// UpdateCar handles PUT /Car/:id requests to update an existing Car.
func (h *CarHandler) UpdateCar(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.Atoi(idParam)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid Car ID"})
	}

	var car domain.Car
	if err := c.BodyParser(&car); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": ErrInvalidRequestBody})
	}

	car.ID = uint(id)
	if err := h.carUsecase.UpdateCar(c.UserContext(), &car); err != nil {
		return c.Status(500).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(car)
}

// DeleteCar handles DELETE /Car/:id requests to remove a Car.
func (h *CarHandler) DeleteCar(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.Atoi(idParam)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid Car ID"})
	}

	if err := h.carUsecase.DeleteCar(c.UserContext(), id); err != nil {
		return c.Status(500).JSON(fiber.Map{"error": err.Error()})
	}

	return c.Status(204).Send(nil)
}
