package com.example.bus_booking_system.dto;

import com.example.bus_booking_system.model.RefundStatus;
import jakarta.validation.constraints.NotNull;

public class RefundStatusUpdateRequest {

    @NotNull(message = "Refund status is required")
    private RefundStatus refundStatus;

    public RefundStatus getRefundStatus() {
        return refundStatus;
    }

    public void setRefundStatus(RefundStatus refundStatus) {
        this.refundStatus = refundStatus;
    }
}