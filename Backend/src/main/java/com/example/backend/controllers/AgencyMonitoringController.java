package com.example.backend.controllers;

import com.example.backend.dto.AgencyMonitoringDTO;
import com.example.backend.servicers.AgencyMonitoringService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/agency-monitoring")
@CrossOrigin(origins = "*")
public class AgencyMonitoringController {

    @Autowired
    private AgencyMonitoringService service;

    @GetMapping
    public ResponseEntity<List<AgencyMonitoringDTO>> getAllMonitoring() {
        return ResponseEntity.ok(service.getAllMonitoring());
    }

    @GetMapping("/{id}")
    public ResponseEntity<AgencyMonitoringDTO> getMonitoringById(@PathVariable Long id) {
        return ResponseEntity.ok(service.getMonitoringById(id));
    }

    @GetMapping("/campaign/{campaignId}")
    public ResponseEntity<List<AgencyMonitoringDTO>> getMonitoringByCampaign(@PathVariable Long campaignId) {
        return ResponseEntity.ok(service.getMonitoringByCampaignId(campaignId));
    }

    @GetMapping("/campaign-ref/{campaignRefId}")
    public ResponseEntity<List<AgencyMonitoringDTO>> getMonitoringByCampaignRefId(@PathVariable String campaignRefId) {
        return ResponseEntity.ok(service.getMonitoringByCampaignRefId(campaignRefId));
    }

    @PostMapping
    public ResponseEntity<AgencyMonitoringDTO> createMonitoring(@RequestBody AgencyMonitoringDTO dto) {
        return ResponseEntity.ok(service.createMonitoring(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<AgencyMonitoringDTO> updateMonitoring(@PathVariable Long id,
                                                                @RequestBody AgencyMonitoringDTO dto) {
        return ResponseEntity.ok(service.updateMonitoring(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMonitoring(@PathVariable Long id) {
        service.deleteMonitoring(id);
        return ResponseEntity.ok().build();
    }
}
