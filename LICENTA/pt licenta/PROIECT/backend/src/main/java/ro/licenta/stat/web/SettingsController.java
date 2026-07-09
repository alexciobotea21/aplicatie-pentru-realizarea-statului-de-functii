package ro.licenta.stat.web;

import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import ro.licenta.stat.domain.ConfigEntry;
import ro.licenta.stat.domain.PositionDistributionSetting;
import ro.licenta.stat.domain.PositionLoadSetting;
import ro.licenta.stat.repo.ConfigEntryRepository;
import ro.licenta.stat.repo.PositionDistributionSettingRepository;
import ro.licenta.stat.repo.PositionLoadSettingRepository;

import java.util.List;

@RestController
@RequestMapping("/api/settings")
@CrossOrigin
public class SettingsController {
  private final ConfigEntryRepository configEntries;
  private final PositionLoadSettingRepository loadSettings;
  private final PositionDistributionSettingRepository distributionSettings;

  public SettingsController(
      ConfigEntryRepository configEntries,
      PositionLoadSettingRepository loadSettings,
      PositionDistributionSettingRepository distributionSettings
  ) {
    this.configEntries = configEntries;
    this.loadSettings = loadSettings;
    this.distributionSettings = distributionSettings;
  }

  @GetMapping("/config")
  public List<ConfigEntry> allConfig() {
    return configEntries.findAll(Sort.by(Sort.Order.asc("entryKey"), Sort.Order.asc("id")));
  }

  @PutMapping("/config/{id}")
  public ResponseEntity<ConfigEntry> updateConfig(@PathVariable Long id, @RequestBody ConfigEntry body) {
    return configEntries.findById(id).map(entry -> {
      entry.setEntryKey(body.getEntryKey());
      entry.setEntryValue(body.getEntryValue());
      return ResponseEntity.ok(configEntries.save(entry));
    }).orElseGet(() -> ResponseEntity.notFound().build());
  }

  @GetMapping("/position-loads")
  public List<PositionLoadSetting> allPositionLoads() {
    return loadSettings.findAll(Sort.by("tip"));
  }

  @PutMapping("/position-loads/{id}")
  public ResponseEntity<PositionLoadSetting> updatePositionLoad(@PathVariable Long id, @RequestBody PositionLoadSetting body) {
    return loadSettings.findById(id).map(entry -> {
      entry.setTip(body.getTip());
      entry.setFizic(body.getFizic());
      entry.setFizicPlecat(body.getFizicPlecat());
      entry.setVacant(body.getVacant());
      return ResponseEntity.ok(loadSettings.save(entry));
    }).orElseGet(() -> ResponseEntity.notFound().build());
  }

  @GetMapping("/position-distributions")
  public List<PositionDistributionSetting> allPositionDistributions() {
    return distributionSettings.findAll(Sort.by("tip"));
  }

  @PutMapping("/position-distributions/{id}")
  public ResponseEntity<PositionDistributionSetting> updatePositionDistribution(
      @PathVariable Long id,
      @RequestBody PositionDistributionSetting body
  ) {
    return distributionSettings.findById(id).map(entry -> {
      entry.setTip(body.getTip());
      entry.setFizic(body.getFizic());
      entry.setFizicPlecat(body.getFizicPlecat());
      entry.setTransformat(body.getTransformat());
      entry.setVacant(body.getVacant());
      return ResponseEntity.ok(distributionSettings.save(entry));
    }).orElseGet(() -> ResponseEntity.notFound().build());
  }
}
