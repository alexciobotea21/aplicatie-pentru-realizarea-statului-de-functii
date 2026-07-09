package ro.licenta.stat.service;

import org.springframework.stereotype.Service;
import ro.licenta.stat.domain.Workload;
import ro.licenta.stat.repo.WorkloadRepository;
import ro.licenta.stat.web.dto.ValidationIssueDTO;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Service
public class ValidationService {
  private final WorkloadRepository repo;
  private final WorkloadCalcService calc;
  private final RuleService rules;

  public ValidationService(WorkloadRepository repo, WorkloadCalcService calc, RuleService rules) {
    this.repo = repo;
    this.calc = calc;
    this.rules = rules;
  }

  public List<ValidationIssueDTO> validateAll() {
    var list = new ArrayList<ValidationIssueDTO>();
    var workloads = repo.findAll();

    int masterMin = rules.getInt("master_min_students", 25);
    int masterMinLower = rules.getInt("master_min_lower", 15);
    String masterMarker = rules.allAsMap().getOrDefault("master_program_marker", "M");
    int minSeries = rules.getInt("min_series_students", 80);
    int minGroup = rules.getInt("min_group_students", 25);
    int maxGroup = rules.getInt("max_group_students", 30);
    int minSubgroup = rules.getInt("min_subgroup_students", 12);
    int maxSubgroup = rules.getInt("max_subgroup_students", 15);

    for (Workload workload : workloads) {
      var summary = calc.summarize(workload);
      String code = summary.courseCode();

      boolean hasSeminarOrProject = gt0(workload.getHrsSWeek()) || gt0(workload.getHrsPWeek());
      if ((workload.getGroups() == null || workload.getGroups() == 0) && hasSeminarOrProject) {
        list.add(new ValidationIssueDTO("WARN", workload.getId(), code,
            "Grupe=0, dar exista ore de Seminar/Proiect. Seteaza groups corespunzator."));
      }

      if ((workload.getSubgroups() == null || workload.getSubgroups() == 0) && gt0(workload.getHrsLWeek())) {
        list.add(new ValidationIssueDTO("WARN", workload.getId(), code,
            "Semigr.=0, dar exista ore de Laborator. Seteaza subgroups corespunzator."));
      }

      boolean isMaster = workload.getProgram() != null
          && workload.getProgram().trim().toUpperCase().startsWith(masterMarker.toUpperCase());
      if (isMaster && workload.getStudents() != null && workload.getStudents() < masterMin) {
        list.add(new ValidationIssueDTO("WARN", workload.getId(), code,
            "Program master sub pragul de " + masterMin + " studenti. Se aplica factor proportional la calcul."));
        if (workload.getStudents() < masterMinLower) {
          list.add(new ValidationIssueDTO("ERROR", workload.getId(), code,
              "Program master sub pragul minim de " + masterMinLower + " studenti. Formatia trebuie regandita."));
        }
      }

      if (summary.weeklyConvTotal() == null || summary.weeklyConvTotal().signum() == 0) {
        list.add(new ValidationIssueDTO("ERROR", workload.getId(), code,
            "Ore conventionale/sapt. = 0. Verifica orele, coeficientii si formatiile."));
      }

      if (workload.getStudents() != null) {
        if (workload.getStudents() < minSeries && gt0(workload.getHrsCWeek())) {
          list.add(new ValidationIssueDTO("WARN", workload.getId(), code,
              "Serie sub pragul minim de " + minSeries + " studenti pentru curs."));
        }
        if (workload.getGroups() != null && workload.getGroups() > 0 && gt0(workload.getHrsSWeek())) {
          int perGroup = workload.getStudents() / workload.getGroups();
          if (perGroup < minGroup || perGroup > maxGroup) {
            list.add(new ValidationIssueDTO("WARN", workload.getId(), code,
                "Grupa are ~" + perGroup + " studenti (prag " + minGroup + "-" + maxGroup + "). Ajusteaza groups."));
          }
        }
        if (workload.getSubgroups() != null && workload.getSubgroups() > 0 && gt0(workload.getHrsLWeek())) {
          int perSubgroup = workload.getStudents() / workload.getSubgroups();
          if (perSubgroup < minSubgroup || perSubgroup > maxSubgroup) {
            list.add(new ValidationIssueDTO("WARN", workload.getId(), code,
                "Subgrupa are ~" + perSubgroup + " studenti (prag " + minSubgroup + "-" + maxSubgroup + "). Ajusteaza subgroups."));
          }
        }
      }
    }
    return list;
  }

  private boolean gt0(BigDecimal value) {
    return value != null && value.signum() > 0;
  }
}
