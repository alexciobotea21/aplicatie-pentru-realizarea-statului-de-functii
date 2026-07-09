package ro.licenta.stat.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import ro.licenta.stat.domain.Rule;

public interface RuleRepository extends JpaRepository<Rule, Long> {}
