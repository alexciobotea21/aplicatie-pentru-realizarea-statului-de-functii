package ro.licenta.stat.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ro.licenta.stat.domain.Allocation;
import ro.licenta.stat.domain.Position;
import ro.licenta.stat.domain.Workload;
import ro.licenta.stat.repo.AllocationRepository;
import ro.licenta.stat.repo.PositionRepository;
import ro.licenta.stat.repo.WorkloadRepository;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.Year;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Optimizer cu regula stricta: orele de curs (C) de la o materie/serie nu se impart
 * intre posturi. Se foloseste First-Fit Decreasing pentru curs, urmat de alocare
 * greedy pentru aplicatii (S/L/P) cu minimizarea split-urilor.
 */
@Service
@Transactional
public class AllocationOptimizerService {

  private static final BigDecimal TWO = BigDecimal.valueOf(2);
  private static final BigDecimal EPS = new BigDecimal("0.005");
  private static final String SOURCE_AUTO = "AUTO";

  private final AllocationRepository allocations;
  private final PositionRepository positions;
  private final WorkloadRepository workloads;
  private final WorkloadCalcService calc;
  private final LegacySettingsService legacySettings;
  private final PersonCatalogService personCatalogService;

  public AllocationOptimizerService(
      AllocationRepository allocations,
      PositionRepository positions,
      WorkloadRepository workloads,
      WorkloadCalcService calc,
      LegacySettingsService legacySettings,
      PersonCatalogService personCatalogService
  ) {
    this.allocations = allocations;
    this.positions = positions;
    this.workloads = workloads;
    this.calc = calc;
    this.legacySettings = legacySettings;
    this.personCatalogService = personCatalogService;
  }

