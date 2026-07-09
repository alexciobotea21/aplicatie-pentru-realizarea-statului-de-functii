package ro.licenta.stat.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import ro.licenta.stat.domain.Course;
import ro.licenta.stat.domain.Position;
import ro.licenta.stat.domain.Workload;
import ro.licenta.stat.repo.AllocationRepository;
import ro.licenta.stat.repo.CourseRepository;
import ro.licenta.stat.repo.WorkloadRepository;

import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Optional;

@Service
@Transactional
public class CourseCatalogService {
  private final CourseRepository courseRepository;
  private final WorkloadRepository workloadRepository;
  private final AllocationRepository allocationRepository;

  public CourseCatalogService(
      CourseRepository courseRepository,
      WorkloadRepository workloadRepository,
      AllocationRepository allocationRepository
  ) {
    this.courseRepository = courseRepository;
    this.workloadRepository = workloadRepository;
    this.allocationRepository = allocationRepository;
  }

  @Transactional(readOnly = true)
  public List<Course> all() {
    return courseRepository.findAll().stream()
        .sorted(Comparator.comparing(Course::getId))
        .toList();
  }

  public Course createOrReuse(Course incoming) {
    Course normalized = normalizeCourse(incoming);
    Course existing = findByNameOrCode(normalized.getName(), normalized.getCode(), null);
    if (existing != null) {
      mergeOptionalFields(existing, normalized);
      return courseRepository.save(existing);
    }
    return courseRepository.save(normalized);
  }

