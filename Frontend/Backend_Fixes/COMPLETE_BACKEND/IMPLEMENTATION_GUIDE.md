# Schedule Summary Implementation - Complete Guide

## 🎯 Overview
This implementation creates a Schedule Summary portal with **proper foreign key relationships** to Campaign and CampaignMedium entities. The Campaign ID, Campaign Name, Medium, and Channel are linked through database relationships rather than simple text fields.

---

## 📋 Backend Components to Copy

### Required New Files:

#### 1. **ScheduleSummary.java** (Entity)
**Location:** `Backend/src/main/java/com/example/backend/entities/ScheduleSummary.java`

**Key Features:**
- `@ManyToOne` relationship to Campaign (required, not null)
- `@ManyToOne` relationship to CampaignMedium (optional)
- Denormalized fields (campaignRefId, campaignName, medium, channel) for quick access
- Auto-populated from relationships in service layer
- Financial fields use BigDecimal (precision=15, scale=2)

#### 2. **ScheduleSummaryDTO.java** (Data Transfer Object)
**Location:** `Backend/src/main/java/com/example/backend/dto/ScheduleSummaryDTO.java`

**Key Features:**
- Contains campaignId (FK to Campaign.id)
- Contains campaignMediumId (FK to CampaignMedium.id)
- Display fields for frontend (campaignRefId, campaignName, medium, channel)

#### 3. **ScheduleSummaryRepository.java** (Repository)
**Location:** `Backend/src/main/java/com/example/backend/repository/ScheduleSummaryRepository.java`

**Key Methods:**
- `findByCampaignId(Long campaignId)` - Find by Campaign entity ID
- `findByCampaignRefId(String campaignRefId)` - Find by Campaign string ID
- `findByCampaignMediumId(Long campaignMediumId)` - Find by medium
- `findByStatus(String status)` - Filter by status
- `findByCampaignIdAndStatus(Long, String)` - Combined filter

#### 4. **ScheduleSummaryService.java** (Service Layer)
**Location:** `Backend/src/main/java/com/example/backend/service/ScheduleSummaryService.java`

**Key Features:**
- Auto-populates campaignRefId and campaignName from Campaign entity
- Auto-populates medium from CampaignMedium entity (if selected)
- Validates foreign key relationships
- CRUD operations with proper DTO conversion
- Handles optional CampaignMedium relationship

#### 5. **ScheduleSummaryController.java** (REST Controller)
**Location:** `Backend/src/main/java/com/example/backend/controller/ScheduleSummaryController.java`

**Endpoints:**
- `GET /api/schedules` - Get all schedules
- `GET /api/schedules/{id}` - Get by ID
- `GET /api/schedules/campaign/{campaignId}` - Get by campaign ID (Long)
- `GET /api/schedules/campaign-ref/{campaignRefId}` - Get by campaign ref ID (String)
- `GET /api/schedules/status/{status}` - Filter by status
- `POST /api/schedules` - Create schedule
- `PUT /api/schedules/{id}` - Update schedule
- `DELETE /api/schedules/{id}` - Delete schedule

#### 6. **CampaignMediumRepository.java** (NEW - If doesn't exist)
**Location:** `Backend/src/main/java/com/example/backend/repository/CampaignMediumRepository.java`

**Note:** Only create this if it doesn't already exist in your backend

---

## 🎨 Frontend Components (Already Created)

### Files Created:

1. **ScheduleSummary.jsx** - Main component with:
   - Campaign dropdown selector (loads from getAllCampaigns API)
   - Auto-fills Campaign ID and Campaign Name when campaign selected
   - Auto-fills Medium from campaign media (if available)
   - Manual input for all other fields
   - Edit/Delete functionality
   - Search and filter
   - Status badges with color coding

2. **ScheduleSummary.css** - Styling with:
   - Purple/blue gradient theme
   - Compact font sizes (0.85rem)
   - Custom scrollbars
   - Responsive table layout
   - Status badge colors (Pending=yellow, Approved=green, Completed=blue, Cancelled=red)
   - Modal form with grid layout

3. **Updated api.js** - Added API methods:
   - getAllSchedules()
   - getScheduleById()
   - createSchedule()
   - updateSchedule()
   - deleteSchedule()

4. **Updated Sidebar.jsx** - Added expandable Campaigns menu with:
   - "Manage Campaigns" submenu item
   - "Schedule Summary" submenu item (with calendar icon)

5. **Updated Sidebar.css** - Added nested submenu styles

6. **Updated App.jsx** - Added route:
   - `/admin/schedule-summary` protected by ADMIN role

---

## 🗄️ Database Schema

The database will auto-create this table structure:

```sql
CREATE TABLE schedule_summary (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    campaign_id BIGINT NOT NULL,                    -- FK to campaigns.id
    campaign_medium_id BIGINT,                      -- FK to campaign_media.id (optional)
    campaign_ref_id VARCHAR(255),                   -- Denormalized: Campaign.campaignId
    campaign_name VARCHAR(255),                     -- Denormalized: Campaign.campaignName
    medium VARCHAR(255),                            -- Denormalized: CampaignMedium.mediumType
    channel VARCHAR(255),                           -- User input
    sponsorship VARCHAR(255),
    frequency VARCHAR(255),
    rate_card_value DECIMAL(15, 2),
    actual_value DECIMAL(15, 2),
    saving DECIMAL(15, 2),
    url VARCHAR(500),
    estimate_number VARCHAR(255),
    status VARCHAR(255),                            -- Pending, Approved, Completed, Cancelled
    FOREIGN KEY (campaign_id) REFERENCES campaigns(id),
    FOREIGN KEY (campaign_medium_id) REFERENCES campaign_media(id)
);
```

