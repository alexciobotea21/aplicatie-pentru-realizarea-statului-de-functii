package ro.licenta.stat.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "workloads")
public class Workload {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne @JoinColumn(name="course_id")
  private Course course;

  private String program;
  private String faculty;

  @Column(name="year_of_study")
  private Integer yearOfStudy;

  private String series;
  private Integer groups;

  @Column(name="subgroups")
  private Integer subgroups;

  private Integer students;

  @Column(name="sem")
  private Integer sem; // 1 sau 2

  // ore/saptamana (NUMERIC(5,2) in DB)
  @Column(name="hrs_c_week", precision=5, scale=2)
  private BigDecimal hrsCWeek;

  @Column(name="hrs_s_week", precision=5, scale=2)
  private BigDecimal hrsSWeek;

  @Column(name="hrs_l_week", precision=5, scale=2)
  private BigDecimal hrsLWeek;

  @Column(name="hrs_p_week", precision=5, scale=2)
  private BigDecimal hrsPWeek;

  // coeficienti (NUMERIC(5,2) in DB)
  @Column(name="coeff_c", precision=5, scale=2)
  private BigDecimal coeffC;

  @Column(name="coeff_s", precision=5, scale=2)
  private BigDecimal coeffS;

  @Column(name="coeff_l", precision=5, scale=2)
  private BigDecimal coeffL;

  @Column(name="coeff_p", precision=5, scale=2)
  private BigDecimal coeffP;

  @Column(name="coeff_language", precision=5, scale=2)
  private BigDecimal coeffLanguage;

  @Column(name="coeff_extra", precision=5, scale=2)
  private BigDecimal coeffExtra;

  @Column(name="exam_type")
  private String examType;

  @Column(name="total_hours", precision=8, scale=2)
  private BigDecimal totalHours;

  // getters/setters
  public Long getId(){ return id; }
  public Course getCourse(){ return course; }
  public void setCourse(Course course){ this.course = course; }
  public String getProgram(){ return program; }
  public void setProgram(String program){ this.program = program; }
  public String getFaculty(){ return faculty; }
  public void setFaculty(String faculty){ this.faculty = faculty; }
  public Integer getYearOfStudy(){ return yearOfStudy; }
  public void setYearOfStudy(Integer yearOfStudy){ this.yearOfStudy = yearOfStudy; }
  public String getSeries(){ return series; }
  public void setSeries(String series){ this.series = series; }
  public Integer getGroups(){ return groups; }
  public void setGroups(Integer groups){ this.groups = groups; }
  public Integer getSubgroups(){ return subgroups; }
  public void setSubgroups(Integer subgroups){ this.subgroups = subgroups; }
  public Integer getStudents(){ return students; }
  public void setStudents(Integer students){ this.students = students; }
  public Integer getSem(){ return sem; }
  public void setSem(Integer sem){ this.sem = sem; }
  public BigDecimal getHrsCWeek(){ return hrsCWeek; }
  public void setHrsCWeek(BigDecimal hrsCWeek){ this.hrsCWeek = hrsCWeek; }
  public BigDecimal getHrsSWeek(){ return hrsSWeek; }
  public void setHrsSWeek(BigDecimal hrsSWeek){ this.hrsSWeek = hrsSWeek; }
  public BigDecimal getHrsLWeek(){ return hrsLWeek; }
  public void setHrsLWeek(BigDecimal hrsLWeek){ this.hrsLWeek = hrsLWeek; }
  public BigDecimal getHrsPWeek(){ return hrsPWeek; }
  public void setHrsPWeek(BigDecimal hrsPWeek){ this.hrsPWeek = hrsPWeek; }
  public BigDecimal getCoeffC(){ return coeffC; }
  public void setCoeffC(BigDecimal coeffC){ this.coeffC = coeffC; }
  public BigDecimal getCoeffS(){ return coeffS; }
  public void setCoeffS(BigDecimal coeffS){ this.coeffS = coeffS; }
  public BigDecimal getCoeffL(){ return coeffL; }
  public void setCoeffL(BigDecimal coeffL){ this.coeffL = coeffL; }
  public BigDecimal getCoeffP(){ return coeffP; }
  public void setCoeffP(BigDecimal coeffP){ this.coeffP = coeffP; }
  public BigDecimal getCoeffLanguage(){ return coeffLanguage; }
  public void setCoeffLanguage(BigDecimal coeffLanguage){ this.coeffLanguage = coeffLanguage; }
  public BigDecimal getCoeffExtra(){ return coeffExtra; }
  public void setCoeffExtra(BigDecimal coeffExtra){ this.coeffExtra = coeffExtra; }
  public String getExamType(){ return examType; }
  public void setExamType(String examType){ this.examType = examType; }
  public BigDecimal getTotalHours(){ return totalHours; }
  public void setTotalHours(BigDecimal totalHours){ this.totalHours = totalHours; }
}
