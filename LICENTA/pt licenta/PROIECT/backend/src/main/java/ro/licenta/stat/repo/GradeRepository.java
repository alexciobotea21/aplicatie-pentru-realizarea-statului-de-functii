package ro.licenta.stat.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import ro.licenta.stat.domain.Grade;

public interface GradeRepository extends JpaRepository<Grade, Long> { }
