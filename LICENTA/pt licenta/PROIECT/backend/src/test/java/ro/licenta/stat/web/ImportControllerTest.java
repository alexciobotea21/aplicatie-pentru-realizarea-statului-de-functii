package ro.licenta.stat.web;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;

import java.nio.charset.StandardCharsets;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {
    "spring.datasource.url=jdbc:h2:mem:stat_import_test;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE;DEFAULT_NULL_ORDERING=HIGH;NON_KEYWORDS=KEY,VALUE,YEAR",
    "spring.datasource.driver-class-name=org.h2.Driver",
    "spring.datasource.username=sa",
    "spring.datasource.password=",
    "spring.flyway.enabled=false",
    "spring.jpa.hibernate.ddl-auto=create-drop"
})
@AutoConfigureMockMvc
class ImportControllerTest {
  @Autowired
  private MockMvc mockMvc;

  @Test
  void importsWorkloadCsvWhenOptionalTrailingLanguageValueIsMissing() throws Exception {
    String csv = """
        course_code,course_name,faculty,program,year_of_study,series,sem,students,groups,subgroups,hrs_c_week,hrs_s_week,hrs_l_week,hrs_p_week,coeff_c,coeff_s,coeff_l,coeff_p,coeff_language,coeff_extra,exam_type,total_hours,language
        CS101,Algoritmi,FMI,Licenta,1,A,1,120,4,8,2,1,1,0,2,1,1,1,1,1,EX,56
        """;

    MockMultipartFile file = new MockMultipartFile(
        "file",
        "workload.csv",
        "text/csv",
        csv.getBytes(StandardCharsets.UTF_8)
    );

    mockMvc.perform(multipart("/api/import/workload-csv").file(file))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.importedCount").value(1))
        .andExpect(jsonPath("$.duplicateCount").value(0));
  }
}
