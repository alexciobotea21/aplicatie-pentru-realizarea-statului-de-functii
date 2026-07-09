package ro.licenta.stat.service;

import com.healthmarketscience.jackcess.Database;
import com.healthmarketscience.jackcess.DatabaseBuilder;
import com.healthmarketscience.jackcess.Row;
import com.healthmarketscience.jackcess.Table;
import org.springframework.stereotype.Service;
import ro.licenta.stat.domain.*;
import ro.licenta.stat.repo.*;

import java.io.File;
import java.math.BigDecimal;
import java.util.Comparator;
import java.util.HashMap;
import java.util.Map;

@Service
public class MdbImportService {
  private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(MdbImportService.class);
  private static final String IMPORT_SIGNATURE_KEY = "mdb_import_signature";
  private final CourseCatalogService courseCatalogService;
  private final PersonCatalogService personCatalogService;
  private final WorkloadRepository workloads;
  private final PersonRepository people;
  private final PositionRepository positions;
  private final AllocationRepository allocations;
  private final ConfigEntryRepository configEntries;
  private final PositionLoadSettingRepository positionLoadSettings;
  private final PositionDistributionSettingRepository positionDistributionSettings;
  private final WorkloadCalcService workloadCalcService;

  public MdbImportService(CourseCatalogService courseCatalogService, PersonCatalogService personCatalogService,
                          WorkloadRepository workloads, PersonRepository people,
                          PositionRepository positions, AllocationRepository allocations,
                          ConfigEntryRepository configEntries,
                          PositionLoadSettingRepository positionLoadSettings,
                          PositionDistributionSettingRepository positionDistributionSettings,
                          WorkloadCalcService workloadCalcService) {
    this.courseCatalogService = courseCatalogService;
    this.personCatalogService = personCatalogService;
    this.workloads = workloads;
    this.people = people;
    this.positions = positions;
    this.allocations = allocations;
    this.configEntries = configEntries;
    this.positionLoadSettings = positionLoadSettings;
    this.positionDistributionSettings = positionDistributionSettings;
    this.workloadCalcService = workloadCalcService;
  }