  public Map<String, Object> runHeuristic() {
    cleanupGeneratedData();

    // Cache workloads o singura data pentru intreaga rulare
    List<Workload> allWorkloads = workloads.findAll();

    // Pozitii existente (tip 3 = S.l., tip 4 = Asist.) — pentru alocare automata
    List<Position> slPositions = positions.findAll().stream()
        .filter(p -> {
          int tip = legacySettings.gradeTip(p);
          return legacySettings.isVacant(p) && (tip == 3 || tip == 4);
        })
        .sorted(Comparator.comparingInt(this::gradePriority).thenComparing(Position::getId))
        .collect(Collectors.toCollection(ArrayList::new));

    // Incarcatura curenta per pozitie (din alocarile manuale pastrate)
    Map<Long, BigDecimal> loadByPos = new HashMap<>();
    for (Position p : positions.findAll()) {
      loadByPos.put(p.getId(), BigDecimal.ZERO);
    }

    List<Allocation> preserved = allocations.findAll().stream()
        .filter(a -> !SOURCE_AUTO.equalsIgnoreCase(a.getSource()))
        .toList();

    // Ore fizice deja acoperite manual, per (workloadId, activityType)
    Map<ActivityKey, BigDecimal> manualPhysical = new HashMap<>();
    // Contor sort index per pozitie — evita N+1 query in saveAllocation
    Map<Long, Long> nextSortIdx = new HashMap<>();
    for (Allocation a : preserved) {
      if (a.getPosition() == null || a.getWorkload() == null) continue;
      loadByPos.merge(a.getPosition().getId(), loadUnits(a.getWeeklyConv()), BigDecimal::add);
      ActivityKey key = ActivityKey.of(a.getWorkload(), a.getActivityType());
      manualPhysical.merge(key, physicalNeed(a.getWorkload(), a.getActivityType(), a.getWeeklyConv()), BigDecimal::add);
      long si = a.getSortIndex() == null ? 0L : a.getSortIndex();
      nextSortIdx.merge(a.getPosition().getId(), si, Math::max);
    }

    int createdAllocations = 0;
    int createdVacantPositions = 0;

    // -------------------------------------------------------
    // FAZA 1: Cursuri (C) — fara split, First-Fit Decreasing
    // -------------------------------------------------------
    List<CourseItem> courseItems = new ArrayList<>();
    for (Workload w : allWorkloads) {
      BigDecimal totalPhys = totalPhysical(w, "C");
      if (totalPhys.compareTo(EPS) <= 0) continue;
      BigDecimal alreadyCovered = manualPhysical.getOrDefault(ActivityKey.of(w, "C"), BigDecimal.ZERO);
      BigDecimal remaining = totalPhys.subtract(alreadyCovered);
      if (remaining.compareTo(EPS) <= 0) continue;
      BigDecimal factor = safeFactor(w, "C");
      BigDecimal weeklyConv = remaining.multiply(factor).setScale(2, RoundingMode.HALF_UP);
      BigDecimal load = loadUnits(weeklyConv);
      courseItems.add(new CourseItem(w, weeklyConv, load));
    }
    courseItems.sort(Comparator.comparing(CourseItem::loadUnits).reversed());

    for (CourseItem item : courseItems) {
      Position target = findFittingPosition(slPositions, loadByPos, item.loadUnits(), 3);
      if (target == null) {
        target = createVacantPosition("S.l.", item.workload());
        slPositions.add(target);
        loadByPos.put(target.getId(), BigDecimal.ZERO);
        createdVacantPositions++;
      }
      saveAllocation(target, item.workload(), "C", item.weeklyConv(), nextSortIdx);
      loadByPos.merge(target.getId(), item.loadUnits(), BigDecimal::add);
      createdAllocations++;
    }

    // -------------------------------------------------------
    // FAZA 2: Aplicatii (S/L/P) — minimizare split-uri
    // -------------------------------------------------------
    for (String actType : List.of("S", "L", "P")) {
      List<AppItem> appItems = new ArrayList<>();
      for (Workload w : allWorkloads) {
        BigDecimal totalPhys = totalPhysical(w, actType);
        if (totalPhys.compareTo(EPS) <= 0) continue;
        BigDecimal alreadyCovered = manualPhysical.getOrDefault(ActivityKey.of(w, actType), BigDecimal.ZERO);
        BigDecimal remaining = totalPhys.subtract(alreadyCovered);
        if (remaining.compareTo(EPS) <= 0) continue;
        appItems.add(new AppItem(w, actType, remaining));
      }
      appItems.sort(Comparator.comparing(AppItem::remainingPhysical).reversed());

      for (AppItem item : appItems) {
        BigDecimal remaining = item.remainingPhysical();
        BigDecimal factor = safeFactor(item.workload(), actType);
        BigDecimal unitPhysical = naturalPhysicalUnit(item.workload(), actType);

        while (remaining.compareTo(EPS) > 0) {
          Position target = findMaxCapacityPosition(slPositions, loadByPos, 4);
          if (target == null) {
            target = findMaxCapacityPosition(slPositions, loadByPos, 3);
          }
          if (target == null) {
            target = createVacantPosition("Asist.", item.workload());
            slPositions.add(target);
            loadByPos.put(target.getId(), BigDecimal.ZERO);
            createdVacantPositions++;
          }

          BigDecimal capLoad = remainingCapacity(target, loadByPos);
          if (capLoad.compareTo(EPS) <= 0) {
            target = createVacantPosition("Asist.", item.workload());
            slPositions.add(target);
            loadByPos.put(target.getId(), BigDecimal.ZERO);
            createdVacantPositions++;
            capLoad = remainingCapacity(target, loadByPos);
          }

          BigDecimal fitPhysical = physicalFromLoad(capLoad, factor);
          BigDecimal chunk = naturalChunk(remaining, fitPhysical, unitPhysical);
          if (chunk.compareTo(EPS) <= 0) {
            target = createVacantPosition("Asist.", item.workload());
            slPositions.add(target);
            loadByPos.put(target.getId(), BigDecimal.ZERO);
            createdVacantPositions++;
            capLoad = remainingCapacity(target, loadByPos);
            fitPhysical = physicalFromLoad(capLoad, factor);
            chunk = naturalChunk(remaining, fitPhysical, unitPhysical);
            if (chunk.compareTo(EPS) <= 0) {
              chunk = remaining.min(fitPhysical);
            }
            if (chunk.compareTo(EPS) <= 0) {
              throw new IllegalStateException("Nu exista capacitate disponibila pentru alocarea automata.");
            }
          }

          BigDecimal weeklyConv = chunk.multiply(factor).setScale(2, RoundingMode.HALF_UP);
          BigDecimal load = loadUnits(weeklyConv);

          saveAllocation(target, item.workload(), actType, weeklyConv, nextSortIdx);
          loadByPos.merge(target.getId(), load, BigDecimal::add);
          remaining = remaining.subtract(chunk);
          createdAllocations++;
        }
      }
    }

    Map<String, Object> res = new LinkedHashMap<>();
    res.put("allocations", allocations.count());
    res.put("positionsUsed", loadByPos.values().stream().filter(v -> v.compareTo(EPS) > 0).count());
    res.put("createdAutoAllocations", createdAllocations);
    res.put("createdVacantPositions", createdVacantPositions);
    res.put("preservedManualAllocations", preserved.size());
    return res;
  }

