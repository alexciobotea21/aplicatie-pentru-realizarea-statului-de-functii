package ro.licenta.stat.service;

import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.Footer;
import org.apache.poi.ss.usermodel.Header;
import org.apache.poi.ss.usermodel.PrintSetup;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.ss.usermodel.WorkbookFactory;
import org.apache.poi.ss.util.CellRangeAddress;
import org.springframework.stereotype.Service;
import ro.licenta.stat.domain.Person;
import ro.licenta.stat.domain.Position;
import ro.licenta.stat.domain.Workload;
import ro.licenta.stat.repo.AllocationRepository;
import ro.licenta.stat.repo.PositionRepository;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
public class ExportService {
  private static final String TEMPLATE_RESOURCE = "/report/Stat_functii_template.xlsx";
  private static final int TEMPLATE_COLUMNS = 29;

  private final AllocationRepository allocationRepository;
  private final PositionRepository positionRepository;
  private final RuleService rules;
  private final WorkloadCalcService workloadCalcService;
  private final LegacySettingsService legacySettings;

  public ExportService(
      AllocationRepository allocationRepository,
      PositionRepository positionRepository,
      RuleService rules,
      WorkloadCalcService workloadCalcService,
      LegacySettingsService legacySettings
  ) {
    this.allocationRepository = allocationRepository;
    this.positionRepository = positionRepository;
    this.rules = rules;
    this.workloadCalcService = workloadCalcService;
    this.legacySettings = legacySettings;
  }

  public byte[] exportStatXlsx() throws Exception {
    int weeksPerSem = rules.getInt("weeks_per_sem", 14);
    int annualWeeks = weeksPerSem * 2;
    String academicYear = rules.allAsMap().getOrDefault("academic_year_label", defaultAcademicYear());

    List<Position> positions = positionRepository.findAll().stream()
        .sorted(positionComparator())
        .toList();

    Map<Long, List<ro.licenta.stat.domain.Allocation>> allocationsByPosition = allocationRepository.findAll().stream()
        .filter(allocation -> allocation.getPosition() != null)
        .sorted(Comparator
            .comparing((ro.licenta.stat.domain.Allocation allocation) -> allocation.getPosition().getSortIndex(), Comparator.nullsLast(Long::compareTo))
            .thenComparing(allocation -> allocation.getPosition().getId())
            .thenComparing(ro.licenta.stat.domain.Allocation::getSortIndex, Comparator.nullsLast(Long::compareTo))
            .thenComparing(ro.licenta.stat.domain.Allocation::getId))
        .collect(Collectors.groupingBy(allocation -> allocation.getPosition().getId(), LinkedHashMap::new, Collectors.toList()));

    try (InputStream templateStream = ExportService.class.getResourceAsStream(TEMPLATE_RESOURCE)) {
      if (templateStream == null) {
        throw new IllegalStateException("Lipseste sablonul pentru exportul statului de functii.");
      }

      try (Workbook workbook = WorkbookFactory.create(templateStream);
           ByteArrayOutputStream out = new ByteArrayOutputStream()) {
        Sheet templateSheet = workbook.getSheetAt(0);
        Styles styles = Styles.fromTemplate(templateSheet);
        Sheet sheet = templateSheet;
        workbook.setActiveSheet(0);
        clearDynamicArea(sheet);
        styles.applySheetLayout(sheet);
        ensureMinimumColumnWidth(sheet, 20, 10);
        ensureMinimumColumnWidth(sheet, 19, 12);
        ensureMinimumColumnWidth(sheet, 20, 14);
        int rowIndex = 0;
        rowIndex = writeHeader(sheet, rowIndex, academicYear, styles);

        int positionNumber = 1;
        for (Position position : positions) {
          List<ro.licenta.stat.domain.Allocation> positionAllocations = allocationsByPosition.getOrDefault(position.getId(), List.of());
          LinkedHashMap<RowKey, ExportRow> exportRows = aggregateRows(positionAllocations);

          int blockStart = rowIndex;
          if (exportRows.isEmpty()) {
            rowIndex = writeEmptyPositionBlock(sheet, rowIndex, positionNumber++, position, styles);
            mergePositionBlock(sheet, blockStart, rowIndex - 1);
            continue;
          }

          boolean firstRow = true;
          for (ExportRow exportRow : exportRows.values()) {
            CellStyle[] rowStyles = firstRow ? styles.topRowStyles : styles.dataRowStyles;
            Row row = createStyledRow(sheet, rowIndex++, rowStyles, firstRow ? styles.topRowHeight : styles.dataRowHeight);
            if (firstRow) {
              writePositionCells(row, positionNumber, position, rowStyles);
              firstRow = false;
            }
            writeWorkloadCells(row, exportRow, rowStyles);
          }

          rowIndex = writeTotals(sheet, rowIndex, position, exportRows, annualWeeks, styles);
          mergePositionBlock(sheet, blockStart, rowIndex - 1);
          positionNumber++;
        }
        workbook.setForceFormulaRecalculation(true);
        workbook.write(out);
        return out.toByteArray();
      }
    }
  }

