package com.example.backend.entities;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "schedule_summary")
public class ScheduleSummary {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Foreign key relationships - These will be populated from Campaign and
    // CampaignMedium
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "campaign_id", nullable = false)
    @JsonIgnore
    private Campaign campaign;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "campaign_medium_id")
    @JsonIgnore
    private CampaignMedium campaignMedium;

    // Denormalized fields for quick access (populated from relationships)
    @Column(name = "campaign_ref_id")
    private String campaignRefId; // From Campaign.campaignId

    @Column(name = "campaign_name")
    private String campaignName; // From Campaign.campaignName

    @Column(name = "medium")
    private String medium; // From CampaignMedium.mediumType

    @Column(name = "channel")
    private String channel; // User input or from related Channel entity

    // Manual input fields
    @Column(name = "sponsorship")
    private String sponsorship;

    @Column(name = "frequency")
    private String frequency;

    @Column(name = "rate_card_value", precision = 15, scale = 2)
    private BigDecimal rateCardValue;

    @Column(name = "actual_value", precision = 15, scale = 2)
    private BigDecimal actualValue;

    @Column(name = "saving", precision = 15, scale = 2)
    private BigDecimal saving;

    @Column(name = "url", length = 500)
    private String url;

    @Column(name = "estimate_number")
    private String estimateNumber;

    @Column(name = "status")
    private String status; // Pending, Approved, Completed, Cancelled
}
