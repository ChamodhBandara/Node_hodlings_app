package com.example.backend.servicers;

import com.example.backend.dto.AgencyMonitoringDTO;
import com.example.backend.entities.AgencyMonitoring;
import com.example.backend.entities.Campaign;
import com.example.backend.entities.CampaignMedium;
import com.example.backend.repositories.AgencyMonitoringRepository;
import com.example.backend.repositories.CampaignRepository;
import com.example.backend.repositories.CampaignMediumRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class AgencyMonitoringService {

    @Autowired
    private AgencyMonitoringRepository repository;

    @Autowired
    private CampaignRepository campaignRepository;

    @Autowired
    private CampaignMediumRepository campaignMediumRepository;

    public List<AgencyMonitoringDTO> getAllMonitoring() {
        return repository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public AgencyMonitoringDTO getMonitoringById(Long id) {
        AgencyMonitoring monitoring = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Agency Monitoring not found"));
        return convertToDTO(monitoring);
    }

    public List<AgencyMonitoringDTO> getMonitoringByCampaignId(Long campaignId) {
        return repository.findByCampaignId(campaignId).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<AgencyMonitoringDTO> getMonitoringByCampaignRefId(String campaignRefId) {
        return repository.findByCampaignRefId(campaignRefId).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public AgencyMonitoringDTO createMonitoring(AgencyMonitoringDTO dto) {
        AgencyMonitoring monitoring = new AgencyMonitoring();
        return saveMonitoring(monitoring, dto);
    }

    public AgencyMonitoringDTO updateMonitoring(Long id, AgencyMonitoringDTO dto) {
        AgencyMonitoring monitoring = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Agency Monitoring not found"));
        return saveMonitoring(monitoring, dto);
    }

    public void deleteMonitoring(Long id) {
        repository.deleteById(id);
    }

    private AgencyMonitoringDTO saveMonitoring(AgencyMonitoring monitoring, AgencyMonitoringDTO dto) {
        // Set Campaign
        if (dto.getCampaignId() != null) {
            Campaign campaign = campaignRepository.findById(dto.getCampaignId())
                    .orElseThrow(() -> new RuntimeException("Campaign not found"));
            monitoring.setCampaign(campaign);

            // Auto-populate display fields - FIXED: Use correct field name
            monitoring.setCampaignRefId(campaign.getCampaignId());
            monitoring.setCampaignName(campaign.getCampaignName());
        }

        // Set CampaignMedium if provided
        if (dto.getCampaignMediumId() != null) {
            CampaignMedium campaignMedium = campaignMediumRepository.findById(dto.getCampaignMediumId())
                    .orElseThrow(() -> new RuntimeException("Campaign Medium not found"));
            monitoring.setCampaignMedium(campaignMedium);

            // Auto-populate medium - FIXED: Use mediumType field
            monitoring.setMedium(campaignMedium.getMediumType());
        }

        // Set Medium and Channel from DTO (user input or auto-populated)
        monitoring.setMedium(dto.getMedium() != null ? dto.getMedium() : "");
        monitoring.setChannel(dto.getChannel() != null ? dto.getChannel() : "");

        monitoring.setType(dto.getType());
        monitoring.setScheduledSpots(dto.getScheduledSpots());
        monitoring.setScheduledSeconds(dto.getScheduledSeconds());
        monitoring.setAiredSpots(dto.getAiredSpots());
        monitoring.setAiredSeconds(dto.getAiredSeconds());
        monitoring.setVarianceSpots(dto.getVarianceSpots());
        monitoring.setVarianceSeconds(dto.getVarianceSeconds());
        monitoring.setMakegoodsSpots(dto.getMakegoodsSpots());
        monitoring.setMakegoodsSeconds(dto.getMakegoodsSeconds());
        monitoring.setRescheduledAiredSpots(dto.getRescheduledAiredSpots());
        monitoring.setRescheduledAiredSeconds(dto.getRescheduledAiredSeconds());

        AgencyMonitoring saved = repository.save(monitoring);
        return convertToDTO(saved);
    }

    private AgencyMonitoringDTO convertToDTO(AgencyMonitoring monitoring) {
        AgencyMonitoringDTO dto = new AgencyMonitoringDTO();
        dto.setId(monitoring.getId());
        dto.setCampaignId(monitoring.getCampaign().getId());
        dto.setCampaignRefId(monitoring.getCampaignRefId());
        dto.setCampaignName(monitoring.getCampaignName());
        dto.setMedium(monitoring.getMedium());
        dto.setChannel(monitoring.getChannel());

        if (monitoring.getCampaignMedium() != null) {
            dto.setCampaignMediumId(monitoring.getCampaignMedium().getId());
        }

        dto.setType(monitoring.getType());
        dto.setScheduledSpots(monitoring.getScheduledSpots());
        dto.setScheduledSeconds(monitoring.getScheduledSeconds());
        dto.setAiredSpots(monitoring.getAiredSpots());
        dto.setAiredSeconds(monitoring.getAiredSeconds());
        dto.setVarianceSpots(monitoring.getVarianceSpots());
        dto.setVarianceSeconds(monitoring.getVarianceSeconds());
        dto.setMakegoodsSpots(monitoring.getMakegoodsSpots());
        dto.setMakegoodsSeconds(monitoring.getMakegoodsSeconds());
        dto.setRescheduledAiredSpots(monitoring.getRescheduledAiredSpots());
        dto.setRescheduledAiredSeconds(monitoring.getRescheduledAiredSeconds());

        return dto;
    }
}
