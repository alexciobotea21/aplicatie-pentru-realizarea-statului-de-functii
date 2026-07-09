# StatFunctii

StatFunctii este aplicația realizată pentru lucrarea de licență, destinată gestionării și generării statului de funcții pentru activitatea didactică. Aplicația centralizează disciplinele, cadrele didactice, posturile, normele și alocările de ore, apoi permite validarea, optimizarea și exportul rezultatului final.

Scopul programului este să reducă munca manuală necesară pentru construirea statului de funcții și să ofere un flux mai controlat pentru importul datelor, verificarea încărcărilor și generarea fișierelor finale.

## Funcționalități principale

- administrarea nomenclatoarelor pentru discipline, grade didactice, persoane și posturi;
- construirea notei de sarcini și a workload-urilor;
- import CSV pentru workload-uri și import Excel pentru statul de funcții;
- export CSV/Excel pentru liste, template-uri și statul final;
- validări pentru ore, posturi și încărcări;
- optimizare automată a alocărilor prin algoritm greedy și prin variantă backtracking;
- rulare standalone, fără server extern și fără PostgreSQL;
- salvarea datelor local, într-o bază H2.

## Arhitectură

Aplicația are o arhitectură împărțită în trei componente principale:

- **Interfața de prezentare**: SPA scrisă în TypeScript, construită cu Vite. În varianta desktop, interfața este încărcată într-un WebView nativ, iar aceeași interfață poate fi extinsă ulterior pentru o versiune web.
- **Backend-ul**: aplicație Spring Boot care expune servicii REST pentru operațiile de import, export, validare, administrare și optimizare.
- **Persistența datelor**: în modul standalone se folosește o bază locală H2, salvată în directorul utilizatorului. Pentru dezvoltare rămâne disponibilă și varianta cu PostgreSQL.

Executabilele desktop pornesc backend-ul local în fundal și afișează interfața într-o fereastră de aplicație. Utilizatorul nu trebuie să pornească manual un server și nu trebuie să deschidă aplicația în browser.

## Structura proiectului

```text
LICENTA/
  pt licenta/
    PROIECT/
      backend/                 Backend Spring Boot
      frontend/stat-frontend/  Interfață TypeScript + Vite
      desktop/                 Wrapper desktop Windows/macOS
      scripts/                 Scripturi de build și packaging
      dist-executable/         Executabile generate
      dist-portable/           Variantă portabilă Java
```

## Rulare pe Windows

Executabilul Windows generat se află în:

```text
LICENTA\pt licenta\PROIECT\dist-executable\desktop\StatFunctii.exe
```

Pași:

1. Deschide folderul `LICENTA\pt licenta\PROIECT\dist-executable\desktop`.
2. Rulează `StatFunctii.exe`.
3. Aplicația pornește backend-ul local și deschide interfața într-o fereastră desktop.

Datele locale sunt salvate în:

```text
%USERPROFILE%\.statfunctii
```

Dacă aplicația nu pornește din cauza WebView2, instalează Microsoft Edge WebView2 Runtime. Pe majoritatea sistemelor Windows moderne acesta este deja instalat.

## Rulare pe macOS

Aplicația macOS generată se află în:

```text
LICENTA/pt licenta/PROIECT/dist-executable/macos/StatFunctii.app
```

Pași:

1. Deschide folderul `LICENTA/pt licenta/PROIECT/dist-executable/macos`.
2. Rulează `StatFunctii.app`.
3. Aplicația pornește backend-ul local și afișează interfața într-o fereastră macOS.

Datele locale sunt salvate în:

```text
~/.statfunctii
```

Fișierele exportate sau descărcate din aplicația macOS sunt salvate în:

```text
~/Downloads
```

Dacă macOS blochează aplicația deoarece nu este notarizată cu Apple Developer ID, deschide aplicația prin click dreapta pe `StatFunctii.app` și apoi `Open`.

## Construirea executabilului Windows

Cerințe pentru build:

- Windows;
- JDK 21 sau mai nou, cu `jpackage` disponibil în `PATH`;
- .NET SDK cu suport pentru aplicații desktop;
- Node.js și npm, dacă frontend-ul trebuie reconstruit.

Comenzi:

```powershell
cd "LICENTA\pt licenta\PROIECT"
.\scripts\package-windows.ps1 -SkipTests
```

Rezultatul se generează în:

```text
dist-executable\desktop\StatFunctii.exe
```

Dacă PowerShell blochează rularea scriptului, poate fi folosit temporar:

```powershell
Set-ExecutionPolicy -Scope Process Bypass
```

## Construirea aplicației macOS

Cerințe pentru build:

- macOS;
- JDK 21 sau mai nou, cu `jpackage` disponibil în `PATH`;
- Xcode Command Line Tools, pentru `swiftc`;
- Node.js și npm, dacă se folosește opțiunea `--rebuild`.

Comenzi:

```bash
cd "LICENTA/pt licenta/PROIECT"
chmod +x scripts/package-macos.sh backend/mvnw
./scripts/package-macos.sh
```

Rezultatul se generează în:

```text
dist-executable/macos/StatFunctii.app
```

Pentru rebuild complet al frontend-ului și backend-ului înainte de packaging:

```bash
./scripts/package-macos.sh --rebuild --skip-tests
```

Pentru generarea unui fișier DMG:

```bash
./scripts/package-macos.sh --dmg
```

## Rulare pentru dezvoltare

Aplicația poate fi rulată și ca JAR Spring Boot care servește interfața web.

Build JAR cu interfața inclusă:

```powershell
cd "LICENTA\pt licenta\PROIECT"
.\scripts\build-app.ps1 -SkipTests
```

Pornire standalone, fără PostgreSQL:

```bash
java -jar backend/target/stat-backend-0.0.1-SNAPSHOT.jar --spring.profiles.active=standalone
```

Apoi se deschide:

```text
http://localhost:8080
```

## Resetarea datelor locale

Pentru a reveni la o bază goală:

1. Închide complet aplicația.
2. Șterge folderul local de date:

```text
Windows: %USERPROFILE%\.statfunctii
macOS/Linux: ~/.statfunctii
```

La următoarea pornire, aplicația va recrea baza locală.

## Observații

- Executabilele standalone includ runtime-ul Java necesar rulării backend-ului.
- Varianta desktop nu necesită PostgreSQL.
- Modul PostgreSQL rămâne util pentru dezvoltare și testare separată.
- Pachetul macOS generat local este semnat ad-hoc; pentru distribuție publică ar fi necesară semnare și notarizare Apple Developer ID.
