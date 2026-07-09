package ro.licenta.stat.web;

import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import ro.licenta.stat.domain.Course;
import ro.licenta.stat.domain.Workload;
import ro.licenta.stat.repo.WorkloadRepository;
import ro.licenta.stat.service.CourseCatalogService;
import ro.licenta.stat.service.StatImportService;
import ro.licenta.stat.service.WorkloadCalcService;
import ro.licenta.stat.web.dto.ImportResultDTO;
import ro.licenta.stat.web.dto.StatImportResultDTO;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@RestController
@RequestMapping("/api/import")
@CrossOrigin
public class ImportController {
  private static final List<String> WORKLOAD_CSV_HEADERS = List.of(
      "course_code",
      "course_name",
      "faculty",
      "program",
      "year_of_study",
      "series",
      "sem",
      "students",
      "groups",
      "subgroups",
      "hrs_c_week",
      "hrs_s_week",
      "hrs_l_week",
      "hrs_p_week",
      "coeff_c",
      "coeff_s",
      "coeff_l",
      "coeff_p",
      "coeff_language",
      "coeff_extra",
      "exam_type",
      "total_hours",
      "language"
  );

  private final CourseCatalogService courseCatalogService;
  private final WorkloadRepository workloadRepo;
  private final WorkloadCalcService workloadCalcService;
  private final StatImportService statImportService;

  public ImportController(
      CourseCatalogService courseCatalogService,
      WorkloadRepository workloadRepo,
      WorkloadCalcService workloadCalcService,
      StatImportService statImportService
  ) {
    this.courseCatalogService = courseCatalogService;
    this.workloadRepo = workloadRepo;
    this.workloadCalcService = workloadCalcService;
    this.statImportService = statImportService;
  }

  @GetMapping(value = "/workload-template", produces = "text/csv")
  public ResponseEntity<byte[]> downloadWorkloadTemplate() {
    String csv = String.join(",", WORKLOAD_CSV_HEADERS) + "\n";
    return ResponseEntity.ok()
        .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=nota_sarcini_template.csv")
        .contentType(new MediaType("text", "csv", StandardCharsets.UTF_8))
        .body(csv.getBytes(StandardCharsets.UTF_8));
  }

