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

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "campaign_id", nullable = false)
    @JsonIgnore
    private Campaign campaign;
}