  public void importAll(String path) throws Exception {
    File f = new File(path);
    if (!f.exists()) throw new IllegalArgumentException("MDB not found: " + path);

    try (Database db = DatabaseBuilder.open(f)) {
      if (db.getTableNames().contains("config")) {
        Table tConfig = db.getTable("config");
        for (Row row : tConfig) {
          String entryKey = row.getString("key");
          if (entryKey == null || entryKey.isBlank()) continue;
          if (skipLegacyConfigEntry(entryKey)) continue;
          String entryValue = row.get("value") != null ? row.get("value").toString() : null;
          entryValue = normalizeLegacyConfigValue(entryKey, entryValue);
          ConfigEntry entry = configEntries.findByEntryKey(entryKey).orElseGet(ConfigEntry::new);
          entry.setEntryKey(entryKey);
          entry.setEntryValue(entryValue);
          configEntries.save(entry);
        }
      }

      if (db.getTableNames().contains("incarcare_posturi")) {
        Table tLoads = db.getTable("incarcare_posturi");
        for (Row row : tLoads) {
          Integer tip = intVal(row.get("tip"));
          if (tip == null || tip > 4) continue;
          PositionLoadSetting entry = positionLoadSettings.findByTip(tip).orElseGet(PositionLoadSetting::new);
          entry.setTip(tip);
          entry.setFizic(zeroIfNull(intVal(row.get("fizic"))));
          entry.setFizicPlecat(zeroIfNull(intVal(row.get("fizic_plecat"))));
          entry.setVacant(zeroIfNull(intVal(row.get("vacant"))));
          positionLoadSettings.save(entry);
        }
      }

      if (db.getTableNames().contains("distributie_posturi")) {
        Table tDistribution = db.getTable("distributie_posturi");
        for (Row row : tDistribution) {
          Integer tip = intVal(row.get("tip"));
          if (tip == null || tip > 4) continue;
          PositionDistributionSetting entry = positionDistributionSettings.findByTip(tip).orElseGet(PositionDistributionSetting::new);
          entry.setTip(tip);
          entry.setFizic(zeroIfNull(intVal(row.get("fizic"))));
          entry.setFizicPlecat(zeroIfNull(intVal(row.get("fizic_plecat"))));
          entry.setTransformat(zeroIfNull(intVal(row.get("transformat"))));
          entry.setVacant(zeroIfNull(intVal(row.get("vacant"))));
          positionDistributionSettings.save(entry);
        }
      }

      // Map grade id -> code
      Map<Integer, String> gradeMap = new HashMap<>();
      gradeMap.put(1, "Prof.");
      gradeMap.put(2, "Conf.");
      gradeMap.put(3, "S.l.");
      gradeMap.put(4, "Asist.");
      gradeMap.put(5, "Asist."); // preparator -> AS fallback

      // Import personal -> people + positions
      Map<Integer, Person> personById = new HashMap<>();
      Table tPersonal = db.getTable("personal");
      log.info("Import personal: {} rows", tPersonal.getRowCount());
      for (Row row : tPersonal) {
        Person p = new Person();
        Integer legacyPersonId = intVal(row.get("id"));
        p.setFullName(row.getString("nume"));
        Integer gradId = intVal(row.get("grad"));
        p.setGradeCode(gradeMap.getOrDefault(gradId, null));
        p.setAppointmentCode(gradeMap.getOrDefault(intVal(row.get("incadrare")), p.getGradeCode()));
        p.setTitle(row.getString("titlu"));
        p.setTenureYears(zeroIfNull(intVal(row.get("vechime"))));
        boolean vacant = boolVal(row.get("vacant"));
        boolean plecat = boolVal(row.get("plecat"));
        boolean titular = boolVal(row.get("titular"));
        p.setHolder(titular);
        p.setDeparted(plecat);
        p.setVacant(vacant);
        p.setStatus(vacant ? "VACANT" : (plecat ? "PLECAT" : "TITULAR"));
        p = personCatalogService.resolveImportedPerson(legacyPersonId, p);
        personById.put(legacyPersonId, p);
      }

      // Import discipline -> courses
      Map<Integer, Course> courseById = new HashMap<>();
      Table tDisc = db.getTable("discipline");
      log.info("Import discipline: {} rows", tDisc.getRowCount());
      for (Row row : tDisc) {
        String code = row.getString("cod");
        if (code != null && code.length() > 30) code = code.substring(0,30);
        Course c = courseCatalogService.resolveForImport(code, row.getString("disciplina"), "RO", null);
        courseById.put(intVal(row.get("id")), c);
      }

      // Import nota -> workloads
      Map<Integer, Workload> wlById = new HashMap<>();
      Table tNota = db.getTable("nota");
      log.info("Import nota: {} rows", tNota.getRowCount());
      for (Row row : tNota) {
        Workload w = new Workload();
        Course c = courseById.get(intVal(row.get("disciplina")));
        w.setCourse(c);
        w.setFaculty(row.getString("facultatea"));
        w.setYearOfStudy(intVal(row.get("an")));
        w.setSeries(row.getString("seria"));
        w.setStudents(intVal(row.get("nr_studenti")));
        w.setGroups(intVal(row.get("nr_gr")));
        w.setSubgroups(intVal(row.get("nr_sgr")));
        w.setSem(intVal(row.get("sem")));
        w.setHrsCWeek(parseBig(row.get("c")));
        w.setHrsSWeek(parseBig(row.get("s")));
        w.setHrsLWeek(parseBig(row.get("l")));
        w.setHrsPWeek(parseBig(row.get("p")));
        String language = workloadCalcService.resolveLanguage(w);
        w.setCoeffC(workloadCalcService.defaultActivityCoeff("C", language));
        w.setCoeffS(workloadCalcService.defaultActivityCoeff("S", language));
        w.setCoeffL(workloadCalcService.defaultActivityCoeff("L", language));
        w.setCoeffP(workloadCalcService.defaultActivityCoeff("P", language));
        w.setCoeffLanguage(BigDecimal.ONE);
        w.setCoeffExtra(BigDecimal.ONE);
        w.setTotalHours(workloadCalcService.summarize(w).semConvTotal());
        w = resolveImportedWorkload(w);
        wlById.put(intVal(row.get("id")), w);
      }

      // Import stat -> allocations
      Table tStat = db.getTable("stat");
      log.info("Import stat: {} rows", tStat.getRowCount());
      for (Row row : tStat) {
        Integer idPers = intVal(row.get("id_personal"));
        Integer idNota = intVal(row.get("id_nota"));
        if (idPers == null || idNota == null) continue;
        // find position of that person
        Person p = personById.get(idPers);
        if (p == null) continue;
        Position pos = positions.findByPersonId(p.getId()).stream().findFirst().orElse(null);
        if (pos == null) continue;
        Workload w = wlById.get(idNota);
        if (w == null) continue;

        Allocation a = new Allocation();
        a.setPosition(pos);
        a.setWorkload(w);
        a.setActivityType(row.getString("tip"));
        a.setSem(w.getSem());
        BigDecimal media = parseBig(row.get("media"));
        BigDecimal nrOre = parseBig(row.get("nr_ore"));
        BigDecimal weeklyConv = media != null ? media : (nrOre != null ? nrOre : BigDecimal.ZERO);
        a.setWeeklyConv(weeklyConv);
        allocations.save(a);
      }
      log.info("Import finished: people={}, positions={}, courses={}, workloads={}, allocations={}",
          people.count(), positions.count(), courseCatalogService.all().size(), workloads.count(), allocations.count());
    }
  }

