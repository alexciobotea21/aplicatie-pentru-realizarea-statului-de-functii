package ro.licenta.stat.web.dto;

import java.util.List;

public record StatImportResultDTO(
    int importedAllocations,
    int createdPositions,
    int skippedRows,
    List<String> skippedSamples
) {}
