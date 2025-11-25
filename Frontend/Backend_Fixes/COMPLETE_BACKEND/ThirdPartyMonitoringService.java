package com.example.campaign.service;

import com.example.campaign.dto.ThirdPartyMonitoringDTO;
import com.example.campaign.entity.Campaign;
import com.example.campaign.entity.CampaignMedium;
import com.example.campaign.entity.ThirdPartyMonitoring;
import com.example.campaign.repository.CampaignRepository;
import com.example.campaign.repository.CampaignMediumRepository;
import com.example.campaign.repository.ThirdPartyMonitoringRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ThirdPartyMonitoringService {

    private final ThirdPartyMonitoringRepository monitoringRepository;
    private final CampaignRepository campaignRepository;
    private final CampaignMediumRepository campaignMediumRepository;

    // Get all monitoring records
    public List<ThirdPartyMonitoringDTO> getAllMonitoring() {
        return monitoringRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    // Get monitoring by ID
    public ThirdPartyMonitoringDTO getMonitoringById(Long id) {
        ThirdPartyMonitoring monitoring = monitoringRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Monitoring record not found with id: " + id));
        return convertToDTO(monitoring);
    }

    // Get monitoring records by campaign ID
    public List<ThirdPartyMonitoringDTO> getMonitoringByCampaignId(Long campaignId) {
        return monitoringRepository.findByCampaignId(campaignId).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    // Get monitoring records by campaign reference ID
    public List<ThirdPartyMonitoringDTO> getMonitoringByCampaignRefId(String campaignRefId) {
        return monitoringRepository.findByCampaignRefId(campaignRefId).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    // Create new monitoring record
    @Transactional
    public ThirdPartyMonitoringDTO createMonitoring(ThirdPartyMonitoringDTO dto) {
        ThirdPartyMonitoring monitoring = new ThirdPartyMonitoring();

        // Set campaign (required)
        Campaign campaign = campaignRepository.findById(dto.getCampaignId())
                .orElseThrow(() -> new RuntimeException("Campaign not found with id: " + dto.getCampaignId()));
        monitoring.setCampaign(campaign);

        // Auto-populate campaign reference ID and name
        monitoring.setCampaignRefId(campaign.getCampaignId());
        monitoring.setCampaignName(campaign.getCampaignName());

        // Set campaign medium if provided
        if (dto.getCampaignMediumId() != null) {
            CampaignMedium campaignMedium = campaignMediumRepository.findById(dto.getCampaignMediumId())
                    .orElseThrow(() -> new RuntimeException(
                            "Campaign Medium not found with id: " + dto.getCampaignMediumId()));
            monitoring.setCampaignMedium(campaignMedium);
        }

        // Set all other fields
        monitoring.setMedium(dto.getMedium());
        monitoring.setChannel(dto.getChannel());
        monitoring.setType(dto.getType());
        monitoring.setCommercialDurationSec(dto.getCommercialDurationSec());
        monitoring.setCommercialSpots(dto.getCommercialSpots());
        monitoring.setPlannedDurationSec(dto.getPlannedDurationSec());
        monitoring.setPlannedSpots(dto.getPlannedSpots());
        monitoring.setAiredDurationSec(dto.getAiredDurationSec());
        monitoring.setAiredSpots(dto.getAiredSpots());
        monitoring.setMissedDurationSec(dto.getMissedDurationSec());
        monitoring.setMissedSpots(dto.getMissedSpots());

        ThirdPartyMonitoring saved = monitoringRepository.save(monitoring);
        return convertToDTO(saved);
    }

    // Update monitoring record
    @Transactional
    public ThirdPartyMonitoringDTO updateMonitoring(Long id, ThirdPartyMonitoringDTO dto) {
        ThirdPartyMonitoring monitoring = monitoringRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Monitoring record not found with id: " + id));

        // Update campaign if changed
        if (dto.getCampaignId() != null && !dto.getCampaignId().equals(monitoring.getCampaign().getId())) {
            Campaign campaign = campaignRepository.findById(dto.getCampaignId())
                    .orElseThrow(() -> new RuntimeException("Campaign not found with id: " + dto.getCampaignId()));
            monitoring.setCampaign(campaign);
            monitoring.setCampaignRefId(campaign.getCampaignId());
            monitoring.setCampaignName(campaign.getCampaignName());
        }

        // Update campaign medium if provided
        if (dto.getCampaignMediumId() != null) {
            CampaignMedium campaignMedium = campaignMediumRepository.findById(dto.getCampaignMediumId())
                    .orElseThrow(() -> new RuntimeException(
                            "Campaign Medium not found with id: " + dto.getCampaignMediumId()));
            monitoring.setCampaignMedium(campaignMedium);
        }

        // Update all other fields
        monitoring.setMedium(dto.getMedium());
        monitoring.setChannel(dto.getChannel());
        monitoring.setType(dto.getType());
        monitoring.setCommercialDurationSec(dto.getCommercialDurationSec());
        monitoring.setCommercialSpots(dto.getCommercialSpots());
        monitoring.setPlannedDurationSec(dto.getPlannedDurationSec());
        monitoring.setPlannedSpots(dto.getPlannedSpots());
        monitoring.setAiredDurationSec(dto.getAiredDurationSec());
        monitoring.setAiredSpots(dto.getAiredSpots());
        monitoring.setMissedDurationSec(dto.getMissedDurationSec());
        monitoring.setMissedSpots(dto.getMissedSpots());

        ThirdPartyMonitoring updated = monitoringRepository.save(monitoring);
        return convertToDTO(updated);
    }

    // Delete monitoring record
    @Transactional
    public void deleteMonitoring(Long id) {
        if (!monitoringRepository.existsById(id)) {
            throw new RuntimeException("Monitoring record not found with id: " + id);
        }
        monitoringRepository.deleteById(id);
    }

    // Convert Entity to DTO
    private ThirdPartyMonitoringDTO convertToDTO(ThirdPartyMonitoring monitoring) {
        ThirdPartyMonitoringDTO dto = new ThirdPartyMonitoringDTO();
        dto.setId(monitoring.getId());
        dto.setCampaignId(monitoring.getCampaign().getId());
        dto.setCampaignMediumId(monitoring.getCampaignMedium() != null ? monitoring.getCampaignMedium().getId() : null);
        dto.setCampaignRefId(monitoring.getCampaignRefId());
        dto.setCampaignName(monitoring.getCampaignName());
        dto.setMedium(monitoring.getMedium());
        dto.setChannel(monitoring.getChannel());
        dto.setType(monitoring.getType());
        dto.setCommercialDurationSec(monitoring.getCommercialDurationSec());
        dto.setCommercialSpots(monitoring.getCommercialSpots());
        dto.setPlannedDurationSec(monitoring.getPlannedDurationSec());
        dto.setPlannedSpots(monitoring.getPlannedSpots());
        dto.setAiredDurationSec(monitoring.getAiredDurationSec());
        dto.setAiredSpots(monitoring.getAiredSpots());
        dto.setMissedDurationSec(monitoring.getMissedDurationSec());
        dto.setMissedSpots(monitoring.getMissedSpots());
        dto.setCreatedAt(monitoring.getCreatedAt());
        dto.setUpdatedAt(monitoring.getUpdatedAt());
        return dto;
    }
}