  private void clearDynamicArea(Sheet sheet) {
    for (int index = sheet.getNumMergedRegions() - 1; index >= 0; index--) {
      CellRangeAddress range = sheet.getMergedRegion(index);
      if (range.getFirstRow() >= 7) {
        sheet.removeMergedRegion(index);
      }
    }

    for (int rowIndex = sheet.getLastRowNum(); rowIndex >= 7; rowIndex--) {
      Row row = sheet.getRow(rowIndex);
      if (row != null) {
        sheet.removeRow(row);
      }
    }
  }

  private int writeHeader(Sheet sheet, int rowIndex, String academicYear, Styles styles) {
    Row titleRow = createStyledRow(sheet, rowIndex++, styles.headerRow1Styles, styles.headerRow1Height);
    createCell(titleRow, 1, "STAT DE FUNCȚII", styles.title);

    Row academicYearRow = createStyledRow(sheet, rowIndex++, styles.headerRow2Styles, styles.headerRow2Height);
    createCell(academicYearRow, 1, "Anul universitar " + academicYear, styles.subtitle);

    createStyledRow(sheet, rowIndex++, styles.headerRow3Styles, styles.headerRow3Height);

    Row h0 = createStyledRow(sheet, rowIndex++, styles.headerRow4Styles, styles.headerRow4Height);
    createCell(h0, 1, "Nr.", styles.header);
    createCell(h0, 2, "Denumirea postului", styles.header);
    createCell(h0, 3, "Numele\nși prenumele\n/ Vacant", styles.header);
    createCell(h0, 4, "Titlul științific\n(Dr. / Drd.)", styles.header);
    createCell(h0, 5, "Vechime în\nînvățământ sup.", styles.header);
    createCell(h0, 6, "Contract durată nedeterminată (DN) / durată determinată (DD)", styles.header);
    createCell(h0, 7, "Denumire disciplină", styles.header);
    createCell(h0, 8, "Facultatea", styles.header);
    createCell(h0, 9, "Ciclul de studii (L/M)", styles.header);
    createCell(h0, 10, "Limba predare (R/E/F/G)", styles.header);
    createCell(h0, 11, "Anul de studii", styles.header);
    createCell(h0, 12, "Seria", styles.header);
    createCell(h0, 13, "Nr. grupe", styles.header);
    createCell(h0, 14, "Nr. subgrupe", styles.header);
    createCell(h0, 15, "Activități didactice", styles.headerCenter);
    createCell(h0, 22, "Vă rog să verificați ”HEADER-ul” și ”FOOTER-ul” acestui fișier.\n\nCOMPLETAȚI / NU MODIFICAȚI", styles.note);

    Row h1 = createStyledRow(sheet, rowIndex++, styles.headerRow5Styles, styles.headerRow5Height);
    createCell(h1, 15, "Sem. 1", styles.headerCenter);
    createCell(h1, 17, "Sem. 2", styles.headerCenter);
    createCell(h1, 19, "Medie ore did. ", styles.headerCenter);
    createCell(h1, 20, "Total ore", styles.headerCenter);

    Row h2 = createStyledRow(sheet, rowIndex++, styles.headerRow6Styles, styles.headerRow6Height);
    createCell(h2, 15, "Curs", styles.headerCenter);
    createCell(h2, 16, "Apl.", styles.headerCenter);
    createCell(h2, 17, "Curs", styles.headerCenter);
    createCell(h2, 18, "Apl.", styles.headerCenter);

    Row h3 = createStyledRow(sheet, rowIndex++, styles.headerRow7Styles, styles.headerRow7Height);
    createCell(h3, 15, "ore_f săpt.", styles.headerCenter);
    createCell(h3, 16, "ore_f săpt.", styles.headerCenter);
    createCell(h3, 17, "ore_f săpt.", styles.headerCenter);
    createCell(h3, 18, "ore_f săpt.", styles.headerCenter);
    createCell(h3, 19, "ore_c săpt.", styles.headerCenter);
    createCell(h3, 20, "ore/an", styles.headerCenter);

    return rowIndex;
  }

  private LinkedHashMap<RowKey, ExportRow> aggregateRows(List<ro.licenta.stat.domain.Allocation> allocations) {
    LinkedHashMap<RowKey, ExportRow> result = new LinkedHashMap<>();
    for (ro.licenta.stat.domain.Allocation allocation : allocations) {
      Workload workload = allocation.getWorkload();
      if (workload == null || workload.getId() == null) {
        continue;
      }

      Integer sem = allocation.getSem() != null ? allocation.getSem() : workload.getSem();
      String activityType = safe(allocation.getActivityType()).toUpperCase(Locale.ROOT);
      RowKey key = new RowKey(workload.getId(), sem, activityType);
      ExportRow exportRow = result.computeIfAbsent(key, ignored -> new ExportRow(workload, sem, activityType));
      exportRow.add(allocation);
    }
    return result.entrySet().stream()
        .sorted(exportRowComparator())
        .collect(Collectors.toMap(
            Map.Entry::getKey,
            Map.Entry::getValue,
            (left, right) -> left,
            LinkedHashMap::new
        ));
  }

