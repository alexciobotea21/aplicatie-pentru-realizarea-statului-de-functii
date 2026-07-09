package ro.licenta.stat.service;

import org.springframework.stereotype.Service;
import ro.licenta.stat.domain.Rule;
import ro.licenta.stat.repo.RuleRepository;

import java.math.BigDecimal;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class RuleService {
  private final RuleRepository repo;
  public RuleService(RuleRepository repo){ this.repo = repo; }

  public Map<String, String> allAsMap() {
    return repo.findAll().stream().collect(Collectors.toMap(
        Rule::getKey, Rule::getValue, (a,b)->a));
  }

  public BigDecimal getBig(String key, String def) {
    var map = allAsMap();
    return new BigDecimal(map.getOrDefault(key, def));
  }

  public int getInt(String key, int def) {
    try { return Integer.parseInt(allAsMap().get(key)); } catch(Exception e){ return def; }
  }
}
