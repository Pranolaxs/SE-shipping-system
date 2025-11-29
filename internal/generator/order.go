package generator

import (
	"gorm.io/gorm"
	"sms-backend/internal/domain"
	"fmt"
	"log"
	"math/rand"
	"github.com/go-faker/faker/v4"
)

func OrderGenerator(db *gorm.DB, n int) {
	var customers []domain.Customer
	var shippings []domain.Shipping

	if err := db.Find(&customers).Error; err != nil {
		log.Fatal("Failed to fetch customers:", err)
	}
	
	if err := db.Find(&shippings).Error; err != nil {
		log.Fatal("Failed to fetch shippings:", err)
	}

	for i := 0; i < n; i++ {
		var order domain.Order
		err := faker.FakeData(&order)
		if err != nil {
			log.Fatal("Faker error:", err)
			continue
		}
		shipping := shippings[rand.Intn(len(shippings))]
		order.ShippingID = shipping.ID

		customer := customers[rand.Intn(len(customers))]
		order.CustomerID = customer.ID

		if err := db.Create(&order).Error; err != nil {
			log.Fatal("Insert failed:", err)
			continue
		}

		fmt.Printf("Inserted order: %+v\n", order)
	}
}