  public Course createManual(Course incoming) {
    Course normalized = normalizeCourse(incoming);
    Course existing = findByNameOrCode(normalized.getName(), normalized.getCode(), null);
    if (existing != null) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
          duplicateCourseMessage(normalized, existing));
    }
    return courseRepository.save(normalized);
  }

  public Course update(Long id, Course incoming) {
    Course current = courseRepository.findById(id).orElseThrow();
    Course normalized = normalizeCourse(incoming);
    Course duplicate = findByNameOrCode(normalized.getName(), normalized.getCode(), id);

    if (duplicate != null) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
          duplicateCourseMessage(normalized, duplicate));
    }

    current.setName(normalized.getName());
    current.setCode(normalized.getCode());
    current.setCycle(normalized.getCycle());
    current.setLanguage(normalized.getLanguage());
    return courseRepository.save(current);
  }

  public void delete(Long id) {
    Course current = courseRepository.findById(id)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Disciplina nu a fost gasita."));
    List<Workload> linkedWorkloads = workloadRepository.findByCourseId(id);
    if (!linkedWorkloads.isEmpty()) {
      List<String> noteEntries = linkedWorkloads.stream()
          .map(this::workloadLabel)
          .distinct()
          .limit(5)
          .toList();
      List<String> linkedPositions = allocationRepository.findDistinctPositionsByCourseId(id).stream()
          .distinct()
          .sorted(Comparator
              .comparing(Position::getSortIndex, Comparator.nullsLast(Long::compareTo))
              .thenComparing(Position::getId, Comparator.nullsLast(Long::compareTo)))
          .map(this::positionLabel)
          .distinct()
          .limit(5)
          .toList();
      StringBuilder message = new StringBuilder("Materia apare deja in posturi sau in nota de sarcini si nu poate fi stearsa");
      if (!noteEntries.isEmpty()) {
        message.append(": ").append(String.join("; ", noteEntries));
      }
      if (!linkedPositions.isEmpty()) {
        message.append(". Apare si in posturile: ").append(String.join(", ", linkedPositions));
      }
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, message.toString());
    }
    courseRepository.delete(current);
  }

  public Course resolveForImport(String code, String name, String language, String cycle) {
    return resolveForImport(code, name, language, cycle, false);
  }

  public Course resolveForImport(String code, String name, String language, String cycle, boolean preferCodeCatalogName) {
    Course probe = new Course();
    probe.setCode(code);
    probe.setName(name);
    probe.setLanguage(language);
    probe.setCycle(cycle);

    Course normalized = normalizeCourse(probe);
    Course existing = findByNameOrCode(normalized.getName(), normalized.getCode(), null);
    if (existing != null) {
      mergeOptionalFields(existing, normalized);
      if (!preferCodeCatalogName && !isBlank(normalized.getName())
          && normalize(existing.getName()).equals(normalize(existing.getCode()))) {
        existing.setName(normalized.getName());
      }
      return courseRepository.save(existing);
    }

    if (!isBlank(normalized.getCode())) {
      Optional<Course> byCode = courseRepository.findFirstByCodeIgnoreCase(normalized.getCode());
      if (byCode.isPresent()) {
        Course reused = byCode.get();
        mergeOptionalFields(reused, normalized);
        boolean nameIsCode = normalize(reused.getName()).equals(normalize(reused.getCode()));
        if (isBlank(reused.getName()) || (!preferCodeCatalogName && !isBlank(normalized.getName()) && nameIsCode)) {
          reused.setName(preferCodeCatalogName ? normalized.getCode() : normalized.getName());
        }
        return courseRepository.save(reused);
      }
    }

    if (preferCodeCatalogName && !isBlank(normalized.getCode())) {
      normalized.setName(normalized.getCode());
    } else if (isBlank(normalized.getName()) && !isBlank(normalized.getCode())) {
      normalized.setName(normalized.getCode());
    }
    return courseRepository.save(normalized);
  }

  private Course findByNameOrCode(String name, String code, Long excludedId) {
    Course exact = findExact(name, code, excludedId);
    if (exact != null) return exact;

    if (!isBlank(code)) {
      String normalizedCode = normalize(code);
      Optional<Course> byCode = courseRepository.findByNormalizedCode(normalizedCode).stream()
          .filter(course -> excludedId == null || !course.getId().equals(excludedId))
          .findFirst();
      if (byCode.isPresent()) return byCode.get();
    }

    if (!isBlank(name)) {
      String normalizedName = normalize(name);
      return courseRepository.findByNormalizedName(normalizedName).stream()
          .filter(course -> excludedId == null || !course.getId().equals(excludedId))
          .findFirst()
          .orElse(null);
    }

    return null;
  }

  private String duplicateCourseMessage(Course incoming, Course existing) {
    boolean sameName = normalize(incoming.getName()).equals(normalize(existing.getName()));
    boolean sameCode = normalize(incoming.getCode()).equals(normalize(existing.getCode()));
    if (sameName && sameCode) {
      return "Disciplina exista deja in nomenclator cu acelasi nume si acelasi cod.";
    }
    if (sameName) {
      return "Exista deja o disciplina cu acest nume in nomenclator. Numele materiei trebuie sa fie unic.";
    }
    if (sameCode) {
      return "Exista deja o disciplina cu acest cod in nomenclator. Codul materiei trebuie sa fie unic.";
    }
    return "Disciplina exista deja in nomenclator.";
  }

  private Course findExact(String name, String code, Long excludedId) {
    if (name == null || name.isBlank()) return null;
    String normalizedName = normalize(name);
    String normalizedCode = normalize(code);
    return courseRepository.findByNormalizedNameAndCode(normalizedName, normalizedCode).stream()
        .filter(course -> excludedId == null || !course.getId().equals(excludedId))
        .findFirst()
        .orElse(null);
  }

  private void moveWorkloads(Course source, Course target) {
    if (source.getId().equals(target.getId())) return;
    List<Workload> workloads = workloadRepository.findByCourseId(source.getId());
    for (Workload workload : workloads) {
      workload.setCourse(target);
    }
    workloadRepository.saveAll(workloads);
  }

  private Course normalizeCourse(Course source) {
    Course target = new Course();
    target.setName(clean(source.getName()));
    target.setCode(clean(source.getCode()));
    target.setCycle(clean(source.getCycle()));
    target.setLanguage(clean(source.getLanguage()));
    return target;
  }

  private void mergeOptionalFields(Course target, Course source) {
    if (isBlank(target.getCycle()) && !isBlank(source.getCycle())) target.setCycle(source.getCycle());
    if (isBlank(target.getLanguage()) && !isBlank(source.getLanguage())) target.setLanguage(source.getLanguage());
  }

  private String clean(String value) {
    if (value == null) return null;
    String trimmed = value.trim();
    return trimmed.isBlank() ? null : trimmed;
  }

  private boolean isBlank(String value) {
    return value == null || value.isBlank();
  }

  private String normalize(String value) {
    return value == null ? "" : value.trim().toLowerCase(Locale.ROOT);
  }

  private String workloadLabel(Workload workload) {
    String name = workload.getCourse() != null && workload.getCourse().getName() != null
        ? workload.getCourse().getName()
        : (workload.getCourse() != null ? workload.getCourse().getCode() : "disciplina");
    String faculty = clean(workload.getFaculty());
    String year = workload.getYearOfStudy() == null ? null : "an " + workload.getYearOfStudy();
    String series = clean(workload.getSeries());
    String sem = workload.getSem() == null ? null : "sem " + workload.getSem();
    return List.of(name, faculty, year, series, sem).stream()
        .filter(value -> value != null && !value.isBlank())
        .reduce((left, right) -> left + " / " + right)
        .orElse(name);
  }

  private String positionLabel(Position position) {
    if (position.getPerson() != null && position.getPerson().getFullName() != null && !position.getPerson().getFullName().isBlank()) {
      return position.getPerson().getFullName();
    }
    return "Vacant " + GradeCodeNormalizer.toDisplay(position.getGradeCode());
  }
}
