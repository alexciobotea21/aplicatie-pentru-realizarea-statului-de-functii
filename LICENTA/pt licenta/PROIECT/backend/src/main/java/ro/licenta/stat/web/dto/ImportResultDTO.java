package ro.licenta.stat.web.dto;

import java.util.List;

public record ImportResultDTO(
    int importedCount,
    int duplicateCount,
    List<String> duplicateSamples
) {}
