package ro.licenta.stat.web;

import org.springframework.web.bind.annotation.*;
import ro.licenta.stat.repo.WorkloadRepository;
import ro.licenta.stat.service.WorkloadCalcService;
import ro.licenta.stat.web.dto.WorkloadSummaryDTO;

import java.util.List;

@RestController
@RequestMapping("/api/workloads")
@CrossOrigin
public class WorkloadSummaryController {
  private final WorkloadRepository repo;
  private final WorkloadCalcService calc;

  public WorkloadSummaryController(WorkloadRepository repo, WorkloadCalcService calc){
    this.repo = repo; this.calc = calc;
  }

  @GetMapping("/summary")
  public List<WorkloadSummaryDTO> summary(){
    return repo.findAll().stream().map(calc::summarize).toList();
  }
}
