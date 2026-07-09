package ro.licenta.stat.web.dto;

import ro.licenta.stat.domain.Position;

import java.math.BigDecimal;

public record PositionDTO(
  Long id, Integer year, Integer term, String type, String status, String gradeCode,
  String contractType, Integer tenureYears, String faculty,
  Long personId, String personName,
  Long sortIndex,
  Boolean generatedByOptimizer,
  BigDecimal weeklyLoad
) {
  public static PositionDTO of(Position p, BigDecimal load){
    return new PositionDTO(
      p.getId(), p.getYear(), p.getTerm(), p.getType(), p.getStatus(), p.getGradeCode(),
      p.getContractType(), p.getTenureYears(), p.getFaculty(),
      p.getPerson()!=null ? p.getPerson().getId() : null,
      p.getPerson()!=null ? p.getPerson().getFullName() : null,
      p.getSortIndex(),
      p.getGeneratedByOptimizer(),
      load
    );
  }
}
