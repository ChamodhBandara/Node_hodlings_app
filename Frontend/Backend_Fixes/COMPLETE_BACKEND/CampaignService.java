package com.example.backend.servicers;

import com.example.backend.dto.CampaignDTO;
import com.example.backend.dto.CampaignMediumDTO;
import com.example.backend.dto.CampaignScheduleDTO;
import com.example.backend.dto.TargetAudienceDTO;
import com.example.backend.entities.Campaign;
import com.example.backend.entities.CampaignMedium;
import com.example.backend.entities.Client;
import com.example.backend.entities.TargetAudience;
import com.example.backend.repositories.CampaignRepository;
import com.example.backend.repositories.ClientRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class CampaignService {

    @Autowired
    private CampaignRepository campaignRepository;

    @Autowired
    private ClientRepository clientRepository;

    @Transactional
    public CampaignDTO createCampaign(CampaignDTO campaignDTO) {
        if (campaignRepository.existsByCampaignId(campaignDTO.getCampaignId())) {
            throw new RuntimeException("Campaign ID already exists");
        }

        Client client = clientRepository.findById(campaignDTO.getClientId())
                .orElseThrow(() -> new RuntimeException("Client not found"));

        Campaign campaign = new Campaign();
        campaign.setCampaignId(campaignDTO.getCampaignId());
        campaign.setCampaignName(campaignDTO.getCampaignName());
        campaign.setStartDate(campaignDTO.getStartDate());
        campaign.setEndDate(campaignDTO.getEndDate());
        campaign.setAudienceSize(campaignDTO.getAudienceSize());
        campaign.setMarketingObjectives(campaignDTO.getMarketingObjectives());
        campaign.setCommunicationObjectives(campaignDTO.getCommunicationObjectives());
        campaign.setOther(campaignDTO.getOther());
        campaign.setClient(client);

        // Add target audiences
        if (campaignDTO.getTargetAudiences() != null) {
            for (TargetAudienceDTO taDTO : campaignDTO.getTargetAudiences()) {
                TargetAudience ta = new TargetAudience();
                ta.setAudienceName(taDTO.getAudienceName());
                ta.setCampaign(campaign);
                campaign.getTargetAudiences().add(ta);
            }
        }

        // Add campaign media
        if (campaignDTO.getCampaignMedia() != null) {
            for (CampaignMediumDTO cmDTO : campaignDTO.getCampaignMedia()) {
                CampaignMedium cm = new CampaignMedium();
                cm.setMediumType(cmDTO.getMediumType());
                cm.setCommercialDuration(cmDTO.getCommercialDuration());
                cm.setColumns(cmDTO.getColumns());
                cm.setCentimeters(cmDTO.getCentimeters());
                cm.setPageType(cmDTO.getPageType());
                cm.setSpends(cmDTO.getSpends() != null ? BigDecimal.valueOf(cmDTO.getSpends()) : null);
                
                // Schedule Summary Fields - All manual input
                cm.setSponsorship(cmDTO.getSponsorship());
                cm.setFrequency(cmDTO.getFrequency());
                cm.setRateCardValue(cmDTO.getRateCardValue() != null ? BigDecimal.valueOf(cmDTO.getRateCardValue()) : null);
                cm.setActualValue(cmDTO.getActualValue() != null ? BigDecimal.valueOf(cmDTO.getActualValue()) : null);
                cm.setSaving(cmDTO.getSaving() != null ? BigDecimal.valueOf(cmDTO.getSaving()) : null);
                cm.setUrl(cmDTO.getUrl());
                cm.setEstimateNumber(cmDTO.getEstimateNumber());
                cm.setStatus(cmDTO.getStatus());
                
                cm.setCampaign(campaign);
                campaign.getCampaignMedia().add(cm);
            }
        }

        Campaign savedCampaign = campaignRepository.save(campaign);
        return convertToDTO(savedCampaign);
    }

    public List<CampaignDTO> getAllCampaigns() {
        return campaignRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public CampaignDTO getCampaignById(Long id) {
        Campaign campaign = campaignRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Campaign not found"));
        return convertToDTO(campaign);
    }

    public List<CampaignDTO> getCampaignsByClientId(Long clientId) {
        return campaignRepository.findByClientId(clientId).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public CampaignDTO updateCampaign(Long id, CampaignDTO campaignDTO) {
        Campaign campaign = campaignRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Campaign not found"));

        // Check if campaign ID is being changed and if it already exists
        if (!campaign.getCampaignId().equals(campaignDTO.getCampaignId()) &&
                campaignRepository.existsByCampaignId(campaignDTO.getCampaignId())) {
            throw new RuntimeException("Campaign ID already exists");
        }

        campaign.setCampaignId(campaignDTO.getCampaignId());
        campaign.setCampaignName(campaignDTO.getCampaignName());
        campaign.setStartDate(campaignDTO.getStartDate());
        campaign.setEndDate(campaignDTO.getEndDate());
        campaign.setAudienceSize(campaignDTO.getAudienceSize());
        campaign.setMarketingObjectives(campaignDTO.getMarketingObjectives());
        campaign.setCommunicationObjectives(campaignDTO.getCommunicationObjectives());
        campaign.setOther(campaignDTO.getOther());

        // Update client if changed
        if (!campaign.getClient().getId().equals(campaignDTO.getClientId())) {
            Client client = clientRepository.findById(campaignDTO.getClientId())
                    .orElseThrow(() -> new RuntimeException("Client not found"));
            campaign.setClient(client);
        }

        // Update target audiences
        campaign.getTargetAudiences().clear();
        if (campaignDTO.getTargetAudiences() != null) {
            for (TargetAudienceDTO taDTO : campaignDTO.getTargetAudiences()) {
                TargetAudience ta = new TargetAudience();
                ta.setAudienceName(taDTO.getAudienceName());
                ta.setCampaign(campaign);
                campaign.getTargetAudiences().add(ta);
            }
        }

        // Update campaign media
        campaign.getCampaignMedia().clear();
        if (campaignDTO.getCampaignMedia() != null) {
            for (CampaignMediumDTO cmDTO : campaignDTO.getCampaignMedia()) {
                CampaignMedium cm = new CampaignMedium();
                cm.setMediumType(cmDTO.getMediumType());
                cm.setCommercialDuration(cmDTO.getCommercialDuration());
                cm.setColumns(cmDTO.getColumns());
                cm.setCentimeters(cmDTO.getCentimeters());
                cm.setPageType(cmDTO.getPageType());
                cm.setSpends(cmDTO.getSpends() != null ? BigDecimal.valueOf(cmDTO.getSpends()) : null);
                
                // Schedule Summary Fields - All manual input
                cm.setSponsorship(cmDTO.getSponsorship());
                cm.setFrequency(cmDTO.getFrequency());
                cm.setRateCardValue(cmDTO.getRateCardValue() != null ? BigDecimal.valueOf(cmDTO.getRateCardValue()) : null);
                cm.setActualValue(cmDTO.getActualValue() != null ? BigDecimal.valueOf(cmDTO.getActualValue()) : null);
                cm.setSaving(cmDTO.getSaving() != null ? BigDecimal.valueOf(cmDTO.getSaving()) : null);
                cm.setUrl(cmDTO.getUrl());
                cm.setEstimateNumber(cmDTO.getEstimateNumber());
                cm.setStatus(cmDTO.getStatus());
                
                cm.setCampaign(campaign);
                campaign.getCampaignMedia().add(cm);
            }
        }

        Campaign updatedCampaign = campaignRepository.save(campaign);
        return convertToDTO(updatedCampaign);
    }

    @Transactional
    public void deleteCampaign(Long id) {
        if (!campaignRepository.existsById(id)) {
            throw new RuntimeException("Campaign not found");
        }
        campaignRepository.deleteById(id);
    }

    private CampaignDTO convertToDTO(Campaign campaign) {
        CampaignDTO dto = new CampaignDTO();
        dto.setId(campaign.getId());
        dto.setCampaignId(campaign.getCampaignId());
        dto.setCampaignName(campaign.getCampaignName());
        dto.setStartDate(campaign.getStartDate());
        dto.setEndDate(campaign.getEndDate());
        dto.setAudienceSize(campaign.getAudienceSize());
        dto.setMarketingObjectives(campaign.getMarketingObjectives());
        dto.setCommunicationObjectives(campaign.getCommunicationObjectives());
        dto.setOther(campaign.getOther());
        dto.setClientId(campaign.getClient().getId());
        dto.setClientName(campaign.getClient().getCompanyName());

        // Convert target audiences
        List<TargetAudienceDTO> targetAudienceDTOs = campaign.getTargetAudiences().stream()
                .map(ta -> new TargetAudienceDTO(ta.getId(), ta.getAudienceName()))
                .collect(Collectors.toList());
        dto.setTargetAudiences(targetAudienceDTOs);

        // Convert campaign media
        List<CampaignMediumDTO> campaignMediaDTOs = campaign.getCampaignMedia().stream()
                .map(cm -> {
                    CampaignMediumDTO cmDTO = new CampaignMediumDTO(
                            cm.getId(),
                            cm.getMediumType(),
                            cm.getCommercialDuration(),
                            cm.getColumns(),
                            cm.getCentimeters(),
                            cm.getPageType(),
                            cm.getSpends() != null ? cm.getSpends().doubleValue() : null
                    );
                    
                    // Schedule Summary Fields
                    cmDTO.setSponsorship(cm.getSponsorship());
                    cmDTO.setFrequency(cm.getFrequency());
                    cmDTO.setRateCardValue(cm.getRateCardValue() != null ? cm.getRateCardValue().doubleValue() : null);
                    cmDTO.setActualValue(cm.getActualValue() != null ? cm.getActualValue().doubleValue() : null);
                    cmDTO.setSaving(cm.getSaving() != null ? cm.getSaving().doubleValue() : null);
                    cmDTO.setUrl(cm.getUrl());
                    cmDTO.setEstimateNumber(cm.getEstimateNumber());
                    cmDTO.setStatus(cm.getStatus());
                    
                    return cmDTO;
                })
                .collect(Collectors.toList());
        dto.setCampaignMedia(campaignMediaDTOs);

        return dto;
    }
    
    // Schedule Summary Methods - No calculations, just display user input
    
    public List<CampaignScheduleDTO> getCampaignScheduleSummary() {
        List<Campaign> campaigns = campaignRepository.findAll();
        List<CampaignScheduleDTO> scheduleList = new ArrayList<>();
        
        for (Campaign campaign : campaigns) {
            // Just show individual media entries - exactly as you input them
            for (CampaignMedium media : campaign.getCampaignMedia()) {
                CampaignScheduleDTO dto = new CampaignScheduleDTO();
                dto.setCampaignId(campaign.getCampaignId());
                dto.setCampaignName(campaign.getCampaignName());
                dto.setMedium(media.getMediumType());
                
                // Get channel description from your input
                dto.setChannel(getChannelDescription(media));
                
                // All other fields come directly from CampaignMedium
                dto.setSponsorship(media.getSponsorship() != null ? media.getSponsorship() : "");
                dto.setFrequency(media.getFrequency() != null ? media.getFrequency() : 0);
                dto.setRateCardValue(media.getRateCardValue() != null ? media.getRateCardValue().doubleValue() : 0.0);
                dto.setActualValue(media.getActualValue() != null ? media.getActualValue().doubleValue() : 0.0);
                dto.setSaving(media.getSaving() != null ? media.getSaving().doubleValue() : 0.0);
                dto.setUrl(media.getUrl() != null ? media.getUrl() : "");
                dto.setEstimateNumber(media.getEstimateNumber() != null ? media.getEstimateNumber() : "");
                dto.setStatus(media.getStatus() != null ? media.getStatus() : "");
                
                scheduleList.add(dto);
            }
        }
        
        return scheduleList;
    }
    
    public List<CampaignScheduleDTO> getCampaignScheduleSummaryById(Long campaignId) {
        Campaign campaign = campaignRepository.findById(campaignId)
                .orElseThrow(() -> new RuntimeException("Campaign not found"));
        
        List<CampaignScheduleDTO> scheduleList = new ArrayList<>();
        
        for (CampaignMedium media : campaign.getCampaignMedia()) {
            CampaignScheduleDTO dto = new CampaignScheduleDTO();
            dto.setCampaignId(campaign.getCampaignId());
            dto.setCampaignName(campaign.getCampaignName());
            dto.setMedium(media.getMediumType());
            dto.setChannel(getChannelDescription(media));
            
            // Direct values from your input - no calculations
            dto.setSponsorship(media.getSponsorship() != null ? media.getSponsorship() : "");
            dto.setFrequency(media.getFrequency() != null ? media.getFrequency() : 0);
            dto.setRateCardValue(media.getRateCardValue() != null ? media.getRateCardValue().doubleValue() : 0.0);
            dto.setActualValue(media.getActualValue() != null ? media.getActualValue().doubleValue() : 0.0);
            dto.setSaving(media.getSaving() != null ? media.getSaving().doubleValue() : 0.0);
            dto.setUrl(media.getUrl() != null ? media.getUrl() : "");
            dto.setEstimateNumber(media.getEstimateNumber() != null ? media.getEstimateNumber() : "");
            dto.setStatus(media.getStatus() != null ? media.getStatus() : "");
            
            scheduleList.add(dto);
        }
        
        return scheduleList;
    }
    
    private String getChannelDescription(CampaignMedium media) {
        // Get channel info based on medium type
        switch (media.getMediumType()) {
            case "TV":
            case "RADIO":
                return media.getCommercialDuration() != null ? media.getCommercialDuration() + "s" : "";
            case "PRESS":
            case "MAGAZINE":
                return media.getPageType() != null ? media.getPageType() : "";
            default:
                return "";
        }
    }
}
