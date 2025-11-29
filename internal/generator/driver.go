package generator

import (
	"gorm.io/gorm"
	"sms-backend/internal/domain"
	"fmt"
	"log"
	"reflect"
	"math/rand"
	"github.com/go-faker/faker/v4"
)

func DriverGenerator(db *gorm.DB, n int) {
	for i := 0; i < n; i++ {

		_ = faker.AddProvider("phoneNumber", func(v reflect.Value) (interface{}, error) {
			return fmt.Sprintf("08%d-%d%d%d%d-%d%d%d", 
			rand.Intn(10),
			rand.Intn(10),
			rand.Intn(10),
			rand.Intn(10),
			rand.Intn(10),
			rand.Intn(10),
			rand.Intn(10),
			rand.Intn(10),
			), nil
		})

		var uniqueFullNames = make([]string, len(firstNames))
		for i := 0; i < len(firstNames); i++ {
			uniqueFullNames[i] = fmt.Sprintf("%s %s", firstNames[i], lastNames[i])
		}

		rand.Shuffle(len(uniqueFullNames), func(i, j int) {
			uniqueFullNames[i], uniqueFullNames[j] = uniqueFullNames[j], uniqueFullNames[i]
		})

		_ = faker.AddProvider("uniqueFullName", func(v reflect.Value) (interface{}, error) {
		// ถ้าหยิบจนหมด 30 ชื่อแล้ว
		if nameIndex >= len(uniqueFullNames) {
			// สามารถเลือกได้ว่าจะ
			// 1. วนกลับไปเริ่มใหม่
			// nameIndex = 0 
			
			// 2. หรือ return error ว่าชื่อหมดแล้ว
			return nil, fmt.Errorf("ran out of unique names")
		}

		// หยิบชื่อตามลำดับที่สับไว้แล้ว
		name := uniqueFullNames[nameIndex]
		nameIndex++ // เลื่อน index ไปตัวถัดไป
		
		return name, nil
	})

		var driver domain.Driver
		err := faker.FakeData(&driver)
		if err != nil {
			log.Fatal("Faker error:", err)
			continue
		}

		if err := db.Create(&driver).Error; err != nil {
			log.Fatal("Insert failed:", err)
			continue
		}

		fmt.Printf("Inserted driver: %+v\n", driver)
	}
	
}