  // -------------------------------------------------------
  // Cautare pozitie cu capacitate exacta (fara split curs)
  // -------------------------------------------------------
  private Position findFittingPosition(List<Position> pool, Map<Long, BigDecimal> loadByPos,
                                       BigDecimal requiredLoad, int preferTip) {
    // Prima prioritate: posturi de tipul preferat cu capacitate exacta
    return pool.stream()
        .filter(p -> legacySettings.gradeTip(p) == preferTip)
        .filter(p -> remainingCapacity(p, loadByPos).compareTo(requiredLoad) >= 0)
        // Prefer posturi cat mai pline (minimize wasted space = first fit decreasing)
        .min(Comparator.comparing(p -> remainingCapacity(p, loadByPos)))
        .orElse(null);
  }

  // Pozitia cu cea mai mare capacitate libera (pentru aplicatii)
  private Position findMaxCapacityPosition(List<Position> pool, Map<Long, BigDecimal> loadByPos, int tip) {
    return pool.stream()
        .filter(p -> legacySettings.gradeTip(p) == tip)
        .filter(p -> remainingCapacity(p, loadByPos).compareTo(EPS) > 0)
        .max(Comparator.comparing(p -> remainingCapacity(p, loadByPos)))
        .orElse(null);
  }

  private BigDecimal remainingCapacity(Position position, Map<Long, BigDecimal> loadByPos) {
    BigDecimal cap = legacySettings.weeklyCap(position);
    BigDecimal used = loadByPos.getOrDefault(position.getId(), BigDecimal.ZERO);
    return cap.subtract(used).max(BigDecimal.ZERO);
  }

  private BigDecimal physicalFromLoad(BigDecimal loadUnits, BigDecimal factor) {
    if (loadUnits == null || loadUnits.signum() <= 0) return BigDecimal.ZERO;
    if (factor == null || factor.signum() == 0) return loadUnits;
    return loadUnits.multiply(TWO).divide(factor, 4, RoundingMode.HALF_UP);
  }

  private BigDecimal naturalPhysicalUnit(Workload workload, String activityType) {
    BigDecimal unit = switch (activityType.toUpperCase(Locale.ROOT)) {
      case "S" -> nz(workload.getHrsSWeek());
      case "L" -> nz(workload.getHrsLWeek());
      case "P" -> nz(workload.getHrsPWeek());
      default -> BigDecimal.ONE;
    };
    return unit.compareTo(EPS) > 0 ? unit : BigDecimal.ONE;
  }

  private BigDecimal naturalChunk(BigDecimal remaining, BigDecimal fitPhysical, BigDecimal unitPhysical) {
    if (remaining.compareTo(EPS) <= 0 || fitPhysical.compareTo(EPS) <= 0) {
      return BigDecimal.ZERO;
    }
    if (remaining.compareTo(fitPhysical) <= 0) {
      return remaining;
    }

    BigDecimal unitsFit = fitPhysical.divide(unitPhysical, 0, RoundingMode.FLOOR);
    if (unitsFit.signum() <= 0) {
      return BigDecimal.ZERO;
    }
    return unitsFit.multiply(unitPhysical).min(remaining);
  }

