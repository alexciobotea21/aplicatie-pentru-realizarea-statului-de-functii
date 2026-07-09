package ro.licenta.stat.service;

import org.springframework.stereotype.Service;
import ro.licenta.stat.domain.Person;
import ro.licenta.stat.domain.Position;
import ro.licenta.stat.domain.PositionLoadSetting;
import ro.licenta.stat.repo.PositionLoadSettingRepository;

import java.math.BigDecimal;

@Service
public class LegacySettingsService {
  private final PositionLoadSettingRepository loadSettings;
  private final RuleService rules;

  public LegacySettingsService(PositionLoadSettingRepository loadSettings, RuleService rules) {
    this.loadSettings = loadSettings;
    this.rules = rules;
  }

  public BigDecimal weeklyCap(Position position) {
    int tip = gradeTip(position);
    PositionLoadSetting setting = loadSettings.findByTip(tip).orElse(null);
    if (setting == null) return fallbackCap(position);

    if (tip == 1 || tip == 2) {
      return BigDecimal.valueOf(setting.getFizic());
    }
    if (tip == 3) {
      if (isVacant(position)) return BigDecimal.valueOf(setting.getVacant());
      return BigDecimal.valueOf(setting.getFizic());
    }
    if (tip == 4) {
      if (isVacant(position)) return BigDecimal.valueOf(setting.getVacant());
      if (isContractDd(position)) return BigDecimal.valueOf(setting.getFizicPlecat());
      return BigDecimal.valueOf(setting.getFizic());
    }

    if (isVacant(position)) return BigDecimal.valueOf(setting.getVacant());
    return BigDecimal.valueOf(setting.getFizic());
  }

  public int gradeTip(Position position) {
    String code = position != null && position.getGradeCode() != null ? position.getGradeCode() : null;
    if ((code == null || code.isBlank()) && position != null && position.getPerson() != null) {
      code = position.getPerson().getAppointmentCode();
    }
    return gradeTip(code);
  }

  public int gradeTip(String code) {
    String legacy = GradeCodeNormalizer.toLegacyKey(code);
    if (legacy.isBlank()) return 4;
    return switch (legacy) {
      case "PROF" -> 1;
      case "CONF" -> 2;
      case "SL" -> 3;
      case "AS" -> 4;
      default -> 4;
    };
  }

  public boolean isVacant(Position position) {
    if (position == null) return false;
    Person person = position.getPerson();
    return "VACANT".equalsIgnoreCase(position.getType())
        || "VACANT".equalsIgnoreCase(position.getStatus())
        || (person != null && Boolean.TRUE.equals(person.getVacant()))
        || (person != null && "VACANT".equalsIgnoreCase(person.getStatus()));
  }

  public boolean isDeparted(Position position) {
    if (position == null || isVacant(position)) return false;
    Person person = position.getPerson();
    return "PLECAT".equalsIgnoreCase(position.getStatus())
        || (person != null && Boolean.TRUE.equals(person.getDeparted()))
        || (person != null && "PLECAT".equalsIgnoreCase(person.getStatus()));
  }

  private boolean isContractDd(Position position) {
    if (position == null) return false;
    if ("DD".equalsIgnoreCase(position.getContractType())) return true;
    Person person = position.getPerson();
    return person != null && "DD".equalsIgnoreCase(person.getContractType());
  }

  private BigDecimal fallbackCap(Position position) {
    String key = switch (GradeCodeNormalizer.toLegacyKey(position != null ? position.getGradeCode() : null)) {
      case "PROF" -> "weekly_prof";
      case "CONF" -> "weekly_conf";
      case "SL" -> "weekly_sl";
      case "AS" -> "weekly_asist";
      default -> "weekly_asist";
    };
    return rules.getBig(key, "12");
  }
}
