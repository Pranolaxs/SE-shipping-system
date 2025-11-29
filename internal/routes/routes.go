// Package routes provides HTTP route configuration and middleware setup for the SMS Backend API.
// This file defines all API endpoints, applies middleware, and organizes routes by resource type
// following RESTful conventions and API versioning best practices.
package routes

import (
	"context"
	"sms-backend/internal/domain"
	"sms-backend/internal/handler"
	"sms-backend/internal/middleware"
	"sms-backend/internal/usecase"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/gofiber/fiber/v2/middleware/logger"
)

// Handlers aggregates all HTTP handlers for dependency injection into routes.
type Handlers struct {
	Auth     *handler.AuthHandler
	Customer *handler.CustomerHandler
	Driver   *handler.DriverHandler
	Car      *handler.CarHandler
	Order    *handler.OrderHandler
	Shipping *handler.ShippingHandler
}

// SetupRoutes configures all HTTP routes and middleware for the SMS Backend API.
func SetupRoutes(app *fiber.App, handlers *Handlers, authUsecase *usecase.AuthUsecase) {
	// Middleware
	app.Use(logger.New())
	app.Use(cors.New(cors.Config{
		AllowOrigins: "*",
		AllowMethods: "GET,POST,PUT,DELETE",
		AllowHeaders: "Origin,Content-Type,Accept,Authorization",
	}))
	app.Use(func(c *fiber.Ctx) error {
		c.SetUserContext(context.Background())
		return c.Next()
	})
	// Health check endpoint
	app.Get("/health", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{"status": "ok"})
	})

	// API routes with versioning
	api := app.Group("/api/v1")

	// Public auth routes (no authentication required)
	auth := api.Group("/auth")
	auth.Post("/login", handlers.Auth.Login)
	auth.Post("/register", handlers.Auth.Register)

	// Protected routes (authentication required)
	protected := api.Group("", middleware.AuthMiddleware(authUsecase))

	// Get current authenticated user
	protected.Get("/me", handlers.Auth.GetCurrentUser)

	// User management routes (admin only)
	users := protected.Group("/users", middleware.RoleMiddleware(domain.RoleAdmin))
	users.Get("/", handlers.Auth.GetAllUsers)
	users.Get("/:id", handlers.Auth.GetUser)
	users.Put("/:id", handlers.Auth.UpdateUser)
	users.Delete("/:id", handlers.Auth.DeleteUser)

	// Customer routes (protected)
	customers := protected.Group("/customers")
	customers.Post("/", handlers.Customer.CreateCustomer)
	customers.Get("/", handlers.Customer.GetAllCustomers)
	customers.Get("/:id", handlers.Customer.GetCustomer)
	customers.Put("/:id", handlers.Customer.UpdateCustomer)
	customers.Delete("/:id", handlers.Customer.DeleteCustomer)

	// Driver routes (protected)
	drivers := protected.Group("/drivers")
	drivers.Post("/", handlers.Driver.CreateDriver)
	drivers.Get("/", handlers.Driver.GetAllDrivers)
	drivers.Get("/:id", handlers.Driver.GetDriver)
	drivers.Put("/:id", handlers.Driver.UpdateDriver)
	drivers.Delete("/:id", handlers.Driver.DeleteDriver)

	// Car routes (protected)
	cars := protected.Group("/cars")
	cars.Post("/", handlers.Car.CreateCar)
	cars.Get("/", handlers.Car.GetAllCars)
	cars.Get("/available", handlers.Car.GetAvailableCars)
	cars.Get("/:id", handlers.Car.GetCar)
	cars.Put("/:id", handlers.Car.UpdateCar)
	cars.Delete("/:id", handlers.Car.DeleteCar)
	cars.Get("/driver/:id", handlers.Car.GetCarsByDriverID)

	// Order routes (protected)
	orders := protected.Group("/orders")
	orders.Post("/", handlers.Order.CreateOrder)
	orders.Get("/", handlers.Order.GetAllOrders)
	orders.Get("/:id", handlers.Order.GetOrder)
	orders.Put("/:id", handlers.Order.UpdateOrder)
	orders.Patch("/:id/status", handlers.Order.UpdateOrderStatus)
	orders.Delete("/:id", handlers.Order.DeleteOrder)
	orders.Get("/customer/:id", handlers.Order.GetOrdersByCustomerID)
	orders.Get("/driver/:id", handlers.Order.GetOrdersByDriverID)

	// Shipping routes (protected)
	shippings := protected.Group("/shippings")
	shippings.Post("/", handlers.Shipping.CreateShipping)
	shippings.Get("/", handlers.Shipping.GetAllShippings)
	shippings.Get("/:id", handlers.Shipping.GetShipping)
	shippings.Put("/:id", handlers.Shipping.UpdateShipping)
	shippings.Delete("/:id", handlers.Shipping.DeleteShipping)
	shippings.Get("/driver/:driver_id", handlers.Shipping.GetShippingsByDriverID)
}