  private void saveAllocation(Position target, Workload workload, String activityType,
                              BigDecimal weeklyConv, Map<Long, Long> nextSortIdx) {
    long sortIdx = nextSortIdx.merge(target.getId(), 1L, Long::sum);

    Allocation a = new Allocation();
    a.setPosition(target);
    a.setWorkload(workload);
    a.setActivityType(activityType);
    a.setSem(workload.getSem());
    a.setWeeklyConv(weeklyConv);
    a.setSource(SOURCE_AUTO);
    a.setSortIndex(sortIdx);
    a.setCreatedAt(Instant.now());
    allocations.save(a);
  }

  private void cleanupGeneratedData() {
    List<Position> generated = positions.findAll().stream()
        .filter(p -> Boolean.TRUE.equals(p.getGeneratedByOptimizer()))
        .toList();

    if (generated.isEmpty()) {
      allocations.deleteAllAuto();
      return;
    }

    Set<Long> generatedIds = generated.stream()
        .map(Position::getId)
        .collect(Collectors.toSet());

    allocations.deleteAutoOrByPositionIds(generatedIds);

    for (Position p : generated) {
      Long personId = p.getPerson() != null ? p.getPerson().getId() : null;
      positions.delete(p);
      personCatalogService.deleteVacantPersonIfUnlinked(personId);
    }
  }

  private Position createVacantPosition(String gradeCode, Workload workload) {
    Position p = new Position();
    p.setYear(Year.now().getValue());
    p.setTerm(0);
    p.setType("VACANT");
    p.setStatus("VACANT");
    p.setGradeCode(GradeCodeNormalizer.toDisplay(gradeCode));
    p.setContractType("DN");
    p.setTenureYears(0);
    p.setFaculty(workload != null ? workload.getFaculty() : null);
    p.setSortIndex(positions.count() + 1L);
    p.setGeneratedByOptimizer(true);
    p.setPerson(personCatalogService.createVacantPerson(gradeCode));
    return positions.save(p);
  }

  private BigDecimal totalPhysical(Workload w, String activityType) {
    return switch (activityType.toUpperCase()) {
      case "C" -> nz(w.getHrsCWeek());
      case "S" -> nz(w.getHrsSWeek()).multiply(BigDecimal.valueOf(nzi(w.getGroups())));
      case "L" -> nz(w.getHrsLWeek()).multiply(BigDecimal.valueOf(nzi(w.getSubgroups())));
      case "P" -> nz(w.getHrsPWeek()).multiply(BigDecimal.valueOf(nzi(w.getGroups())));
      default -> BigDecimal.ZERO;
    };
  }

  private BigDecimal physicalNeed(Workload w, String activityType, BigDecimal weeklyConv) {
    return calc.physicalHoursFromWeeklyConv(w, activityType, weeklyConv);
  }

  private BigDecimal safeFactor(Workload w, String activityType) {
    BigDecimal f = calc.activityFactor(w, activityType);
    return (f == null || f.signum() == 0) ? BigDecimal.ONE : f;
  }

  private BigDecimal loadUnits(BigDecimal weeklyConv) {
    if (weeklyConv == null) return BigDecimal.ZERO;
    return weeklyConv.divide(TWO, 4, RoundingMode.HALF_UP);
  }

  private int gradePriority(Position p) {
    return legacySettings.gradeTip(p);
  }

  private BigDecimal nz(BigDecimal v) { return v == null ? BigDecimal.ZERO : v; }
  private int nzi(Integer v) { return v == null ? 0 : v; }

  private record ActivityKey(Long workloadId, String activityType) {
    static ActivityKey of(Workload w, String activityType) {
      return new ActivityKey(w.getId(),
          activityType == null ? "" : activityType.trim().toUpperCase(Locale.ROOT));
    }
  }

  private record CourseItem(Workload workload, BigDecimal weeklyConv, BigDecimal loadUnits) {}

  private record AppItem(Workload workload, String activityType, BigDecimal remainingPhysical) {}
}
