package ro.licenta.stat.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import ro.licenta.stat.domain.Allocation;
import ro.licenta.stat.domain.Position;

import java.math.BigDecimal;
import java.util.List;
import java.util.Set;

public interface AllocationRepository extends JpaRepository<Allocation, Long> {
  @Query("select coalesce(sum(a.weeklyConv),0) from Allocation a where a.position.id = :positionId")
  BigDecimal sumWeeklyByPosition(Long positionId);

  List<Allocation> findByWorkloadIdAndActivityTypeIgnoreCase(Long workloadId, String activityType);

  List<Allocation> findByWorkloadId(Long workloadId);

  @Query("""
      select a.position
      from Allocation a
      where a.workload.course.id = :courseId
        and a.position is not null
      """)
  List<Position> findDistinctPositionsByCourseId(@Param("courseId") Long courseId);

  boolean existsByPositionId(Long positionId);

  @Modifying
  @Query("delete from Allocation a where a.position.id = :positionId")
  void deleteByPositionId(@Param("positionId") Long positionId);

  @Modifying
  @Query("delete from Allocation a where lower(a.source) = 'auto'")
  void deleteAllAuto();

  @Modifying
  @Query("delete from Allocation a where lower(a.source) = 'auto' or (a.position.id in :positionIds)")
  void deleteAutoOrByPositionIds(@Param("positionIds") Set<Long> positionIds);

  @Query("select coalesce(max(a.sortIndex), 0) from Allocation a where a.position.id = :positionId")
  Long maxSortIndexByPosition(@Param("positionId") Long positionId);
}
