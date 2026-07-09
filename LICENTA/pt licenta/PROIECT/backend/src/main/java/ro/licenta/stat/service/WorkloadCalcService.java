package ro.licenta.stat.service;

import org.springframework.stereotype.Service;
import ro.licenta.stat.domain.Workload;
import ro.licenta.stat.web.dto.WorkloadSummaryDTO;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Service
public class WorkloadCalcService {
  private final RuleService rules;
  public WorkloadCalcService(RuleService rules){ this.rules = rules; }

  private static BigDecimal nz(BigDecimal v){ return v == null ? BigDecimal.ZERO : v; }
  private static int nzi(Integer v){ return v == null ? 0 : v; }
  private static BigDecimal oneIfNull(BigDecimal value) { return value == null ? BigDecimal.ONE : value; }

  public WorkloadSummaryDTO summarize(Workload w){
    String lang = resolveLanguage(w);
    int weeks          = rules.getInt("weeks_per_sem", 14);

    BigDecimal weeklyC = nz(w.getHrsCWeek()).multiply(activityFactor(w, "C"));

    BigDecimal weeklyS = nz(w.getHrsSWeek()).multiply(nz(w.getCoeffS()))
        .multiply(BigDecimal.valueOf(nzi(w.getGroups())))
        .multiply(commonFactor(w));

    BigDecimal weeklyL = nz(w.getHrsLWeek()).multiply(nz(w.getCoeffL()))
        .multiply(BigDecimal.valueOf(nzi(w.getSubgroups())))
        .multiply(commonFactor(w));

    BigDecimal weeklyP = nz(w.getHrsPWeek()).multiply(nz(w.getCoeffP()))
        .multiply(BigDecimal.valueOf(nzi(w.getGroups())))
        .multiply(commonFactor(w));

    BigDecimal weeklyTotal = weeklyC.add(weeklyS).add(weeklyL).add(weeklyP);
    BigDecimal semTotal = weeklyTotal.multiply(BigDecimal.valueOf(weeks));

    var scale2 = RoundingMode.HALF_UP;
    BigDecimal factorMaster = BigDecimal.ONE;
    boolean isMaster = w.getProgram()!=null && w.getProgram().trim().toUpperCase().startsWith(
        rules.allAsMap().getOrDefault("master_program_marker","M").toUpperCase());
    int masterMin = rules.getInt("master_min_students", 25);
    int masterMinLower = rules.getInt("master_min_lower", 15);
    if (isMaster && w.getStudents()!=null && w.getStudents() < masterMin && w.getStudents() >= masterMinLower) {
      factorMaster = BigDecimal.valueOf(w.getStudents()).divide(BigDecimal.valueOf(masterMin), 4, scale2);
    }
    weeklyC = weeklyC.multiply(factorMaster);
    weeklyS = weeklyS.multiply(factorMaster);
    weeklyL = weeklyL.multiply(factorMaster);
    weeklyP = weeklyP.multiply(factorMaster);
    weeklyTotal = weeklyTotal.multiply(factorMaster);
    semTotal = semTotal.multiply(factorMaster);

    return new WorkloadSummaryDTO(
        w.getId(),
        w.getCourse()!=null ? w.getCourse().getCode() : null,
        w.getCourse()!=null ? w.getCourse().getName() : null,
        w.getFaculty(),
        lang,
        w.getSem(),
        w.getGroups(),
        w.getSubgroups(),
        weeklyC.setScale(2, scale2),
        weeklyS.setScale(2, scale2),
        weeklyL.setScale(2, scale2),
        weeklyP.setScale(2, scale2),
        weeklyTotal.setScale(2, scale2),
        semTotal.setScale(2, scale2)
    );
  }

  public String resolveLanguage(Workload workload) {
    if (workload == null || workload.getCourse() == null || workload.getCourse().getLanguage() == null) {
      return "RO";
    }
    return workload.getCourse().getLanguage();
  }

  public boolean isForeignLanguage(String language) {
    String normalized = language == null ? "" : language.trim().toUpperCase();
    return switch (normalized) {
      case "LS", "EN", "E", "FR", "F", "DE", "GER", "G" -> true;
      default -> false;
    };
  }

  public BigDecimal defaultActivityCoeff(String activityType, String language) {
    boolean foreign = isForeignLanguage(language);
    return switch ((activityType == null ? "" : activityType).trim().toUpperCase()) {
      case "C" -> rules.getBig(foreign ? "conv_course_LS" : "conv_course_RO", foreign ? "2.5" : "2");
      case "S", "L", "P" -> rules.getBig(foreign ? "conv_sem_lab_proj_LS" : "conv_sem_lab_proj_RO", foreign ? "1.25" : "1");
      default -> BigDecimal.ONE;
    };
  }

  public BigDecimal explicitActivityCoeff(Workload workload, String activityType) {
    BigDecimal stored = switch ((activityType == null ? "" : activityType).trim().toUpperCase()) {
      case "C" -> workload.getCoeffC();
      case "S" -> workload.getCoeffS();
      case "L" -> workload.getCoeffL();
      case "P" -> workload.getCoeffP();
      default -> BigDecimal.ONE;
    };
    return stored != null ? stored : defaultActivityCoeff(activityType, resolveLanguage(workload));
  }

  public BigDecimal commonFactor(Workload workload) {
    return oneIfNull(workload.getCoeffLanguage()).multiply(oneIfNull(workload.getCoeffExtra()));
  }

  public BigDecimal activityFactor(Workload workload, String activityType) {
    return explicitActivityCoeff(workload, activityType).multiply(commonFactor(workload));
  }

  public BigDecimal physicalHoursFromWeeklyConv(Workload workload, String activityType, BigDecimal weeklyConv) {
    if (weeklyConv == null) return BigDecimal.ZERO;
    BigDecimal factor = activityFactor(workload, activityType);
    if (factor.signum() == 0) return weeklyConv;
    return weeklyConv.divide(factor, 2, RoundingMode.HALF_UP);
  }
}
