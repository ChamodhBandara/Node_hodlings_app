# Quick Fix - Port Issue

## Problem
CampaignManagement uses port **8080**, but your API is on port **8081**

## Quick Test
Open browser and check:
- ❌ http://localhost:8080/api/campaigns/client/1 (doesn't work)
- ✅ http://localhost:8081/api/campaigns/client/1 (should work if backend exists)

## Two Options:

### Option 1: Change Frontend to Use 8081 (Recommended)
I can change all `8080` to `8081` in CampaignManagement.jsx

### Option 2: Check if Backend Has Campaign Endpoints
Your backend needs these endpoints:
```
GET  http://localhost:8081/api/campaigns/client/{clientId}
POST http://localhost:8081/api/campaigns/client/{clientId}
PUT  http://localhost:8081/api/campaigns/{id}
DELETE http://localhost:8081/api/campaigns/{id}
```

## What do you want me to do?
1. Just change port 8080 → 8081 (simple fix)
2. Create full backend code for you
3. Both?

Tell me and I'll do it right now!
