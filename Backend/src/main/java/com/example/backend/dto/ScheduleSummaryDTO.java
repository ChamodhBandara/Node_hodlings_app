package com.example.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ScheduleSummaryDTO {

    private Long id;

    // Foreign key IDs
    private Long campaignId; // FK to Campaign.id
    private Long campaignMediumId; // FK to CampaignMedium.id

    // Display fields (populated from relationships)
    private String campaignRefId; // Campaign.campaignId (the string ID)
    private String campaignName; // Campaign.campaignName
    private String medium; // CampaignMedium.mediumType
    private String channel; // User input or Channel name

    // Manual input fields
    private String sponsorship;
    private String frequency;
    private BigDecimal rateCardValue;
    private BigDecimal actualValue;
    private BigDecimal saving;
    private String url;
    private String estimateNumber;
    private String status;
}
