package com.example.backend.entities;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "channels")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Channel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String channelId;

    @Column(nullable = false)
    private String channelName;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "channel_mediums", joinColumns = @JoinColumn(name = "channel_id"))
    @Column(name = "medium_type")
    private List<String> mediumTypes = new ArrayList<>();

    @Column(columnDefinition = "TEXT")
    private String otherDescription; // Only for "Other" medium type
}