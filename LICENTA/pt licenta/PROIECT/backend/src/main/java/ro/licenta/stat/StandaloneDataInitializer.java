package ro.licenta.stat;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import ro.licenta.stat.domain.ConfigEntry;
import ro.licenta.stat.domain.Grade;
import ro.licenta.stat.domain.PositionDistributionSetting;
import ro.licenta.stat.domain.PositionLoadSetting;
import ro.licenta.stat.domain.Rule;
import ro.licenta.stat.repo.ConfigEntryRepository;
import ro.licenta.stat.repo.GradeRepository;
import ro.licenta.stat.repo.PositionDistributionSettingRepository;
import ro.licenta.stat.repo.PositionLoadSettingRepository;
import ro.licenta.stat.repo.RuleRepository;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;

@Component
@Profile("standalone")
public class StandaloneDataInitializer implements ApplicationRunner {
  private final GradeRepository grades;
  private final RuleRepository rules;
  private final ConfigEntryRepository configEntries;
  private final PositionLoadSettingRepository loadSettings;
  private final PositionDistributionSettingRepository distributionSettings;
  private final Path dataDir;

  public StandaloneDataInitializer(
      GradeRepository grades,
      RuleRepository rules,
      ConfigEntryRepository configEntries,
      PositionLoadSettingRepository loadSettings,
      PositionDistributionSettingRepository distributionSettings,
      @Value("${app.standalone.data-dir}") String dataDir
  ) {
    this.grades = grades;
    this.rules = rules;
    this.configEntries = configEntries;
    this.loadSettings = loadSettings;
    this.distributionSettings = distributionSettings;
    this.dataDir = Path.of(dataDir);
  }

  @Override
  @Transactional
  public void run(ApplicationArguments args) throws Exception {
    Files.createDirectories(dataDir);
    seedGrades();
    seedRules();
    seedPositionLoadSettings();
    seedPositionDistributionSettings();
    seedConfigEntries();
  }

  private void seedGrades() {
    Set<String> existingCodes = grades.findAll().stream()
        .map(Grade::getCode)
        .map(this::norm)
        .collect(Collectors.toSet());

    addGradeIfMissing(existingCodes, "Prof.", "Profesor");
    addGradeIfMissing(existingCodes, "Conf.", "Conferentiar");
    addGradeIfMissing(existingCodes, "S.l.", "Sef lucrari");
    addGradeIfMissing(existingCodes, "Asist.", "Asistent");
  }

  private void addGradeIfMissing(Set<String> existingCodes, String code, String name) {
    String normalized = norm(code);
    if (existingCodes.contains(normalized)) return;
    Grade grade = new Grade();
    grade.setCode(code);
    grade.setName(name);
    grades.save(grade);
    existingCodes.add(normalized);
  }

  private void seedRules() {
    Set<String> existingKeys = rules.findAll().stream()
        .map(Rule::getKey)
        .map(this::norm)
        .collect(Collectors.toSet());

    addRuleIfMissing(existingKeys, "global", "weeks_per_sem", "14", "Numar saptamani didactice pe semestru");
    addRuleIfMissing(existingKeys, "conversion", "conv_course_RO", "2", "Coeficient curs RO");
    addRuleIfMissing(existingKeys, "conversion", "conv_course_LS", "2.5", "Coeficient curs limba straina");
    addRuleIfMissing(existingKeys, "conversion", "conv_sem_lab_proj_RO", "1", "Coeficient seminar/laborator/proiect RO");
    addRuleIfMissing(existingKeys, "conversion", "conv_sem_lab_proj_LS", "1.25", "Coeficient seminar/laborator/proiect limba straina");
    addRuleIfMissing(existingKeys, "limits", "max_vacant_weekly", "16", "Incarcare maxima post vacant");
    addRuleIfMissing(existingKeys, "targets", "weekly_prof", "9", "Tinta saptamanala profesor");
    addRuleIfMissing(existingKeys, "targets", "weekly_conf", "10", "Tinta saptamanala conferentiar");
    addRuleIfMissing(existingKeys, "targets", "weekly_sl", "12", "Tinta saptamanala sef lucrari");
    addRuleIfMissing(existingKeys, "targets", "weekly_asist", "12", "Tinta saptamanala asistent");
    addRuleIfMissing(existingKeys, "research", "year_prof", "344", "Ore/an cercetare prof/conf/sl");
    addRuleIfMissing(existingKeys, "research", "year_asist", "172", "Ore/an cercetare asistent");
    addRuleIfMissing(existingKeys, "program", "master_min_students", "25", "Prag minim studenti master");
    addRuleIfMissing(existingKeys, "program", "master_min_lower", "15", "Prag minim acceptat master");
    addRuleIfMissing(existingKeys, "program", "master_program_marker", "M", "Marcator program master");
    addRuleIfMissing(existingKeys, "formations", "min_series_students", "80", "Serie minima curs");
    addRuleIfMissing(existingKeys, "formations", "min_group_students", "25", "Grupa minima");
    addRuleIfMissing(existingKeys, "formations", "max_group_students", "30", "Grupa maxima");
    addRuleIfMissing(existingKeys, "formations", "min_subgroup_students", "12", "Subgrupa minima");
    addRuleIfMissing(existingKeys, "formations", "max_subgroup_students", "15", "Subgrupa maxima");
  }

