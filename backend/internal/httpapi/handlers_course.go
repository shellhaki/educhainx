package httpapi

import (
	"bytes"
	"encoding/json"
	"fmt"
	"net/http"
	"os"
	"time"

	"github.com/educhain/backend/internal/course"
	"github.com/gin-gonic/gin"
)

func listCoursesHandler(s *course.Service) gin.HandlerFunc {
	return func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"courses": s.List()})
	}
}

func listMarketplaceCoursesHandler(s *course.Service) gin.HandlerFunc {
	return func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"courses": s.ListAvailable()})
	}
}

func getCourseHandler(s *course.Service) gin.HandlerFunc {
	return func(c *gin.Context) {
		crs, ok := s.Get(c.Param("id"))
		if !ok {
			c.JSON(http.StatusNotFound, gin.H{"error": "no such course"})
			return
		}
		c.JSON(http.StatusOK, crs)
	}
}

func relatedCoursesHandler(s *course.Service) gin.HandlerFunc {
	return func(c *gin.Context) {
		courses, ok := s.Related(c.Param("id"))
		if !ok {
			c.JSON(http.StatusNotFound, gin.H{"error": "no such course"})
			return
		}
		c.JSON(http.StatusOK, gin.H{"courses": courses})
	}
}

// createCourseHandler stores metadata only. The actual mint happens client-side against
// the Anchor program; we just index it so the catalog is searchable.
func createCourseHandler(s *course.Service) gin.HandlerFunc {
	return func(c *gin.Context) {
		var crs course.Course
		if err := c.ShouldBindJSON(&crs); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}
		saved := s.Create(crs)
		c.JSON(http.StatusCreated, saved)
	}
}

func completeCourseHandler(s *course.Service, frontendURL string) gin.HandlerFunc {
	return func(c *gin.Context) {
		// 1. Get the course
		courseID := c.Param("id")
		crs, ok := s.Get(courseID)
		if !ok {
			c.JSON(http.StatusNotFound, gin.H{"error": "no such course"})
			return
		}
		fmt.Println("FRONTEND_URL:", os.Getenv("FRONTEND_URL"))
		// 2. Get student details from request body
		var req struct {
			StudentWallet string `json:"student_wallet" binding:"required"`
			StudentName   string `json:"student_name" binding:"required"`
			StudentEmail  string `json:"student_email" binding:"required"`
			MatricNumber  string `json:"matric_number"` // optional
			Grade         string `json:"grade" binding:"required"`
		}
		if err := c.ShouldBindJSON(&req); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		// 3. Build mint payload using real course fields
		mintPayload := map[string]string{
			"studentWallet":        req.StudentWallet,
			"studentName":          req.StudentName,
			"studentEmail":         req.StudentEmail,
			"matricNumber":         req.MatricNumber,
			"courseTitle":          crs.Title,
			"instructorName":       crs.InstructorName,
			"instructorDID":        crs.InstructorDID,
			"institution":          "FUTO",
			"completionDate":       time.Now().Format("2006-01-02"),
			"grade":                req.Grade,
			"certificateImageTxId": "", // Arweave — wire up later
		}

		// 4. Call Next.js mint endpoint
		jsonData, err := json.Marshal(mintPayload)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to build mint payload"})
			return
		}

		resp, err := http.Post(
			frontendURL+"/api/mint-certificate",
			"application/json",
			bytes.NewBuffer(jsonData),
		)
		if err != nil {
			fmt.Println("MINT ERROR:", err)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "minting failed"})
			return
		}
		if resp.StatusCode != http.StatusOK {
			fmt.Println("MINT BAD STATUS:", resp.StatusCode)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "minting failed"})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"message": "Course completed, certificate minting...",
			"course":  crs.Title,
		})
	}
}
