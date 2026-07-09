package ro.licenta.stat.web;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.transaction.annotation.Transactional;
import ro.licenta.stat.domain.Allocation;
import ro.licenta.stat.domain.Position;
import ro.licenta.stat.domain.Workload;
import ro.licenta.stat.repo.AllocationRepository;
import ro.licenta.stat.repo.WorkloadRepository;
import ro.licenta.stat.service.GradeCodeNormalizer;
import ro.licenta.stat.service.WorkloadCalcService;
import ro.licenta.stat.web.dto.WorkloadSummaryDTO;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Comparator;
import java.util.List;

@RestController
@RequestMapping("/api/workloads")
@CrossOrigin
public class WorkloadController {
  private final WorkloadRepository repo;
  private final AllocationRepository allocations;
  private final WorkloadCalcService calc;

  public WorkloadController(WorkloadRepository repo, AllocationRepository allocations, WorkloadCalcService calc) {
    this.repo = repo;
    this.allocations = allocations;
    this.calc = calc;
  }

  @GetMapping
  public List<Workload> all() {
    return repo.findAll();
  }

  @PostMapping
  public Workload create(@RequestBody Workload workload) {
    applyDefaults(workload);
    if (workload.getTotalHours() == null) {
      workload.setTotalHours(calc.summarize(workload).semConvTotal());
    }
    return repo.save(workload);
  }

  @PutMapping("/{id}")
  @Transactional
  public Workload update(@PathVariable Long id, @RequestBody Workload workload) {
    return repo.findById(id)
        .map(existing -> {
          existing.setCourse(workload.getCourse());
          existing.setProgram(workload.getProgram());
          existing.setFaculty(workload.getFaculty());
          existing.setYearOfStudy(workload.getYearOfStudy());
          existing.setSeries(workload.getSeries());
          existing.setGroups(workload.getGroups());
          existing.setSubgroups(workload.getSubgroups());
          existing.setStudents(workload.getStudents());
          existing.setSem(workload.getSem());
          existing.setHrsCWeek(workload.getHrsCWeek());
          existing.setHrsSWeek(workload.getHrsSWeek());
          existing.setHrsLWeek(workload.getHrsLWeek());
          existing.setHrsPWeek(workload.getHrsPWeek());
          existing.setCoeffC(workload.getCoeffC());
          existing.setCoeffS(workload.getCoeffS());
          existing.setCoeffL(workload.getCoeffL());
          existing.setCoeffP(workload.getCoeffP());
          existing.setCoeffLanguage(workload.getCoeffLanguage());
          existing.setCoeffExtra(workload.getCoeffExtra());
          existing.setExamType(workload.getExamType());
          applyDefaults(existing);
          existing.setTotalHours(workload.getTotalHours() != null ? workload.getTotalHours() : calc.summarize(existing).semConvTotal());
          Workload saved = repo.save(existing);
          trimOverAllocatedHours(saved);
          return saved;
        })
        .orElseThrow();
  }

  @DeleteMapping("/{id}")
  @Transactional
  public void delete(@PathVariable Long id) {
    allocations.deleteAll(allocations.findByWorkloadId(id));
    repo.deleteById(id);
  }

  @DeleteMapping
  @Transactional
  public void deleteAll() {
    allocations.deleteAll();
    repo.deleteAll();
  }

  @PostMapping("/preview")
  public WorkloadSummaryDTO preview(@RequestBody Workload workload) {
    applyDefaults(workload);
    return calc.summarize(workload);
  }

  private void applyDefaults(Workload workload) {
    String language = calc.resolveLanguage(workload);
    if (workload.getCoeffC() == null) {
      workload.setCoeffC(calc.defaultActivityCoeff("C", language));
    }
    if (workload.getCoeffS() == null) {
      workload.setCoeffS(calc.defaultActivityCoeff("S", language));
    }
    if (workload.getCoeffL() == null) {
      workload.setCoeffL(calc.defaultActivityCoeff("L", language));
    }
    if (workload.getCoeffP() == null) {
      workload.setCoeffP(calc.defaultActivityCoeff("P", language));
    }
    if (workload.getCoeffLanguage() == null) {
      workload.setCoeffLanguage(BigDecimal.ONE);
    }
    if (workload.getCoeffExtra() == null) {
      workload.setCoeffExtra(BigDecimal.ONE);
    }
  }

