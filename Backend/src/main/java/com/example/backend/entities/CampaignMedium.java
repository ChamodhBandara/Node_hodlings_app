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
@Table(name = "campaign_media")
public class CampaignMedium {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String mediumType; // TV, RADIO, PRESS, MAGAZINE, CINEMA, DIGITAL, LCD_SCREEN

    // For TV, Radio, Cinema, Digital, LCD Screen
    private String commercialDuration;

    // For Press
    private Integer columns;
    private Integer centimeters;

    // For Magazine
    private String pageType; // FULL, HALF, QUARTER

    // Spends for all mediums - FIXED: Changed from Double to BigDecimal for exact precision
    @Column(precision = 15, scale = 2)
    private BigDecimal spends;

    // Schedule Summary Fields - All user input
    @Column(name = "sponsorship")
    private String sponsorship;

    @Column(name = "frequency")
    private Integer frequency;

    @Column(name = "rate_card_value", precision = 15, scale = 2)
    private BigDecimal rateCardValue;

    @Column(name = "actual_value", precision = 15, scale = 2)
    private BigDecimal actualValue;

    @Column(name = "saving", precision = 15, scale = 2)
    private BigDecimal saving;

    @Column(name = "url")
    private String url;

    @Column(name = "estimate_number")
    private String estimateNumber;

    @Column(name = "status")
    private String status;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "campaign_id", nullable = false)
    @JsonIgnore
    private Campaign campaign;
}
