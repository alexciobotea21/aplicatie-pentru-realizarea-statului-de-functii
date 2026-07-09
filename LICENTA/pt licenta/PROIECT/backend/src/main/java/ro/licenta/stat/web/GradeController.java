package ro.licenta.stat.web;

import org.springframework.web.bind.annotation.*;
import ro.licenta.stat.domain.Grade;
import ro.licenta.stat.repo.GradeRepository;

import java.util.List;

@RestController
@RequestMapping("/api/grades")
@CrossOrigin
public class GradeController {
  private final GradeRepository repo;
  public GradeController(GradeRepository repo){ this.repo = repo; }

  @GetMapping
  public List<Grade> all() { return repo.findAll(); }

  @PostMapping
  public Grade create(@RequestBody Grade g){ return repo.save(g); }

  @PutMapping("/{id}")
  public Grade update(@PathVariable Long id, @RequestBody Grade g){
    return repo.findById(id)
        .map(existing -> {
          existing.setCode(g.getCode());
          existing.setName(g.getName());
          return repo.save(existing);
        }).orElseThrow();
  }

  @DeleteMapping("/{id}")
  public void delete(@PathVariable Long id){
    repo.deleteById(id);
  }
}
