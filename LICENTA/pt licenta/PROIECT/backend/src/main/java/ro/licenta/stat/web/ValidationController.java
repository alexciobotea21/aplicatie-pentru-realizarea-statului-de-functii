package ro.licenta.stat.web;

import org.springframework.web.bind.annotation.*;
import ro.licenta.stat.service.ValidationService;
import ro.licenta.stat.web.dto.ValidationIssueDTO;

import java.util.List;

@RestController
@RequestMapping("/api/validation")
@CrossOrigin
public class ValidationController {
  private final ValidationService validation;

  public ValidationController(ValidationService validation) { this.validation = validation; }

  @GetMapping("/report")
  public List<ValidationIssueDTO> report() {
    return validation.validateAll();
  }
}
