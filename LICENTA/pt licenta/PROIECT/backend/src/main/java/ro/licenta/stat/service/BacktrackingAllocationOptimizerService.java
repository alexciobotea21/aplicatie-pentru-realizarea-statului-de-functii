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
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@Transactional
public class BacktrackingAllocationOptimizerService {
  private static final BigDecimal TWO = BigDecimal.valueOf(2);
  private static final BigDecimal EPS = new BigDecimal("0.005");
  private static final BigDecimal SCALE = BigDecimal.valueOf(10_000);
  private static final String SOURCE_AUTO = "AUTO";

  private final AllocationRepository allocations;
  private final PositionRepository positions;
  private final WorkloadRepository workloads;
  private final WorkloadCalcService calc;
  private final LegacySettingsService legacySettings;
  private final PersonCatalogService personCatalogService;

  public BacktrackingAllocationOptimizerService(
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

  public Map<String, Object> runBacktracking() {
    cleanupGeneratedData();

    List<Workload> allWorkloads = workloads.findAll();
    List<Position> allPositions = positions.findAll();
    List<Allocation> preserved = allocations.findAll().stream()
        .filter(a -> !SOURCE_AUTO.equalsIgnoreCase(a.getSource()))
        .toList();

    Map<Long, BigDecimal> loadByPos = new HashMap<>();
    for (Position p : allPositions) {
      loadByPos.put(p.getId(), BigDecimal.ZERO);
    }

    Map<ActivityKey, BigDecimal> manualPhysical = new HashMap<>();
    Map<Long, Long> nextSortIdx = new HashMap<>();
    for (Allocation a : preserved) {
      if (a.getPosition() == null || a.getWorkload() == null) continue;
      loadByPos.merge(a.getPosition().getId(), loadUnits(a.getWeeklyConv()), BigDecimal::add);
      manualPhysical.merge(
          ActivityKey.of(a.getWorkload(), a.getActivityType()),
          physicalNeed(a.getWorkload(), a.getActivityType(), a.getWeeklyConv()),
          BigDecimal::add
      );
      long si = a.getSortIndex() == null ? 0L : a.getSortIndex();
      nextSortIdx.merge(a.getPosition().getId(), si, Math::max);
    }

    List<BinState> initialBins = allPositions.stream()
        .filter(p -> {
          int tip = legacySettings.gradeTip(p);
          return legacySettings.isVacant(p) && (tip == 3 || tip == 4);
        })
        .map(p -> {
          BigDecimal cap = legacySettings.weeklyCap(p);
          BigDecimal used = loadByPos.getOrDefault(p.getId(), BigDecimal.ZERO);
          long capScaled = scale(cap);
          long remaining = scale(cap.subtract(used).max(BigDecimal.ZERO));
          return BinState.existing("E" + p.getId(), p, legacySettings.gradeTip(p), capScaled, remaining);
        })
        .sorted(Comparator.comparingInt((BinState b) -> b.tip).thenComparing(b -> b.key))
        .collect(Collectors.toCollection(ArrayList::new));

    List<Task> tasks = buildTasks(allWorkloads, manualPhysical);
    tasks.sort(Comparator
        .comparingInt(Task::rank)
        .thenComparing(Comparator.comparingLong(Task::totalLoad).reversed())
        .thenComparing(t -> t.activityType)
        .thenComparing(t -> t.workload.getId()));

    SearchState initialState = new SearchState(initialBins);
    Solver solver = new Solver(tasks, initialState, maxNewBinCapacity());
    SearchState best = solver.solve();
    if (best == null) {
      throw new IllegalStateException("Backtracking nu a gasit o solutie valida pentru datele curente.");
    }

    saveSolution(best, nextSortIdx);

    Map<String, Object> res = new LinkedHashMap<>();
    res.put("algorithm", "BACKTRACKING_BRANCH_AND_BOUND");
    res.put("status", "OPTIMAL");
    res.put("allocations", allocations.count());
    res.put("positionsUsed", allocations.findAll().stream()
        .filter(a -> a.getPosition() != null)
        .map(a -> a.getPosition().getId())
        .distinct()
        .count());
    res.put("createdAutoAllocations", best.allocations.size());
    res.put("createdVacantPositions", best.createdCount);
    res.put("preservedManualAllocations", preserved.size());
    res.put("splitPenalty", best.splitPenalty);
    res.put("appOnSlPenalty", best.appOnSlPenalty);
    res.put("unusedCapacityScore", best.unusedCapacity());
    res.put("visitedNodes", solver.visitedNodes());
    return res;
  }

  private List<Task> buildTasks(List<Workload> allWorkloads, Map<ActivityKey, BigDecimal> manualPhysical) {
    List<Task> tasks = new ArrayList<>();
    for (Workload w : allWorkloads) {
      BigDecimal coursePhysical = remainingPhysical(w, "C", manualPhysical);
      if (coursePhysical.compareTo(EPS) > 0) {
        BigDecimal factor = safeFactor(w, "C");
        long unitLoad = scale(loadUnits(coursePhysical.multiply(factor).setScale(2, RoundingMode.HALF_UP)));
        if (unitLoad > 0) {
          tasks.add(new Task(w, "C", 1, coursePhysical, factor, unitLoad, true));
        }
      }

      for (String actType : List.of("S", "L", "P")) {
        BigDecimal remaining = remainingPhysical(w, actType, manualPhysical);
        if (remaining.compareTo(EPS) <= 0) continue;

        BigDecimal naturalUnit = naturalPhysicalUnit(w, actType);
        BigDecimal[] divRem = remaining.divideAndRemainder(naturalUnit);
        int units = divRem[0].setScale(0, RoundingMode.DOWN).intValue();
        BigDecimal residual = divRem[1];
        BigDecimal factor = safeFactor(w, actType);

        if (units > 0) {
          long unitLoad = scale(loadUnits(naturalUnit.multiply(factor).setScale(2, RoundingMode.HALF_UP)));
          if (unitLoad > 0) {
            tasks.add(new Task(w, actType, units, naturalUnit, factor, unitLoad, false));
          }
        }
        if (residual.compareTo(EPS) > 0) {
          long unitLoad = scale(loadUnits(residual.multiply(factor).setScale(2, RoundingMode.HALF_UP)));
          if (unitLoad > 0) {
            tasks.add(new Task(w, actType, 1, residual, factor, unitLoad, false));
          }
        }
      }
    }
    return tasks;
  }

  private BigDecimal remainingPhysical(Workload workload, String activityType, Map<ActivityKey, BigDecimal> manualPhysical) {
    BigDecimal total = totalPhysical(workload, activityType);
    BigDecimal covered = manualPhysical.getOrDefault(ActivityKey.of(workload, activityType), BigDecimal.ZERO);
    return total.subtract(covered).max(BigDecimal.ZERO);
  }

  private void saveSolution(SearchState state, Map<Long, Long> nextSortIdx) {
    Map<String, BinState> binsByKey = state.bins.stream().collect(Collectors.toMap(b -> b.key, b -> b));
    Map<String, Position> createdPositions = new HashMap<>();

    for (PlannedAllocation planned : state.allocations) {
      BinState bin = binsByKey.get(planned.binKey);
      if (bin == null) continue;

      Position target = bin.position;
      if (target == null) {
        target = createdPositions.get(bin.key);
        if (target == null) {
          target = createVacantPosition(bin.gradeCode, planned.task.workload);
          createdPositions.put(bin.key, target);
          nextSortIdx.put(target.getId(), 0L);
        }
      }

      BigDecimal physical = planned.task.unitPhysical.multiply(BigDecimal.valueOf(planned.units));
      BigDecimal weeklyConv = physical.multiply(planned.task.factor).setScale(2, RoundingMode.HALF_UP);
      saveAllocation(target, planned.task.workload, planned.task.activityType, weeklyConv, nextSortIdx);
    }
  }

  private long maxNewBinCapacity() {
    return Math.max(defaultCapForGrade("S.l."), defaultCapForGrade("Asist."));
  }

  private long defaultCapForGrade(String gradeCode) {
    Position p = new Position();
    p.setType("VACANT");
    p.setStatus("VACANT");
    p.setGradeCode(GradeCodeNormalizer.toDisplay(gradeCode));
    p.setContractType("DN");
    return scale(legacySettings.weeklyCap(p));
  }

  private boolean isCompatible(Task task, BinState bin) {
    if (task.course) {
      return bin.tip == 3;
    }
    return bin.tip == 4 || bin.tip == 3;
  }

  private String newGradeFor(Task task) {
    return task.course ? "S.l." : "Asist.";
  }

  private int newTipFor(Task task) {
    return task.course ? 3 : 4;
  }

  private final class Solver {
    private final List<Task> tasks;
    private final long[] suffixLoad;
    private final SearchState initialState;
    private final long maxNewBinCapacity;
    private final Map<String, PartialScore> seen = new HashMap<>();
    private SearchState best;
    private long visitedNodes;

    Solver(List<Task> tasks, SearchState initialState, long maxNewBinCapacity) {
      this.tasks = tasks;
      this.initialState = initialState.copy();
      this.maxNewBinCapacity = maxNewBinCapacity;
      this.suffixLoad = new long[tasks.size() + 1];
      for (int i = tasks.size() - 1; i >= 0; i--) {
        suffixLoad[i] = suffixLoad[i + 1] + tasks.get(i).totalLoad();
      }
    }

    SearchState solve() {
      best = buildGreedyUpperBound();
      search(0, initialState.copy());
      return best;
    }

    long visitedNodes() {
      return visitedNodes;
    }

    private SearchState buildGreedyUpperBound() {
      SearchState state = initialState.copy();
      for (Task task : tasks) {
        int unitsLeft = task.units;
        int allocationsForTask = 0;
        while (unitsLeft > 0) {
          CandidateChoice choice = findGreedyChoice(state, task, unitsLeft);
          if (choice == null) {
            BinState newBin = createVirtualBin(state, task);
            if (newBin.capacity < task.unitLoad) {
              return null;
            }
            choice = new CandidateChoice(state.bins.size() - 1, Math.min(unitsLeft, (int) (newBin.remaining / task.unitLoad)));
          }

          applyAllocation(state, task, choice.binIndex, choice.units);
          unitsLeft -= choice.units;
          allocationsForTask++;
        }
        state.splitPenalty += Math.max(0, allocationsForTask - 1);
      }
      return state;
    }

    private CandidateChoice findGreedyChoice(SearchState state, Task task, int unitsLeft) {
      CandidateChoice bestChoice = null;
      for (int i = 0; i < state.bins.size(); i++) {
        BinState bin = state.bins.get(i);
        if (!isCompatible(task, bin) || bin.remaining < task.unitLoad) continue;
        int fitUnits = (int) Math.min(unitsLeft, bin.remaining / task.unitLoad);
        if (fitUnits <= 0) continue;

        CandidateChoice candidate = new CandidateChoice(i, fitUnits);
        if (bestChoice == null || compareGreedyChoice(task, state, candidate, bestChoice) < 0) {
          bestChoice = candidate;
        }
      }
      return bestChoice;
    }

    private int compareGreedyChoice(Task task, SearchState state, CandidateChoice a, CandidateChoice b) {
      BinState ba = state.bins.get(a.binIndex);
      BinState bb = state.bins.get(b.binIndex);
      int byUnits = Integer.compare(b.units, a.units);
      if (byUnits != 0) return byUnits;
      int byPreferredTip = Integer.compare(tipPenalty(task, ba), tipPenalty(task, bb));
      if (byPreferredTip != 0) return byPreferredTip;
      long wasteA = ba.remaining - (long) a.units * task.unitLoad;
      long wasteB = bb.remaining - (long) b.units * task.unitLoad;
      return Long.compare(wasteA, wasteB);
    }

    private void search(int taskIndex, SearchState state) {
      visitedNodes++;
      if (best != null && partialCannotImprove(taskIndex, state)) {
        return;
      }
      if (taskIndex >= tasks.size()) {
        if (best == null || state.compareTo(best) < 0) {
          best = state.copy();
        }
        return;
      }

      String key = taskIndex + "|" + state.capacityKey();
      PartialScore partial = new PartialScore(state.createdCount, state.splitPenalty, state.appOnSlPenalty);
      PartialScore previous = seen.get(key);
      if (previous != null && previous.compareTo(partial) <= 0) {
        return;
      }
      seen.put(key, partial);

      Task task = tasks.get(taskIndex);
      placeTask(taskIndex, task, state, task.units, 0, 0);
    }

    private boolean partialCannotImprove(int taskIndex, SearchState state) {
      if (state.createdCount > best.createdCount) return true;
      if (state.createdCount == best.createdCount && state.splitPenalty > best.splitPenalty) return true;
      if (state.createdCount == best.createdCount
          && state.splitPenalty == best.splitPenalty
          && state.appOnSlPenalty > best.appOnSlPenalty) {
        return true;
      }

      long freeCapacity = state.bins.stream()
          .mapToLong(b -> b.remaining)
          .sum();
      long remainingLoad = suffixLoad[taskIndex];
      long creationBudget = Math.max(0, best.createdCount - state.createdCount);
      return remainingLoad > freeCapacity + creationBudget * maxNewBinCapacity;
    }

    private void placeTask(int taskIndex, Task task, SearchState state, int unitsLeft,
                           int startBin, int allocationsForTask) {
      if (unitsLeft == 0) {
        SearchState next = state.copy();
        next.splitPenalty += Math.max(0, allocationsForTask - 1);
        search(taskIndex + 1, next);
        return;
      }

      Set<String> seenBins = new HashSet<>();
      for (int i = startBin; i < state.bins.size(); i++) {
        BinState bin = state.bins.get(i);
        if (!isCompatible(task, bin) || bin.remaining < task.unitLoad) continue;

        String signature = bin.tip + ":" + bin.remaining + ":" + bin.created;
        if (!seenBins.add(signature)) continue;

        int maxUnits = (int) Math.min(unitsLeft, bin.remaining / task.unitLoad);
        for (int units = maxUnits; units >= 1; units--) {
          SearchState next = state.copy();
          applyAllocation(next, task, i, units);
          placeTask(taskIndex, task, next, unitsLeft - units, i + 1, allocationsForTask + 1);
        }
      }

      if (best == null || state.createdCount < best.createdCount) {
        SearchState next = state.copy();
        BinState newBin = createVirtualBin(next, task);
        if (newBin.capacity >= task.unitLoad) {
          int maxUnits = (int) Math.min(unitsLeft, newBin.remaining / task.unitLoad);
          int newBinIndex = next.bins.size() - 1;
          for (int units = maxUnits; units >= 1; units--) {
            SearchState branch = next.copy();
            applyAllocation(branch, task, newBinIndex, units);
            placeTask(taskIndex, task, branch, unitsLeft - units, newBinIndex + 1, allocationsForTask + 1);
          }
        }
      }
    }

    private BinState createVirtualBin(SearchState state, Task task) {
      String grade = newGradeFor(task);
      long cap = defaultCapForGrade(grade);
      String key = "N" + state.nextVirtualId++;
      BinState bin = BinState.created(key, newTipFor(task), cap, grade);
      state.bins.add(bin);
      state.createdCount++;
      return bin;
    }

    private void applyAllocation(SearchState state, Task task, int binIndex, int units) {
      BinState bin = state.bins.get(binIndex);
      bin.remaining -= (long) units * task.unitLoad;
      bin.used = true;
      state.allocations.add(new PlannedAllocation(task, bin.key, units));
      if (!task.course && bin.tip == 3) {
        state.appOnSlPenalty += units;
      }
    }
  }

  private int tipPenalty(Task task, BinState bin) {
    if (task.course) return bin.tip == 3 ? 0 : 100;
    return bin.tip == 4 ? 0 : 1;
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
    return switch (activityType.toUpperCase(Locale.ROOT)) {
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

  private BigDecimal naturalPhysicalUnit(Workload workload, String activityType) {
    BigDecimal unit = switch (activityType.toUpperCase(Locale.ROOT)) {
      case "S" -> nz(workload.getHrsSWeek());
      case "L" -> nz(workload.getHrsLWeek());
      case "P" -> nz(workload.getHrsPWeek());
      default -> BigDecimal.ONE;
    };
    return unit.compareTo(EPS) > 0 ? unit : BigDecimal.ONE;
  }

  private long scale(BigDecimal value) {
    if (value == null) return 0L;
    return value.multiply(SCALE).setScale(0, RoundingMode.HALF_UP).longValue();
  }

  private BigDecimal nz(BigDecimal v) { return v == null ? BigDecimal.ZERO : v; }
  private int nzi(Integer v) { return v == null ? 0 : v; }

  private record ActivityKey(Long workloadId, String activityType) {
    static ActivityKey of(Workload w, String activityType) {
      return new ActivityKey(w.getId(),
          activityType == null ? "" : activityType.trim().toUpperCase(Locale.ROOT));
    }
  }

  private record Task(
      Workload workload,
      String activityType,
      int units,
      BigDecimal unitPhysical,
      BigDecimal factor,
      long unitLoad,
      boolean course
  ) {
    int rank() { return course ? 0 : 1; }
    long totalLoad() { return unitLoad * units; }
  }

  private record PlannedAllocation(Task task, String binKey, int units) {}
  private record CandidateChoice(int binIndex, int units) {}

  private record PartialScore(int createdCount, int splitPenalty, int appOnSlPenalty)
      implements Comparable<PartialScore> {
    @Override
    public int compareTo(PartialScore other) {
      int byCreated = Integer.compare(createdCount, other.createdCount);
      if (byCreated != 0) return byCreated;
      int bySplit = Integer.compare(splitPenalty, other.splitPenalty);
      if (bySplit != 0) return bySplit;
      return Integer.compare(appOnSlPenalty, other.appOnSlPenalty);
    }
  }

  private static final class BinState {
    final String key;
    final Position position;
    final int tip;
    final long capacity;
    final boolean created;
    final String gradeCode;
    long remaining;
    boolean used;

    private BinState(String key, Position position, int tip, long capacity, long remaining,
                     boolean created, String gradeCode, boolean used) {
      this.key = key;
      this.position = position;
      this.tip = tip;
      this.capacity = capacity;
      this.remaining = remaining;
      this.created = created;
      this.gradeCode = gradeCode;
      this.used = used;
    }

    static BinState existing(String key, Position position, int tip, long capacity, long remaining) {
      return new BinState(key, position, tip, capacity, remaining, false, position.getGradeCode(), remaining < capacity);
    }

    static BinState created(String key, int tip, long capacity, String gradeCode) {
      return new BinState(key, null, tip, capacity, capacity, true, gradeCode, false);
    }

    BinState copy() {
      return new BinState(key, position, tip, capacity, remaining, created, gradeCode, used);
    }
  }

  private static final class SearchState implements Comparable<SearchState> {
    final List<BinState> bins;
    final List<PlannedAllocation> allocations;
    int createdCount;
    int splitPenalty;
    int appOnSlPenalty;
    int nextVirtualId;

    SearchState(List<BinState> bins) {
      this.bins = bins.stream().map(BinState::copy).collect(Collectors.toCollection(ArrayList::new));
      this.allocations = new ArrayList<>();
    }

    private SearchState(List<BinState> bins, List<PlannedAllocation> allocations,
                        int createdCount, int splitPenalty, int appOnSlPenalty, int nextVirtualId) {
      this.bins = bins;
      this.allocations = allocations;
      this.createdCount = createdCount;
      this.splitPenalty = splitPenalty;
      this.appOnSlPenalty = appOnSlPenalty;
      this.nextVirtualId = nextVirtualId;
    }

    SearchState copy() {
      return new SearchState(
          bins.stream().map(BinState::copy).collect(Collectors.toCollection(ArrayList::new)),
          new ArrayList<>(allocations),
          createdCount,
          splitPenalty,
          appOnSlPenalty,
          nextVirtualId
      );
    }

    long unusedCapacity() {
      return bins.stream()
          .filter(b -> b.used)
          .mapToLong(b -> b.remaining)
          .sum();
    }

    String capacityKey() {
      return bins.stream()
          .filter(b -> b.remaining > 0)
          .map(b -> b.tip + ":" + b.remaining)
          .sorted()
          .collect(Collectors.joining(","));
    }

    @Override
    public int compareTo(SearchState other) {
      int byCreated = Integer.compare(createdCount, other.createdCount);
      if (byCreated != 0) return byCreated;
      int bySplit = Integer.compare(splitPenalty, other.splitPenalty);
      if (bySplit != 0) return bySplit;
      int byAppOnSl = Integer.compare(appOnSlPenalty, other.appOnSlPenalty);
      if (byAppOnSl != 0) return byAppOnSl;
      return Long.compare(unusedCapacity(), other.unusedCapacity());
    }
  }
}