  private Comparator<Map.Entry<RowKey, ExportRow>> exportRowComparator() {
    return Comparator
        .comparingInt((Map.Entry<RowKey, ExportRow> entry) -> exportRowRank(entry.getValue()))
        .thenComparing(entry -> entry.getValue().yearOfStudy, Comparator.nullsLast(Integer::compareTo))
        .thenComparing(entry -> entry.getValue().sem, Comparator.nullsLast(Integer::compareTo))
        .thenComparing(entry -> safe(entry.getValue().series), String.CASE_INSENSITIVE_ORDER)
        .thenComparing(entry -> safe(entry.getValue().courseName), String.CASE_INSENSITIVE_ORDER)
        .thenComparing(entry -> safe(entry.getValue().activityType), String.CASE_INSENSITIVE_ORDER);
  }

  private int exportRowRank(ExportRow row) {
    if (isDoctoralSupervision(row)) return 3;
    return "C".equalsIgnoreCase(row.activityType) ? 0 : 1;
  }

  private boolean isDoctoralSupervision(ExportRow row) {
    String label = (safe(row.courseName) + " " + safe(row.cycle)).toLowerCase(Locale.ROOT);
    return label.contains("doctorat") || label.contains("conducere") || label.matches(".*\\bdr\\b.*");
  }

  private int writeEmptyPositionBlock(Sheet sheet, int rowIndex, int positionNumber, Position position, Styles styles) {
    Row empty = createStyledRow(sheet, rowIndex++, styles.topRowStyles, styles.topRowHeight);
    writePositionCells(empty, positionNumber, position, styles.topRowStyles);
    createCell(empty, 7, "", styleAt(styles.topRowStyles, 7));

    Row total = createStyledRow(sheet, rowIndex++, styles.totalRowStyles, styles.totalRowHeight);
    createCell(total, 7, " Total", styleAt(styles.totalRowStyles, 7));
    createNumber(total, 15, BigDecimal.ZERO, styleAt(styles.totalRowStyles, 15));
    createNumber(total, 16, BigDecimal.ZERO, styleAt(styles.totalRowStyles, 16));
    createNumber(total, 17, BigDecimal.ZERO, styleAt(styles.totalRowStyles, 17));
    createNumber(total, 18, BigDecimal.ZERO, styleAt(styles.totalRowStyles, 18));
    createNumber(total, 19, BigDecimal.ZERO, styleAt(styles.totalRowStyles, 19));
    createNumber(total, 20, BigDecimal.ZERO, styleAt(styles.totalRowStyles, 20));

    BigDecimal researchEmpty = researchHoursFor(position);
    BigDecimal grandTotalEmpty = BigDecimal.valueOf(1720);
    BigDecimal otherEmpty = grandTotalEmpty.subtract(researchEmpty).max(BigDecimal.ZERO);

    Row other = createStyledRow(sheet, rowIndex++, styles.otherRowStyles, styles.otherRowHeight);
    createCell(other, 7, "Alte activități în norma didactică", styleAt(styles.otherRowStyles, 7));
    createNumber(other, 20, otherEmpty, styleAt(styles.otherRowStyles, 20));

    Row research = createStyledRow(sheet, rowIndex++, styles.researchRowStyles, styles.researchRowHeight);
    createCell(research, 7, "Norma de cercetare", styleAt(styles.researchRowStyles, 7));
    createNumber(research, 20, researchEmpty, styleAt(styles.researchRowStyles, 20));

    Row grandTotal = createStyledRow(sheet, rowIndex++, styles.grandTotalRowStyles, styles.grandTotalRowHeight);
    createCell(grandTotal, 7, "TOTAL ", styleAt(styles.grandTotalRowStyles, 7));
    createNumber(grandTotal, 20, grandTotalEmpty, styleAt(styles.grandTotalRowStyles, 20));

    return rowIndex;
  }

