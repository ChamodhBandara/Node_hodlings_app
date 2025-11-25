# ✅ PORT FIXED - 8080 → 8081

## What I Changed

Changed all API calls in `CampaignManagement.jsx` from port **8080** to port **8081**:

### Fixed Endpoints:

1. ✅ `http://localhost:8081/api/admin/clients/{clientId}` - Fetch client info
2. ✅ `http://localhost:8081/api/campaigns/client/{clientId}` - Fetch campaigns
3. ✅ `http://localhost:8081/api/campaigns/{id}` - Delete campaign
4. ✅ `http://localhost:8081/api/campaigns/{id}` - Update campaign
5. ✅ `http://localhost:8081/api/campaigns/client/{clientId}` - Create campaign

## Now Test:

### Step 1: Check Backend Exists
Open in browser:
```
http://localhost:8081/api/campaigns/client/1
```

**Expected Results:**
- ✅ `[]` (empty array) = Backend works! Proceed to Step 2
- ✅ `[{...}]` (campaign data) = Backend works! Proceed to Step 2
- ❌ `404 Not Found` = Backend endpoint missing (see Step 3)
- ❌ `Cannot GET` = Backend not running

### Step 2: Test Frontend (if backend works)
1. Start frontend: `npm run dev`
2. Login as admin
3. Go to Clients page
4. Click on a client to expand
5. Click "Manage Campaigns" button (if it exists)
6. Should show campaign page with client name!

### Step 3: If Backend Missing
You need to create these backend endpoints:

```java
@RestController
@RequestMapping("/api/campaigns")
@CrossOrigin(origins = "http://localhost:5173")
public class CampaignController {
    
    @GetMapping("/client/{clientId}")
    public ResponseEntity<List<Campaign>> getCampaignsByClient(@PathVariable Long clientId) {
        // Your code to get campaigns by client
        return ResponseEntity.ok(campaigns);
    }
    
    @PostMapping("/client/{clientId}")
    public ResponseEntity<Campaign> createCampaign(@PathVariable Long clientId, @RequestBody Campaign campaign) {
        // Your code to create campaign
        return ResponseEntity.ok(campaign);
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Campaign> updateCampaign(@PathVariable Long id, @RequestBody Campaign campaign) {
        // Your code to update campaign
        return ResponseEntity.ok(campaign);
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCampaign(@PathVariable Long id) {
        // Your code to delete campaign
        return ResponseEntity.ok().build();
    }
}
```

## Quick Troubleshooting

### Still seeing blank UI?
1. Press F12 in browser
2. Check Console tab for errors
3. Check Network tab - look for failed API calls
4. Share the error message with me

### Getting CORS errors?
Add this to your Campaign Controller:
```java
@CrossOrigin(origins = "http://localhost:5173")
```

### Backend endpoints don't exist?
Let me know and I'll provide complete backend code!

## Summary

✅ **Frontend Fixed** - Now uses correct port 8081
⚠️ **Backend Needed** - Must have Campaign endpoints

Try it now and let me know what happens!
