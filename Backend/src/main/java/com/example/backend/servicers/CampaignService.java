package com.example.backend.servicers;



import com.example.backend.dto.CampaignDTO;
import com.example.backend.dto.CampaignMediumDTO;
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
                // FIXED: Convert Double to BigDecimal
                cm.setSpends(cmDTO.getSpends() != null ? BigDecimal.valueOf(cmDTO.getSpends()) : null);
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
                // FIXED: Convert Double to BigDecimal
                cm.setSpends(cmDTO.getSpends() != null ? BigDecimal.valueOf(cmDTO.getSpends()) : null);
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
                .map(cm -> new CampaignMediumDTO(
                        cm.getId(),
                        cm.getMediumType(),
                        cm.getCommercialDuration(),
                        cm.getColumns(),
                        cm.getCentimeters(),
                        cm.getPageType(),
                        // FIXED: Convert BigDecimal to Double for DTO
                        cm.getSpends() != null ? cm.getSpends().doubleValue() : null
                ))
                .collect(Collectors.toList());
        dto.setCampaignMedia(campaignMediaDTOs);

        return dto;
    }
}
