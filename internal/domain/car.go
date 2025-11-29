package domain

import (
	"time"
)

type Car struct {
	BaseModel
	Type         string    `json:"car_type" gorm:"column:car_type" faker:"oneof: Truck, Van, Pickup"`
	Capacity     int       `json:"car_capacity" gorm:"column:car_capacity" faker:"oneof: 1000, 2000, 3000, 4000, 5000"`
	LicensePlate string    `json:"license_plate" gorm:"column:license_plate;uniqueIndex" faker:"license_plate"`
	DriverID     uint      `json:"driver_id" gorm:"column:driver_id" faker:"-"`
	LastService  time.Time `json:"last_service" gorm:"type:date;column:last_service" faker:"last_service"`

	Driver    Driver     `json:"driver,omitempty" gorm:"foreignKey:DriverID" faker:"-"`
	Shippings []Shipping `json:"shippings,omitempty" gorm:"foreignKey:CarID" faker:"-"`
}

func (c *Car) TableName() string {
	return "car"
}
