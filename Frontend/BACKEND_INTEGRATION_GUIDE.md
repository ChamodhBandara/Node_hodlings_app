# 🔧 Backend Integration Guide - Agency Monitoring

## Quick Start: Copy These Files

You need to copy **5 files** from `Backend_Fixes/COMPLETE_BACKEND/` to your Spring Boot backend project.

---

## File List & Locations

### 1. Entity
```
FROM: Backend_Fixes/COMPLETE_BACKEND/AgencyMonitoring.java
TO:   src/main/java/com/example/demo/entity/AgencyMonitoring.java
```

### 2. DTO
```
FROM: Backend_Fixes/COMPLETE_BACKEND/AgencyMonitoringDTO.java
TO:   src/main/java/com/example/demo/dto/AgencyMonitoringDTO.java
```

### 3. Repository
```
FROM: Backend_Fixes/COMPLETE_BACKEND/AgencyMonitoringRepository.java
TO:   src/main/java/com/example/demo/repository/AgencyMonitoringRepository.java
```

### 4. Service
```
FROM: Backend_Fixes/COMPLETE_BACKEND/AgencyMonitoringService.java
TO:   src/main/java/com/example/demo/service/AgencyMonitoringService.java
```

### 5. Controller
```
FROM: Backend_Fixes/COMPLETE_BACKEND/AgencyMonitoringController.java
TO:   src/main/java/com/example/demo/controller/AgencyMonitoringController.java
```

---

## PowerShell Copy Commands

Run these commands from the `Frontend` directory:

```powershell
# Navigate to your backend project root
cd path\to\your\backend\project

# Copy Entity
Copy-Item "Backend_Fixes\COMPLETE_BACKEND\AgencyMonitoring.java" -Destination "src\main\java\com\example\demo\entity\AgencyMonitoring.java"

# Copy DTO
Copy-Item "Backend_Fixes\COMPLETE_BACKEND\AgencyMonitoringDTO.java" -Destination "src\main\java\com\example\demo\dto\AgencyMonitoringDTO.java"

# Copy Repository
Copy-Item "Backend_Fixes\COMPLETE_BACKEND\AgencyMonitoringRepository.java" -Destination "src\main\java\com\example\demo\repository\AgencyMonitoringRepository.java"

# Copy Service
Copy-Item "Backend_Fixes\COMPLETE_BACKEND\AgencyMonitoringService.java" -Destination "src\main\java\com\example\demo\service\AgencyMonitoringService.java"

# Copy Controller
Copy-Item "Backend_Fixes\COMPLETE_BACKEND\AgencyMonitoringController.java" -Destination "src\main\java\com\example\demo\controller\AgencyMonitoringController.java"
```

---

## Package Structure Check

Make sure your backend has this structure:

```
src/main/java/com/example/demo/
├── entity/
│   ├── Campaign.java (should already exist)
│   ├── CampaignMedium.java (should already exist)
│   └── AgencyMonitoring.java ⭐ NEW
├── dto/
│   └── AgencyMonitoringDTO.java ⭐ NEW
├── repository/
│   ├── CampaignRepository.java (should already exist)
│   ├── CampaignMediumRepository.java (should already exist)
│   └── AgencyMonitoringRepository.java ⭐ NEW
├── service/
│   └── AgencyMonitoringService.java ⭐ NEW
└── controller/
    └── AgencyMonitoringController.java ⭐ NEW
```

---

## Dependencies Required

These should already be in your `pom.xml` or `build.gradle`:

```xml
<!-- Spring Boot Starter Data JPA -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-data-jpa</artifactId>
</dependency>

<!-- Spring Boot Starter Web -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-web</artifactId>
</dependency>

<!-- Lombok (for @Data annotation) -->
<dependency>
    <groupId>org.projectlombok</groupId>
    <artifactId>lombok</artifactId>
    <optional>true</optional>
</dependency>

<!-- MySQL or your database driver -->
<dependency>
    <groupId>com.mysql</groupId>
    <artifactId>mysql-connector-j</artifactId>
    <scope>runtime</scope>
</dependency>
```

---

## Database Table Creation

The table will be auto-created by Hibernate/JPA when you start the application.

**OR** you can manually create it:

