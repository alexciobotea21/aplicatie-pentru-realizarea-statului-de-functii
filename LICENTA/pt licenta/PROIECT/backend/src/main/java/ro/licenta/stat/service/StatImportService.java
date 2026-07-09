package ro.licenta.stat.service;

import org.apache.poi.ss.usermodel.DataFormatter;
import org.apache.poi.ss.usermodel.FormulaEvaluator;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.ss.usermodel.WorkbookFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import ro.licenta.stat.domain.Allocation;
import ro.licenta.stat.domain.Person;
import ro.licenta.stat.domain.Position;
import ro.licenta.stat.domain.Workload;
import ro.licenta.stat.repo.AllocationRepository;
import ro.licenta.stat.repo.PersonRepository;
import ro.licenta.stat.repo.PositionRepository;
import ro.licenta.stat.repo.WorkloadRepository;
import ro.licenta.stat.web.dto.StatImportResultDTO;

import java.io.InputStream;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.Year;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;

@Service
@Transactional
public class StatImportService {
  private static final BigDecimal EPS = new BigDecimal("0.0001");

  private final AllocationRepository allocations;
  private final PositionRepository positions;
  private final PersonRepository people;
  private final WorkloadRepository workloads;
  private final WorkloadCalcService calc;
  private final LegacySettingsService legacySettings;

  public StatImportService(
      AllocationRepository allocations,
      PositionRepository positions,
      PersonRepository people,
      WorkloadRepository workloads,
      WorkloadCalcService calc,
      LegacySettingsService legacySettings
  ) {
    this.allocations = allocations;
    this.positions = positions;
    this.people = people;
    this.workloads = workloads;
    this.calc = calc;
    this.legacySettings = legacySettings;
  }

  public StatImportResultDTO importStat(MultipartFile file, boolean replaceAllocations) throws Exception {
    if (replaceAllocations) {
      allocations.deleteAll();
    }

    List<Workload> workloadList = workloads.findAll();
    List<String> skippedSamples = new ArrayList<>();
    int imported = 0;
    int createdPositions = 0;
    int skipped = 0;
    Map<ImportActivityKey, BigDecimal> importedPhysicalByActivity = new HashMap<>();

    try (InputStream inputStream = file.getInputStream(); Workbook workbook = WorkbookFactory.create(inputStream)) {
      Sheet sheet = workbook.getSheetAt(0);
      FormulaEvaluator evaluator = workbook.getCreationHelper().createFormulaEvaluator();
      DataFormatter formatter = new DataFormatter(Locale.ROOT);
      ImportPosition currentPosition = null;

      for (int rowIndex = 7; rowIndex <= sheet.getLastRowNum(); rowIndex++) {
        Row row = sheet.getRow(rowIndex);
        if (row == null) {
          continue;
        }

        ImportPosition rowPosition = readPosition(row, formatter, evaluator);
        if (rowPosition != null) {
          ResolvePositionResult resolved = resolvePosition(rowPosition);
          currentPosition = rowPosition.withPosition(resolved.position());
          if (resolved.created()) {
            createdPositions++;
          }
        }

        String discipline = text(row, 6, formatter, evaluator);
        if (discipline.isBlank() || isSummaryRow(discipline) || currentPosition == null || currentPosition.position() == null) {
          continue;
        }

        Integer year = parseYear(text(row, 10, formatter, evaluator));
        String series = text(row, 11, formatter, evaluator);
        Integer groups = parseInt(text(row, 12, formatter, evaluator));
        Integer subgroups = parseInt(text(row, 13, formatter, evaluator));
        String faculty = text(row, 7, formatter, evaluator);

        List<ImportAllocation> rowAllocations = List.of(
            new ImportAllocation(1, "C", decimal(row, 14, formatter, evaluator)),
            new ImportAllocation(1, "A", decimal(row, 15, formatter, evaluator)),
            new ImportAllocation(2, "C", decimal(row, 16, formatter, evaluator)),
            new ImportAllocation(2, "A", decimal(row, 17, formatter, evaluator))
        );

        for (ImportAllocation importAllocation : rowAllocations) {
          if (importAllocation.physicalHours().compareTo(EPS) <= 0) {
            continue;
          }

          Workload workload = matchWorkload(workloadList, discipline, faculty, year, series, groups, subgroups, importAllocation.sem());
          if (workload == null) {
            skipped++;
            addSkipped(skippedSamples, rowIndex, discipline, "nu am gasit workload-ul corespunzator");
            continue;
          }

          if (importAllocation.kind().equals("C")) {
            createAllocation(currentPosition.position(), workload, "C", importAllocation.sem(), importAllocation.physicalHours());
            importedPhysicalByActivity.merge(ImportActivityKey.of(workload, "C"), importAllocation.physicalHours(), BigDecimal::add);
            imported++;
            continue;
          }

          SplitResult split = splitApplicationHours(workload, importAllocation.physicalHours(), importedPhysicalByActivity);
          for (ApplicationSplit applicationSplit : split.parts()) {
            createAllocation(currentPosition.position(), workload, applicationSplit.activityType(), importAllocation.sem(), applicationSplit.physicalHours());
            importedPhysicalByActivity.merge(ImportActivityKey.of(workload, applicationSplit.activityType()), applicationSplit.physicalHours(), BigDecimal::add);
            imported++;
          }
          if (split.unallocated().compareTo(EPS) > 0) {
            skipped++;
            addSkipped(skippedSamples, rowIndex, discipline, "nu am putut incadra " + split.unallocated() + " ore de aplicatii in S/L/P");
          }
        }
      }
    }

    return new StatImportResultDTO(imported, createdPositions, skipped, skippedSamples);
  }

