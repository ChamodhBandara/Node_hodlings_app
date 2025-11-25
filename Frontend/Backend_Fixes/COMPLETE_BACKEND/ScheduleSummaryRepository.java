package com.example.backend.repository;

import com.example.backend.entities.ScheduleSummary;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ScheduleSummaryRepository extends JpaRepository<ScheduleSummary, Long> {

    // Find all schedules for a specific campaign (by Campaign entity ID)
    List<ScheduleSummary> findByCampaignId(Long campaignId);

    // Find by campaign reference ID (the string campaignId field)
    @Query("SELECT s FROM ScheduleSummary s WHERE s.campaignRefId = :campaignRefId")
    List<ScheduleSummary> findByCampaignRefId(@Param("campaignRefId") String campaignRefId);

    // Find by campaign medium
    List<ScheduleSummary> findByCampaignMediumId(Long campaignMediumId);

    // Find by status
    List<ScheduleSummary> findByStatus(String status);

    // Find by campaign and status
    List<ScheduleSummary> findByCampaignIdAndStatus(Long campaignId, String status);
}
