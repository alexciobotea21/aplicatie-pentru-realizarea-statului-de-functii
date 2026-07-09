package ro.licenta.stat.web;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

import java.util.LinkedHashMap;
import java.util.Map;

@RestControllerAdvice
public class ApiExceptionHandler {
  @ExceptionHandler(ResponseStatusException.class)
  public ResponseEntity<Map<String, Object>> handleResponseStatus(ResponseStatusException ex) {
    return ResponseEntity.status(ex.getStatusCode()).body(payload(ex.getReason()));
  }

  @ExceptionHandler({IllegalStateException.class, IllegalArgumentException.class})
  public ResponseEntity<Map<String, Object>> handleBadRequest(RuntimeException ex) {
    return ResponseEntity.badRequest().body(payload(ex.getMessage()));
  }

  @ExceptionHandler(DataIntegrityViolationException.class)
  public ResponseEntity<Map<String, Object>> handleConstraint(DataIntegrityViolationException ex) {
    String detail = ex.getMostSpecificCause() != null ? ex.getMostSpecificCause().getMessage() : ex.getMessage();
    String lowerDetail = detail == null ? "" : detail.toLowerCase();
    if (lowerDetail.contains("ux_courses_name") || lowerDetail.contains("ux_courses_code")) {
      return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(payload(
          "Disciplina nu poate fi salvata deoarece numele sau codul exista deja in nomenclator."
      ));
    }
    if (lowerDetail.contains("workloads") || lowerDetail.contains("allocations")) {
      return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(payload(
          "Materia apare deja in posturi sau in nota de sarcini."
      ));
    }
    return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(payload(
        "Operatia nu poate fi realizata deoarece exista date legate de aceasta inregistrare."
    ));
  }

  private Map<String, Object> payload(String message) {
    Map<String, Object> body = new LinkedHashMap<>();
    body.put("message", message == null || message.isBlank() ? "Operatia a esuat." : message);
    return body;
  }
}
