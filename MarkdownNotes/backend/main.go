package main

import (
	"net/http"
	"time"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/lib/pq"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

type Folder struct {
	ID       uint   `gorm:"primaryKey"`
	UserID   uint
	Name     string
	ParentID *uint
	Color    string `gorm:"size:7"`
}

type Note struct {
	ID         uint           `gorm:"primaryKey"`
	UserID     uint
	Title      string
	Content    string         `gorm:"type:text"`
	FolderID   *uint
	Tags       pq.StringArray `gorm:"type:text[]"`
	IsFavorite bool
	CreatedAt  time.Time
	UpdatedAt  time.Time
}

var db *gorm.DB

func main() {
	dsn := "host=localhost user=sibi.t password=1323 dbname=student port=5432 sslmode=disable"
	var err error
	db, err = gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		panic("❌ Failed to connect to database: " + err.Error())
	}
	println("✅ Connected to PostgreSQL!")

	db.AutoMigrate(&Folder{}, &Note{})

	r := gin.Default()

	// Enable CORS
	r.Use(cors.Default())

	// API routes
	r.GET("/api/notes", getNotes)
	r.POST("/api/notes", createNote)
	r.PUT("/api/notes/:id", updateNote)
	r.GET("/api/folders", getFolders)
	r.POST("/api/notes/:id/export", exportNote)

	r.Run(":8082")
}

// Get all notes
func getNotes(c *gin.Context) {
	var notes []Note
	db.Order("updated_at desc").Find(&notes)
	c.JSON(http.StatusOK, notes)
}

// Create a new note
func createNote(c *gin.Context) {
	var note Note
	if err := c.ShouldBindJSON(&note); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	note.CreatedAt = time.Now()
	note.UpdatedAt = time.Now()
	db.Create(&note)
	c.JSON(http.StatusOK, note)
}

// Update existing note
func updateNote(c *gin.Context) {
	var note Note
	id := c.Param("id")
	if err := db.First(&note, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Note not found"})
		return
	}
	if err := c.ShouldBindJSON(&note); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	note.UpdatedAt = time.Now()
	db.Save(&note)
	c.JSON(http.StatusOK, note)
}

// Get all folders
func getFolders(c *gin.Context) {
	var folders []Folder
	db.Find(&folders)
	c.JSON(http.StatusOK, folders)
}

// Export a note as Markdown
func exportNote(c *gin.Context) {
	id := c.Param("id")
	var note Note
	if err := db.First(&note, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Note not found"})
		return
	}
	md := "# " + note.Title + "\n\n" + note.Content
	c.Data(http.StatusOK, "text/markdown", []byte(md))
}