  public boolean isSameImportAlreadyApplied(String path) {
    String signature = importSignature(path);
    return configEntries.findByEntryKey(IMPORT_SIGNATURE_KEY)
        .map(ConfigEntry::getEntryValue)
        .filter(signature::equals)
        .isPresent();
  }

  public boolean hasAnyCoreData() {
    return people.count() > 0
        || positions.count() > 0
        || workloads.count() > 0
        || allocations.count() > 0
        || !courseCatalogService.all().isEmpty();
  }

  public void markImportApplied(String path) {
    ConfigEntry marker = configEntries.findByEntryKey(IMPORT_SIGNATURE_KEY).orElseGet(ConfigEntry::new);
    marker.setEntryKey(IMPORT_SIGNATURE_KEY);
    marker.setEntryValue(importSignature(path));
    configEntries.save(marker);
  }

  private BigDecimal parseBig(Object o) {
    if (o == null) return null;
    try {
      return new BigDecimal(o.toString().replace(',', '.'));
    } catch (Exception e) { return null; }
  }

  private Integer intVal(Object o){
    if (o == null) return null;
    if (o instanceof Number n) return n.intValue();
    String text = o.toString().trim();
    if (text.isBlank()) return null;
    Integer roman = romanToInt(text);
    if (roman != null) return roman;
    try {
      return new BigDecimal(text.replace(',', '.')).intValue();
    } catch (Exception e){ return null; }
  }

  private Integer romanToInt(String value) {
    return switch (value.trim().toUpperCase()) {
      case "I" -> 1;
      case "II" -> 2;
      case "III" -> 3;
      case "IV" -> 4;
      case "V" -> 5;
      case "VI" -> 6;
      default -> null;
    };
  }

  private boolean boolVal(Object o) {
    if (o == null) return false;
    if (o instanceof Boolean b) return b;
    if (o instanceof Number n) return n.intValue() != 0;
    String text = o.toString().trim();
    return "true".equalsIgnoreCase(text) || "yes".equalsIgnoreCase(text) || "-1".equals(text) || "1".equals(text);
  }

