package domain

type Driver struct {
	BaseModel
	Name        string `json:"driver_name" gorm:"not null;column:driver_name" faker:"oneof: อรุณี โพธิ์ทอง, ปรีชา ศิริมงคล, รุ่งทิวา บุญประเสริฐ, สุรพล คงมั่น, ชุติมา วงศ์ษา, เกรียงไกร ภักดี, อังคณา สุวรรณโชติ, วิโรจน์ ล้ำเลิศ, ศิริลักษณ์ แสงจันทร์, อนุรักษ์ กิตติคุณ, วาสนา ภู่ทอง, จักรกฤษณ์ โชติชัย, สุนีย์ พงษ์สวัสดิ์, นพดล เจียมตน, อารยา ไชยศรี, พิพัฒน์ เกียรติศักดิ์, พรรณราย ภู่เจริญ, สุเมธ บุญฤทธิ์, ธิดารัตน์ งามดี, เอกชัย มั่นคง, จิราพร แสงสุรีย์, ทวีศักดิ์ ชื่นชม, วไลพร สุขจิต, มานพ ตั้งสติ, อรพินธ์ พึ่งบุญ, สันติภาพ ศิริโชค, ผ่องศรี ธรรมวงศ์, บัญชา โกศล, ทิพวรรณ ศรีสอาด, ยงยุทธ เพิ่มพูน, มัลลิกา วงศ์ไชย"`
	PhoneNumber string `json:"phone_number" gorm:"column:phone_number" faker:"phoneNumber"`

	Cars []Car `json:"cars,omitempty" gorm:"foreignKey:DriverID" faker:"-"`
}

func (d *Driver) TableName() string {
	return "driver"
}