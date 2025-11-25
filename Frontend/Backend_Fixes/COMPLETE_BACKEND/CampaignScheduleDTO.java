package com.example.backend.dto;

public class CampaignScheduleDTO {

    private String campaignId;
    private String campaignName;
    private String medium;
    private String channel;
    private String sponsorship;
    private Integer frequency;
    private Double rateCardValue;
    private Double actualValue;
    private Double saving;
    private String url;
    private Object estimateNumber; // Can be String or Long
    private String status;

    // Constructors
    public CampaignScheduleDTO() {
    }

    // Getters and Setters
    public String getCampaignId() {
        return campaignId;
    }

    public void setCampaignId(String campaignId) {
        this.campaignId = campaignId;
    }

    public String getCampaignName() {
        return campaignName;
    }

    public void setCampaignName(String campaignName) {
        this.campaignName = campaignName;
    }

    public String getMedium() {
        return medium;
    }

    public void setMedium(String medium) {
        this.medium = medium;
    }

    public String getChannel() {
        return channel;
    }

    public void setChannel(String channel) {
        this.channel = channel;
    }

    public String getSponsorship() {
        return sponsorship;
    }

    public void setSponsorship(String sponsorship) {
        this.sponsorship = sponsorship;
    }

    public Integer getFrequency() {
        return frequency;
    }

    public void setFrequency(Integer frequency) {
        this.frequency = frequency;
    }

    public Double getRateCardValue() {
        return rateCardValue;
    }

    public void setRateCardValue(Double rateCardValue) {
        this.rateCardValue = rateCardValue;
    }

    public Double getActualValue() {
        return actualValue;
    }

    public void setActualValue(Double actualValue) {
        this.actualValue = actualValue;
    }

    public Double getSaving() {
        return saving;
    }

    public void setSaving(Double saving) {
        this.saving = saving;
    }

    public String getUrl() {
        return url;
    }

    public void setUrl(String url) {
        this.url = url;
    }

    public Object getEstimateNumber() {
        return estimateNumber;
    }

    public void setEstimateNumber(Object estimateNumber) {
        this.estimateNumber = estimateNumber;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
