package com.example.campaign.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ThirdPartyMonitoringDTO {

    private Long id;

    // Foreign keys
    private Long campaignId;
    private Long campaignMediumId;

    // Display fields
    private String campaignRefId;
    private String campaignName;
    private String medium;
    private String channel;

    // Type
    private String type; // Commercial, VAL, Total

    // Commercial metrics
    private Integer commercialDurationSec;
    private Integer commercialSpots;

    // Planned metrics
    private Integer plannedDurationSec;
    private Integer plannedSpots;

    // Aired metrics
    private Integer airedDurationSec;
    private Integer airedSpots;

    // Missed metrics
    private Integer missedDurationSec;
    private Integer missedSpots;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
