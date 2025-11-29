package main

import (
	"fmt"
	"log"
	"os"
	"sms-backend/internal/config"
	"sms-backend/internal/database"
	"sms-backend/internal/generator"
	"sms-backend/internal/handler"
	"sms-backend/internal/repository/postgres"
	"sms-backend/internal/routes"
	"sms-backend/internal/usecase"

	"github.com/gofiber/fiber/v2"
)

func main() {
	// Load configuration
	cfg := config.Load()

	db := database.NewConnection(cfg)

	if err := database.AutoMigrate(db); err != nil {
		log.Fatal("Failed to migrate database:", err)
	}

	// Handle seed command
	if len(os.Args) > 1 && os.Args[1] == "seed" {
		gen := generator.NewDataGenerator(db)

		// Optional: clear database before seeding
		if len(os.Args) > 2 && os.Args[2] == "--clear" {
			if err := gen.ClearAll(); err != nil {
				log.Fatal("Failed to clear database:", err)
			}
		}

		// Seed database
		if err := gen.SeedAll(); err != nil {
			log.Fatal("Failed to seed database:", err)
		}
		log.Println("Seeding completed. Exiting...")
		os.Exit(0)
	}

	// Initialize repositories
	userRepo := postgres.NewUserRepository(db)
	customerRepo := postgres.NewCustomerRepository(db)
	driverRepo := postgres.NewDriverRepository(db)
	carRepo := postgres.NewCarRepository(db)
	orderRepo := postgres.NewOrderRepository(db)
	shippingRepo := postgres.NewShippingRepository(db)

	// Initialize usecases
	authUsecase := usecase.NewAuthUsecase(userRepo, cfg.JWT.Secret)
	customerUsecase := usecase.NewCustomerUsecase(customerRepo)
	driverUsecase := usecase.NewDriverUsecase(driverRepo)
	carUsecase := usecase.NewCarUsecase(carRepo)
	orderUsecase := usecase.NewOrderUsecase(orderRepo)
	shippingUsecase := usecase.NewShippingUsecase(shippingRepo, orderRepo)

	// Initialize handlers
	authHandler := handler.NewAuthHandler(authUsecase)
	customerHandler := handler.NewCustomerHandler(customerUsecase)
	driverHandler := handler.NewDriverHandler(driverUsecase)
	carHandler := handler.NewCarHandler(carUsecase)
	orderHandler := handler.NewOrderHandler(orderUsecase)
	shippingHandler := handler.NewShippingHandler(shippingUsecase)

	// Initialize Fiber app
	app := fiber.New(fiber.Config{
		AppName: "SMS Backend API v1.0",
	})

	// Setup routes
	handlers := &routes.Handlers{
		Auth:     authHandler,
		Customer: customerHandler,
		Driver:   driverHandler,
		Car:      carHandler,
		Order:    orderHandler,
		Shipping: shippingHandler,
	}
	routes.SetupRoutes(app, handlers, authUsecase)

	// Start server
	serverAddr := fmt.Sprintf("%s:%s", cfg.Server.Host, cfg.Server.Port)
	log.Printf("Server starting on %s", serverAddr)
	log.Fatal(app.Listen(serverAddr))
}
