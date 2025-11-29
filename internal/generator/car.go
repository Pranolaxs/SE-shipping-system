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

func randomLetter() rune {
	return rune('A' + rand.Intn(26))
}

func CarGenerator(db *gorm.DB, n int) {

	var drivers []domain.Driver
	if err := db.Find(&drivers).Error; err != nil {
    	log.Fatal("Failed to fetch drivers:", err)
	}

	for i := 0; i < n; i++ {

		_ = faker.AddProvider("license_plate", func(v reflect.Value) (interface{}, error) {
		return fmt.Sprintf("%c%c%c-%d%d%d%d",
		randomLetter(),
		randomLetter(),
		randomLetter(),
		rand.Intn(10),
		rand.Intn(10),
		rand.Intn(10),
		rand.Intn(10),
		), nil
		})

		_ = faker.AddProvider("last_service", func(v reflect.Value) (interface{}, error) {
			start := time.Date(2023, 1, 1, 0, 0, 0, 0, time.UTC)
			end := time.Date(2024, 6, 30, 23, 59, 59, 0, time.UTC)
			delta := end.Unix() - start.Unix()
			sec := rand.Int63n(delta) + start.Unix()
			return time.Unix(sec, 0), nil
		})

		var car domain.Car
		err := faker.FakeData(&car)
		if err != nil {
            log.Fatal("Faker error:", err)
            continue
        }

		driver := drivers[rand.Intn(len(drivers))]
        car.DriverID = driver.ID

		if err := db.Create(&car).Error; err != nil {
            log.Fatal("Insert failed:", err)
            continue
        }

		fmt.Printf("Inserted car: %+v\n", car)
	}
}