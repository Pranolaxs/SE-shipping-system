package domain

import (
	"time"
)

type Shipping struct {
	BaseModel
	TotalCapacity int       `json:"total_capacity" gorm:"column:total_capacity" faker:"oneof: 7500, 10000, 12500, 15000"`
	Status        string    `json:"shipping_status" gorm:"check:shipping_status IN ('planned', 'in_transit', 'completed', 'cancelled');column:shipping_status" faker:"oneof: planned, in_transit, completed, cancelled"`
	CarID         uint      `json:"car_id" gorm:"column:car_id;not null;index" faker:"-"`
	DeliveryDate  time.Time `json:"delivery_date" gorm:"type:date;column:delivery_date" faker:"delivery_date"`

	Car Car `json:"car,omitempty" gorm:"foreignKey:CarID" faker:"-"`
	Orders []Order `json:"orders,omitempty" gorm:"foreignKey:ShippingID" faker:"-"`
}

func (s *Shipping) TableName() string {
	return "shipping"
}
