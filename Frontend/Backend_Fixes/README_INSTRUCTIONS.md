# 🔧 Backend Fix Instructions - Spends & Audience Size Precision Issue

## ❌ Problem:
- Entering **6000** becomes **5998** or **5999.98**
- This happens because the database uses `FLOAT/DOUBLE` type which has precision errors

## ✅ Solution:
Change `Double` to `BigDecimal` in backend entity and service

---

## 📋 Step-by-Step Instructions:

### **Step 1: Locate Your Backend Files**

Find these files in your backend project (likely in IntelliJ IDEA):
```
Backend/
  └── src/
      └── main/
          └── java/
              └── com/
                  └── example/
                      └── backend/
                          ├── entities/
                          │   └── CampaignMedium.java  ← Find this
                          └── servicers/
                              └── CampaignService.java  ← Find this
```

### **Step 2: Replace CampaignMedium.java**

1. Open `CampaignMedium.java` in your backend
2. **Copy the entire content** from:
   `c:\Users\DELL\OneDrive - esoft.lk\Desktop\app\Frontend\Backend_Fixes\CampaignMedium.java`
3. **Paste and replace** everything in your backend `CampaignMedium.java`

**Key Change:**
```java
// OLD (WRONG):
private Double spends;

// NEW (FIXED):
import java.math.BigDecimal;
@Column(precision = 15, scale = 2)
private BigDecimal spends;
```

### **Step 3: Replace CampaignService.java**

1. Open `CampaignService.java` in your backend
2. **Copy the entire content** from:
   `c:\Users\DELL\OneDrive - esoft.lk\Desktop\app\Frontend\Backend_Fixes\CampaignService.java`
3. **Paste and replace** everything in your backend `CampaignService.java`

**Key Changes:**
```java
// Added import
import java.math.BigDecimal;

// In createCampaign and updateCampaign:
cm.setSpends(cmDTO.getSpends() != null ? BigDecimal.valueOf(cmDTO.getSpends()) : null);

// In convertToDTO:
cm.getSpends() != null ? cm.getSpends().doubleValue() : null
```

### **Step 4: Restart Your Backend**

1. **Stop** your Spring Boot application (in IntelliJ or terminal)
2. **Clean and rebuild** your project:
   - IntelliJ: `Build > Rebuild Project`
   - OR Terminal: `mvn clean install` or `./mvnw clean install`
3. **Restart** your Spring Boot application

### **Step 5: Hibernate Will Auto-Update Database**

When you restart, Spring Boot will automatically run this SQL:
```sql
ALTER TABLE campaign_media MODIFY COLUMN spends DECIMAL(15,2);
```

You'll see this in your console logs.

### **Step 6: Test It!**

1. **Delete old test campaigns** (they have corrupted data)
2. **Create a new campaign** with:
   - Audience Size: **6000**
   - TV Spends: **6000**
3. **Verify** - Both should show as **6000**, not **5998**! ✅

---

## 🎯 What Gets Fixed:

| Field | Old Type | New Type | Result |
|-------|----------|----------|--------|
| **spends** | Double | BigDecimal(15,2) | ✅ 6000 stays 6000 |
| **audienceSize** | Long | Long (already correct) | ✅ Already fine |

---

## ⚠️ Important Notes:

- ✅ `Campaign.audienceSize` already uses `Long` - no changes needed
- ✅ `TargetAudience` is already correct - no changes needed
- ❌ Only `CampaignMedium.spends` was using `Double` - this is the culprit!

---

## 🆘 If You Have Issues:

1. **Check console logs** for any Hibernate schema update errors
2. **Manually run SQL** if Hibernate doesn't auto-update:
   ```sql
   ALTER TABLE campaign_media MODIFY COLUMN spends DECIMAL(15,2);
   ```
3. **Verify column type** in MySQL:
   ```sql
   DESCRIBE campaign_media;
   ```
   The `spends` column should show `decimal(15,2)` not `double`

---

## ✨ After Fix:

- ✅ Enter 6000 → Stays 6000
- ✅ Enter 1234.56 → Stays 1234.56
- ✅ Enter 999999.99 → Stays 999999.99
- ✅ No more 5998, 5999.98, 199.98 weird values!

Good luck! 🚀
