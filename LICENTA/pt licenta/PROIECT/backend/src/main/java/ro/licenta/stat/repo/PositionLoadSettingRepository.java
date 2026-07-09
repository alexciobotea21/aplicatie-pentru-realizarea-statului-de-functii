package ro.licenta.stat.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import ro.licenta.stat.domain.PositionLoadSetting;

import java.util.Optional;

public interface PositionLoadSettingRepository extends JpaRepository<PositionLoadSetting, Long> {
  Optional<PositionLoadSetting> findByTip(Integer tip);
}
