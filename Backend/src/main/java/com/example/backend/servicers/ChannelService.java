package com.example.backend.servicers;

import com.example.backend.entities.Channel;
import com.example.backend.repositories.ChannelRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class ChannelService {

    @Autowired
    private ChannelRepository channelRepository;

    public Page<Channel> getAllChannels(Pageable pageable) {
        return channelRepository.findAll(pageable);
    }

    public List<Channel> getAllChannels() {
        return channelRepository.findAll();
    }

    public Optional<Channel> getChannelById(Long id) {
        return channelRepository.findById(id);
    }

    public Optional<Channel> getChannelByChannelId(String channelId) {
        return channelRepository.findByChannelId(channelId);
    }

    @Transactional
    public Channel createChannel(Channel channel) {
        if (channelRepository.existsByChannelId(channel.getChannelId())) {
            throw new RuntimeException("Channel ID already exists");
        }
        return channelRepository.save(channel);
    }

    @Transactional
    public Channel updateChannel(Long id, Channel channelDetails) {
        Channel channel = channelRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Channel not found with id: " + id));

        // Check if channelId is being changed and if it already exists
        if (!channel.getChannelId().equals(channelDetails.getChannelId())) {
            if (channelRepository.existsByChannelId(channelDetails.getChannelId())) {
                throw new RuntimeException("Channel ID already exists");
            }
        }

        channel.setChannelId(channelDetails.getChannelId());
        channel.setChannelName(channelDetails.getChannelName());
        channel.setMediumTypes(channelDetails.getMediumTypes());
        channel.setOtherDescription(channelDetails.getOtherDescription());

        return channelRepository.save(channel);
    }

    @Transactional
    public void deleteChannel(Long id) {
        Channel channel = channelRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Channel not found with id: " + id));
        channelRepository.delete(channel);
    }
}