  @PostMapping(value = "/workload-csv", consumes = "multipart/form-data")
  @Transactional
  public ResponseEntity<?> importWorkloads(@RequestPart("file") MultipartFile file) throws Exception {
    var format = CSVFormat.DEFAULT.builder()
        .setIgnoreEmptyLines(true)
        .setTrim(true)
        .setAllowMissingColumnNames(true)
        .setTrailingDelimiter(true)
        .setHeader()
        .setSkipHeaderRecord(true)
        .build();

    Set<String> seenKeys = new LinkedHashSet<>();
    workloadRepo.findAll().forEach(existing -> seenKeys.add(workloadKey(existing)));

    List<String> duplicateSamples = new ArrayList<>();
    int importedCount = 0;
    int duplicateCount = 0;

    try (BufferedReader reader = new BufferedReader(new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {
      reader.mark(1);
      if (reader.read() != 0xFEFF) {
        reader.reset();
      }

      try (CSVParser parser = new CSVParser(reader, format)) {
        validateHeaders(parser.getHeaderNames());

        for (CSVRecord record : parser) {
          if (rowIsEmpty(record)) {
            continue;
          }

          String code = requiredString(record, "course_code", "Cod disciplina");
          String name = optionalString(record, "course_name");
          String faculty = requiredString(record, "faculty", "Facultate");
          String program = optionalString(record, "program");
          Integer yearOfStudy = requiredInt(record, "year_of_study", "An studiu");
          String series = requiredString(record, "series", "Serie");
          Integer sem = requiredInt(record, "sem", "Semestru");
          Integer students = parseInt(optionalString(record, "students"));
          Integer groups = requiredInt(record, "groups", "Grupe");
          Integer subgroups = requiredInt(record, "subgroups", "Subgrupe");

          BigDecimal hrsC = requiredDecimal(record, "hrs_c_week", "Ore curs");
          BigDecimal hrsS = requiredDecimal(record, "hrs_s_week", "Ore seminar");
          BigDecimal hrsL = requiredDecimal(record, "hrs_l_week", "Ore laborator");
          BigDecimal hrsP = requiredDecimal(record, "hrs_p_week", "Ore proiect");

          String language = valOr(optionalString(record, "language"), "RO");
          BigDecimal coeffC = decimalOrDefault(record.get("coeff_c"), workloadCalcService.defaultActivityCoeff("C", language));
          BigDecimal coeffS = decimalOrDefault(record.get("coeff_s"), workloadCalcService.defaultActivityCoeff("S", language));
          BigDecimal coeffL = decimalOrDefault(record.get("coeff_l"), workloadCalcService.defaultActivityCoeff("L", language));
          BigDecimal coeffP = decimalOrDefault(record.get("coeff_p"), workloadCalcService.defaultActivityCoeff("P", language));
          BigDecimal coeffLanguage = decimalOrDefault(record.get("coeff_language"), bd("1"));
          BigDecimal coeffExtra = decimalOrDefault(record.get("coeff_extra"), bd("1"));
          BigDecimal totalHours = parseBig(optionalString(record, "total_hours"));
          String examType = optionalString(record, "exam_type");

          String duplicateKey = workloadKey(
              code,
              valOr(name, code),
              faculty,
              program,
              yearOfStudy,
              series,
              sem,
              groups,
              subgroups,
              hrsC,
              hrsS,
              hrsL,
              hrsP,
              coeffC,
              coeffS,
              coeffL,
              coeffP,
              coeffLanguage,
              coeffExtra
          );
          if (seenKeys.contains(duplicateKey)) {
            duplicateCount++;
            if (duplicateSamples.size() < 10) {
              duplicateSamples.add(valOr(name, code) + " | " + valOr(faculty, "-") + " | " + valOr(series, "-") + " | sem " + sem);
            }
            continue;
          }

          Course course = resolveCourse(code, name, language);

          Workload workload = new Workload();
          workload.setCourse(course);
          workload.setProgram(program);
          workload.setFaculty(faculty);
          workload.setYearOfStudy(yearOfStudy);
          workload.setSeries(series);
          workload.setGroups(groups);
          workload.setSubgroups(subgroups);
          workload.setStudents(students);
          workload.setSem(sem);
          workload.setHrsCWeek(hrsC);
          workload.setHrsSWeek(hrsS);
          workload.setHrsLWeek(hrsL);
          workload.setHrsPWeek(hrsP);
          workload.setCoeffC(coeffC);
          workload.setCoeffS(coeffS);
          workload.setCoeffL(coeffL);
          workload.setCoeffP(coeffP);
          workload.setCoeffLanguage(coeffLanguage);
          workload.setCoeffExtra(coeffExtra);
          workload.setExamType(examType);
          workload.setTotalHours(totalHours != null ? totalHours : workloadCalcService.summarize(workload).semConvTotal());

          workloadRepo.save(workload);
          seenKeys.add(duplicateKey);
          importedCount++;
        }
      }
    }

    return ResponseEntity.ok(new ImportResultDTO(importedCount, duplicateCount, duplicateSamples));
  }

  @PostMapping(value = "/stat-xlsx", consumes = "multipart/form-data")
  public StatImportResultDTO importStatXlsx(
      @RequestPart("file") MultipartFile file,
      @RequestParam(defaultValue = "true") boolean replace
  ) throws Exception {
    return statImportService.importStat(file, replace);
  }

  private void validateHeaders(List<String> actualHeaders) {
    List<String> normalized = new ArrayList<>();
    for (String header : actualHeaders) {
      normalized.add(stripBom(header));
    }
    while (!normalized.isEmpty() && normalized.get(normalized.size() - 1).isBlank()) {
      normalized.remove(normalized.size() - 1);
    }
    if (!WORKLOAD_CSV_HEADERS.equals(normalized)) {
      throw badRequest("Format CSV invalid. Foloseste exact template-ul standard: " + String.join(", ", WORKLOAD_CSV_HEADERS));
    }
  }

  private boolean rowIsEmpty(CSVRecord record) {
    for (String header : WORKLOAD_CSV_HEADERS) {
      String value = optionalString(record, header);
      if (value != null && !value.isBlank()) {
        return false;
      }
    }
    return true;
  }

  private static Integer parseInt(String value) {
    try {
      if (value == null || value.isBlank()) {
        return null;
      }
      return Integer.parseInt(value.trim());
    } catch (Exception exception) {
      return null;
    }
  }

  private static BigDecimal parseBig(String value) {
    try {
      if (value == null || value.isBlank()) {
        return null;
      }
      return new BigDecimal(value.trim().replace(',', '.'));
    } catch (Exception exception) {
      return null;
    }
  }

  private static BigDecimal decimalOrDefault(String value, BigDecimal fallback) {
    BigDecimal parsed = parseBig(value);
    return parsed != null ? parsed : fallback;
  }

  private static BigDecimal bd(String value) {
    return new BigDecimal(value);
  }

  private static String emptyToNull(String value) {
    return (value == null || value.isBlank()) ? null : value.trim();
  }

  private static String valOr(String value, String fallback) {
    return (value == null || value.isBlank()) ? fallback : value.trim();
  }

  private String stripBom(String value) {
    if (value == null) {
      return "";
    }
    return value.replace("\uFEFF", "").trim();
  }

  private String requiredString(CSVRecord record, String key, String label) {
    String value = optionalString(record, key);
    if (value == null) {
      throw badRequest("Coloana '" + label + "' trebuie completata pentru toate randurile.");
    }
    return value;
  }

  private String optionalString(CSVRecord record, String key) {
    if (!record.isMapped(key) || !record.isSet(key)) {
      return null;
    }
    return emptyToNull(record.get(key));
  }

  private Integer requiredInt(CSVRecord record, String key, String label) {
    Integer value = parseInt(optionalString(record, key));
    if (value == null) {
      throw badRequest("Coloana '" + label + "' trebuie sa contina un numar valid.");
    }
    return value;
  }

  private BigDecimal requiredDecimal(CSVRecord record, String key, String label) {
    BigDecimal value = parseBig(optionalString(record, key));
    if (value == null) {
      throw badRequest("Coloana '" + label + "' trebuie sa contina o valoare numerica valida.");
    }
    return value;
  }

  private ResponseStatusException badRequest(String message) {
    return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
  }

  private Course resolveCourse(String code, String name, String language) {
    return courseCatalogService.resolveForImport(
        emptyToNull(code),
        emptyToNull(name),
        valOr(language, "RO"),
        null,
        false
    );
  }

  private String workloadKey(Workload workload) {
    return workloadKey(
        workload.getCourse() != null ? workload.getCourse().getCode() : null,
        workload.getCourse() != null ? workload.getCourse().getName() : null,
        workload.getFaculty(),
        workload.getProgram(),
        workload.getYearOfStudy(),
        workload.getSeries(),
        workload.getSem(),
        workload.getGroups(),
        workload.getSubgroups(),
        workload.getHrsCWeek(),
        workload.getHrsSWeek(),
        workload.getHrsLWeek(),
        workload.getHrsPWeek(),
        workload.getCoeffC(),
        workload.getCoeffS(),
        workload.getCoeffL(),
        workload.getCoeffP(),
        workload.getCoeffLanguage(),
        workload.getCoeffExtra()
    );
  }

  private String workloadKey(
      String code,
      String courseName,
      String faculty,
      String program,
      Integer yearOfStudy,
      String series,
      Integer sem,
      Integer groups,
      Integer subgroups,
      BigDecimal hrsC,
      BigDecimal hrsS,
      BigDecimal hrsL,
      BigDecimal hrsP,
      BigDecimal coeffC,
      BigDecimal coeffS,
      BigDecimal coeffL,
      BigDecimal coeffP,
      BigDecimal coeffLanguage,
      BigDecimal coeffExtra
  ) {
    return String.join("|",
        normalize(code),
        normalize(courseName),
        normalize(faculty),
        normalize(program),
        String.valueOf(yearOfStudy == null ? 0 : yearOfStudy),
        normalize(series),
        String.valueOf(sem == null ? 0 : sem),
        String.valueOf(groups == null ? 0 : groups),
        String.valueOf(subgroups == null ? 0 : subgroups),
        decimalKey(hrsC),
        decimalKey(hrsS),
        decimalKey(hrsL),
        decimalKey(hrsP),
        decimalKey(coeffC),
        decimalKey(coeffS),
        decimalKey(coeffL),
        decimalKey(coeffP),
        decimalKey(coeffLanguage),
        decimalKey(coeffExtra)
    );
  }

  private String normalize(String value) {
    return value == null ? "" : value.trim().toLowerCase(Locale.ROOT);
  }

  private String decimalKey(BigDecimal value) {
    return value == null ? "0" : value.stripTrailingZeros().toPlainString();
  }
}
