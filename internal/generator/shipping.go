package generator

import (
	"fmt"
	"log"
	"math/rand"
	"reflect"
	"sms-backend/internal/domain"
	"time"

	"github.com/go-faker/faker/v4"
	"gorm.io/gorm"
)

func ShippingGenerator(db *gorm.DB, n int) {
	// Use a fresh session to avoid cached plan issues
	var cars []domain.Car
	if err := db.Session(&gorm.Session{PrepareStmt: false}).Find(&cars).Error; err != nil {
		log.Fatal("Failed to fetch cars:", err)
	}

	for i := 0; i < n; i++ {

		_ = faker.AddProvider("delivery_date", func(v reflect.Value) (interface{}, error) {
			start := time.Date(2024, 1, 1, 0, 0, 0, 0, time.UTC)
			end := time.Date(2024, 12, 31, 23, 59, 59, 0, time.UTC)
			delta := end.Unix() - start.Unix()
			sec := rand.Int63n(delta) + start.Unix()
			return time.Unix(sec, 0), nil
		})

		var shipping domain.Shipping
		err := faker.FakeData(&shipping)
		if err != nil {
			log.Fatal("Faker error:", err)
			continue
		}
		car := cars[rand.Intn(len(cars))]
		shipping.CarID = car.ID

		if err := db.Create(&shipping).Error; err != nil {
			log.Fatal("Insert failed:", err)
			continue
		}

		fmt.Printf("Inserted shipping: %+v\n", shipping)
	}
}
