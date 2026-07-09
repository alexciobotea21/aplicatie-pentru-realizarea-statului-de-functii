package ro.licenta.stat.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import ro.licenta.stat.domain.Person;

import java.util.List;
import java.util.Optional;

public interface PersonRepository extends JpaRepository<Person, Long> {
  Optional<Person> findByLegacyPersonId(Long legacyPersonId);

  @Query("""
      select p from Person p
      where lower(trim(p.fullName)) = :normalizedName
        and lower(trim(coalesce(p.gradeCode, ''))) = :normalizedGrade
        and lower(trim(coalesce(p.title, ''))) = :normalizedTitle
        and coalesce(p.vacant, false) = :vacant
      order by case when p.legacyPersonId is not null then 0 else 1 end, p.id
      """)
  List<Person> findImportCandidates(
      @Param("normalizedName") String normalizedName,
      @Param("normalizedGrade") String normalizedGrade,
      @Param("normalizedTitle") String normalizedTitle,
      @Param("vacant") boolean vacant
  );

  @Query("""
      select p from Person p
      where lower(trim(p.fullName)) = :normalizedName
        and lower(trim(coalesce(p.gradeCode, ''))) = :normalizedGrade
        and lower(trim(coalesce(p.title, ''))) = :normalizedTitle
        and lower(trim(coalesce(p.appointmentCode, ''))) = :normalizedAppointment
        and coalesce(p.tenureYears, -1) = :tenureYears
        and lower(trim(coalesce(p.status, ''))) = :normalizedStatus
        and coalesce(p.holder, false) = :holder
        and coalesce(p.departed, false) = :departed
        and coalesce(p.vacant, false) = :vacant
        and (:excludeId is null or p.id <> :excludeId)
      order by case when p.legacyPersonId is not null then 0 else 1 end, p.id
      """)
  List<Person> findCatalogDuplicates(
      @Param("normalizedName") String normalizedName,
      @Param("normalizedGrade") String normalizedGrade,
      @Param("normalizedTitle") String normalizedTitle,
      @Param("normalizedAppointment") String normalizedAppointment,
      @Param("tenureYears") int tenureYears,
      @Param("normalizedStatus") String normalizedStatus,
      @Param("holder") boolean holder,
      @Param("departed") boolean departed,
      @Param("vacant") boolean vacant,
      @Param("excludeId") Long excludeId
  );
}