---

## 🔄 How Foreign Keys Work

### On Create:
1. User selects a Campaign from dropdown
2. Frontend sends `campaignId` (the Campaign entity ID)
3. Backend service fetches Campaign entity
4. Auto-populates `campaignRefId` (Campaign.campaignId string)
5. Auto-populates `campaignName` (Campaign.campaignName)
6. If campaign has media, auto-populates `medium` from first CampaignMedium
7. User can override Medium or enter Channel manually

### On Update:
1. Cannot change the linked Campaign (dropdown disabled when editing)
2. Can update all manual fields (Medium, Channel, Sponsorship, etc.)
3. Can change status

### Data Integrity:
- Campaign reference is REQUIRED (NOT NULL)
- If Campaign is deleted, Schedule Summary entries will be affected (configure cascade behavior as needed)
- CampaignMedium is OPTIONAL

---

## ✅ Installation Steps

### Backend:

1. **Copy all Java files** from `Backend_Fixes/COMPLETE_BACKEND/` to your backend project:
   ```
   ScheduleSummary.java → entities/
   ScheduleSummaryDTO.java → dto/
   ScheduleSummaryRepository.java → repository/
   ScheduleSummaryService.java → service/
   ScheduleSummaryController.java → controller/
   CampaignMediumRepository.java → repository/ (if doesn't exist)
   ```

2. **Restart your Spring Boot backend**
   - The database table will be auto-created via Hibernate
   - Check console logs for table creation

3. **Verify endpoints** are accessible:
   ```
   http://localhost:8081/api/schedules
   ```

### Frontend:

✅ **Already integrated!** The following are already in place:
- ScheduleSummary.jsx in `src/pages/`
- ScheduleSummary.css in `src/pages/`
- API methods in `src/services/api.js`
- Route in `App.jsx`
- Sidebar submenu in `Sidebar.jsx`

---

## 🧪 Testing

### 1. Test Campaign Selection:
- Go to Schedule Summary portal
- Click "Add Schedule"
- Select a campaign from dropdown
- Verify Campaign ID and Campaign Name auto-fill
- Verify Medium auto-fills if campaign has media

### 2. Test CRUD Operations:
- ✅ Create a schedule with all fields
- ✅ View schedule in table
- ✅ Edit schedule (note: cannot change campaign)
- ✅ Delete schedule with confirmation
- ✅ Search/filter schedules

### 3. Test Status Badges:
- Create schedules with different statuses
- Verify color coding:
  - Pending = Yellow
  - Approved = Green
  - Completed = Blue
  - Cancelled = Red

---

## 🎯 Key Features

### Foreign Key Benefits:
1. **Data Integrity** - Cannot create schedule for non-existent campaign
2. **Auto-population** - Campaign info automatically filled from relationships
3. **Consistency** - Campaign name/ID always match the actual campaign
4. **Relational Queries** - Can fetch all schedules for a campaign efficiently

### User Experience:
1. **Campaign Dropdown** - Easy selection of existing campaigns
2. **Auto-fill** - Reduces data entry errors
3. **Read-only Fields** - Campaign ID/Name cannot be manually changed
4. **Status Workflow** - Clear visual status tracking
5. **Search & Filter** - Quick access to schedules

---

## 📝 API Usage Examples

### Create Schedule:
```json
POST /api/schedules
{
  "campaignId": 1,                    // Required: Campaign entity ID
  "campaignMediumId": 5,              // Optional: CampaignMedium ID
  "medium": "TV",                     // Optional: Manual override
  "channel": "Channel ABC",
  "sponsorship": "Full Sponsorship",
  "frequency": "Daily",
  "rateCardValue": 150000.00,
  "actualValue": 120000.00,
  "saving": 30000.00,
  "url": "https://example.com",
  "estimateNumber": "EST-2025-001",
  "status": "Pending"
}
```

### Response:
```json
{
  "id": 1,
  "campaignId": 1,
  "campaignRefId": "CAMP-001",        // Auto-populated from Campaign
  "campaignName": "Summer Campaign",   // Auto-populated from Campaign
  "medium": "TV",
  "channel": "Channel ABC",
  ...
}
```

---

## 🔧 Customization Options

### If you want to:

1. **Make CampaignMedium required:**
   - Change `@JoinColumn(name = "campaign_medium_id")` to `nullable = false`

2. **Add Channel entity relationship:**
   - Create Channel entity (if not exists)
   - Add `@ManyToOne` to ScheduleSummary
   - Update service to auto-populate channel name

3. **Add cascade delete:**
   - Add `cascade = CascadeType.REMOVE` to Campaign entity's ScheduleSummary relationship

4. **Add audit fields:**
   - Add `createdAt`, `updatedAt`, `createdBy` fields
   - Use `@CreatedDate`, `@LastModifiedDate` annotations

---

## 🚀 Next Steps

1. **Copy backend files** to your project
2. **Restart backend** to create database table
3. **Test in frontend** - Already integrated!
4. **Create some campaigns** if you don't have any
5. **Add schedules** linked to those campaigns

---

## 📞 Support

If you encounter issues:

1. **Check backend console** for errors
2. **Verify database table** was created: `schedule_summary`
3. **Test API directly** using Postman/Thunder Client
4. **Check foreign key** constraints are working
5. **Verify Campaign data** exists in database

---

**All frontend components are already integrated and ready to use!**  
**Just copy the backend files and restart your Spring Boot server.** 🎉