  private int writeTotals(Sheet sheet, int rowIndex, Position position,
                          LinkedHashMap<RowKey, ExportRow> exportRows, int annualWeeks, Styles styles) {
    BigDecimal sumSem1C = BigDecimal.ZERO, sumSem1App = BigDecimal.ZERO;
    BigDecimal sumSem2C = BigDecimal.ZERO, sumSem2App = BigDecimal.ZERO;
    BigDecimal sumConv = BigDecimal.ZERO;
    for (ExportRow er : exportRows.values()) {
      sumSem1C   = sumSem1C.add(er.sem1CoursePhys);
      sumSem1App = sumSem1App.add(er.sem1AppPhys);
      sumSem2C   = sumSem2C.add(er.sem2CoursePhys);
      sumSem2App = sumSem2App.add(er.sem2AppPhys);
      sumConv    = sumConv.add(loadUnits(er.weeklyConvTotal));
    }
    BigDecimal totalAnnual = sumConv.multiply(BigDecimal.valueOf(annualWeeks)).setScale(2, RoundingMode.HALF_UP);
    BigDecimal researchHours = researchHoursFor(position);
    BigDecimal grandTotalVal = BigDecimal.valueOf(1720);
    BigDecimal otherVal = grandTotalVal.subtract(researchHours).subtract(totalAnnual).max(BigDecimal.ZERO);

    Row total = createStyledRow(sheet, rowIndex++, styles.totalRowStyles, styles.totalRowHeight);
    createCell(total, 7, " Total", styleAt(styles.totalRowStyles, 7));
    createNumber(total, 15, sumSem1C,   styleAt(styles.totalRowStyles, 15));
    createNumber(total, 16, sumSem1App, styleAt(styles.totalRowStyles, 16));
    createNumber(total, 17, sumSem2C,   styleAt(styles.totalRowStyles, 17));
    createNumber(total, 18, sumSem2App, styleAt(styles.totalRowStyles, 18));
    createNumber(total, 19, sumConv,    styleAt(styles.totalRowStyles, 19));
    createNumber(total, 20, totalAnnual, styleAt(styles.totalRowStyles, 20));

    Row other = createStyledRow(sheet, rowIndex++, styles.otherRowStyles, styles.otherRowHeight);
    createCell(other, 7, "Alte activități în norma didactică", styleAt(styles.otherRowStyles, 7));
    createNumber(other, 20, otherVal, styleAt(styles.otherRowStyles, 20));

    Row research = createStyledRow(sheet, rowIndex++, styles.researchRowStyles, styles.researchRowHeight);
    createCell(research, 7, "Norma de cercetare", styleAt(styles.researchRowStyles, 7));
    createNumber(research, 20, researchHours, styleAt(styles.researchRowStyles, 20));

    Row grandTotal = createStyledRow(sheet, rowIndex++, styles.grandTotalRowStyles, styles.grandTotalRowHeight);
    createCell(grandTotal, 7, "TOTAL ", styleAt(styles.grandTotalRowStyles, 7));
    createNumber(grandTotal, 20, grandTotalVal, styleAt(styles.grandTotalRowStyles, 20));

    return rowIndex;
  }

  private void writePositionCells(Row row, int positionNumber, Position position, CellStyle[] rowStyles) {
    createCell(row, 1, String.valueOf(positionNumber), styleAt(rowStyles, 1));
    createCell(row, 2, displayGrade(position.getGradeCode()), styleAt(rowStyles, 2));
    createCell(row, 3, displayName(position), styleAt(rowStyles, 3));
    createCell(row, 4, scientificTitle(position.getPerson()), styleAt(rowStyles, 4));
    createCell(row, 5, tenure(position), styleAt(rowStyles, 5));
    createCell(row, 6, contract(position), styleAt(rowStyles, 6));
  }

  private void writeWorkloadCells(Row row, ExportRow exportRow, CellStyle[] rowStyles) {
    createCell(row, 7, safe(exportRow.courseName), styleAt(rowStyles, 7));
    createCell(row, 8, facultyLabel(exportRow), styleAt(rowStyles, 8));
    createCell(row, 9, cycleLabel(exportRow), styleAt(rowStyles, 9));
    createCell(row, 10, languageLabel(exportRow), styleAt(rowStyles, 10));
    createCell(row, 11, yearLabel(exportRow), styleAt(rowStyles, 11));
    createCell(row, 12, safe(exportRow.series), styleAt(rowStyles, 12));
    createOptionalNumber(row, 13, exportRow.groups, styleAt(rowStyles, 13));
    createOptionalNumber(row, 14, exportRow.subgroups, styleAt(rowStyles, 14));
    createNumber(row, 15, exportRow.sem1CoursePhys, styleAt(rowStyles, 15));
    createNumber(row, 16, exportRow.sem1AppPhys, styleAt(rowStyles, 16));
    createNumber(row, 17, exportRow.sem2CoursePhys, styleAt(rowStyles, 17));
    createNumber(row, 18, exportRow.sem2AppPhys, styleAt(rowStyles, 18));
    createNumber(row, 19, loadUnits(exportRow.weeklyConvTotal), styleAt(rowStyles, 19));
    createCell(row, 20, "", styleAt(rowStyles, 20));
  }

  private void mergePositionBlock(Sheet sheet, int startRow, int endRow) {
    if (endRow <= startRow) {
      return;
    }
    for (int column = 1; column <= 6; column++) {
      sheet.addMergedRegion(new CellRangeAddress(startRow, endRow, column - 1, column - 1));
    }
  }

  private Row createStyledRow(Sheet sheet, int rowIndex, CellStyle[] rowStyles, float heightInPoints) {
    Row row = sheet.createRow(rowIndex);
    row.setHeightInPoints(heightInPoints);
    for (int column = 0; column < rowStyles.length; column++) {
      Cell cell = row.createCell(column);
      if (rowStyles[column] != null) {
        cell.setCellStyle(rowStyles[column]);
      }
    }
    return row;
  }

  private CellStyle styleAt(CellStyle[] styles, int columnIndex) {
    return styles[Math.max(0, columnIndex - 1)];
  }

  private void createCell(Row row, int columnIndex, String value, CellStyle style) {
    Cell cell = ensureCell(row, columnIndex);
    cell.setCellValue(value);
    if (style != null) {
      cell.setCellStyle(style);
    }
  }

