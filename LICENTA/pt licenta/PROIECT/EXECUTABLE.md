# Build executabil

Aplicatia poate fi rulata ca un singur Spring Boot jar care serveste si UI-ul.

## Build jar cu UI inclus

```powershell
cd "C:\Users\Alex Ciobotea\Desktop\LICENTA\pt licenta\PROIECT"
.\scripts\build-app.ps1 -SkipTests
```

Rezultatul este in:

```text
backend\target\stat-backend-0.0.1-SNAPSHOT.jar
```

Pornire cu PostgreSQL, pentru dezvoltare:

```powershell
java -jar "backend\target\stat-backend-0.0.1-SNAPSHOT.jar"
```

Pornire standalone, fara PostgreSQL:

```powershell
java -jar "backend\target\stat-backend-0.0.1-SNAPSHOT.jar" --spring.profiles.active=standalone
```

Apoi deschizi:

```text
http://localhost:8080
```

## Build executabil Windows cu interfata grafica

Necesita JDK 21+ cu `jpackage` in PATH.
Necesita si .NET SDK Desktop pentru wrapper-ul WebView2.

```powershell
cd "C:\Users\Alex Ciobotea\Desktop\LICENTA\pt licenta\PROIECT"
.\scripts\package-windows.ps1 -SkipTests
```

Rezultatul este in:

```text
dist-executable\desktop\StatFunctii.exe
```

## Build executabil macOS

Necesita macOS, JDK 21+ cu `jpackage` in PATH si Xcode Command Line Tools pentru `swiftc`. Scriptul foloseste JAR-ul existent din `backend/target`, fara sa modifice functionalitatea aplicatiei. Pachetul rezultat include runtime Java si un wrapper nativ macOS, deci utilizatorul final nu trebuie sa instaleze Java separat si nu trebuie sa deschida browserul.

```bash
cd "/Users/alex-ciobotea/Documents/Facultate/APLICATIE LICENTA/LICENTA/pt licenta/PROIECT"
./scripts/package-macos.sh
```

Rezultatul este in:

```text
dist-executable/macos/StatFunctii.app
```

Pentru rebuild complet al JAR-ului inainte de packaging:

```bash
./scripts/package-macos.sh --rebuild --skip-tests
```

Pentru DMG:

```bash
./scripts/package-macos.sh --dmg
```

## Baza de date standalone

Executabilul Windows porneste o fereastra desktop nativa si ruleaza backend-ul intern pe un port local random, deci nu mai trebuie sa deschizi manual `localhost:8080`. Aplicatia macOS porneste backend-ul standalone local si afiseaza interfata intr-o fereastra macOS proprie. Nu este nevoie de PostgreSQL. Datele se salveaza local in:

```text
Windows: %USERPROFILE%\.statfunctii
macOS/Linux: ~/.statfunctii
```

In aplicatia macOS, fisierele exportate/descarcate din interfata se salveaza in `~/Downloads`, iar importurile folosesc selectorul nativ de fisiere.

Daca vrei sa revii la o baza goala pentru test, opresti aplicatia si stergi folderul de mai sus. Modul PostgreSQL ramane disponibil cand pornesti jar-ul fara profilul `standalone`.
