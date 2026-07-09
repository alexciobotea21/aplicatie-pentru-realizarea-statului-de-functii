package ro.licenta.stat.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import ro.licenta.stat.domain.PositionDistributionSetting;

import java.util.Optional;

public interface PositionDistributionSettingRepository extends JpaRepository<PositionDistributionSetting, Long> {
  Optional<PositionDistributionSetting> findByTip(Integer tip);
}
