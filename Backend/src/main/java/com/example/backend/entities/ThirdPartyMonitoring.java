package com.example.backend.entities;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "third_party_monitoring")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ThirdPartyMonitoring {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Foreign key to Campaign (required)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "campaign_id", nullable = false)
    private Campaign campaign;

    // Foreign key to CampaignMedium (optional - for specific medium tracking)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "campaign_medium_id")
    private CampaignMedium campaignMedium;

    // Display-only fields (denormalized for performance)
    @Column(name = "campaign_ref_id", length = 100)
    private String campaignRefId;

    @Column(name = "campaign_name", length = 200)
    private String campaignName;

    @Column(name = "medium", length = 50)
    private String medium;

    @Column(name = "channel", length = 100)
    private String channel;

    // Type: Commercial, VAL, Total
    @Column(name = "type", length = 50)
    private String type;

    // Commercial metrics
    @Column(name = "commercial_duration_sec")
    private Integer commercialDurationSec;

    @Column(name = "commercial_spots")
    private Integer commercialSpots;

    // Planned metrics
    @Column(name = "planned_duration_sec")
    private Integer plannedDurationSec;

    @Column(name = "planned_spots")
    private Integer plannedSpots;

    // Aired metrics
    @Column(name = "aired_duration_sec")
    private Integer airedDurationSec;

    @Column(name = "aired_spots")
    private Integer airedSpots;

    // Missed metrics
    @Column(name = "missed_duration_sec")
    private Integer missedDurationSec;

    @Column(name = "missed_spots")
    private Integer missedSpots;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
