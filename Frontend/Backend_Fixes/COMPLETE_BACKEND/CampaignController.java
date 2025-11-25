package com.example.backend.controllers;

import com.example.backend.dto.CampaignDTO;
import com.example.backend.dto.CampaignScheduleDTO;
import com.example.backend.servicers.CampaignService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/campaigns")
@CrossOrigin(origins = "*")
public class CampaignController {

    @Autowired
    private CampaignService campaignService;

    @PostMapping
    public ResponseEntity<CampaignDTO> createCampaign(@RequestBody CampaignDTO campaignDTO) {
        CampaignDTO createdCampaign = campaignService.createCampaign(campaignDTO);
        return ResponseEntity.ok(createdCampaign);
    }

    @GetMapping
    public ResponseEntity<List<CampaignDTO>> getAllCampaigns() {
        List<CampaignDTO> campaigns = campaignService.getAllCampaigns();
        return ResponseEntity.ok(campaigns);
    }

    @GetMapping("/{id}")
    public ResponseEntity<CampaignDTO> getCampaignById(@PathVariable Long id) {
        CampaignDTO campaign = campaignService.getCampaignById(id);
        return ResponseEntity.ok(campaign);
    }

    @GetMapping("/client/{clientId}")
    public ResponseEntity<List<CampaignDTO>> getCampaignsByClientId(@PathVariable Long clientId) {
        List<CampaignDTO> campaigns = campaignService.getCampaignsByClientId(clientId);
        return ResponseEntity.ok(campaigns);
    }

    @PutMapping("/{id}")
    public ResponseEntity<CampaignDTO> updateCampaign(@PathVariable Long id, @RequestBody CampaignDTO campaignDTO) {
        CampaignDTO updatedCampaign = campaignService.updateCampaign(id, campaignDTO);
        return ResponseEntity.ok(updatedCampaign);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCampaign(@PathVariable Long id) {
        campaignService.deleteCampaign(id);
        return ResponseEntity.noContent().build();
    }

    // Schedule Summary Endpoints
    @GetMapping("/schedule-summary")
    public ResponseEntity<List<CampaignScheduleDTO>> getCampaignScheduleSummary() {
        List<CampaignScheduleDTO> scheduleSummary = campaignService.getCampaignScheduleSummary();
        return ResponseEntity.ok(scheduleSummary);
    }

    @GetMapping("/schedule-summary/{campaignId}")
    public ResponseEntity<List<CampaignScheduleDTO>> getCampaignScheduleSummaryById(@PathVariable Long campaignId) {
        List<CampaignScheduleDTO> scheduleSummary = campaignService.getCampaignScheduleSummaryById(campaignId);
        return ResponseEntity.ok(scheduleSummary);
    }
}
