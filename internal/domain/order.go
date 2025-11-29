package domain

type Order struct {
	BaseModel
	TotalWeight  float64 `json:"total_weight" gorm:"type:decimal(10,2);column:total_weight" faker:"oneof: 1000.00, 2000.00, 3000.00, 4000.00, 5000.00 , 6000.00, 7000.00, 8000.00, 9000.00, 10000.00, 15000.00"`
	Priority     string  `json:"priority" gorm:"column:priority" faker:"oneof: low, medium, high, urgent"`
	Status       string  `json:"status" gorm:"check:status IN ('pending', 'shipping', 'shipped', 'cancelled');column:status" faker:"oneof: pending, shipping, shipped, cancelled"`
	CustomerID   uint    `json:"customer_id" gorm:"column:customer_id" faker:"-"`
	ShippingID   uint    `json:"shipping_id" gorm:"column:shipping_id;index" faker:"-"`
	TrackingCode string  `json:"tracking_code" gorm:"column:tracking_code;uniqueIndex" faker:"uuid_digit"`

	Shipping *Shipping `json:"shipping,omitempty" gorm:"foreignKey:ShippingID" faker:"-"`
	Customer Customer  `json:"customer,omitempty" gorm:"foreignKey:CustomerID" faker:"-"`
}

func (o *Order) TableName() string {
	return "order"
}