  private ImportPosition readPosition(Row row, DataFormatter formatter, FormulaEvaluator evaluator) {
    String number = text(row, 0, formatter, evaluator);
    String grade = text(row, 1, formatter, evaluator);
    String name = text(row, 2, formatter, evaluator);
    if (number.isBlank() && grade.isBlank() && name.isBlank()) {
      return null;
    }

    String normalizedGrade = GradeCodeNormalizer.toDisplay(grade);
    if (normalizedGrade == null || normalizedGrade.isBlank()) {
      return null;
    }

    boolean vacant = name.toLowerCase(Locale.ROOT).contains("vacant");
    return new ImportPosition(
        null,
        clean(name).isBlank() ? vacantName(normalizedGrade) : clean(name),
        normalizedGrade,
        clean(text(row, 3, formatter, evaluator)),
        parseInt(text(row, 4, formatter, evaluator)),
        normalizeContract(text(row, 5, formatter, evaluator)),
        vacant
    );
  }

  private ResolvePositionResult resolvePosition(ImportPosition imported) {
    Position existing = positions.findAll().stream()
        .filter(position -> sameGrade(position.getGradeCode(), imported.gradeCode()))
        .filter(position -> normalize(displayName(position)).equals(normalize(imported.name())))
        .findFirst()
        .orElse(null);
    if (existing != null) {
      existing.setContractType(imported.contractType());
      existing.setTenureYears(imported.tenureYears());
      positions.save(existing);
      return new ResolvePositionResult(existing, false);
    }

    Person person = new Person();
    person.setFullName(imported.name());
    person.setGradeCode(imported.gradeCode());
    person.setAppointmentCode(imported.gradeCode());
    person.setTitle(imported.title());
    person.setTenureYears(imported.tenureYears());
    person.setContractType(imported.contractType());
    person.setVacant(imported.vacant());
    person.setHolder(!imported.vacant());
    person.setDeparted(false);
    person.setStatus(imported.vacant() ? "VACANT" : "TITULAR");
    person = people.save(person);

    Position position = new Position();
    position.setYear(Year.now().getValue());
    position.setTerm(0);
    position.setType(imported.vacant() ? "VACANT" : "FIZIC");
    position.setStatus(imported.vacant() ? "VACANT" : "OCUPAT");
    position.setGradeCode(imported.gradeCode());
    position.setContractType(imported.contractType());
    position.setTenureYears(imported.tenureYears());
    position.setSortIndex(positions.count() + 1L);
    position.setGeneratedByOptimizer(false);
    position.setPerson(person);
    return new ResolvePositionResult(positions.save(position), true);
  }

