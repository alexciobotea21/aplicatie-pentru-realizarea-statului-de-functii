package ro.licenta.stat.service;

import org.springframework.stereotype.Service;
import ro.licenta.stat.domain.Allocation;
import ro.licenta.stat.domain.Position;
import ro.licenta.stat.repo.AllocationRepository;
import ro.licenta.stat.repo.PositionRepository;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;

@Service
public class PositionService {
  private final PositionRepository positions;
  private final AllocationRepository allocations;
  private final LegacySettingsService legacySettings;

  public PositionService(
      PositionRepository positions,
      AllocationRepository allocations,
      LegacySettingsService legacySettings
  ) {
    this.positions = positions;
    this.allocations = allocations;
    this.legacySettings = legacySettings;
  }

  public List<Position> all() {
    return positions.findAll().stream()
        .sorted(positionComparator())
        .toList();
  }

  public BigDecimal weeklyLoad(Long positionId) {
    return loadUnits(allocations.sumWeeklyByPosition(positionId));
  }

  public Allocation addAllocation(Allocation allocation) {
    var position = allocation.getPosition();
    if (position == null || position.getId() == null) throw new IllegalArgumentException("Position required");
    return allocations.save(allocation);
  }

  public void reorder(List<Long> orderedIds) {
    if (orderedIds == null || orderedIds.isEmpty()) return;
    long[] index = {1};
    orderedIds.forEach(id -> {
      positions.findById(id).ifPresent(position -> {
        position.setSortIndex(index[0]);
        positions.save(position);
      });
      index[0]++;
    });
  }

  private Comparator<Position> positionComparator() {
    return Comparator
        .comparingInt(this::gradePriority)
        .thenComparing(this::vacancyRank)
        .thenComparing((Position position) -> position.getTenureYears() == null ? 0 : -position.getTenureYears())
        .thenComparing(Position::getSortIndex, Comparator.nullsLast(Long::compareTo))
        .thenComparing(this::positionName, String.CASE_INSENSITIVE_ORDER)
        .thenComparing(Position::getId);
  }

  private int gradePriority(Position position) {
    return legacySettings.gradeTip(position);
  }

  private int vacancyRank(Position position) {
    return legacySettings.isVacant(position) ? 1 : 0;
  }

  private String positionName(Position position) {
    if (position.getPerson() != null && position.getPerson().getFullName() != null) {
      return position.getPerson().getFullName().trim().toLowerCase(Locale.ROOT);
    }
    return ("vacant " + GradeCodeNormalizer.toDisplay(position.getGradeCode())).trim().toLowerCase(Locale.ROOT);
  }

  private BigDecimal loadUnits(BigDecimal weeklyConv) {
    if (weeklyConv == null) return BigDecimal.ZERO;
    return weeklyConv.divide(BigDecimal.valueOf(2), 2, RoundingMode.HALF_UP);
  }
}