  private void trimOverAllocatedHours(Workload workload) {
    trimOverAllocatedHours(workload, "C", totalPhysicalHours(workload, "C"));
    trimOverAllocatedHours(workload, "S", totalPhysicalHours(workload, "S"));
    trimOverAllocatedHours(workload, "L", totalPhysicalHours(workload, "L"));
    trimOverAllocatedHours(workload, "P", totalPhysicalHours(workload, "P"));
  }

  private void trimOverAllocatedHours(Workload workload, String activityType, BigDecimal allowedPhysical) {
    List<Allocation> activityAllocations = allocations.findByWorkloadIdAndActivityTypeIgnoreCase(workload.getId(), activityType).stream()
        .sorted(Comparator
            .comparingInt(this::allocationTrimPriority)
            .thenComparing((Allocation allocation) -> allocation.getPosition() != null ? allocation.getPosition().getSortIndex() : null, Comparator.nullsLast(Long::compareTo))
            .thenComparing(allocation -> allocation.getPosition() != null ? allocation.getPosition().getId() : null, Comparator.nullsLast(Long::compareTo))
            .thenComparing(Allocation::getSortIndex, Comparator.nullsLast(Long::compareTo))
            .thenComparing(Allocation::getId)
            .reversed())
        .toList();

    BigDecimal allocatedPhysical = activityAllocations.stream()
        .map(allocation -> calc.physicalHoursFromWeeklyConv(workload, activityType, allocation.getWeeklyConv()))
        .reduce(BigDecimal.ZERO, BigDecimal::add);
    BigDecimal excess = allocatedPhysical.subtract(allowedPhysical);
    if (excess.signum() <= 0) return;

    BigDecimal factor = calc.activityFactor(workload, activityType);
    for (Allocation allocation : activityAllocations) {
      if (excess.signum() <= 0) break;
      BigDecimal physical = calc.physicalHoursFromWeeklyConv(workload, activityType, allocation.getWeeklyConv());
      if (physical.compareTo(excess) <= 0) {
        excess = excess.subtract(physical);
        allocations.delete(allocation);
        continue;
      }

      BigDecimal remainingPhysical = physical.subtract(excess);
      allocation.setWeeklyConv(remainingPhysical.multiply(factor).setScale(2, RoundingMode.HALF_UP));
      allocations.save(allocation);
      excess = BigDecimal.ZERO;
    }
  }

  private BigDecimal nz(BigDecimal value) {
    return value == null ? BigDecimal.ZERO : value;
  }

  private BigDecimal totalPhysicalHours(Workload workload, String activityType) {
    return switch ((activityType == null ? "" : activityType).trim().toUpperCase()) {
      case "C" -> nz(workload.getHrsCWeek());
      case "S" -> nz(workload.getHrsSWeek()).multiply(BigDecimal.valueOf(nzi(workload.getGroups())));
      case "L" -> nz(workload.getHrsLWeek()).multiply(BigDecimal.valueOf(nzi(workload.getSubgroups())));
      case "P" -> nz(workload.getHrsPWeek()).multiply(BigDecimal.valueOf(nzi(workload.getGroups())));
      default -> BigDecimal.ZERO;
    };
  }

  private int allocationTrimPriority(Allocation allocation) {
    Position position = allocation.getPosition();
    if (position == null) {
      return 0;
    }
    boolean vacant = "VACANT".equalsIgnoreCase(position.getStatus()) || "VACANT".equalsIgnoreCase(position.getType());
    String grade = GradeCodeNormalizer.toLegacyKey(position.getGradeCode());
    if (vacant && "AS".equals(grade)) {
      return 3;
    }
    if (vacant && "SL".equals(grade)) {
      return 2;
    }
    if (vacant) {
      return 1;
    }
    return 0;
  }

  private int nzi(Integer value) {
    return value == null ? 0 : value;
  }
}
