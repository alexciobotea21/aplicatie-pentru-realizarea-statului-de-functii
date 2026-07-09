package ro.licenta.stat.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import ro.licenta.stat.domain.Person;
import ro.licenta.stat.domain.Position;
import ro.licenta.stat.repo.AllocationRepository;
import ro.licenta.stat.repo.PersonRepository;
import ro.licenta.stat.repo.PositionRepository;

import java.time.Year;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;

@Service
@Transactional
public class PersonCatalogService {
  private final PersonRepository people;
  private final PositionRepository positions;
  private final AllocationRepository allocations;

  public PersonCatalogService(PersonRepository people, PositionRepository positions, AllocationRepository allocations) {
    this.people = people;
    this.positions = positions;
    this.allocations = allocations;
  }

  @Transactional(readOnly = true)
  public List<Person> all() {
    return people.findAll().stream()
        .sorted(Comparator.comparing(Person::getId))
        .toList();
  }

  public Person create(Person person) {
    normalize(person);
    Person duplicateByName = findNameDuplicate(person, null);
    if (duplicateByName != null) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
          "Exista deja o persoana cu acest nume in lista de personal.");
    }
    Person duplicate = findCatalogDuplicate(person, null);
    if (duplicate != null) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
          "Persoana exista deja in nomenclator.");
    }
    Person saved = people.save(person);
    ensurePosition(saved);
    return saved;
  }

  public Person update(Long id, Person payload) {
    Person existing = people.findById(id).orElseThrow();
    existing.setFullName(payload.getFullName());
    existing.setGradeCode(payload.getGradeCode());
    existing.setTitle(payload.getTitle());
    existing.setAppointmentCode(payload.getAppointmentCode());
    existing.setTenureYears(payload.getTenureYears());
    existing.setStatus(payload.getStatus());
    existing.setContractType(payload.getContractType());
    existing.setHolder(payload.getHolder());
    existing.setDeparted(payload.getDeparted());
    existing.setVacant(payload.getVacant());
    normalize(existing);
    Person duplicateByName = findNameDuplicate(existing, id);
    if (duplicateByName != null) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
          "Exista deja o persoana cu acest nume in lista de personal.");
    }
    Person duplicate = findCatalogDuplicate(existing, id);
    if (duplicate != null) {
      throw new IllegalStateException("Persoana există deja în nomenclator.");
    }
    Person saved = people.save(existing);
    syncPositions(saved);
    return saved;
  }

  public void delete(Long id) {
    List<Position> linkedPositions = positions.findByPersonId(id);
    for (Position position : linkedPositions) {
      if (position.getId() != null && allocations.existsByPositionId(position.getId())) {
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
            "Postul contine ore alocate. Sterge mai intai alocarile din sectiunea Stat de functii, apoi revino aici.");
      }
    }
    if (!linkedPositions.isEmpty()) {
      positions.deleteAll(linkedPositions);
    }
    people.deleteById(id);
  }

  public List<Person> adjustTenureYears(int delta) {
    List<Person> all = people.findAll();
    for (Person person : all) {
      int current = person.getTenureYears() == null ? 0 : person.getTenureYears();
      person.setTenureYears(Math.max(0, current + delta));
      normalize(person);
    }
    List<Person> saved = people.saveAll(all);
    saved.forEach(this::syncPositions);
    return saved;
  }

  public Person createVacantPerson(String gradeCode) {
    Person person = new Person();
    person.setGradeCode(GradeCodeNormalizer.toDisplay(gradeCode));
    person.setAppointmentCode(person.getGradeCode());
    person.setTitle(null);
    person.setTenureYears(0);
    person.setHolder(false);
    person.setDeparted(false);
    person.setVacant(true);
    person.setStatus("VACANT");
    person.setContractType("DN");
    person.setFullName(nextVacancyName(person.getGradeCode()));
    normalize(person);
    return people.save(person);
  }

  public void deleteVacantPersonIfUnlinked(Long personId) {
    if (personId == null) return;
    Person person = people.findById(personId).orElse(null);
    if (person == null || !Boolean.TRUE.equals(person.getVacant())) return;
    if (!positions.findByPersonId(personId).isEmpty()) return;
    people.delete(person);
  }

  public Person resolveImportedPerson(Integer legacyId, Person imported) {
    normalize(imported);
    Long legacyPersonId = legacyId == null ? null : legacyId.longValue();

    Person existing = legacyPersonId == null ? null : people.findByLegacyPersonId(legacyPersonId).orElse(null);
    if (existing == null) {
      existing = findImportFallback(imported);
    }
    if (existing == null) {
      existing = findCatalogDuplicate(imported, null);
    }

    if (existing == null) {
      imported.setLegacyPersonId(legacyPersonId);
      Person saved = people.save(imported);
      ensurePosition(saved);
      return saved;
    }

    existing.setLegacyPersonId(legacyPersonId != null ? legacyPersonId : existing.getLegacyPersonId());
    existing.setFullName(imported.getFullName());
    existing.setGradeCode(imported.getGradeCode());
    existing.setAppointmentCode(imported.getAppointmentCode());
    existing.setTitle(imported.getTitle());
    existing.setTenureYears(imported.getTenureYears());
    existing.setStatus(imported.getStatus());
    existing.setContractType(imported.getContractType());
    existing.setHolder(imported.getHolder());
    existing.setDeparted(imported.getDeparted());
    existing.setVacant(imported.getVacant());
    normalize(existing);
    Person saved = people.save(existing);
    ensurePosition(saved);
    return saved;
  }

  public void ensurePosition(Person person) {
    List<Position> linked = positions.findByPersonId(person.getId());
    if (linked.isEmpty()) {
      Position position = new Position();
      position.setYear(Year.now().getValue());
      position.setTerm(0);
      position.setFaculty(null);
      position.setSortIndex((long) positions.count() + 1);
      position.setGeneratedByOptimizer(false);
      applyPersonToPosition(person, position);
      positions.save(position);
      return;
    }
    linked.forEach(position -> applyPersonToPosition(person, position));
    positions.saveAll(linked);
  }

  private void syncPositions(Person person) {
    List<Position> linked = positions.findByPersonId(person.getId());
    if (linked.isEmpty()) {
      ensurePosition(person);
      return;
    }
    linked.forEach(position -> applyPersonToPosition(person, position));
    positions.saveAll(linked);
  }

  private void applyPersonToPosition(Person person, Position position) {
    position.setPerson(person);
    position.setGradeCode(person.getGradeCode());
    position.setTenureYears(person.getTenureYears());
    position.setType(Boolean.TRUE.equals(person.getVacant()) ? "VACANT" : "FIZIC");
    position.setStatus(Boolean.TRUE.equals(person.getVacant()) ? "VACANT" : (Boolean.TRUE.equals(person.getDeparted()) ? "PLECAT" : "OCUPAT"));
    position.setContractType(normalizeContract(person.getContractType()));
  }

  private void normalize(Person person) {
    boolean vacant = Boolean.TRUE.equals(person.getVacant());
    boolean departed = Boolean.TRUE.equals(person.getDeparted());
    boolean holder = Boolean.TRUE.equals(person.getHolder());

    person.setGradeCode(GradeCodeNormalizer.toDisplay(person.getGradeCode()));
    person.setAppointmentCode(GradeCodeNormalizer.toDisplay(person.getAppointmentCode()));
    person.setTitle(clean(person.getTitle()));
    person.setFullName(clean(person.getFullName()));
    person.setContractType(normalizeContract(person.getContractType()));

    if (person.getAppointmentCode() == null && person.getGradeCode() != null) {
      person.setAppointmentCode(person.getGradeCode());
    }

    if (vacant) {
      if (shouldAutoNameVacancy(person.getFullName())) {
        person.setFullName(defaultVacantName(person.getGradeCode()));
      }
      person.setStatus("VACANT");
      person.setHolder(false);
      person.setDeparted(false);
      return;
    }

    if (departed) {
      person.setStatus("PLECAT");
      person.setHolder(false);
      return;
    }

    if (holder) {
      person.setStatus("TITULAR");
      return;
    }

    if (person.getStatus() == null || person.getStatus().isBlank()) {
      person.setStatus("ASOCIAT");
    } else {
      person.setStatus(clean(person.getStatus()));
    }
  }

  private Person findImportFallback(Person imported) {
    return people.findImportCandidates(
            normalizeKey(imported.getFullName()),
            normalizeKey(imported.getGradeCode()),
            normalizeKey(imported.getTitle()),
            Boolean.TRUE.equals(imported.getVacant())
        ).stream()
        .findFirst()
        .orElse(null);
  }

  private Person findCatalogDuplicate(Person person, Long excludeId) {
    return people.findCatalogDuplicates(
            normalizeKey(person.getFullName()),
            normalizeKey(person.getGradeCode()),
            normalizeKey(person.getTitle()),
            normalizeKey(person.getAppointmentCode()),
            person.getTenureYears() == null ? -1 : person.getTenureYears(),
            normalizeKey(person.getStatus()),
            Boolean.TRUE.equals(person.getHolder()),
            Boolean.TRUE.equals(person.getDeparted()),
            Boolean.TRUE.equals(person.getVacant()),
            excludeId
        ).stream()
        .findFirst()
        .orElse(null);
  }

  private Person findNameDuplicate(Person person, Long excludeId) {
    String normalizedName = normalizeKey(person.getFullName());
    if (normalizedName.isBlank()) return null;
    return people.findAll().stream()
        .filter(existing -> excludeId == null || !existing.getId().equals(excludeId))
        .filter(existing -> normalizeKey(existing.getFullName()).equals(normalizedName))
        .findFirst()
        .orElse(null);
  }

  private void mergeCatalogFields(Person target, Person source) {
    target.setFullName(source.getFullName());
    target.setGradeCode(source.getGradeCode());
    target.setAppointmentCode(source.getAppointmentCode());
    target.setTitle(source.getTitle());
    target.setTenureYears(source.getTenureYears());
    target.setStatus(source.getStatus());
    target.setContractType(source.getContractType());
    target.setHolder(source.getHolder());
    target.setDeparted(source.getDeparted());
    target.setVacant(source.getVacant());
    if (target.getLegacyPersonId() == null) {
      target.setLegacyPersonId(source.getLegacyPersonId());
    }
    normalize(target);
  }

  private String normalizeKey(String value) {
    return value == null ? "" : value.trim().toLowerCase(Locale.ROOT);
  }

  private String clean(String value) {
    if (value == null) return null;
    String trimmed = value.trim();
    return trimmed.isBlank() ? null : trimmed;
  }

  private boolean shouldAutoNameVacancy(String fullName) {
    if (fullName == null) return true;
    String normalized = fullName.trim().toLowerCase(Locale.ROOT);
    return normalized.isBlank() || normalized.equals("vacant");
  }

  private String normalizeContract(String value) {
    String normalized = value == null ? "" : value.trim().toUpperCase(Locale.ROOT);
    return "DD".equals(normalized) ? "DD" : "DN";
  }

  private String defaultVacantName(String gradeCode) {
    return switch (GradeCodeNormalizer.toLegacyKey(gradeCode)) {
      case "PROF" -> "Vacant Prof.";
      case "CONF" -> "Vacant Conf.";
      case "SL" -> "Vacant S.l.";
      case "AS" -> "Vacant Asist.";
      default -> "Vacant";
    };
  }

  private String nextVacancyName(String gradeCode) {
    String base = defaultVacantName(gradeCode);
    List<String> existingNames = people.findAll().stream()
        .map(Person::getFullName)
        .filter(name -> name != null && name.toLowerCase(Locale.ROOT).startsWith(base.toLowerCase(Locale.ROOT)))
        .toList();
    if (existingNames.stream().noneMatch(base::equalsIgnoreCase)) {
      return base;
    }
    int suffix = 2;
    while (hasVacancyName(existingNames, base + " #" + suffix)) {
      suffix++;
    }
    return base + " #" + suffix;
  }

  private boolean hasVacancyName(List<String> existingNames, String candidate) {
    for (String name : existingNames) {
      if (name.equalsIgnoreCase(candidate)) {
        return true;
      }
    }
    return false;
  }
}
