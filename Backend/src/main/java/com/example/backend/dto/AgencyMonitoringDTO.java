package com.example.backend.dto;

import lombok.Data;

@Data
public class AgencyMonitoringDTO {
    private Long id;
    private Long campaignId;
    private String campaignRefId;
    private String campaignName;
    private String medium;
    private String channel;
    private Long campaignMediumId;
    private String type;

    // Scheduled
    private Integer scheduledSpots;
    private Integer scheduledSeconds;

    // Aired
    private Integer airedSpots;
    private Integer airedSeconds;

    // Variance
    private Integer varianceSpots;
    private Integer varianceSeconds;

    // Makegoods
    private Integer makegoodsSpots;
    private Integer makegoodsSeconds;

    // Rescheduled & Aired
    private Integer rescheduledAiredSpots;
    private Integer rescheduledAiredSeconds;
}
