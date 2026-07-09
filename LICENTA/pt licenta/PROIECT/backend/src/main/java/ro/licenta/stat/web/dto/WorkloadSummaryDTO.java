package ro.licenta.stat.web.dto;

import java.math.BigDecimal;

public record WorkloadSummaryDTO(
  Long id,
  String courseCode,
  String courseName,
  String faculty,
  String language,
  Integer sem,
  Integer groups,
  Integer subgroups,
  // conv/sapt.
  BigDecimal weeklyConvC,
  BigDecimal weeklyConvS,
  BigDecimal weeklyConvL,
  BigDecimal weeklyConvP,
  BigDecimal weeklyConvTotal,
  // conv/sem
  BigDecimal semConvTotal
) {}