  private void createNumber(Row row, int columnIndex, BigDecimal value, CellStyle style) {
    Cell cell = ensureCell(row, columnIndex);
    cell.setCellValue(value == null ? 0D : value.doubleValue());
    if (style != null) {
      cell.setCellStyle(style);
    }
  }

  private void createFormula(Row row, int columnIndex, String formula, CellStyle style) {
    Cell cell = ensureCell(row, columnIndex);
    cell.setCellFormula(formula);
    if (style != null) {
      cell.setCellStyle(style);
    }
  }

  private void createOptionalNumber(Row row, int columnIndex, Integer value, CellStyle style) {
    Cell cell = ensureCell(row, columnIndex);
    if (value != null && value != 0) {
      cell.setCellValue(value);
    } else {
      cell.setBlank();
    }
    if (style != null) {
      cell.setCellStyle(style);
    }
  }

  private Cell ensureCell(Row row, int columnIndex) {
    Cell cell = row.getCell(columnIndex - 1);
    return cell != null ? cell : row.createCell(columnIndex - 1);
  }

  private BigDecimal researchHoursFor(Position position) {
    String grade = GradeCodeNormalizer.toLegacyKey(position.getGradeCode());
    return "AS".equalsIgnoreCase(grade) ? rules.getBig("year_asist", "172") : rules.getBig("year_prof", "344");
  }

  private String displayName(Position position) {
    if (position.getPerson() != null && position.getPerson().getFullName() != null && !position.getPerson().getFullName().isBlank()) {
      return safe(position.getPerson().getFullName());
    }
    if (legacySettings.isVacant(position)) {
      String grade = displayGrade(position.getGradeCode());
      return grade.isBlank() ? "Vacant" : "Vacant " + grade;
    }
    return "";
  }

  private Comparator<Position> positionComparator() {
    return Comparator
        .<Position>comparingInt(position -> legacySettings.gradeTip(position))
        .thenComparingInt(this::vacancyRank)
        .thenComparing((Position position) -> position.getTenureYears() == null ? 0 : -position.getTenureYears())
        .thenComparing(Position::getSortIndex, Comparator.nullsLast(Long::compareTo))
        .thenComparing(this::displayName, String.CASE_INSENSITIVE_ORDER)
        .thenComparing(Position::getId);
  }

  private int vacancyRank(Position position) {
    return legacySettings.isVacant(position) ? 1 : 0;
  }

  private BigDecimal loadUnits(BigDecimal weeklyConv) {
    if (weeklyConv == null) {
      return BigDecimal.ZERO;
    }
    return weeklyConv.divide(BigDecimal.valueOf(2), 2, RoundingMode.HALF_UP);
  }

  private void ensureMinimumColumnWidth(Sheet sheet, int columnIndexOneBased, int widthInChars) {
    int zeroBasedIndex = columnIndexOneBased - 1;
    int targetWidth = widthInChars * 256;
    if (sheet.getColumnWidth(zeroBasedIndex) < targetWidth) {
      sheet.setColumnWidth(zeroBasedIndex, targetWidth);
    }
  }

  private String scientificTitle(Person person) {
    if (person == null || person.getTitle() == null) {
      return "";
    }
    String lower = person.getTitle().toLowerCase(Locale.ROOT);
    if (lower.contains("drd")) {
      return "Drd.";
    }
    if (lower.contains("dr")) {
      return "Dr.";
    }
    return person.getTitle();
  }

  private String contract(Position position) {
    String contract = position.getContractType();
    if (contract != null && !contract.isBlank()) {
      return "DD".equalsIgnoreCase(contract) ? "DD" : "DN";
    }
    return "DN";
  }

  private String yearLabel(ExportRow exportRow) {
    if (exportRow.yearOfStudy == null) {
      return "";
    }
    return toRoman(exportRow.yearOfStudy);
  }

  private String facultyLabel(ExportRow exportRow) {
    String faculty = safe(exportRow.faculty);
    if (faculty.isBlank()) {
      return safe(exportRow.programFacultyFallback);
    }
    if (faculty.equalsIgnoreCase("Aut") || faculty.equalsIgnoreCase("Aut.")) {
      return "A&C";
    }
    return faculty;
  }

  private String cycleLabel(ExportRow exportRow) {
    if (exportRow.cycle != null && !exportRow.cycle.isBlank()) {
      return exportRow.cycle;
    }
    if (exportRow.yearOfStudy != null && exportRow.yearOfStudy >= 5) {
      return "M";
    }
    return "L";
  }

  private String languageLabel(ExportRow exportRow) {
    String lang = safe(exportRow.lang).toUpperCase(Locale.ROOT);
    return switch (lang) {
      case "RO", "R" -> "R";
      case "EN", "E" -> "E";
      case "FR", "F" -> "F";
      case "DE", "GER", "G" -> "G";
      default -> lang.isBlank() ? "R" : lang;
    };
  }

  private String displayGrade(String code) {
    return GradeCodeNormalizer.toDisplay(code);
  }

  private String tenure(Position position) {
    if (position.getTenureYears() != null) {
      return String.valueOf(position.getTenureYears());
    }
    if (position.getPerson() != null && position.getPerson().getTenureYears() != null) {
      return String.valueOf(position.getPerson().getTenureYears());
    }
    return "0";
  }

