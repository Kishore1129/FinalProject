package com.smartfood.repository;

import com.smartfood.model.ReceiverRequest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReceiverRequestRepository extends JpaRepository<ReceiverRequest, Long> {
    List<ReceiverRequest> findByReceiverIdOrderByCreatedAtDesc(Long receiverId);
}
