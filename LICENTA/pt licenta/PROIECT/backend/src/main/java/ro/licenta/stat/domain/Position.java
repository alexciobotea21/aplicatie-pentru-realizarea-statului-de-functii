package ro.licenta.stat.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "positions")
public class Position {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  private Integer year;
  private Integer term;     // 0=an; 1/2=sem
  private String type;      // FIZIC/TRANSFORMAT/VACANT
  private String status;    // OCUPAT/VACANT
  private String gradeCode; // PROF/CONF/SL/AS
  private String contractType; // DN/DD
  private Integer tenureYears;
  private String faculty;
  @Column(name = "sort_index")
  private Long sortIndex;
  @Column(name = "generated_by_optimizer")
  private Boolean generatedByOptimizer = Boolean.FALSE;

  @ManyToOne @JoinColumn(name="person_id")
  private Person person;

  public Long getId(){ return id; }
  public Integer getYear(){ return year; }
  public void setYear(Integer year){ this.year = year; }
  public Integer getTerm(){ return term; }
  public void setTerm(Integer term){ this.term = term; }
  public String getType(){ return type; }
  public void setType(String type){ this.type = type; }
  public String getStatus(){ return status; }
  public void setStatus(String status){ this.status = status; }
  public String getGradeCode(){ return gradeCode; }
  public void setGradeCode(String gradeCode){ this.gradeCode = gradeCode; }
  public String getContractType(){ return contractType; }
  public void setContractType(String contractType){ this.contractType = contractType; }
  public Integer getTenureYears(){ return tenureYears; }
  public void setTenureYears(Integer tenureYears){ this.tenureYears = tenureYears; }
  public String getFaculty(){ return faculty; }
  public void setFaculty(String faculty){ this.faculty = faculty; }
  public Person getPerson(){ return person; }
  public void setPerson(Person person){ this.person = person; }
  public Long getSortIndex(){ return sortIndex; }
  public void setSortIndex(Long sortIndex){ this.sortIndex = sortIndex; }
  public Boolean getGeneratedByOptimizer(){ return generatedByOptimizer; }
  public void setGeneratedByOptimizer(Boolean generatedByOptimizer){ this.generatedByOptimizer = generatedByOptimizer; }
}
