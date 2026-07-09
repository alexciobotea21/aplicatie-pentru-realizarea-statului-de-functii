package ro.licenta.stat.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "config_entries")
public class ConfigEntry {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(name = "entry_key", nullable = false, unique = true)
  private String entryKey;

  @Column(name = "entry_value")
  private String entryValue;

  public Long getId() { return id; }
  public String getEntryKey() { return entryKey; }
  public void setEntryKey(String entryKey) { this.entryKey = entryKey; }
  public String getEntryValue() { return entryValue; }
  public void setEntryValue(String entryValue) { this.entryValue = entryValue; }
}