  private Workload matchWorkload(
      List<Workload> workloadList,
      String discipline,
      String faculty,
      Integer year,
      String series,
      Integer groups,
      Integer subgroups,
      Integer sem
  ) {
    return workloadList.stream()
        .filter(workload -> sameDiscipline(workload, discipline))
        .filter(workload -> sem == null || Objects.equals(workload.getSem(), sem))
        .filter(workload -> year == null || Objects.equals(workload.getYearOfStudy(), year))
        .filter(workload -> series.isBlank() || normalize(workload.getSeries()).equals(normalize(series)))
        .filter(workload -> groups == null || groups == 0 || Objects.equals(workload.getGroups(), groups))
        .filter(workload -> subgroups == null || subgroups == 0 || Objects.equals(workload.getSubgroups(), subgroups))
        .filter(workload -> faculty.isBlank() || sameFaculty(workload.getFaculty(), faculty))
        .min(Comparator.comparing(Workload::getId))
        .orElse(null);
  }

  private SplitResult splitApplicationHours(
      Workload workload,
      BigDecimal physicalHours,
      Map<ImportActivityKey, BigDecimal> importedPhysicalByActivity
  ) {
    BigDecimal remaining = physicalHours;
    List<ApplicationSplit> parts = new ArrayList<>();
    for (String activityType : List.of("S", "L", "P")) {
      if (remaining.compareTo(EPS) <= 0) {
        break;
      }
      BigDecimal total = totalPhysical(workload, activityType);
      BigDecimal alreadyImported = importedPhysicalByActivity.getOrDefault(ImportActivityKey.of(workload, activityType), BigDecimal.ZERO);
      BigDecimal available = total.subtract(alreadyImported).max(BigDecimal.ZERO);
      if (available.compareTo(EPS) <= 0) {
        continue;
      }
      BigDecimal chunk = remaining.min(available);
      parts.add(new ApplicationSplit(activityType, chunk));
      remaining = remaining.subtract(chunk);
    }
    return new SplitResult(parts, remaining.max(BigDecimal.ZERO));
  }

  private void createAllocation(Position position, Workload workload, String activityType, Integer sem, BigDecimal physicalHours) {
    Allocation allocation = new Allocation();
    allocation.setPosition(position);
    allocation.setWorkload(workload);
    allocation.setActivityType(activityType);
    allocation.setSem(sem);
    allocation.setWeeklyConv(physicalHours
        .multiply(calc.activityFactor(workload, activityType))
        .setScale(2, RoundingMode.HALF_UP));
    allocation.setSource("MANUAL");
    allocation.setSortIndex(nextSortIndex(position.getId()));
    allocation.setCreatedAt(Instant.now());
    allocations.save(allocation);
  }

  private BigDecimal totalPhysical(Workload workload, String activityType) {
    return switch (activityType) {
      case "S" -> nz(workload.getHrsSWeek()).multiply(BigDecimal.valueOf(workload.getGroups() == null ? 0 : workload.getGroups()));
      case "L" -> nz(workload.getHrsLWeek()).multiply(BigDecimal.valueOf(workload.getSubgroups() == null ? 0 : workload.getSubgroups()));
      case "P" -> nz(workload.getHrsPWeek()).multiply(BigDecimal.valueOf(workload.getGroups() == null ? 0 : workload.getGroups()));
      default -> nz(workload.getHrsCWeek());
    };
  }

  private long nextSortIndex(Long positionId) {
    return allocations.findAll().stream()
        .filter(allocation -> allocation.getPosition() != null && positionId.equals(allocation.getPosition().getId()))
        .map(Allocation::getSortIndex)
        .filter(Objects::nonNull)
        .max(Long::compareTo)
        .orElse(0L) + 1L;
  }

  private boolean sameDiscipline(Workload workload, String discipline) {
    if (workload.getCourse() == null) {
      return false;
    }
    String normalized = normalize(discipline);
    return normalize(workload.getCourse().getName()).equals(normalized)
        || normalize(workload.getCourse().getCode()).equals(normalized);
  }

  private boolean sameFaculty(String left, String right) {
    String a = normalizeFaculty(left);
    String b = normalizeFaculty(right);
    return a.isBlank() || b.isBlank() || a.equals(b);
  }

