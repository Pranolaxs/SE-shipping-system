package generator

import (
	"log"
	"sms-backend/internal/domain"

	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

func UserGenerator(db *gorm.DB) error {
	// Hash the default password
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte("password123"), bcrypt.DefaultCost)
	if err != nil {
		return err
	}

	users := []domain.User{
		{
			Username: "admin",
			Password: string(hashedPassword),
			Role:     domain.RoleAdmin,
		},
		{
			Username: "staff",
			Password: string(hashedPassword),
			Role:     domain.RoleStaff,
		},
		{
			Username: "driver",
			Password: string(hashedPassword),
			Role:     domain.RoleDriver,
		},
	}

	// Create users
	for _, user := range users {
		if err := db.Create(&user).Error; err != nil {
			log.Printf("Failed to create user %s: %v", user.Username, err)
			return err
		}
		log.Printf("Created user: %s (role: %s)", user.Username, user.Role)
	}

	return nil
}
