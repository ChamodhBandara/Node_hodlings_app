package com.example.backend.entities;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "agency_monitoring")
@Data
public class AgencyMonitoring {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Foreign Keys with Display-only fields
    @ManyToOne
    @JoinColumn(name = "campaign_id", nullable = false)
    private Campaign campaign;

    @Column(name = "campaign_ref_id")
    private String campaignRefId;

    @Column(name = "campaign_name")
    private String campaignName;

    @Column(name = "medium")
    private String medium;

    @Column(name = "channel")
    private String channel;

    @ManyToOne
    @JoinColumn(name = "campaign_medium_id")
    private CampaignMedium campaignMedium;

    // Type field
    @Column(name = "type")
    private String type; // Commercial, VAL, Total

    // Scheduled metrics
    @Column(name = "scheduled_spots")
    private Integer scheduledSpots;

    @Column(name = "scheduled_seconds")
    private Integer scheduledSeconds;

    // Aired metrics
    @Column(name = "aired_spots")
    private Integer airedSpots;

    @Column(name = "aired_seconds")
    private Integer airedSeconds;

    // Variance metrics
    @Column(name = "variance_spots")
    private Integer varianceSpots;

    @Column(name = "variance_seconds")
    private Integer varianceSeconds;

    // Makegoods metrics
    @Column(name = "makegoods_spots")
    private Integer makegoodsSpots;

    @Column(name = "makegoods_seconds")
    private Integer makegoodsSeconds;

    // Rescheduled & Aired metrics (5th group - full width)
    @Column(name = "rescheduled_aired_spots")
    private Integer rescheduledAiredSpots;

    @Column(name = "rescheduled_aired_seconds")
    private Integer rescheduledAiredSeconds;
}
