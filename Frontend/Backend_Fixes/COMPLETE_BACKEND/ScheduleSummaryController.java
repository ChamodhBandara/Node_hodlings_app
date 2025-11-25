package com.example.backend.controller;

import com.example.backend.dto.ScheduleSummaryDTO;
import com.example.backend.service.ScheduleSummaryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/schedules")
@CrossOrigin(origins = "http://localhost:5173")
public class ScheduleSummaryController {

    @Autowired
    private ScheduleSummaryService scheduleSummaryService;

    @GetMapping
    public ResponseEntity<List<ScheduleSummaryDTO>> getAllScheduleSummaries() {
        List<ScheduleSummaryDTO> schedules = scheduleSummaryService.getAllScheduleSummaries();
        return ResponseEntity.ok(schedules);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ScheduleSummaryDTO> getScheduleSummaryById(@PathVariable Long id) {
        try {
            ScheduleSummaryDTO schedule = scheduleSummaryService.getScheduleSummaryById(id);
            return ResponseEntity.ok(schedule);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/campaign/{campaignId}")
    public ResponseEntity<List<ScheduleSummaryDTO>> getScheduleSummariesByCampaignId(@PathVariable Long campaignId) {
        List<ScheduleSummaryDTO> schedules = scheduleSummaryService.getScheduleSummariesByCampaignId(campaignId);
        return ResponseEntity.ok(schedules);
    }

    @GetMapping("/campaign-ref/{campaignRefId}")
    public ResponseEntity<List<ScheduleSummaryDTO>> getScheduleSummariesByCampaignRefId(
            @PathVariable String campaignRefId) {
        List<ScheduleSummaryDTO> schedules = scheduleSummaryService.getScheduleSummariesByCampaignRefId(campaignRefId);
        return ResponseEntity.ok(schedules);
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<List<ScheduleSummaryDTO>> getScheduleSummariesByStatus(@PathVariable String status) {
        List<ScheduleSummaryDTO> schedules = scheduleSummaryService.getScheduleSummariesByStatus(status);
        return ResponseEntity.ok(schedules);
    }

    @PostMapping
    public ResponseEntity<ScheduleSummaryDTO> createScheduleSummary(@RequestBody ScheduleSummaryDTO dto) {
        try {
            ScheduleSummaryDTO created = scheduleSummaryService.createScheduleSummary(dto);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<ScheduleSummaryDTO> updateScheduleSummary(@PathVariable Long id,
            @RequestBody ScheduleSummaryDTO dto) {
        try {
            ScheduleSummaryDTO updated = scheduleSummaryService.updateScheduleSummary(id, dto);
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteScheduleSummary(@PathVariable Long id) {
        try {
            scheduleSummaryService.deleteScheduleSummary(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
}
