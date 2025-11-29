package generator

import (
	"sms-backend/internal/domain"
	"gorm.io/gorm"
	"fmt"
	"log"
	"reflect"
	"math/rand"
	"github.com/go-faker/faker/v4"
)

var firstNames = []string{
	"สมเกียรติ", "อรทัย", "วิรัช", "กัลยาณี", "ธีรวัฒน์", "ปราณี", "สุชาติ",
	"พัชราภรณ์", "ชัยยศ", "นภาวรรณ", "ประสิทธิ์", "จุฑามาศ", "บรรจง",
	"สุพัตรา", "อภิชัย", "วรรณเพ็ญ", "มนตรี", "อัมพร", "พีรพงศ์", "ศศิธร",
	"วิเชียร", "กนกวรรณ", "ธวัชชัย", "สุดารัตน์", "นิพนธ์", "เพ็ญศรี",
	"บุญส่ง", "พิมลพรรณ", "สมัคร", "อรุณี",
}

var lastNames = []string{
	"จิตมั่นคง", "แสงสว่าง", "ชัยชนะ", "โพธิ์ศรี", "วัฒนกุล", "มีโชค", "ศิริวัฒนา",
	"อินทร์งาม", "รุ่งเรืองกิจ", "บุญล้อม", "ทองอร่าม", "ศรีเจริญ", "ธรรมดี",
	"อุดมทรัพย์", "เหลืองไพศาล", "แก้วกล้า", "พิทักษ์วงศ์", "ใจดี", "สุขสวัสดิ์",
	"เจริญพงศ์", "ตั้งใจ", "เลิศล้ำ", "โชคอำนวย", "กิจไพศาล", "แซ่อึ้ง",
	"ชัยมงคล", "รักไทย", "วิริยะ", "งามยิ่ง", "โพธิ์ทอง",
}

var nameIndex = 0 // ตัวแปร global เพื่อจำว่าหยิบไปถึงไหนแล้ว

func CustomerGenerator(db *gorm.DB, n int) {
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

		var customer domain.Customer
		err := faker.FakeData(&customer)
		if err != nil {
			log.Fatal("Faker error:", err)
			continue
		}

		if err := db.Create(&customer).Error; err != nil {
			log.Fatal("Insert failed:", err)
			continue
		}

		fmt.Printf("Inserted customer: %+v\n", customer)
	}
}