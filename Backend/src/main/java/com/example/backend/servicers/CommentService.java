package com.example.backend.servicers;

import com.example.backend.dto.CommentDTO;
import com.example.backend.entities.Comment;
import com.example.backend.repositories.CommentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class CommentService {

    @Autowired
    private CommentRepository commentRepository;

    public List<CommentDTO> getAllComments() {
        return commentRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public Optional<CommentDTO> getCommentById(Long id) {
        return commentRepository.findById(id)
                .map(this::convertToDTO);
    }

    public CommentDTO saveComment(CommentDTO commentDTO) {
        Comment comment = new Comment();

        if (commentDTO.getId() != null) {
            comment = commentRepository.findById(commentDTO.getId())
                    .orElse(new Comment());
        }

        comment.setCampaignId(commentDTO.getCampaignId());
        comment.setDate(commentDTO.getDate());
        comment.setTime(commentDTO.getTime());
        comment.setType(commentDTO.getType());
        comment.setCommentText(commentDTO.getComment());

        Comment savedComment = commentRepository.save(comment);
        return convertToDTO(savedComment);
    }

    public void deleteComment(Long id) {
        commentRepository.deleteById(id);
    }

    private CommentDTO convertToDTO(Comment comment) {
        CommentDTO dto = new CommentDTO();
        dto.setId(comment.getId());
        dto.setCampaignId(comment.getCampaignId());
        dto.setDate(comment.getDate());
        dto.setTime(comment.getTime());
        dto.setType(comment.getType());
        dto.setComment(comment.getCommentText());
        return dto;
    }
}
