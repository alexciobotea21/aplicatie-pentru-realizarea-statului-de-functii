package ro.licenta.stat;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import ro.licenta.stat.service.MdbImportService;

@Component
public class MdbImportRunner implements CommandLineRunner {
  private static final Logger log = LoggerFactory.getLogger(MdbImportRunner.class);

  private final MdbImportService importer;
  @Value("${import.mdb.path:}") private String mdbPath;
  @Value("${import.mdb.enabled:false}") private boolean enabled;
  @Value("${import.mdb.force:false}") private boolean force;

  public MdbImportRunner(MdbImportService importer){
    this.importer = importer;
  }

  @Override
  public void run(String... args) {
    if (!enabled) {
      log.info("MDB import disabled. Set --import.mdb.enabled=true to enable.");
      return;
    }
    if (mdbPath == null || mdbPath.isBlank()) {
      log.warn("MDB import enabled but no path provided (import.mdb.path). Skipping.");
      return;
    }
    if (!force && importer.hasAnyCoreData()) {
      if (!importer.isSameImportAlreadyApplied(mdbPath)) {
        importer.markImportApplied(mdbPath);
      }
      log.info("MDB import skipped because database already contains data. Set --import.mdb.force=true to reimport.");
      return;
    }
    if (!force && importer.isSameImportAlreadyApplied(mdbPath)) {
      log.info("MDB import already applied for this file. Skipping. Set --import.mdb.force=true to reimport.");
      return;
    }
    try {
      log.info("Starting MDB import from {}", mdbPath);
      importer.importAll(mdbPath);
      importer.markImportApplied(mdbPath);
      log.info("MDB import completed.");
    } catch (Exception e) {
      log.error("MDB import failed", e);
    }
  }
}
