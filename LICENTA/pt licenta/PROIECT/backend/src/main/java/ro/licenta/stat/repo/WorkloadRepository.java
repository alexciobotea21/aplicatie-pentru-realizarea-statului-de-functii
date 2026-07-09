package ro.licenta.stat.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import ro.licenta.stat.domain.Workload;

import java.util.List;

public interface WorkloadRepository extends JpaRepository<Workload, Long> {
  List<Workload> findByCourseId(Long courseId);
}
