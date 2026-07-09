package ro.licenta.stat.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import ro.licenta.stat.domain.Position;

import java.util.List;

public interface PositionRepository extends JpaRepository<Position, Long> {
  List<Position> findByPersonId(Long personId);
  boolean existsByPersonId(Long personId);
}
