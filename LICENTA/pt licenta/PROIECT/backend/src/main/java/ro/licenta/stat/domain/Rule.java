package ro.licenta.stat.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "rules")
public class Rule {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;
  @Column(nullable=false) private String scope;
  @Column(nullable=false) private String key;
  @Column(nullable=false) private String value;
  private String note;

  public Long getId() { return id; }
  public String getScope() { return scope; }
  public void setScope(String scope) { this.scope = scope; }
  public String getKey() { return key; }
  public void setKey(String key) { this.key = key; }
  public String getValue() { return value; }
  public void setValue(String value) { this.value = value; }
  public String getNote() { return note; }
  public void setNote(String note) { this.note = note; }
}