  private int zeroIfNull(Integer value) {
    return value == null ? 0 : value;
  }

  private boolean skipLegacyConfigEntry(String key) {
    String normalized = key.trim().toLowerCase();
    return normalized.equals("g5") || normalized.equals("h5") || normalized.equals("x5");
  }

  private String normalizeLegacyConfigValue(String key, String value) {
    if (key == null) return value;
    return switch (key.trim().toLowerCase()) {
      case "var_explicite" -> "4";
      case "f" -> "x1*11+x2*13+x3*15+x4*15-807";
      case "x7" -> "x4";
      case "x8" -> "x1+x2+x3+x4";
      default -> value;
    };
  }

  private Workload resolveImportedWorkload(Workload incoming) {
    if (incoming.getCourse() == null) {
      Course inferredCourse = inferCourseForLegacyWorkload(incoming);
      if (inferredCourse != null) {
        incoming.setCourse(inferredCourse);
      } else {
        log.warn("Could not infer course for legacy workload: faculty={}, year={}, series={}, sem={}, C={}, S={}, L={}, P={}",
            incoming.getFaculty(), incoming.getYearOfStudy(), incoming.getSeries(), incoming.getSem(),
            incoming.getHrsCWeek(), incoming.getHrsSWeek(), incoming.getHrsLWeek(), incoming.getHrsPWeek());
      }
    }

    if (incoming.getCourse() == null || incoming.getCourse().getId() == null) {
      return workloads.save(incoming);
    }

    return workloads.findByCourseId(incoming.getCourse().getId()).stream()
        .filter(existing -> sameWorkload(existing, incoming))
        .min(Comparator.comparing(Workload::getId))
        .map(existing -> mergeWorkload(existing, incoming))
        .orElseGet(() -> workloads.save(incoming));
  }

  private Workload mergeWorkload(Workload existing, Workload incoming) {
    if (isBlank(existing.getFaculty())) existing.setFaculty(incoming.getFaculty());
    if (isBlank(existing.getProgram())) existing.setProgram(incoming.getProgram());
    if (existing.getYearOfStudy() == null) existing.setYearOfStudy(incoming.getYearOfStudy());
    if (isBlank(existing.getSeries())) existing.setSeries(incoming.getSeries());
    if (existing.getStudents() == null) existing.setStudents(incoming.getStudents());
    if (existing.getGroups() == null) existing.setGroups(incoming.getGroups());
    if (existing.getSubgroups() == null) existing.setSubgroups(incoming.getSubgroups());
    if (existing.getSem() == null) existing.setSem(incoming.getSem());
    if (existing.getHrsCWeek() == null) existing.setHrsCWeek(incoming.getHrsCWeek());
    if (existing.getHrsSWeek() == null) existing.setHrsSWeek(incoming.getHrsSWeek());
    if (existing.getHrsLWeek() == null) existing.setHrsLWeek(incoming.getHrsLWeek());
    if (existing.getHrsPWeek() == null) existing.setHrsPWeek(incoming.getHrsPWeek());
    if (existing.getCoeffC() == null) existing.setCoeffC(incoming.getCoeffC());
    if (existing.getCoeffS() == null) existing.setCoeffS(incoming.getCoeffS());
    if (existing.getCoeffL() == null) existing.setCoeffL(incoming.getCoeffL());
    if (existing.getCoeffP() == null) existing.setCoeffP(incoming.getCoeffP());
    if (existing.getCoeffLanguage() == null) existing.setCoeffLanguage(incoming.getCoeffLanguage());
    if (existing.getCoeffExtra() == null) existing.setCoeffExtra(incoming.getCoeffExtra());
    if (isBlank(existing.getExamType())) existing.setExamType(incoming.getExamType());
    if (existing.getTotalHours() == null) existing.setTotalHours(incoming.getTotalHours());
    return workloads.save(existing);
  }

