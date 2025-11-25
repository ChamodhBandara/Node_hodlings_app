package com.example.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CampaignDTO {
    private Long id;
    private String campaignId;
    private String campaignName;
    private LocalDate startDate;
    private LocalDate endDate;
    private Long audienceSize;
    private String marketingObjectives;
    private String communicationObjectives;
    private String other;
    private Long clientId;
    private String clientName;
    private List<TargetAudienceDTO> targetAudiences;
    private List<CampaignMediumDTO> campaignMedia;
}
