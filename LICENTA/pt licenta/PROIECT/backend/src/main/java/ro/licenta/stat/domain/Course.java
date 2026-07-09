package ro.licenta.stat.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "courses")
public class Course {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  private String code;

  @Column(nullable=false, length=200)
  private String name;

  private String cycle;     // L/M/DR
  private String language;  // RO/LS

  public Long getId() { return id; }
  public String getCode() { return code; }
  public void setCode(String code) { this.code = code; }
  public String getName() { return name; }
  public void setName(String name) { this.name = name; }
  public String getCycle() { return cycle; }
  public void setCycle(String cycle) { this.cycle = cycle; }
  public String getLanguage() { return language; }
  public void setLanguage(String language) { this.language = language; }
}