```sql
CREATE TABLE agency_monitoring (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    
    -- Foreign Keys
    campaign_id BIGINT NOT NULL,
    campaign_medium_id BIGINT,
    
    -- Display-only fields (auto-populated)
    campaign_ref_id VARCHAR(255),
    campaign_name VARCHAR(255),
    medium VARCHAR(255),
    channel VARCHAR(255),
    
    -- Type field
    type VARCHAR(50),
    
    -- Scheduled metrics
    scheduled_spots INT DEFAULT 0,
    scheduled_seconds INT DEFAULT 0,
    
    -- Aired metrics
    aired_spots INT DEFAULT 0,
    aired_seconds INT DEFAULT 0,
    
    -- Variance metrics
    variance_spots INT DEFAULT 0,
    variance_seconds INT DEFAULT 0,
    
    -- Makegoods metrics
    makegoods_spots INT DEFAULT 0,
    makegoods_seconds INT DEFAULT 0,
    
    -- Rescheduled & Aired metrics
    rescheduled_aired_spots INT DEFAULT 0,
    rescheduled_aired_seconds INT DEFAULT 0,
    
    -- Foreign key constraints
    CONSTRAINT fk_agency_campaign 
        FOREIGN KEY (campaign_id) 
        REFERENCES campaign(id)
        ON DELETE CASCADE,
    
    CONSTRAINT fk_agency_campaign_medium 
        FOREIGN KEY (campaign_medium_id) 
        REFERENCES campaign_medium(id)
        ON DELETE SET NULL
);

-- Indexes for better query performance
CREATE INDEX idx_agency_campaign_id ON agency_monitoring(campaign_id);
CREATE INDEX idx_agency_campaign_ref_id ON agency_monitoring(campaign_ref_id);
CREATE INDEX idx_agency_type ON agency_monitoring(type);
```

---

## Application Properties

Ensure your `application.properties` has:

```properties
# Database Configuration
spring.datasource.url=jdbc:mysql://localhost:3306/your_database_name
spring.datasource.username=your_username
spring.datasource.password=your_password

# JPA Configuration
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true

# Server Port
server.port=8081

# CORS Configuration (if needed)
spring.web.cors.allowed-origins=http://localhost:5173
```

---

## Verification Steps

After copying the files:

### 1. **Check Compilation**
```bash
mvn clean compile
```
Should complete without errors.

### 2. **Start Application**
```bash
mvn spring-boot:run
```

### 3. **Verify Endpoints**
Check these URLs in browser or Postman:

```
GET http://localhost:8081/api/agency-monitoring
GET http://localhost:8081/api/agency-monitoring/1
```

### 4. **Check Database**
```sql
SHOW TABLES LIKE 'agency_monitoring';
DESCRIBE agency_monitoring;
```

---

## Common Issues & Solutions

### Issue 1: Package Name Mismatch
**Error**: `package com.example.demo does not exist`

**Solution**: Update package names in all 5 files to match your project structure.

### Issue 2: Campaign/CampaignMedium Not Found
**Error**: `Cannot resolve symbol Campaign`

**Solution**: Ensure Campaign.java and CampaignMedium.java exist in the entity folder.

### Issue 3: Table Not Created
**Error**: `Table 'agency_monitoring' doesn't exist`

**Solution**: 
- Check `spring.jpa.hibernate.ddl-auto=update` in application.properties
- OR manually create the table using SQL above

### Issue 4: CORS Error
**Error**: `Access to fetch at 'http://localhost:8081' from origin 'http://localhost:5173' has been blocked`

**Solution**: Add `@CrossOrigin(origins = "*")` to controller (already included)

---

## Testing the Backend

### 1. **Create Test Record**
```bash
curl -X POST http://localhost:8081/api/agency-monitoring \
  -H "Content-Type: application/json" \
  -d '{
    "campaignId": 1,
    "type": "Commercial",
    "scheduledSpots": 50,
    "scheduledSeconds": 1500,
    "airedSpots": 48,
    "airedSeconds": 1440
  }'
```

### 2. **Get All Records**
```bash
curl http://localhost:8081/api/agency-monitoring
```

### 3. **Get by Campaign ID**
```bash
curl http://localhost:8081/api/agency-monitoring/campaign/1
```

---

## Next Steps After Backend Setup

1. ✅ Backend files copied and compiled
2. ✅ Database table created
3. ✅ Application running on port 8081
4. ✅ Endpoints tested and working
5. ➡️ **Start frontend**: `npm run dev`
6. ➡️ **Navigate to**: Admin Panel → Campaigns → Agency Monitoring
7. ➡️ **Test CRUD operations** through the UI

---

## Quick Command Summary

```bash
# 1. Copy files (from Frontend folder)
# Use the PowerShell commands above

# 2. Navigate to backend
cd path\to\backend

# 3. Clean and compile
mvn clean compile

# 4. Run application
mvn spring-boot:run

# 5. In another terminal, start frontend
cd path\to\Frontend
npm run dev
```

---

**Status**: 📋 Ready for Backend Integration

Follow these steps and your Agency Monitoring feature will be fully functional!
