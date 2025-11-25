package com.example.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CampaignScheduleDTO {
    private String campaignId;
    private String campaignName;
    private String medium;
    private String channel;
    private String sponsorship;
    private Integer frequency;
    private Double rateCardValue;
    private Double actualValue;
    private Double saving;
    private String url;
    private String estimateNumber;
    private String status; // "Completed", "Estimated", "Pending"
}
