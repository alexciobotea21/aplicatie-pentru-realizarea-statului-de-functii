package ro.licenta.stat.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import ro.licenta.stat.domain.ConfigEntry;

import java.util.Optional;

public interface ConfigEntryRepository extends JpaRepository<ConfigEntry, Long> {
  Optional<ConfigEntry> findByEntryKey(String entryKey);
}
