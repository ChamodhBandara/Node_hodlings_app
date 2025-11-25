# Backend Files Copy Instructions

## ⚠️ CRITICAL: Your backend needs these files!

The "Error fetching" messages mean your Spring Boot backend is missing the required controllers and entities.

## Files to Copy (Excluding Agency Monitoring)

### 📁 From: `Backend_Fixes/COMPLETE_BACKEND/`
### 📁 To: Your Spring Boot project folders

---

## 1. Schedule Summary Files (6 files)

Copy these to your Spring Boot project:

```
ScheduleSummary.java          → src/main/java/com/yourpackage/entity/
ScheduleSummaryDTO.java        → src/main/java/com/yourpackage/dto/
ScheduleSummaryRepository.java → src/main/java/com/yourpackage/repository/
ScheduleSummaryService.java    → src/main/java/com/yourpackage/service/
ScheduleSummaryController.java → src/main/java/com/yourpackage/controller/
```

---

## 2. Third Party Monitoring Files (5 files)

Copy these to your Spring Boot project:

```
ThirdPartyMonitoring.java          → src/main/java/com/yourpackage/entity/
ThirdPartyMonitoringDTO.java       → src/main/java/com/yourpackage/dto/
ThirdPartyMonitoringRepository.java → src/main/java/com/yourpackage/repository/
ThirdPartyMonitoringService.java    → src/main/java/com/yourpackage/service/
ThirdPartyMonitoringController.java → src/main/java/com/yourpackage/controller/
```

---

## 3. Updated Campaign Files (1 file)

Copy this to your Spring Boot project:

```
CampaignMediumRepository.java → src/main/java/com/yourpackage/repository/
```

**Note:** This file was updated with a new query method needed for Schedule Summary

---

## 4. DO NOT COPY (Agency Monitoring - Removed)

❌ **Skip these files:**
- AgencyMonitoring.java
- AgencyMonitoringDTO.java
- AgencyMonitoringRepository.java
- AgencyMonitoringService.java
- AgencyMonitoringController.java

---

## 📋 Step-by-Step Instructions

1. **Open your Spring Boot project** (Backend folder)

2. **Copy Schedule Summary files:**
   - Navigate to `Backend_Fixes/COMPLETE_BACKEND/`
   - Copy the 5 Schedule Summary files to their respective packages

3. **Copy Third Party Monitoring files:**
   - Copy the 5 Third Party Monitoring files to their respective packages

4. **Copy updated CampaignMediumRepository.java:**
   - This replaces your existing file (has new query method)

5. **Restart your Spring Boot application:**
   ```
   - Stop the current backend server
   - Run: mvn clean install
   - Start the backend again
   ```

6. **Verify tables created:**
   - Check your database console
   - You should see two new tables:
     * `schedule_summary`
     * `third_party_monitoring`

---

## ✅ After Copying Files

Your backend will have these REST endpoints:

### Schedule Summary Endpoints:
- GET    `/api/schedule-summary`
- GET    `/api/schedule-summary/{id}`
- POST   `/api/schedule-summary`
- PUT    `/api/schedule-summary/{id}`
- DELETE `/api/schedule-summary/{id}`
- GET    `/api/schedule-summary/campaign/{campaignId}`
- GET    `/api/schedule-summary/campaign-ref/{campaignRefId}`
- GET    `/api/schedule-summary/medium/{medium}`

### Third Party Monitoring Endpoints:
- GET    `/api/third-party-monitoring`
- GET    `/api/third-party-monitoring/{id}`
- POST   `/api/third-party-monitoring`
- PUT    `/api/third-party-monitoring/{id}`
- DELETE `/api/third-party-monitoring/{id}`
- GET    `/api/third-party-monitoring/campaign/{campaignId}`
- GET    `/api/third-party-monitoring/campaign-ref/{campaignRefId}`

---

## 🔧 Total Files to Copy: 12 files

- 5 Schedule Summary files
- 5 Third Party Monitoring files  
- 1 Updated CampaignMediumRepository
- 1 Updated CampaignService (if you want display-only field logic)

---

## ⚠️ Important Notes:

1. **Replace `com.yourpackage`** with your actual package name
2. **Backup your existing files** before copying
3. **Check for package import errors** after copying
4. **Restart the backend server** for changes to take effect
5. **Database auto-create** will happen if you have `spring.jpa.hibernate.ddl-auto=update`

---

## 🐛 If You Still Get Errors:

1. Check Spring Boot console for startup errors
2. Verify database connection is working
3. Check that port 8081 is not blocked
4. Ensure all @Entity classes have proper JPA annotations
5. Check application.properties for correct database settings
