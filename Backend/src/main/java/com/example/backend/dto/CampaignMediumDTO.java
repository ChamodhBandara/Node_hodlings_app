package com.example.backend.dto;



import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CampaignMediumDTO {
    private Long id;
    private String mediumType;
    private String commercialDuration;
    private Integer columns;
    private Integer centimeters;
    private String pageType;
    private Double spends;
}
