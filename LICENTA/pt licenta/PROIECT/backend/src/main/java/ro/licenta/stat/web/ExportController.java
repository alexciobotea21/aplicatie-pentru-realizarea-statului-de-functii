package ro.licenta.stat.web;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import ro.licenta.stat.service.ExportService;

@RestController
@RequestMapping("/api/export")
@CrossOrigin
public class ExportController {
  private final ExportService exportService;
  public ExportController(ExportService exportService){ this.exportService = exportService; }

  @GetMapping("/stat-excel")
  public ResponseEntity<byte[]> exportStat() throws Exception {
    byte[] data = exportService.exportStatXlsx();
    return ResponseEntity.ok()
      .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=Stat_functii.xlsx")
      .contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
      .body(data);
  }
}
