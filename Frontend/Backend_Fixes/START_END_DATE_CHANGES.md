# Backend Changes for Start Date & End Date

## ✅ Frontend Updated Successfully!

The frontend now uses separate **Start Date** and **End Date** fields instead of a single "Period" text field.

---

## 🔧 Required Backend Changes:

### 1. Update Campaign.java Entity

**Location:** Your backend entities folder

**REMOVE this field:**
```java
@Column(name = "period")
private String period;

public String getPeriod() {
    return period;
}

public void setPeriod(String period) {
    this.period = period;
}
```

**ADD these two fields:**
```java
@Column(name = "start_date")
private LocalDate startDate;

@Column(name = "end_date")
private LocalDate endDate;

// Getters and Setters
public LocalDate getStartDate() {
    return startDate;
}

public void setStartDate(LocalDate startDate) {
    this.startDate = startDate;
}

public LocalDate getEndDate() {
    return endDate;
}

public void setEndDate(LocalDate endDate) {
    this.endDate = endDate;
}
```

**Add import at the top:**
```java
import java.time.LocalDate;
```

---

### 2. Update CampaignDTO.java

**REMOVE:**
```java
private String period;

public String getPeriod() {
    return period;
}

public void setPeriod(String period) {
    this.period = period;
}
```

**ADD:**
```java
private LocalDate startDate;
private LocalDate endDate;

// Getters and Setters
public LocalDate getStartDate() {
    return startDate;
}

public void setStartDate(LocalDate startDate) {
    this.startDate = startDate;
}

public LocalDate getEndDate() {
    return endDate;
}

public void setEndDate(LocalDate endDate) {
    this.endDate = endDate;
}
```

**Add import at the top:**
```java
import java.time.LocalDate;
```

---

### 3. Update CampaignService.java

**In createCampaign() method, CHANGE:**
```java
campaign.setPeriod(campaignDTO.getPeriod());
```

**TO:**
```java
campaign.setStartDate(campaignDTO.getStartDate());
campaign.setEndDate(campaignDTO.getEndDate());
```

**In updateCampaign() method, CHANGE:**
```java
campaign.setPeriod(campaignDTO.getPeriod());
```

**TO:**
```java
campaign.setStartDate(campaignDTO.getStartDate());
campaign.setEndDate(campaignDTO.getEndDate());
```

**In convertToDTO() method, CHANGE:**
```java
dto.setPeriod(campaign.getPeriod());
```

**TO:**
```java
dto.setStartDate(campaign.getStartDate());
dto.setEndDate(campaign.getEndDate());
```

---

### 4. Database Migration

When you restart your backend, Hibernate will automatically:

**✅ ADD two new columns:**
- `start_date` (DATE)
- `end_date` (DATE)

**⚠️ The old `period` column will remain** (but won't be used)

If you want to clean up, you can manually drop it later:
```sql
ALTER TABLE campaign DROP COLUMN period;
```

---

## 📝 Summary of Changes:

### Frontend (Already Done ✅):
- Changed "Period" text input to two date inputs
- Changed from `formData.period` to `formData.startDate` and `formData.endDate`
- Updated display to show both dates separately

### Backend (You Need To Do):
1. ✅ Add `LocalDate startDate` and `LocalDate endDate` to Campaign.java entity
2. ✅ Remove `String period` from Campaign.java entity
3. ✅ Add `LocalDate startDate` and `LocalDate endDate` to CampaignDTO.java
4. ✅ Remove `String period` from CampaignDTO.java
5. ✅ Update CampaignService.java (3 methods: create, update, convertToDTO)
6. ✅ Restart backend - Hibernate will create new columns automatically

---

## 🎯 Benefits:

✅ **Better validation** - Users can only select valid dates
✅ **Date picker UI** - Much easier to use than typing
✅ **Proper data types** - Database stores as DATE instead of STRING
✅ **Calculations possible** - Can calculate campaign duration, check if active, etc.

---

## 🔍 Example Usage:

After changes, you can add helper methods to Campaign entity:

```java
public long getCampaignDuration() {
    if (startDate != null && endDate != null) {
        return ChronoUnit.DAYS.between(startDate, endDate);
    }
    return 0;
}

public boolean isActive() {
    LocalDate now = LocalDate.now();
    return startDate != null && endDate != null 
           && !now.isBefore(startDate) 
           && !now.isAfter(endDate);
}
```

---

## ✅ Testing Checklist:

After making backend changes:
- [ ] Backend compiles successfully
- [ ] Backend starts without errors
- [ ] Can create new campaign with start/end dates
- [ ] Can edit existing campaign dates
- [ ] Dates display correctly in the UI
- [ ] Date validation works (end date must be after start date - you can add this)

---

🎉 Your campaign management now has proper date fields!
