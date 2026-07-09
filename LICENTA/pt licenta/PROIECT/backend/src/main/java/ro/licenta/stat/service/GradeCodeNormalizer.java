package ro.licenta.stat.service;

import java.util.Locale;

public final class GradeCodeNormalizer {
  private GradeCodeNormalizer() {}

  public static String toDisplay(String value) {
    return switch (toLegacyKey(value)) {
      case "PROF" -> "Prof.";
      case "CONF" -> "Conf.";
      case "SL" -> "S.l.";
      case "AS" -> "Asist.";
      default -> clean(value);
    };
  }

  public static String toLegacyKey(String value) {
    String normalized = normalize(value);
    return switch (normalized) {
      case "PROF", "PROF.", "PROFESOR" -> "PROF";
      case "CONF", "CONF.", "CONFERENTIAR", "CONFERENȚIAR" -> "CONF";
      case "SL", "S.L", "S.L.", "SEFLUCRARI", "ȘEFLUCRĂRI", "SEFLUCRARI/LECTOR", "ȘEFLUCRĂRI/LECTOR", "LECTOR" -> "SL";
      case "AS", "AS.", "ASIST", "ASIST.", "ASISTENT", "ASISTENT." -> "AS";
      default -> clean(value) == null ? "" : clean(value).toUpperCase(Locale.ROOT);
    };
  }

  private static String normalize(String value) {
    if (value == null) return "";
    return value
        .trim()
        .toUpperCase(Locale.ROOT)
        .replace(" ", "")
        .replace("-", "")
        .replace("_", "");
  }

  private static String clean(String value) {
    if (value == null) return null;
    String trimmed = value.trim();
    return trimmed.isBlank() ? null : trimmed;
  }
}
