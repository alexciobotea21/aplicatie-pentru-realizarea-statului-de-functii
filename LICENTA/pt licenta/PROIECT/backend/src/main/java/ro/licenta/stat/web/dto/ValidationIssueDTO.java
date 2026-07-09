package ro.licenta.stat.web.dto;

public record ValidationIssueDTO(
  String severity,    // ERROR / WARN / INFO
  Long workloadId,
  String courseCode,
  String message
) {}
