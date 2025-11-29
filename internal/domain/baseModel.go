package domain

import (
	"gorm.io/gorm"
	"time"
)

type BaseModel struct {
	ID uint `gorm:"primaryKey;autoIncrement" json:"id" faker:"-"`
	CreatedAt time.Time `faker:"-"`
  	UpdatedAt time.Time `faker:"-"`
  	DeletedAt gorm.DeletedAt `gorm:"index" faker:"-"`
}