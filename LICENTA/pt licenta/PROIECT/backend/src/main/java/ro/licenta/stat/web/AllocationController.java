package ro.licenta.stat.web;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import ro.licenta.stat.domain.Allocation;
import ro.licenta.stat.domain.Position;
import ro.licenta.stat.domain.Workload;
import ro.licenta.stat.repo.AllocationRepository;
import ro.licenta.stat.repo.PositionRepository;
import ro.licenta.stat.repo.WorkloadRepository;
import ro.licenta.stat.service.PositionService;
import ro.licenta.stat.web.dto.AllocationCreateDTO;
import ro.licenta.stat.web.dto.AllocationReorderDTO;

import java.time.Instant;

@RestController
@RequestMapping("/api/allocations")
@CrossOrigin
public class AllocationController {
  private final AllocationRepository repo;
  private final PositionRepository positions;
  private final WorkloadRepository workloads;
  private final PositionService service;

  public AllocationController(AllocationRepository repo, PositionRepository positions, WorkloadRepository workloads, PositionService service) {
    this.repo = repo; this.positions = positions; this.workloads = workloads; this.service = service;
  }

  @GetMapping
  public java.util.List<Allocation> all(){ return repo.findAll(); }

  @PostMapping
  public ResponseEntity<?> create(@RequestBody AllocationCreateDTO body){
    Position p = positions.findById(body.positionId()).orElseThrow();
    Workload w = workloads.findById(body.workloadId()).orElseThrow();

    Allocation a = new Allocation();
    a.setPosition(p);
    a.setWorkload(w);
    a.setActivityType(body.activityType());
    a.setSem(body.sem());
    a.setWeeklyConv(body.weeklyConv());
    a.setSource("MANUAL");
    a.setCreatedAt(Instant.now());

    Allocation saved = service.addAllocation(a);
    return ResponseEntity.ok(saved);
  }

  @DeleteMapping("/{id}")
  public ResponseEntity<?> delete(@PathVariable Long id){
    repo.deleteById(id);
    return ResponseEntity.noContent().build();
  }

  // Eliberare titular pe o alocare (setează position la vacant? aici doar ștergem alocarea specifică)
  @PostMapping("/{id}/clear")
  public ResponseEntity<?> clear(@PathVariable Long id){
    repo.deleteById(id);
    return ResponseEntity.noContent().build();
  }

  // reordonare alocari (set sort_index dupa lista primita)
  @PostMapping("/reorder")
  public void reorder(@RequestBody AllocationReorderDTO body){
    if (body.orderedAllocationIds()==null) return;
    long[] idx = {1};
    body.orderedAllocationIds().forEach(id -> {
      repo.findById(id).ifPresent(a -> { a.setSortIndex(idx[0]); repo.save(a); });
      idx[0]++;
    });
  }
}
