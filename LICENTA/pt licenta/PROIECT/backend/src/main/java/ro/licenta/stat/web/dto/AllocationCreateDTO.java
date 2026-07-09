package ro.licenta.stat.web.dto;

import java.math.BigDecimal;

public record AllocationCreateDTO(
  Long positionId,
  Long workloadId,
  String activityType,   // C/S/L/P
  Integer sem,           // 1/2
  BigDecimal weeklyConv  // ore conv/sapt.
) {}
