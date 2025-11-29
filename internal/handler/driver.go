package handler

import (
	"sms-backend/internal/domain"
	"sms-backend/internal/usecase"
	"strconv"

	"github.com/gofiber/fiber/v2"
)

type DriverHandler struct {
	driverUsecase usecase.DriverUsecase
}

func NewDriverHandler(driverUsecase usecase.DriverUsecase) *DriverHandler {
	return &DriverHandler{
		driverUsecase: driverUsecase,
	}
}

func (h *DriverHandler) CreateDriver(c *fiber.Ctx) error {
	var driver domain.Driver
	if err := c.BodyParser(&driver); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": ErrInvalidRequestBody})
	}

	if err := h.driverUsecase.CreateDriver(c.UserContext(), &driver); err != nil {
		return c.Status(500).JSON(fiber.Map{"error": err.Error()})
	}

	return c.Status(201).JSON(driver)
}

func (h *DriverHandler) GetDriver(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.Atoi(idParam)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"error": ErrInvalidDriverID})
	}

	driver, err := h.driverUsecase.GetDriverByID(c.UserContext(), id)
	if err != nil {
		return c.Status(404).JSON(fiber.Map{"error": "Driver not found"})
	}

	return c.JSON(driver)
}

func (h *DriverHandler) GetAllDrivers(c *fiber.Ctx) error {
	limitStr := c.Query("limit", "100")
	offsetStr := c.Query("offset", "0")

	limit, _ := strconv.Atoi(limitStr)
	offset, _ := strconv.Atoi(offsetStr)

	drivers, err := h.driverUsecase.GetAllDrivers(c.UserContext(), limit, offset)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(drivers)
}

func (h *DriverHandler) UpdateDriver(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.Atoi(idParam)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"error": ErrInvalidDriverID})
	}

	var driver domain.Driver
	if err := c.BodyParser(&driver); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": ErrInvalidRequestBody})
	}

	driver.ID = uint(id)
	if err := h.driverUsecase.UpdateDriver(c.UserContext(), &driver); err != nil {
		return c.Status(500).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(driver)
}

func (h *DriverHandler) DeleteDriver(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.Atoi(idParam)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"error": ErrInvalidDriverID})
	}

	if err := h.driverUsecase.DeleteDriver(c.UserContext(), id); err != nil {
		return c.Status(500).JSON(fiber.Map{"error": err.Error()})
	}

	return c.Status(204).Send(nil)
}
