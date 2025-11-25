package com.example.backend.repositories;



import com.example.backend.entities.Campaign;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CampaignRepository extends JpaRepository<Campaign, Long> {
    Optional<Campaign> findByCampaignId(String campaignId);
    List<Campaign> findByClientId(Long clientId);
    boolean existsByCampaignId(String campaignId);
}
