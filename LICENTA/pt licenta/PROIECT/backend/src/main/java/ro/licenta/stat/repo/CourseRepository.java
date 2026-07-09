package ro.licenta.stat.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import ro.licenta.stat.domain.Course;

import java.util.List;
import java.util.Optional;

public interface CourseRepository extends JpaRepository<Course, Long> {
  Optional<Course> findFirstByCodeIgnoreCase(String code);
  Optional<Course> findFirstByNameIgnoreCaseAndLanguageIgnoreCase(String name, String language);

  @Query("""
      select c from Course c
      where lower(trim(c.name)) = :normalizedName
      order by c.id
      """)
  List<Course> findByNormalizedName(@Param("normalizedName") String normalizedName);

  @Query("""
      select c from Course c
      where lower(trim(coalesce(c.code, ''))) = :normalizedCode
      order by c.id
      """)
  List<Course> findByNormalizedCode(@Param("normalizedCode") String normalizedCode);

  @Query("""
      select c from Course c
      where lower(trim(c.name)) = :normalizedName
        and lower(trim(coalesce(c.code, ''))) = :normalizedCode
      order by c.id
      """)
  List<Course> findByNormalizedNameAndCode(
      @Param("normalizedName") String normalizedName,
      @Param("normalizedCode") String normalizedCode
  );
}