  private String defaultAcademicYear() {
    LocalDate today = LocalDate.now();
    int start = today.getMonthValue() >= 9 ? today.getYear() : today.getYear() - 1;
    return start + " - " + (start + 1);
  }

  private String toRoman(int number) {
    return switch (number) {
      case 1 -> "I";
      case 2 -> "II";
      case 3 -> "III";
      case 4 -> "IV";
      case 5 -> "V";
      case 6 -> "VI";
      default -> String.valueOf(number);
    };
  }

  private String safe(String value) {
    return value == null ? "" : value;
  }

  private static final class RowKey {
    final Long workloadId;
    final Integer sem;
    final String activityType;

    private RowKey(Long workloadId, Integer sem, String activityType) {
      this.workloadId = workloadId;
      this.sem = sem;
      this.activityType = activityType;
    }

    @Override
    public boolean equals(Object obj) {
      if (this == obj) {
        return true;
      }
      if (!(obj instanceof RowKey other)) {
        return false;
      }
      return Objects.equals(workloadId, other.workloadId)
          && Objects.equals(sem, other.sem)
          && Objects.equals(activityType, other.activityType);
    }

    @Override
    public int hashCode() {
      return Objects.hash(workloadId, sem, activityType);
    }
  }

  private final class ExportRow {
    final String courseName;
    final String faculty;
    final String cycle;
    final String lang;
    final Integer yearOfStudy;
    final String series;
    final Integer groups;
    final Integer subgroups;
    final Integer sem;
    final String activityType;
    final String programFacultyFallback;
    BigDecimal sem1CoursePhys = BigDecimal.ZERO;
    BigDecimal sem1AppPhys = BigDecimal.ZERO;
    BigDecimal sem2CoursePhys = BigDecimal.ZERO;
    BigDecimal sem2AppPhys = BigDecimal.ZERO;
    BigDecimal weeklyConvTotal = BigDecimal.ZERO;

    ExportRow(Workload workload, Integer sem, String activityType) {
      this.courseName = workload.getCourse() != null ? workload.getCourse().getName() : "";
      this.faculty = workload.getFaculty();
      this.cycle = workload.getCourse() != null ? workload.getCourse().getCycle() : "";
      this.lang = workload.getCourse() != null ? workload.getCourse().getLanguage() : "";
      this.yearOfStudy = workload.getYearOfStudy();
      this.series = workload.getSeries();
      this.groups = workload.getGroups();
      this.subgroups = workload.getSubgroups();
      this.sem = sem;
      this.activityType = activityType;
      this.programFacultyFallback = normalizeFacultyFallback(workload);
    }

    void add(ro.licenta.stat.domain.Allocation allocation) {
      Workload workload = allocation.getWorkload();
      BigDecimal weeklyConv = allocation.getWeeklyConv() == null ? BigDecimal.ZERO : allocation.getWeeklyConv();
      BigDecimal physical = workloadCalcService.physicalHoursFromWeeklyConv(workload, allocation.getActivityType(), weeklyConv);
      weeklyConvTotal = weeklyConvTotal.add(weeklyConv);

      Integer effectiveSem = allocation.getSem() != null ? allocation.getSem() : sem;
      if (effectiveSem != null && effectiveSem == 1) {
        if ("C".equalsIgnoreCase(activityType)) {
          sem1CoursePhys = sem1CoursePhys.add(physical);
        } else {
          sem1AppPhys = sem1AppPhys.add(physical);
        }
      } else if (effectiveSem != null && effectiveSem == 2) {
        if ("C".equalsIgnoreCase(activityType)) {
          sem2CoursePhys = sem2CoursePhys.add(physical);
        } else {
          sem2AppPhys = sem2AppPhys.add(physical);
        }
      }
    }

    private static String normalizeFacultyFallback(Workload workload) {
      String value = workload.getFaculty();
      if (value == null || value.isBlank()) {
        value = workload.getProgram();
      }
      if (value == null) {
        return "";
      }
      if (value.equalsIgnoreCase("Aut") || value.equalsIgnoreCase("Aut.")) {
        return "A&C";
      }
      return value;
    }
  }

  private static final class Styles {
    final CellStyle title;
    final CellStyle subtitle;
    final CellStyle header;
    final CellStyle headerCenter;
    final CellStyle note;
    final CellStyle[] headerRow1Styles;
    final CellStyle[] headerRow2Styles;
    final CellStyle[] headerRow3Styles;
    final CellStyle[] headerRow4Styles;
    final CellStyle[] headerRow5Styles;
    final CellStyle[] headerRow6Styles;
    final CellStyle[] headerRow7Styles;
    final CellStyle[] topRowStyles;
    final CellStyle[] dataRowStyles;
    final CellStyle[] totalRowStyles;
    final CellStyle[] otherRowStyles;
    final CellStyle[] researchRowStyles;
    final CellStyle[] grandTotalRowStyles;
    final float headerRow1Height;
    final float headerRow2Height;
    final float headerRow3Height;
    final float headerRow4Height;
    final float headerRow5Height;
    final float headerRow6Height;
    final float headerRow7Height;
    final float topRowHeight;
    final float dataRowHeight;
    final float totalRowHeight;
    final float otherRowHeight;
    final float researchRowHeight;
    final float grandTotalRowHeight;
    final int[] columnWidths;
    final boolean[] hiddenColumns;
    final double leftMargin;
    final double rightMargin;
    final double topMargin;
    final double bottomMargin;
    final double headerMargin;
    final double footerMargin;
    final boolean horizontallyCenter;
    final boolean verticallyCenter;
    final String pageHeaderLeft;
    final String pageHeaderCenter;
    final String pageHeaderRight;
    final String pageFooterLeft;
    final String pageFooterCenter;
    final String pageFooterRight;
    final short paperSize;
    final boolean landscape;
    final short fitWidth;
    final short fitHeight;

