package ro.licenta.stat.web;

import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import ro.licenta.stat.domain.Person;
import ro.licenta.stat.service.PersonCatalogService;
import ro.licenta.stat.web.dto.ImportResultDTO;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/people")
@CrossOrigin
public class PersonController {
  private final PersonCatalogService service;

  public PersonController(PersonCatalogService service){
    this.service = service;
  }

  @GetMapping
  public List<Person> all(){ return service.all(); }

  @PostMapping
  public Person create(@RequestBody Person p){ return service.create(p); }

  @PostMapping("/tenure-adjust")
  public List<Person> adjustTenure(@RequestParam(defaultValue = "0") int delta) {
    return service.adjustTenureYears(delta);
  }

  @PutMapping("/{id}")
  public Person update(@PathVariable Long id, @RequestBody Person p){ return service.update(id, p); }

  @DeleteMapping("/{id}")
  public void delete(@PathVariable Long id){ service.delete(id); }

  @GetMapping(value = "/import-csv-template", produces = "text/csv")
  public ResponseEntity<byte[]> downloadImportTemplate() {
    byte[] csv = "grad,nume,titlu,vechime,contract,statut\nProf.,Prenume Nume,Dr.,10,DN,TITULAR\nConf.,Prenume Nume,Dr.,8,DD,ASOCIAT\nS.l.,Prenume Nume,Dr.,5,DN,TITULAR\nAsist.,Prenume Nume,Drd.,2,DD,ASOCIAT\n"
        .getBytes(java.nio.charset.StandardCharsets.UTF_8);
    return ResponseEntity.ok()
        .header("Content-Disposition", "attachment; filename=lista_personal_template.csv")
        .header("Content-Type", "text/csv; charset=UTF-8")
        .body(csv);
  }

  @PostMapping(value = "/import-csv", consumes = "multipart/form-data")
  @Transactional
  public ResponseEntity<ImportResultDTO> importCsv(@RequestPart("file") MultipartFile file) throws Exception {
    var format = CSVFormat.DEFAULT.builder()
        .setIgnoreEmptyLines(true)
        .setTrim(true)
        .setHeader()
        .setSkipHeaderRecord(true)
        .build();

    int importedCount = 0;
    int skippedCount = 0;
    List<String> skippedSamples = new ArrayList<>();

    try (BufferedReader reader = new BufferedReader(
        new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {
      reader.mark(1);
      if (reader.read() != 0xFEFF) reader.reset();

      try (CSVParser parser = new CSVParser(reader, format)) {
        for (CSVRecord record : parser) {
          String gradeCode = col(record, "grad");
          String fullName  = col(record, "nume");
          String title = col(record, "titlu");
          Integer tenureYears = parseInt(col(record, "vechime"));
          String contractType = normalizeContract(col(record, "contract"));
          String status = normalizeStatus(col(record, "statut"));
          if (fullName == null || fullName.isBlank()) {
            skippedCount++;
            continue;
          }
          if (gradeCode == null) gradeCode = "";

          Person p = new Person();
          p.setGradeCode(gradeCode);
          p.setAppointmentCode(gradeCode);
          p.setFullName(fullName);
          p.setTitle(title);
          p.setTenureYears(tenureYears);
          p.setContractType(contractType);
          p.setStatus(status);
          p.setVacant("VACANT".equals(status));
          p.setDeparted("PLECAT".equals(status));
          p.setHolder("TITULAR".equals(status));
          try {
            service.create(p);
            importedCount++;
          } catch (ResponseStatusException | IllegalStateException ex) {
            skippedCount++;
            if (skippedSamples.size() < 10) {
              skippedSamples.add(fullName + ": " + (ex.getMessage() == null ? "duplicat" : ex.getMessage()));
            }
          }
        }
      }
    }

    return ResponseEntity.ok(new ImportResultDTO(importedCount, skippedCount, skippedSamples));
  }

  private String col(CSVRecord record, String key) {
    if (!record.isMapped(key)) return null;
    String v = record.get(key);
    return (v == null || v.isBlank()) ? null : v.trim();
  }

  private Integer parseInt(String value) {
    try {
      return value == null || value.isBlank() ? null : Integer.parseInt(value.trim());
    } catch (Exception ignored) {
      return null;
    }
  }

  private String normalizeContract(String value) {
    return "DD".equalsIgnoreCase(value == null ? "" : value.trim()) ? "DD" : "DN";
  }

  private String normalizeStatus(String value) {
    String normalized = value == null ? "" : value.trim().toUpperCase();
    return switch (normalized) {
      case "TITULAR", "PLECAT", "VACANT", "ASOCIAT" -> normalized;
      default -> "ASOCIAT";
    };
  }
}
