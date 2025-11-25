package com.example.backend.service;

import com.example.backend.dto.ScheduleSummaryDTO;
import com.example.backend.entities.Campaign;
import com.example.backend.entities.CampaignMedium;
import com.example.backend.entities.ScheduleSummary;
import com.example.backend.repository.CampaignRepository;
import com.example.backend.repository.CampaignMediumRepository;
import com.example.backend.repository.ScheduleSummaryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ScheduleSummaryService {

    @Autowired
    private ScheduleSummaryRepository scheduleSummaryRepository;

    @Autowired
    private CampaignRepository campaignRepository;

    @Autowired
    private CampaignMediumRepository campaignMediumRepository;

    @Transactional
    public ScheduleSummaryDTO createScheduleSummary(ScheduleSummaryDTO dto) {
        ScheduleSummary scheduleSummary = new ScheduleSummary();

        // Set the Campaign relationship (required)
        if (dto.getCampaignId() != null) {
            Campaign campaign = campaignRepository.findById(dto.getCampaignId())
                    .orElseThrow(() -> new RuntimeException("Campaign not found with ID: " + dto.getCampaignId()));
            scheduleSummary.setCampaign(campaign);

            // Auto-populate campaign fields from the relationship
            scheduleSummary.setCampaignRefId(campaign.getCampaignId());
            scheduleSummary.setCampaignName(campaign.getCampaignName());
        }

        // Set the CampaignMedium relationship (optional)
        if (dto.getCampaignMediumId() != null) {
            CampaignMedium campaignMedium = campaignMediumRepository.findById(dto.getCampaignMediumId())
                    .orElseThrow(() -> new RuntimeException(
                            "Campaign Medium not found with ID: " + dto.getCampaignMediumId()));
            scheduleSummary.setCampaignMedium(campaignMedium);

            // Auto-populate medium from the relationship
            scheduleSummary.setMedium(campaignMedium.getMediumType());
        } else {
            // Allow manual medium entry if no CampaignMedium selected
            scheduleSummary.setMedium(dto.getMedium());
        }

        // Set channel - user input (read-only display in frontend)
        // Note: Channel field is for display purposes, showing the channel name from
        // your Channel Management
        scheduleSummary.setChannel(dto.getChannel() != null ? dto.getChannel() : "");
        scheduleSummary.setSponsorship(dto.getSponsorship());
        scheduleSummary.setFrequency(dto.getFrequency());
        scheduleSummary.setRateCardValue(dto.getRateCardValue());
        scheduleSummary.setActualValue(dto.getActualValue());
        scheduleSummary.setSaving(dto.getSaving());
        scheduleSummary.setUrl(dto.getUrl());
        scheduleSummary.setEstimateNumber(dto.getEstimateNumber());
        scheduleSummary.setStatus(dto.getStatus() != null ? dto.getStatus() : "Pending");

        ScheduleSummary saved = scheduleSummaryRepository.save(scheduleSummary);
        return convertToDTO(saved);
    }

    public List<ScheduleSummaryDTO> getAllScheduleSummaries() {
        return scheduleSummaryRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public ScheduleSummaryDTO getScheduleSummaryById(Long id) {
        ScheduleSummary scheduleSummary = scheduleSummaryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Schedule Summary not found with ID: " + id));
        return convertToDTO(scheduleSummary);
    }

    public List<ScheduleSummaryDTO> getScheduleSummariesByCampaignId(Long campaignId) {
        return scheduleSummaryRepository.findByCampaignId(campaignId).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<ScheduleSummaryDTO> getScheduleSummariesByCampaignRefId(String campaignRefId) {
        return scheduleSummaryRepository.findByCampaignRefId(campaignRefId).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<ScheduleSummaryDTO> getScheduleSummariesByStatus(String status) {
        return scheduleSummaryRepository.findByStatus(status).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public ScheduleSummaryDTO updateScheduleSummary(Long id, ScheduleSummaryDTO dto) {
        ScheduleSummary scheduleSummary = scheduleSummaryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Schedule Summary not found with ID: " + id));

        // Update Campaign relationship if changed
        if (dto.getCampaignId() != null && !dto.getCampaignId().equals(scheduleSummary.getCampaign().getId())) {
            Campaign campaign = campaignRepository.findById(dto.getCampaignId())
                    .orElseThrow(() -> new RuntimeException("Campaign not found with ID: " + dto.getCampaignId()));
            scheduleSummary.setCampaign(campaign);
            scheduleSummary.setCampaignRefId(campaign.getCampaignId());
            scheduleSummary.setCampaignName(campaign.getCampaignName());
        }

        // Update CampaignMedium relationship if changed
        if (dto.getCampaignMediumId() != null) {
            CampaignMedium campaignMedium = campaignMediumRepository.findById(dto.getCampaignMediumId())
                    .orElseThrow(() -> new RuntimeException(
                            "Campaign Medium not found with ID: " + dto.getCampaignMediumId()));
            scheduleSummary.setCampaignMedium(campaignMedium);
            scheduleSummary.setMedium(campaignMedium.getMediumType());
        } else {
            scheduleSummary.setCampaignMedium(null);
            scheduleSummary.setMedium(dto.getMedium());
        }

        // Update manual fields
        scheduleSummary.setChannel(dto.getChannel());
        scheduleSummary.setSponsorship(dto.getSponsorship());
        scheduleSummary.setFrequency(dto.getFrequency());
        scheduleSummary.setRateCardValue(dto.getRateCardValue());
        scheduleSummary.setActualValue(dto.getActualValue());
        scheduleSummary.setSaving(dto.getSaving());
        scheduleSummary.setUrl(dto.getUrl());
        scheduleSummary.setEstimateNumber(dto.getEstimateNumber());
        scheduleSummary.setStatus(dto.getStatus());

        ScheduleSummary updated = scheduleSummaryRepository.save(scheduleSummary);
        return convertToDTO(updated);
    }

    @Transactional
    public void deleteScheduleSummary(Long id) {
        if (!scheduleSummaryRepository.existsById(id)) {
            throw new RuntimeException("Schedule Summary not found with ID: " + id);
        }
        scheduleSummaryRepository.deleteById(id);
    }

    private ScheduleSummaryDTO convertToDTO(ScheduleSummary scheduleSummary) {
        ScheduleSummaryDTO dto = new ScheduleSummaryDTO();
        dto.setId(scheduleSummary.getId());

        // Campaign information
        if (scheduleSummary.getCampaign() != null) {
            dto.setCampaignId(scheduleSummary.getCampaign().getId());
            dto.setCampaignRefId(scheduleSummary.getCampaignRefId());
            dto.setCampaignName(scheduleSummary.getCampaignName());
        }

        // Campaign Medium information
        if (scheduleSummary.getCampaignMedium() != null) {
            dto.setCampaignMediumId(scheduleSummary.getCampaignMedium().getId());
        }

        // Fields
        dto.setMedium(scheduleSummary.getMedium());
        dto.setChannel(scheduleSummary.getChannel());
        dto.setSponsorship(scheduleSummary.getSponsorship());
        dto.setFrequency(scheduleSummary.getFrequency());
        dto.setRateCardValue(scheduleSummary.getRateCardValue());
        dto.setActualValue(scheduleSummary.getActualValue());
        dto.setSaving(scheduleSummary.getSaving());
        dto.setUrl(scheduleSummary.getUrl());
        dto.setEstimateNumber(scheduleSummary.getEstimateNumber());
        dto.setStatus(scheduleSummary.getStatus());

        return dto;
    }
}
