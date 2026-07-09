package ro.licenta.stat.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "position_load_settings")
public class PositionLoadSetting {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable = false, unique = true)
  private Integer tip;

  @Column(nullable = false)
  private Integer fizic;

  @Column(name = "fizic_plecat", nullable = false)
  private Integer fizicPlecat;

  @Column(nullable = false)
  private Integer vacant;

  public Long getId() { return id; }
  public Integer getTip() { return tip; }
  public void setTip(Integer tip) { this.tip = tip; }
  public Integer getFizic() { return fizic; }
  public void setFizic(Integer fizic) { this.fizic = fizic; }
  public Integer getFizicPlecat() { return fizicPlecat; }
  public void setFizicPlecat(Integer fizicPlecat) { this.fizicPlecat = fizicPlecat; }
  public Integer getVacant() { return vacant; }
  public void setVacant(Integer vacant) { this.vacant = vacant; }
}
