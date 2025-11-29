
package database

import (
	"context"
	"fmt"
	"log"
	"os"
	"sms-backend/internal/config"
	"sms-backend/internal/domain"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

func NewConnection(cfg *config.Config) *gorm.DB {
	var dsn string

	// Check if DATABASE_URL is provided (for cloud databases like Neon)
	if databaseURL := os.Getenv("DATABASE_URL"); databaseURL != "" {
		dsn = databaseURL
		log.Println("Using DATABASE_URL for database connection")
	} else {

		dsn = fmt.Sprintf(
			"host=%s user=%s password=%s dbname=%s port=%s sslmode=%s TimeZone=UTC",
			cfg.Database.Host,
			cfg.Database.User,
			cfg.Database.Password,
			cfg.Database.Name,
			cfg.Database.Port,
			cfg.Database.SSLMode,
		)
		log.Println("Using individual config fields for database connection")
	}

	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{
		Logger:      logger.Default.LogMode(logger.Info),
		PrepareStmt: false, // Disable prepared statements to avoid cached plan issues
	})
	if err != nil {
		log.Fatal("Failed to connect to database:", err)
	}
	db = db.Session(&gorm.Session{Context: context.Background()})
	return db
}

// AutoMigrate runs database migrations for all domain entities.
func AutoMigrate(db *gorm.DB) error {
	return db.AutoMigrate(
		&domain.User{},
		&domain.Customer{},
		&domain.Driver{},
		&domain.Car{},
		&domain.Order{},
		&domain.Shipping{},
	)
}
