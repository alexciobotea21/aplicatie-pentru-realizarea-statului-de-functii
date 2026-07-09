package ro.licenta.stat.web;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import ro.licenta.stat.repo.RuleRepository;
import ro.licenta.stat.web.dto.RuleDTO;

import java.util.List;

@RestController
@RequestMapping("/api/rules")
@CrossOrigin
public class RuleController {
  private final RuleRepository repo;
  public RuleController(RuleRepository repo) { this.repo = repo; }

  @GetMapping
  public List<RuleDTO> all() {
    return repo.findAll().stream()
      .map(r -> new RuleDTO(r.getId(), r.getScope(), r.getKey(), r.getValue(), r.getNote()))
      .toList();
  }

  @PutMapping("/{id}")
  public ResponseEntity<RuleDTO> update(@PathVariable Long id, @RequestBody RuleDTO body) {
    return repo.findById(id).map(r -> {
      r.setScope(body.scope());
      r.setKey(body.key());
      r.setValue(body.value());
      r.setNote(body.note());
      repo.save(r);
      return ResponseEntity.ok(new RuleDTO(r.getId(), r.getScope(), r.getKey(), r.getValue(), r.getNote()));
    }).orElseGet(() -> ResponseEntity.notFound().build());
  }
}