  private void addRuleIfMissing(Set<String> existingKeys, String scope, String key, String value, String note) {
    String normalized = norm(key);
    if (existingKeys.contains(normalized)) return;
    Rule rule = new Rule();
    rule.setScope(scope);
    rule.setKey(key);
    rule.setValue(value);
    rule.setNote(note);
    rules.save(rule);
    existingKeys.add(normalized);
  }

  private void seedPositionLoadSettings() {
    addLoadIfMissing(1, 7, 11, 11);
    addLoadIfMissing(2, 9, 13, 13);
    addLoadIfMissing(3, 11, 15, 15);
    addLoadIfMissing(4, 11, 15, 15);
  }

  private void addLoadIfMissing(Integer tip, Integer fizic, Integer fizicPlecat, Integer vacant) {
    if (loadSettings.findByTip(tip).isPresent()) return;
    PositionLoadSetting setting = new PositionLoadSetting();
    setting.setTip(tip);
    setting.setFizic(fizic);
    setting.setFizicPlecat(fizicPlecat);
    setting.setVacant(vacant);
    loadSettings.save(setting);
  }

  private void seedPositionDistributionSettings() {
    addDistributionIfMissing(1, 12, 1, 0, 0);
    addDistributionIfMissing(2, 4, 1, 0, 2);
    addDistributionIfMissing(3, 4, 0, 0, 1);
    addDistributionIfMissing(4, 7, 2, 0, 1);
  }

  private void addDistributionIfMissing(Integer tip, Integer fizic, Integer fizicPlecat, Integer transformat, Integer vacant) {
    if (distributionSettings.findByTip(tip).isPresent()) return;
    PositionDistributionSetting setting = new PositionDistributionSetting();
    setting.setTip(tip);
    setting.setFizic(fizic);
    setting.setFizicPlecat(fizicPlecat);
    setting.setTransformat(transformat);
    setting.setVacant(vacant);
    distributionSettings.save(setting);
  }

  private void seedConfigEntries() {
    addConfigIfMissing("optimizat", "0");
    addConfigIfMissing("nr_ore_calculate", "9618");
    addConfigIfMissing("var_implicite", "3");
    addConfigIfMissing("var_explicite", "4");
    addConfigIfMissing("nr_iteratii", "100");
    addConfigIfMissing("max_f", "100");
    addConfigIfMissing("beta", "2");
    addConfigIfMissing("f", "x1*11+x2*13+x3*15+x4*15-807");
    addConfigIfMissing("x1", "16");
    addConfigIfMissing("x2", "6");
    addConfigIfMissing("x3", "19");
    addConfigIfMissing("x4", "9");
    addConfigIfMissing("x6", "x1+x2");
    addConfigIfMissing("x7", "x4");
    addConfigIfMissing("x8", "x1+x2+x3+x4");
  }

  private void addConfigIfMissing(String key, String value) {
    if (configEntries.findByEntryKey(key).isPresent()) return;
    ConfigEntry entry = new ConfigEntry();
    entry.setEntryKey(key);
    entry.setEntryValue(value);
    configEntries.save(entry);
  }

  private String norm(String value) {
    return value == null ? "" : value.trim().toLowerCase(Locale.ROOT);
  }
}
