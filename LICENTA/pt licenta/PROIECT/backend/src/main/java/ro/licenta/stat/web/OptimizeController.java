package ro.licenta.stat.web;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import ro.licenta.stat.service.AllocationOptimizerService;
import ro.licenta.stat.service.BacktrackingAllocationOptimizerService;

import java.util.Map;

@RestController
@RequestMapping("/api/optimize")
@CrossOrigin
public class OptimizeController {
  private final AllocationOptimizerService optimizer;
  private final BacktrackingAllocationOptimizerService backtrackingOptimizer;

  public OptimizeController(
      AllocationOptimizerService optimizer,
      BacktrackingAllocationOptimizerService backtrackingOptimizer
  ) {
    this.optimizer = optimizer;
    this.backtrackingOptimizer = backtrackingOptimizer;
  }

  @GetMapping("/run")
  public ResponseEntity<Map<String,Object>> run() {
    return runBacktracking();
  }

  @PostMapping("/run")
  public ResponseEntity<Map<String,Object>> runBacktracking() {
    Map<String,Object> res = backtrackingOptimizer.runBacktracking();
    return ResponseEntity.ok(res);
  }

  @PostMapping("/run-backtracking")
  public ResponseEntity<Map<String,Object>> runBacktrackingExplicit() {
    return runBacktracking();
  }

  @PostMapping("/run-greedy")
  public ResponseEntity<Map<String,Object>> runGreedy() {
    Map<String,Object> res = optimizer.runHeuristic();
    return ResponseEntity.ok(res);
  }
}
