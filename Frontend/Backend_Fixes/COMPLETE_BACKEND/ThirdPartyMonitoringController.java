package com.example.campaign.controller;

import com.example.campaign.dto.ThirdPartyMonitoringDTO;
import com.example.campaign.service.ThirdPartyMonitoringService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/monitoring")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class ThirdPartyMonitoringController {

    private final ThirdPartyMonitoringService monitoringService;

    // Get all monitoring records
    @GetMapping
    public ResponseEntity<List<ThirdPartyMonitoringDTO>> getAllMonitoring() {
        List<ThirdPartyMonitoringDTO> monitoring = monitoringService.getAllMonitoring();
        return ResponseEntity.ok(monitoring);
    }

    // Get monitoring by ID
    @GetMapping("/{id}")
    public ResponseEntity<ThirdPartyMonitoringDTO> getMonitoringById(@PathVariable Long id) {
        ThirdPartyMonitoringDTO monitoring = monitoringService.getMonitoringById(id);
        return ResponseEntity.ok(monitoring);
    }

    // Get monitoring by campaign ID
    @GetMapping("/campaign/{campaignId}")
    public ResponseEntity<List<ThirdPartyMonitoringDTO>> getMonitoringByCampaignId(@PathVariable Long campaignId) {
        List<ThirdPartyMonitoringDTO> monitoring = monitoringService.getMonitoringByCampaignId(campaignId);
        return ResponseEntity.ok(monitoring);
    }

    // Get monitoring by campaign reference ID
    @GetMapping("/campaign-ref/{campaignRefId}")
    public ResponseEntity<List<ThirdPartyMonitoringDTO>> getMonitoringByCampaignRefId(
            @PathVariable String campaignRefId) {
        List<ThirdPartyMonitoringDTO> monitoring = monitoringService.getMonitoringByCampaignRefId(campaignRefId);
        return ResponseEntity.ok(monitoring);
    }

    // Create new monitoring record
    @PostMapping
    public ResponseEntity<ThirdPartyMonitoringDTO> createMonitoring(@RequestBody ThirdPartyMonitoringDTO dto) {
        ThirdPartyMonitoringDTO created = monitoringService.createMonitoring(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    // Update monitoring record
    @PutMapping("/{id}")
    public ResponseEntity<ThirdPartyMonitoringDTO> updateMonitoring(
            @PathVariable Long id,
            @RequestBody ThirdPartyMonitoringDTO dto) {
        ThirdPartyMonitoringDTO updated = monitoringService.updateMonitoring(id, dto);
        return ResponseEntity.ok(updated);
    }

    // Delete monitoring record
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMonitoring(@PathVariable Long id) {
        monitoringService.deleteMonitoring(id);
        return ResponseEntity.noContent().build();
    }
}
