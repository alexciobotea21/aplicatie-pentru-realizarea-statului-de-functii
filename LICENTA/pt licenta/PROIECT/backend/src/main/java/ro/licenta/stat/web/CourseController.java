package ro.licenta.stat.web;

import org.springframework.web.bind.annotation.*;
import ro.licenta.stat.domain.Course;
import ro.licenta.stat.service.CourseCatalogService;

import java.util.List;

@RestController
@RequestMapping("/api/courses")
@CrossOrigin
public class CourseController {
  private final CourseCatalogService service;

  public CourseController(CourseCatalogService service) {
    this.service = service;
  }

  @GetMapping
  public List<Course> all(){ return service.all(); }

  @PostMapping
  public Course create(@RequestBody Course c){ return service.createManual(c); }

  @PutMapping("/{id}")
  public Course update(@PathVariable Long id, @RequestBody Course c){ return service.update(id, c); }

  @DeleteMapping("/{id}")
  public void delete(@PathVariable Long id){ service.delete(id); }
}
