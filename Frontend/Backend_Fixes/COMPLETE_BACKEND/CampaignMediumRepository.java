package com.example.backend.repository;

import com.example.backend.entities.CampaignMedium;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CampaignMediumRepository extends JpaRepository<CampaignMedium, Long> {

    List<CampaignMedium> findByCampaignId(Long campaignId);

    List<CampaignMedium> findByMediumType(String mediumType);
}