    private Styles(
        CellStyle title,
        CellStyle subtitle,
        CellStyle header,
        CellStyle headerCenter,
        CellStyle note,
        CellStyle[] headerRow1Styles,
        CellStyle[] headerRow2Styles,
        CellStyle[] headerRow3Styles,
        CellStyle[] headerRow4Styles,
        CellStyle[] headerRow5Styles,
        CellStyle[] headerRow6Styles,
        CellStyle[] headerRow7Styles,
        CellStyle[] topRowStyles,
        CellStyle[] dataRowStyles,
        CellStyle[] totalRowStyles,
        CellStyle[] otherRowStyles,
        CellStyle[] researchRowStyles,
        CellStyle[] grandTotalRowStyles,
        float headerRow1Height,
        float headerRow2Height,
        float headerRow3Height,
        float headerRow4Height,
        float headerRow5Height,
        float headerRow6Height,
        float headerRow7Height,
        float topRowHeight,
        float dataRowHeight,
        float totalRowHeight,
        float otherRowHeight,
        float researchRowHeight,
        float grandTotalRowHeight,
        int[] columnWidths,
        boolean[] hiddenColumns,
        double leftMargin,
        double rightMargin,
        double topMargin,
        double bottomMargin,
        double headerMargin,
        double footerMargin,
        boolean horizontallyCenter,
        boolean verticallyCenter,
        String pageHeaderLeft,
        String pageHeaderCenter,
        String pageHeaderRight,
        String pageFooterLeft,
        String pageFooterCenter,
        String pageFooterRight,
        short paperSize,
        boolean landscape,
        short fitWidth,
        short fitHeight
    ) {
      this.title = title;
      this.subtitle = subtitle;
      this.header = header;
      this.headerCenter = headerCenter;
      this.note = note;
      this.headerRow1Styles = headerRow1Styles;
      this.headerRow2Styles = headerRow2Styles;
      this.headerRow3Styles = headerRow3Styles;
      this.headerRow4Styles = headerRow4Styles;
      this.headerRow5Styles = headerRow5Styles;
      this.headerRow6Styles = headerRow6Styles;
      this.headerRow7Styles = headerRow7Styles;
      this.topRowStyles = topRowStyles;
      this.dataRowStyles = dataRowStyles;
      this.totalRowStyles = totalRowStyles;
      this.otherRowStyles = otherRowStyles;
      this.researchRowStyles = researchRowStyles;
      this.grandTotalRowStyles = grandTotalRowStyles;
      this.headerRow1Height = headerRow1Height;
      this.headerRow2Height = headerRow2Height;
      this.headerRow3Height = headerRow3Height;
      this.headerRow4Height = headerRow4Height;
      this.headerRow5Height = headerRow5Height;
      this.headerRow6Height = headerRow6Height;
      this.headerRow7Height = headerRow7Height;
      this.topRowHeight = topRowHeight;
      this.dataRowHeight = dataRowHeight;
      this.totalRowHeight = totalRowHeight;
      this.otherRowHeight = otherRowHeight;
      this.researchRowHeight = researchRowHeight;
      this.grandTotalRowHeight = grandTotalRowHeight;
      this.columnWidths = columnWidths;
      this.hiddenColumns = hiddenColumns;
      this.leftMargin = leftMargin;
      this.rightMargin = rightMargin;
      this.topMargin = topMargin;
      this.bottomMargin = bottomMargin;
      this.headerMargin = headerMargin;
      this.footerMargin = footerMargin;
      this.horizontallyCenter = horizontallyCenter;
      this.verticallyCenter = verticallyCenter;
      this.pageHeaderLeft = pageHeaderLeft;
      this.pageHeaderCenter = pageHeaderCenter;
      this.pageHeaderRight = pageHeaderRight;
      this.pageFooterLeft = pageFooterLeft;
      this.pageFooterCenter = pageFooterCenter;
      this.pageFooterRight = pageFooterRight;
      this.paperSize = paperSize;
      this.landscape = landscape;
      this.fitWidth = fitWidth;
      this.fitHeight = fitHeight;
    }