  private String normalizeFaculty(String value) {
    String normalized = normalize(value)
        .replace("&", "")
        .replace(".", "");
    if (normalized.equals("ac") || normalized.equals("aut") || normalized.equals("automatica")) {
      return "aut";
    }
    return normalized;
  }

  private boolean sameGrade(String left, String right) {
    return GradeCodeNormalizer.toLegacyKey(left).equals(GradeCodeNormalizer.toLegacyKey(right));
  }

  private String displayName(Position position) {
    if (position.getPerson() != null && position.getPerson().getFullName() != null) {
      return position.getPerson().getFullName();
    }
    return legacySettings.isVacant(position) ? vacantName(position.getGradeCode()) : "";
  }

  private String vacantName(String gradeCode) {
    return "Vacant " + GradeCodeNormalizer.toDisplay(gradeCode);
  }

  private boolean isSummaryRow(String value) {
    String normalized = normalize(value);
    return normalized.startsWith("total")
        || normalized.startsWith("alteactivitati")
        || normalized.startsWith("alteactivit")
        || normalized.startsWith("norma")
        || normalized.equals("totalore");
  }

  private BigDecimal decimal(Row row, int column, DataFormatter formatter, FormulaEvaluator evaluator) {
    return parseBig(text(row, column, formatter, evaluator));
  }

  private String text(Row row, int column, DataFormatter formatter, FormulaEvaluator evaluator) {
    if (row == null || row.getCell(column) == null) {
      return "";
    }
    return formatter.formatCellValue(row.getCell(column), evaluator).trim();
  }

  private Integer parseYear(String value) {
    String normalized = normalize(value);
    return switch (normalized) {
      case "i" -> 1;
      case "ii" -> 2;
      case "iii" -> 3;
      case "iv" -> 4;
      case "v" -> 5;
      case "vi" -> 6;
      default -> parseInt(value);
    };
  }

  private Integer parseInt(String value) {
    try {
      String cleaned = value == null ? "" : value.trim();
      if (cleaned.isBlank() || cleaned.equals("-")) {
        return null;
      }
      return new BigDecimal(cleaned.replace(',', '.')).intValue();
    } catch (Exception ignored) {
      return null;
    }
  }

  private BigDecimal parseBig(String value) {
    try {
      String cleaned = value == null ? "" : value.trim();
      if (cleaned.isBlank() || cleaned.equals("-")) {
        return BigDecimal.ZERO;
      }
      return new BigDecimal(cleaned.replace(',', '.'));
    } catch (Exception ignored) {
      return BigDecimal.ZERO;
    }
  }

  private BigDecimal nz(BigDecimal value) {
    return value == null ? BigDecimal.ZERO : value;
  }

  private String normalizeContract(String value) {
    return "DD".equalsIgnoreCase(value == null ? "" : value.trim()) ? "DD" : "DN";
  }

  private String normalize(String value) {
    if (value == null) {
      return "";
    }
    return value.trim().toLowerCase(Locale.ROOT)
        .replace(" ", "")
        .replace(".", "")
        .replace("-", "")
        .replace("_", "")
        .replace("/", "");
  }

  private String clean(String value) {
    return value == null ? "" : value.trim();
  }

  private void addSkipped(List<String> skippedSamples, int rowIndex, String discipline, String reason) {
    if (skippedSamples.size() >= 10) {
      return;
    }
    skippedSamples.add("Rand " + (rowIndex + 1) + " - " + discipline + ": " + reason);
  }

  private record ImportPosition(
      Position position,
      String name,
      String gradeCode,
      String title,
      Integer tenureYears,
      String contractType,
      boolean vacant
  ) {
    ImportPosition withPosition(Position resolvedPosition) {
      return new ImportPosition(resolvedPosition, name, gradeCode, title, tenureYears, contractType, vacant);
    }
  }

  private record ResolvePositionResult(Position position, boolean created) {}

  private record ImportAllocation(int sem, String kind, BigDecimal physicalHours) {}

  private record ApplicationSplit(String activityType, BigDecimal physicalHours) {}

  private record SplitResult(List<ApplicationSplit> parts, BigDecimal unallocated) {}

  private record ImportActivityKey(Long workloadId, String activityType) {
    static ImportActivityKey of(Workload workload, String activityType) {
      return new ImportActivityKey(workload.getId(), activityType);
    }
  }
}
