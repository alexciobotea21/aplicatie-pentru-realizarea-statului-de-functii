package ro.licenta.stat.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "allocations")
public class Allocation {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne @JoinColumn(name="position_id")
  private Position position;

  @ManyToOne @JoinColumn(name="workload_id")
  private Workload workload;

  @Column(name="sort_index")
  private Long sortIndex;

  private String activityType; // C/S/L/P

  @Column(name = "allocation_source")
  private String source; // MANUAL / AUTO

  @Column(name="weekly_conv", precision=6, scale=2)
  private BigDecimal weeklyConv;

  private Integer sem; // 1 sau 2

  @Column(name="created_at")
  private Instant createdAt;

  public Long getId(){ return id; }
  public Position getPosition(){ return position; }
  public void setPosition(Position position){ this.position = position; }
  public Workload getWorkload(){ return workload; }
  public void setWorkload(Workload workload){ this.workload = workload; }
  public Long getSortIndex(){ return sortIndex; }
  public void setSortIndex(Long sortIndex){ this.sortIndex = sortIndex; }
  public String getActivityType(){ return activityType; }
  public void setActivityType(String activityType){ this.activityType = activityType; }
  public String getSource(){ return source; }
  public void setSource(String source){ this.source = source; }
  public BigDecimal getWeeklyConv(){ return weeklyConv; }
  public void setWeeklyConv(BigDecimal weeklyConv){ this.weeklyConv = weeklyConv; }
  public Integer getSem(){ return sem; }
  public void setSem(Integer sem){ this.sem = sem; }
  public Instant getCreatedAt(){ return createdAt; }
  public void setCreatedAt(Instant createdAt){ this.createdAt = createdAt; }
}