    @SuppressWarnings("deprecation")
    static Styles fromTemplate(Sheet templateSheet) {
      Row r1 = templateSheet.getRow(0);
      Row r2 = templateSheet.getRow(1);
      Row r3 = templateSheet.getRow(2);
      Row r4 = templateSheet.getRow(3);
      Row r5 = templateSheet.getRow(4);
      Row r6 = templateSheet.getRow(5);
      Row r7 = templateSheet.getRow(6);
      Row top = templateSheet.getRow(7);
      Row middle = templateSheet.getRow(8);
      Row total = templateSheet.getRow(11);
      Row other = templateSheet.getRow(12);
      Row research = templateSheet.getRow(13);
      Row grandTotal = templateSheet.getRow(14);

      int[] columnWidths = new int[TEMPLATE_COLUMNS];
      boolean[] hiddenColumns = new boolean[TEMPLATE_COLUMNS];
      for (int column = 0; column < TEMPLATE_COLUMNS; column++) {
        columnWidths[column] = templateSheet.getColumnWidth(column);
        hiddenColumns[column] = templateSheet.isColumnHidden(column);
      }

      Header headerRef = templateSheet.getHeader();
      Footer footerRef = templateSheet.getFooter();
      PrintSetup printSetup = templateSheet.getPrintSetup();
      CellStyle[] topRowStyles = extractRowStyles(top);
      CellStyle[] dataRowStyles = extractRowStyles(middle);
      if (topRowStyles.length >= 19 && dataRowStyles.length >= 19) {
        topRowStyles[18] = dataRowStyles[18];
      }

      return new Styles(
          cellStyle(r1, 1),
          cellStyle(r2, 1),
          cellStyle(r4, 1),
          cellStyle(r4, 15),
          cellStyle(r4, 22),
          extractRowStyles(r1),
          extractRowStyles(r2),
          extractRowStyles(r3),
          extractRowStyles(r4),
          extractRowStyles(r5),
          extractRowStyles(r6),
          extractRowStyles(r7),
          topRowStyles,
          dataRowStyles,
          extractRowStyles(total),
          extractRowStyles(other),
          extractRowStyles(research),
          extractRowStyles(grandTotal),
          height(r1),
          height(r2),
          height(r3),
          height(r4),
          height(r5),
          height(r6),
          height(r7),
          height(top),
          height(middle),
          height(total),
          height(other),
          height(research),
          height(grandTotal),
          columnWidths,
          hiddenColumns,
          templateSheet.getMargin(Sheet.LeftMargin),
          templateSheet.getMargin(Sheet.RightMargin),
          templateSheet.getMargin(Sheet.TopMargin),
          templateSheet.getMargin(Sheet.BottomMargin),
          templateSheet.getMargin(Sheet.HeaderMargin),
          templateSheet.getMargin(Sheet.FooterMargin),
          templateSheet.getHorizontallyCenter(),
          templateSheet.getVerticallyCenter(),
          headerRef.getLeft(),
          headerRef.getCenter(),
          headerRef.getRight(),
          footerRef.getLeft(),
          footerRef.getCenter(),
          footerRef.getRight(),
          printSetup.getPaperSize(),
          printSetup.getLandscape(),
          printSetup.getFitWidth(),
          printSetup.getFitHeight()
      );
    }

    @SuppressWarnings("deprecation")
    void applySheetLayout(Sheet sheet) {
      for (int column = 0; column < columnWidths.length; column++) {
        sheet.setColumnWidth(column, columnWidths[column]);
        sheet.setColumnHidden(column, hiddenColumns[column]);
      }
      sheet.setMargin(Sheet.LeftMargin, leftMargin);
      sheet.setMargin(Sheet.RightMargin, rightMargin);
      sheet.setMargin(Sheet.TopMargin, topMargin);
      sheet.setMargin(Sheet.BottomMargin, bottomMargin);
      sheet.setMargin(Sheet.HeaderMargin, headerMargin);
      sheet.setMargin(Sheet.FooterMargin, footerMargin);
      sheet.setHorizontallyCenter(horizontallyCenter);
      sheet.setVerticallyCenter(verticallyCenter);
      sheet.getHeader().setLeft(pageHeaderLeft);
      sheet.getHeader().setCenter(pageHeaderCenter);
      sheet.getHeader().setRight(pageHeaderRight);
      sheet.getFooter().setLeft(pageFooterLeft);
      sheet.getFooter().setCenter(pageFooterCenter);
      sheet.getFooter().setRight(pageFooterRight);

      PrintSetup printSetup = sheet.getPrintSetup();
      printSetup.setPaperSize(paperSize);
      printSetup.setLandscape(landscape);
      printSetup.setFitWidth(fitWidth);
      printSetup.setFitHeight(fitHeight);
      sheet.setFitToPage(true);
    }

    private static CellStyle[] extractRowStyles(Row row) {
      CellStyle[] styles = new CellStyle[TEMPLATE_COLUMNS];
      for (int column = 0; column < TEMPLATE_COLUMNS; column++) {
        Cell cell = row.getCell(column);
        styles[column] = cell != null ? cell.getCellStyle() : null;
      }
      return styles;
    }

    private static float height(Row row) {
      return row != null ? row.getHeightInPoints() : 14.4f;
    }

    private static CellStyle cellStyle(Row row, int columnIndex) {
      Cell cell = row.getCell(columnIndex - 1);
      return cell != null ? cell.getCellStyle() : null;
    }
  }
}
