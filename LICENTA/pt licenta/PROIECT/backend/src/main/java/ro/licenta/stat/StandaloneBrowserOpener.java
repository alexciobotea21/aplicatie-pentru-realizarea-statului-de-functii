package ro.licenta.stat;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.boot.web.servlet.context.ServletWebServerApplicationContext;
import org.springframework.context.annotation.Profile;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

import java.awt.Desktop;
import java.awt.GraphicsEnvironment;
import java.net.URI;

@Component
@Profile("standalone")
public class StandaloneBrowserOpener {
  private static final Logger log = LoggerFactory.getLogger(StandaloneBrowserOpener.class);

  private final ServletWebServerApplicationContext webServer;
  private final boolean enabled;

  public StandaloneBrowserOpener(
      ServletWebServerApplicationContext webServer,
      @Value("${app.standalone.open-browser:false}") boolean enabled
  ) {
    this.webServer = webServer;
    this.enabled = enabled;
  }

  @EventListener(ApplicationReadyEvent.class)
  public void openBrowser() {
    if (!enabled || GraphicsEnvironment.isHeadless() || !Desktop.isDesktopSupported()) {
      return;
    }

    int port = webServer.getWebServer().getPort();
    Thread opener = new Thread(() -> {
      try {
        Thread.sleep(800);
        Desktop.getDesktop().browse(new URI("http://localhost:" + port));
      } catch (Exception ex) {
        log.warn("Nu am putut deschide browserul automat: {}", ex.getMessage());
      }
    }, "standalone-browser-opener");
    opener.setDaemon(true);
    opener.start();
  }
}
