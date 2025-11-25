package com.example.backend.repositories;

import com.example.backend.entities.CampaignMedium;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CampaignMediumRepository extends JpaRepository<CampaignMedium, Long> {
}
