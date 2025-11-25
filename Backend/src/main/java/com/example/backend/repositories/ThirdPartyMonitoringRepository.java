package com.example.backend.repositories;

import com.example.backend.entities.ThirdPartyMonitoring;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ThirdPartyMonitoringRepository extends JpaRepository<ThirdPartyMonitoring, Long> {

    // Find all monitoring records by campaign ID
    List<ThirdPartyMonitoring> findByCampaignId(Long campaignId);

    // Find all monitoring records by campaign reference ID
    List<ThirdPartyMonitoring> findByCampaignRefId(String campaignRefId);

    // Find all monitoring records by type
    List<ThirdPartyMonitoring> findByType(String type);

    // Find all monitoring records by campaign ID and type
    List<ThirdPartyMonitoring> findByCampaignIdAndType(Long campaignId, String type);
}
