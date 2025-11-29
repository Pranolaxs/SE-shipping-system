package generator

import (
	"log"
	"sms-backend/internal/domain"

	"gorm.io/gorm"
)

// DataGenerator wraps the database connection for seeding operations
type DataGenerator struct {
	db *gorm.DB
}

// NewDataGenerator creates a new DataGenerator instance
func NewDataGenerator(db *gorm.DB) *DataGenerator {
	return &DataGenerator{db: db}
}

// SeedAll orchestrates the complete database seeding process
func (g *DataGenerator) SeedAll() error {
	log.Println("Starting database seeding...")

	// log.Println("Generating test users...")
	// if err := UserGenerator(g.db); err != nil {
	// 	log.Printf("Failed to generate users: %v", err)
	// 	return err
	// }


	// Generate Customers first (required for orders)
	log.Println("Generating customers...")
	CustomerGenerator(g.db, 20)

	// Generate Drivers (required for cars)
	log.Println("Generating drivers...")
	DriverGenerator(g.db, 6)

	// Generate Cars (requires drivers)
	log.Println("Generating cars...")
	CarGenerator(g.db, 6)

	// Generate Shippings (requires cars)
	log.Println("Generating shippings...")
	ShippingGenerator(g.db, 15)

	// Generate Orders (requires customers, shippings)
	log.Println("Generating orders...")
	OrderGenerator(g.db, 30)

	log.Println("Database seeding completed successfully!")
	return nil
}

// ClearAll removes all data from the database tables
func (g *DataGenerator) ClearAll() error {
	log.Println("Clearing database...")

	// Delete in reverse order of dependencies
	tables := []interface{}{
		&domain.Order{},
		&domain.Shipping{},
		&domain.Car{},
		&domain.Driver{},
		&domain.Customer{},
	}

	for _, table := range tables {
		if err := g.db.Session(&gorm.Session{AllowGlobalUpdate: true}).Unscoped().Delete(table).Error; err != nil {
			log.Printf("Failed to clear table: %v", err)
			return err
		}
	}

	log.Println("Database cleared successfully!")
	return nil
}
