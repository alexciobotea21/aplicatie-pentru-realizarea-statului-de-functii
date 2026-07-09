package ro.licenta.stat.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "people")
public class Person {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable=false, length=120)
  private String fullName;

  @Column(name = "legacy_person_id")
  private Long legacyPersonId;

  @Column(length=10)
  private String gradeCode; // PROF/CONF/SL/AS

  @Column(length=50)
  private String title;     // dr.ing. etc.

  @Column(length=10)
  private String appointmentCode; // incadrare

  private Integer tenureYears;

  @Column(length=20)
  private String status;    // TITULAR/PLECAT/VACANT/ASOCIAT

  @Column(length=2)
  private String contractType; // DN/DD

  private Boolean holder;
  private Boolean departed;
  private Boolean vacant;

  public Long getId() { return id; }
  public String getFullName() { return fullName; }
  public void setFullName(String fullName) { this.fullName = fullName; }
  public Long getLegacyPersonId() { return legacyPersonId; }
  public void setLegacyPersonId(Long legacyPersonId) { this.legacyPersonId = legacyPersonId; }
  public String getGradeCode() { return gradeCode; }
  public void setGradeCode(String gradeCode) { this.gradeCode = gradeCode; }
  public String getTitle() { return title; }
  public void setTitle(String title) { this.title = title; }
  public String getAppointmentCode() { return appointmentCode; }
  public void setAppointmentCode(String appointmentCode) { this.appointmentCode = appointmentCode; }
  public Integer getTenureYears() { return tenureYears; }
  public void setTenureYears(Integer tenureYears) { this.tenureYears = tenureYears; }
  public String getStatus() { return status; }
  public void setStatus(String status) { this.status = status; }
  public String getContractType() { return contractType; }
  public void setContractType(String contractType) { this.contractType = contractType; }
  public Boolean getHolder() { return holder; }
  public void setHolder(Boolean holder) { this.holder = holder; }
  public Boolean getDeparted() { return departed; }
  public void setDeparted(Boolean departed) { this.departed = departed; }
  public Boolean getVacant() { return vacant; }
  public void setVacant(Boolean vacant) { this.vacant = vacant; }
}
