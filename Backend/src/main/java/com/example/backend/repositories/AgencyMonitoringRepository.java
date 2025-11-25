package com.example.backend.repositories;

import com.example.backend.entities.AgencyMonitoring;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AgencyMonitoringRepository extends JpaRepository<AgencyMonitoring, Long> {
    List<AgencyMonitoring> findByCampaignId(Long campaignId);

    List<AgencyMonitoring> findByCampaignRefId(String campaignRefId);

    List<AgencyMonitoring> findByType(String type);

    List<AgencyMonitoring> findByCampaignIdAndType(Long campaignId, String type);
}
