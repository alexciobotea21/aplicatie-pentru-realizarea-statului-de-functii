package ro.licenta.stat.web;

import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import ro.licenta.stat.domain.Person;
import ro.licenta.stat.domain.Position;
import ro.licenta.stat.repo.AllocationRepository;
import ro.licenta.stat.repo.PersonRepository;
import ro.licenta.stat.repo.PositionRepository;
import ro.licenta.stat.service.GradeCodeNormalizer;
import ro.licenta.stat.service.PersonCatalogService;
import ro.licenta.stat.service.PositionService;
import ro.licenta.stat.web.dto.PositionDTO;
import ro.licenta.stat.web.dto.PositionOrderUpdate;

import java.math.BigDecimal;
import java.util.List;
import java.util.Locale;

@RestController
@RequestMapping("/api/positions")
@CrossOrigin
public class PositionController {
  private final PositionRepository repo;
  private final PersonRepository people;
  private final PositionService service;
  private final PersonCatalogService personCatalogService;
  private final AllocationRepository allocationRepository;

  public PositionController(PositionRepository repo, PersonRepository people, PositionService service, PersonCatalogService personCatalogService, AllocationRepository allocationRepository){
    this.repo = repo; this.people = people; this.service = service; this.personCatalogService = personCatalogService; this.allocationRepository = allocationRepository;
  }

  @GetMapping
  public List<PositionDTO> all(){
    ensurePositionsForAllPeople();
    return service.all().stream()
      .map(p -> PositionDTO.of(p, service.weeklyLoad(p.getId())))
      .toList();
  }

  @PostMapping
  public ResponseEntity<?> create(@RequestBody PositionDTO body){
    Position p = new Position();
    p.setYear(body.year());
    p.setTerm(body.term());
    p.setType(body.type());
    p.setStatus(body.status());
    p.setGradeCode(GradeCodeNormalizer.toDisplay(body.gradeCode()));
    p.setContractType(normalizeContract(body.contractType()));
    p.setTenureYears(body.tenureYears());
    p.setSortIndex(body.sortIndex());
    p.setFaculty(body.faculty());
    p.setGeneratedByOptimizer(Boolean.TRUE.equals(body.generatedByOptimizer()));
    if (body.personId()!=null){
      Person person = people.findById(body.personId()).orElse(null);
      p.setPerson(person);
    } else if (isVacantBody(body)) {
      p.setPerson(personCatalogService.createVacantPerson(body.gradeCode()));
    }
    syncPersonContract(p);
    p = repo.save(p);
    BigDecimal load = service.weeklyLoad(p.getId());
    return ResponseEntity.ok(PositionDTO.of(p, load));
  }

  @PutMapping("/{id}")
  public ResponseEntity<?> update(@PathVariable Long id, @RequestBody PositionDTO body){
    Position p = repo.findById(id).orElseThrow();
    Long previousPersonId = p.getPerson() != null ? p.getPerson().getId() : null;
    p.setYear(body.year());
    p.setTerm(body.term());
    p.setType(body.type());
    p.setStatus(body.status());
    p.setGradeCode(GradeCodeNormalizer.toDisplay(body.gradeCode()));
    p.setContractType(normalizeContract(body.contractType()));
    p.setTenureYears(body.tenureYears());
    p.setSortIndex(body.sortIndex());
    p.setFaculty(body.faculty());
    p.setGeneratedByOptimizer(Boolean.TRUE.equals(body.generatedByOptimizer()));
    if (body.personId()!=null){
      Person person = people.findById(body.personId()).orElse(null);
      p.setPerson(person);
    } else {
      if (!isVacantBody(body)) {
        p.setPerson(null);
      } else if (p.getPerson() == null || !Boolean.TRUE.equals(p.getPerson().getVacant())) {
        p.setPerson(personCatalogService.createVacantPerson(body.gradeCode()));
      }
    }
    syncPersonContract(p);
    p = repo.save(p);
    if (previousPersonId != null && (p.getPerson() == null || !previousPersonId.equals(p.getPerson().getId()))) {
      personCatalogService.deleteVacantPersonIfUnlinked(previousPersonId);
    }
    BigDecimal load = service.weeklyLoad(p.getId());
    return ResponseEntity.ok(PositionDTO.of(p, load));
  }

  @DeleteMapping("/{id}")
  public void delete(@PathVariable Long id){
    repo.findById(id).ifPresent(position -> {
      Long personId = position.getPerson() != null ? position.getPerson().getId() : null;
      repo.delete(position);
      personCatalogService.deleteVacantPersonIfUnlinked(personId);
    });
  }

  @DeleteMapping("/{id}/allocations")
  @Transactional
  public ResponseEntity<Void> clearAllocations(@PathVariable Long id) {
    if (repo.existsById(id)) {
      allocationRepository.deleteByPositionId(id);
    }
    return ResponseEntity.noContent().build();
  }

  @PostMapping("/reorder")
  public void reorder(@RequestBody PositionOrderUpdate body){
    service.reorder(body.orderedPositionIds());
  }

  private void ensurePositionsForAllPeople() {
    for (Person person : people.findAll()) {
      personCatalogService.ensurePosition(person);
    }
  }

  private boolean isVacantBody(PositionDTO body) {
    return "VACANT".equalsIgnoreCase(body.type()) || "VACANT".equalsIgnoreCase(body.status());
  }

  private void syncPersonContract(Position position) {
    if (position.getPerson() == null) return;
    position.getPerson().setContractType(position.getContractType());
    people.save(position.getPerson());
  }

  private String normalizeContract(String value) {
    String normalized = value == null ? "" : value.trim().toUpperCase(Locale.ROOT);
    return "DD".equals(normalized) ? "DD" : "DN";
  }
}