  private boolean sameWorkload(Workload left, Workload right) {
    return sameLooseString(left.getFaculty(), right.getFaculty())
        && sameLooseString(left.getProgram(), right.getProgram())
        && sameInteger(left.getYearOfStudy(), right.getYearOfStudy())
        && sameString(left.getSeries(), right.getSeries())
        && sameInteger(left.getSem(), right.getSem())
        && sameInteger(left.getStudents(), right.getStudents())
        && sameInteger(left.getGroups(), right.getGroups())
        && sameInteger(left.getSubgroups(), right.getSubgroups())
        && sameBig(left.getHrsCWeek(), right.getHrsCWeek())
        && sameBig(left.getHrsSWeek(), right.getHrsSWeek())
        && sameBig(left.getHrsLWeek(), right.getHrsLWeek())
        && sameBig(left.getHrsPWeek(), right.getHrsPWeek())
        && sameBig(left.getCoeffC(), right.getCoeffC())
        && sameBig(left.getCoeffS(), right.getCoeffS())
        && sameBig(left.getCoeffL(), right.getCoeffL())
        && sameBig(left.getCoeffP(), right.getCoeffP())
        && sameBig(left.getCoeffLanguage(), right.getCoeffLanguage())
        && sameBig(left.getCoeffExtra(), right.getCoeffExtra())
        && sameString(left.getExamType(), right.getExamType())
        && sameBig(left.getTotalHours(), right.getTotalHours());
  }

  private Course inferCourseForLegacyWorkload(Workload incoming) {
    return workloads.findAll().stream()
        .filter(existing -> existing.getCourse() != null)
        .filter(existing -> sameLooseString(existing.getFaculty(), incoming.getFaculty()))
        .filter(existing -> sameInteger(existing.getYearOfStudy(), incoming.getYearOfStudy()))
        .filter(existing -> sameInteger(existing.getSem(), incoming.getSem()))
        .filter(existing -> sameInteger(existing.getGroups(), incoming.getGroups()))
        .filter(existing -> sameInteger(existing.getSubgroups(), incoming.getSubgroups()))
        .filter(existing -> sameBig(existing.getHrsCWeek(), incoming.getHrsCWeek()))
        .filter(existing -> sameBig(existing.getHrsSWeek(), incoming.getHrsSWeek()))
        .filter(existing -> sameBig(existing.getHrsLWeek(), incoming.getHrsLWeek()))
        .filter(existing -> sameBig(existing.getHrsPWeek(), incoming.getHrsPWeek()))
        .sorted(Comparator
            .comparingInt((Workload existing) -> sameString(existing.getSeries(), incoming.getSeries()) ? 0 : 1)
            .thenComparingInt(existing -> Math.abs(zeroIfNull(existing.getStudents()) - zeroIfNull(incoming.getStudents())))
            .thenComparing(Workload::getId))
        .map(Workload::getCourse)
        .findFirst()
        .orElse(null);
  }

  private boolean sameString(String left, String right) {
    return normalizeString(left).equals(normalizeString(right));
  }

  private boolean sameLooseString(String left, String right) {
    return normalizeLooseString(left).equals(normalizeLooseString(right));
  }

  private boolean sameInteger(Integer left, Integer right) {
    return zeroIfNull(left) == zeroIfNull(right);
  }

  private boolean sameBig(BigDecimal left, BigDecimal right) {
    if (left == null && right == null) return true;
    if (left == null || right == null) return false;
    return left.compareTo(right) == 0;
  }

  private String normalizeString(String value) {
    return value == null ? "" : value.trim().toLowerCase();
  }

  private String normalizeLooseString(String value) {
    return normalizeString(value).replaceAll("[^a-z0-9]", "");
  }

  private boolean isBlank(String value) {
    return value == null || value.trim().isEmpty();
  }

  private String importSignature(String path) {
    File file = new File(path);
    return file.getAbsolutePath() + "|" + file.length() + "|" + file.lastModified();
  }
}
