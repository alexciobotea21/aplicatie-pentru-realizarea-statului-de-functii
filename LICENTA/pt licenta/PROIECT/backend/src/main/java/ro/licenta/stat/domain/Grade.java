package ro.licenta.stat.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "grades")
public class Grade {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable=false, unique=true)
  private String code; // PROF/CONF/SL/AS

  @Column(nullable=false)
  private String name;

  public Long getId() { return id; }
  public String getCode() { return code; }
  public void setCode(String code) { this.code = code; }
  public String getName() { return name; }
  public void setName(String name) { this.name = name; }
}
