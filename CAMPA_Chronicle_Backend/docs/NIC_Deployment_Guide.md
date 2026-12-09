# CAMPA – NIC Server Deployment Guide
**Applications:** CAMPA TPM&E Portal + CAMPA Chronicle Portal  
**Stack:** Java 21 LTS / Spring Boot 3.5 (WAR on Tomcat 10.1) · Angular 22 PWA (static files) · MySQL 8 **or** Microsoft SQL Server

> Ek hi document mein dono apps, dono database options (MySQL / SQL Server), kya-kya DevOps ko dena hai, kahan kya change karna hai, aur saari commands.

---

## 0. Quick summary (1 page)

| # | What | TPM&E | Chronicle |
|---|------|-------|-----------|
| 1 | Backend WAR | `campa-tpme.war` | `chronicle-api.war` |
| 2 | Tomcat context file (all settings / passwords) | `campa-tpme.xml` | `chronicle-api.xml` |
| 3 | Frontend (static files) | `tpme-frontend.zip` (contents of `frontend/dist/frontend/browser/`) | `chronicle-frontend.zip` (same path) |
| 4 | Database (MySQL) | DB `monitoring_evaluation` – **empty** (tables auto-created) | DB `campa_chronicle` – import `database/campa_chronicle_mysql.sql` |
| 4 | Database (SQL Server) | DB `campa_tpme` – **empty** (tables auto-created) | DB `campa_chronicle` – run `database/campa_chronicle_sqlserver.sql` |
| 5 | Uploaded files (optional) | `backend/data/uploads` (~222 MB, test photos – usually **not** needed) | `backend/data/uploads` (~47 MB – **needed** if you import the Chronicle data) |
| 6 | Public URL (example) | `https://tpme.campa.gov.in` | `https://chronicle.campa.gov.in` |
| 7 | API path behind web server | `/api/` → `http://127.0.0.1:8080/campa-tpme/api/` | `/api/` → `http://127.0.0.1:8080/chronicle-api/api/` |

Recommended layout:

```
Browser ──HTTPS──> Nginx / Apache (port 443)
                     ├─ tpme.campa.gov.in       → /var/www/tpme        (Angular files)   + /api/ → Tomcat /campa-tpme/api/
                     └─ chronicle.campa.gov.in  → /var/www/chronicle   (Angular files)   + /api/ → Tomcat /chronicle-api/api/
Tomcat 10.1 (port 8080, localhost only)
   ├─ webapps/campa-tpme.war      settings: conf/Catalina/localhost/campa-tpme.xml
   └─ webapps/chronicle-api.war   settings: conf/Catalina/localhost/chronicle-api.xml
MySQL 8 (3306)  or  SQL Server (1433)
```

> **Important – one Tomcat, two apps:** do **NOT** put `DB_URL`, `DB_PASSWORD`, `JWT_SECRET` … in `setenv.sh` / OS environment variables. Those are JVM-wide, so both apps would read the same DB. Put each app's settings in **its own context XML** (section 5). This was tested on Tomcat 10.1.62: the profile, `DB_URL` and admin password were all picked up from the context file.

---

## 1. Server prerequisites (DevOps)

| Software | Version | Notes |
|---|---|---|
| Java (JDK/JRE) | **21 LTS** (OpenJDK / Corretto / Temurin) | `java -version` |
| Apache Tomcat | **10.1.x** (Jakarta EE 10) | **Tomcat 9 will NOT work** |
| Database | MySQL **8.x** (utf8mb4) **or** SQL Server **2017+** | |
| Web server | Nginx or Apache httpd 2.4 + **HTTPS certificate** | HTTPS is mandatory for PWA install, GPS, camera and push notifications (iOS) |
| Chrome / Chromium | any recent | **Chronicle only** – used for newsletter PDF |
| RAM | ≥ 8 GB server (Tomcat heap 4 GB) | TPM&E keeps a KML overlap index in memory |
| Disk | ≥ 20 GB for uploads | photos / videos / PDFs are stored on disk |

### Outbound internet (firewall – allow HTTPS 443 from the server)
| Host | Used by | Why |
|---|---|---|
| `parivesh.nic.in` | both | PARIVESH login, CAMPA works / activities sync, KML download (DMS) |
| `overpass-api.de`, `overpass.kumi.systems`, `maps.mail.ru` | TPM&E | KML "Land use" (railway, road, school… inside KML) |
| `fcm.googleapis.com`, `*.push.apple.com`, `updates.push.services.mozilla.com`, `*.notify.windows.com` | both | Web push notifications |
| `translation-plugin.bhashini.co.in`, `meity-auth.ulcacontrib.org`, `dhruva-api.bhashini.gov.in` | Chronicle | Hindi translation (Bhashini) |
| `graph.facebook.com` + social webhooks | Chronicle | Auto-share to social media (only if configured) |
| AI endpoint (`AI_BASE_URL`) | both | AI chat / summaries (only if configured) |

Browser side (users' internet, not server): map tiles from `server.arcgisonline.com` and `tile.openstreetmap.org`.

---

## 2. Build machine prerequisites (developer)

- JDK 21 LTS, Maven 3.9+
- Node.js **22 LTS** (or 20.19+ / 24), npm
- Git access to the repos

---

## 3. Files to change BEFORE building (developer)

### 3.1 TPM&E frontend – `campa-tpme-portal/frontend/src/environments/environment.prod.ts`
```ts
export const environment = {
  production: true,
  apiUrl: '',                                        // '' = /api is reverse-proxied by Nginx/Apache (recommended)
  chronicleUrl: 'https://chronicle.campa.gov.in',    // public Chronicle URL
};
```
- Keep `apiUrl: ''` with the reverse proxy in section 7.
- Only if there is **no** reverse proxy and the frontend is served by the same Tomcat: `apiUrl: '/campa-tpme'`.
- If the API is on another domain: `apiUrl: 'https://api.xyz.gov.in/campa-tpme'` **and** add the frontend URL to `CORS_ORIGINS` on the backend.

### 3.2 Chronicle frontend – `campa-chronicle-portal/frontend/src/index.html`
```html
<meta name="tpme-url" content="https://tpme.campa.gov.in" />
```
Chronicle always calls `/api/...` on its own domain, so the reverse proxy (section 7) is required. You can also deploy the WAR as `ROOT.war` instead.

### 3.3 Backend – nothing to edit in code
All settings go in the Tomcat context XML (section 5). **Never** commit passwords. `backend/config/*.yml` is only for local development and is not packaged into the WAR.

### 3.4 TPM&E demo switch (only if needed)
The "outside KML" block for Ground Worker / Team Lead is disabled for the demo. To re-enable it, search for `DEMO-OFF KML` and uncomment in:
- `backend/src/main/java/in/gov/campa/tpme/work/WorkInspectionSupport.java`
- `frontend/src/app/features/inspections/inspection-detail/inspection-detail.component.html` and `.ts`
- `frontend/src/app/features/inspections/inspections/inspections.component.ts`

---

## 4. Build commands (developer machine)

### 4.1 TPM&E
```powershell
# Backend WAR
cd campa-tpme-portal\backend
.\mvnw.cmd clean package -DskipTests          # Linux/Mac: ./mvnw clean package -DskipTests
# → backend\target\campa-tpme.war

# Frontend
cd ..\frontend
npm ci
npm run build:prod                            # = ng build --configuration production
# → frontend\dist\frontend\browser\   (zip the CONTENTS of this folder)
Compress-Archive -Path dist\frontend\browser\* -DestinationPath ..\tpme-frontend.zip -Force
```

### 4.2 Chronicle
```powershell
cd campa-chronicle-portal\backend
mvn clean package -DskipTests
# → backend\target\chronicle-api.war

cd ..\frontend
npm ci
npx ng build                                  # default configuration = production
Compress-Archive -Path dist\frontend\browser\* -DestinationPath ..\chronicle-frontend.zip -Force
```

### 4.3 Checksums (optional; send them with the files)
```powershell
Get-FileHash campa-tpme.war, chronicle-api.war, tpme-frontend.zip, chronicle-frontend.zip -Algorithm SHA256
```

---

## 5. Hand-over package for DevOps

```
CAMPA_DEPLOY_<date>/
├── tpme/
│   ├── campa-tpme.war
│   ├── campa-tpme.xml              (context file – template in 5.1, DevOps fills passwords)
│   └── tpme-frontend.zip
├── chronicle/
│   ├── chronicle-api.war
│   ├── chronicle-api.xml           (template in 5.2)
│   ├── chronicle-frontend.zip
│   ├── campa_chronicle_mysql.sql   (MySQL)  OR  campa_chronicle_sqlserver.sql (SQL Server)
│   └── uploads.zip                 (Chronicle backend/data/uploads – needed with the data import)
├── nginx-campa.conf  (or apache-campa.conf)   (section 7)
└── NIC_Deployment_Guide.md         (this file)
```

### Values DevOps must fill in / generate
| Key | How to generate / what to put |
|---|---|
| `DB_URL`, `DB_USERNAME`, `DB_USER`, `DB_PASSWORD` | DB server details (section 6) |
| `JWT_SECRET` (different for each app) | `openssl rand -base64 48` |
| `ADMIN_PASSWORD` | strong password for `national.admin` (change it after the first login too) |
| `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` | `npx web-push generate-vapid-keys` (once; keep it the same forever, or users must re-subscribe) |
| `PARIVESH_SECRET_KEY` | secret key issued by PARIVESH (production key) |
| `PUBLIC_BASE_URL`, `CORS_ORIGINS` | public HTTPS URL of that app |
| `UPLOAD_DIR` | absolute folder, writable by the Tomcat user |
| `AI_BASE_URL`, `AI_API_KEY`, `AI_MODEL` | optional – any OpenAI-compatible endpoint |

### 5.1 `campa-tpme.xml` → `<tomcat>/conf/Catalina/localhost/campa-tpme.xml`
> The file name must equal the WAR name (`campa-tpme.war` → `campa-tpme.xml`). `&` inside XML must be written `&amp;`.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<Context>
  <!-- ===== DATABASE: choose ONE block ===== -->

  <!-- (A) MySQL 8: no profile needed -->
  <Parameter name="DB_URL" value="jdbc:mysql://DB_HOST:3306/monitoring_evaluation?createDatabaseIfNotExist=true&amp;useSSL=false&amp;allowPublicKeyRetrieval=true&amp;serverTimezone=UTC" override="false"/>

  <!-- (B) SQL Server: replace block (A) with these settings
  <Parameter name="DB_URL" value="jdbc:sqlserver://DB_HOST:1433;databaseName=campa_tpme;encrypt=true;trustServerCertificate=true" override="false"/>
  <Parameter name="HIBERNATE_USE_NATIONALIZED_CHARACTER_DATA" value="true" override="false"/>
  <Parameter name="HIBERNATE_AUTO_QUOTE_KEYWORD" value="true" override="false"/>
  -->

  <Parameter name="DB_USERNAME" value="campa_tpme" override="false"/>
  <Parameter name="DB_USER"     value="campa_tpme" override="false"/>   <!-- keep both for compatibility -->
  <Parameter name="DB_PASSWORD" value="CHANGE_ME" override="false"/>
  <Parameter name="DB_DDL"      value="update" override="false"/>      <!-- keep "update": new versions add tables/columns automatically -->

  <!-- ===== APP ===== -->
  <Parameter name="PUBLIC_BASE_URL" value="https://tpme.campa.gov.in" override="false"/>
  <Parameter name="CORS_ORIGINS"    value="https://tpme.campa.gov.in" override="false"/>
  <Parameter name="UPLOAD_DIR"      value="/opt/campa/tpme/uploads" override="false"/>
  <Parameter name="JWT_SECRET"      value="CHANGE_ME_LONG_RANDOM_64_CHARS" override="false"/>
  <Parameter name="ADMIN_USERNAME"  value="national.admin" override="false"/>
  <Parameter name="ADMIN_PASSWORD"  value="CHANGE_ME" override="false"/>
  <Parameter name="DEMO_USERS"      value="false" override="false"/>     <!-- no demo accounts on production -->
  <Parameter name="SAMPLE_LOGFRAMES" value="false" override="false"/>

  <!-- PARIVESH -->
  <Parameter name="PARIVESH_SECRET_KEY"     value="CHANGE_ME" override="false"/>
  <Parameter name="PARIVESH_NATIONAL_USERS" value="anand.mohan@nic.in" override="false"/>   <!-- comma separated -->
  <Parameter name="PARIVESH_STATE_USERS"    value="" override="false"/>

  <!-- Nightly PARIVESH sync (01:30 IST; upserts – never duplicates) -->
  <Parameter name="CAMPA_SYNC_ENABLED"   value="true" override="false"/>
  <Parameter name="CAMPA_SYNC_CRON"      value="0 30 1 * * *" override="false"/>
  <Parameter name="CAMPA_SYNC_FIN_YEARS" value="ALL" override="false"/>
  <Parameter name="CAMPA_SYNC_STATES"    value="" override="false"/>

  <!-- Push notifications -->
  <Parameter name="VAPID_PUBLIC_KEY"  value="CHANGE_ME" override="false"/>
  <Parameter name="VAPID_PRIVATE_KEY" value="CHANGE_ME" override="false"/>
  <Parameter name="VAPID_SUBJECT"     value="mailto:campa-it@gov.in" override="false"/>

  <!-- AI (optional) -->
  <Parameter name="AI_BASE_URL" value="" override="false"/>
  <Parameter name="AI_API_KEY"  value="" override="false"/>
  <Parameter name="AI_MODEL"    value="gpt-4o-mini" override="false"/>

  <!-- OTP: true = OTP is shown on screen (no SMS gateway yet). Set false ONLY after an SMS/e-mail gateway is integrated. -->
  <Parameter name="app.monitoring.otp-echo" value="true" override="false"/>
</Context>
```

### 5.2 `chronicle-api.xml` → `<tomcat>/conf/Catalina/localhost/chronicle-api.xml`
```xml
<?xml version="1.0" encoding="UTF-8"?>
<Context>
  <!-- (A) MySQL 8 -->
  <Parameter name="DB_URL" value="jdbc:mysql://DB_HOST:3306/campa_chronicle?createDatabaseIfNotExist=true&amp;useSSL=false&amp;allowPublicKeyRetrieval=true&amp;serverTimezone=UTC" override="false"/>

  <!-- (B) SQL Server: replace block (A) with these settings
  <Parameter name="DB_URL" value="jdbc:sqlserver://DB_HOST:1433;databaseName=campa_chronicle;encrypt=true;trustServerCertificate=true" override="false"/>
  <Parameter name="HIBERNATE_USE_NATIONALIZED_CHARACTER_DATA" value="true" override="false"/>
  <Parameter name="HIBERNATE_AUTO_QUOTE_KEYWORD" value="true" override="false"/>
  -->

  <Parameter name="DB_USERNAME" value="campa_chronicle" override="false"/>
  <Parameter name="DB_USER"     value="campa_chronicle" override="false"/>
  <Parameter name="DB_PASSWORD" value="CHANGE_ME" override="false"/>
  <Parameter name="DB_DDL"      value="update" override="false"/>

  <Parameter name="PUBLIC_BASE_URL" value="https://chronicle.campa.gov.in" override="false"/>
  <Parameter name="CORS_ORIGINS"    value="https://chronicle.campa.gov.in" override="false"/>
  <Parameter name="UPLOAD_DIR"      value="/opt/campa/chronicle/uploads" override="false"/>
  <Parameter name="JWT_SECRET"      value="CHANGE_ME_DIFFERENT_FROM_TPME" override="false"/>
  <Parameter name="ADMIN_USERNAME"  value="national.admin" override="false"/>
  <Parameter name="ADMIN_PASSWORD"  value="CHANGE_ME" override="false"/>

  <Parameter name="PARIVESH_SECRET_KEY" value="CHANGE_ME" override="false"/>

  <Parameter name="VAPID_PUBLIC_KEY"  value="CHANGE_ME" override="false"/>
  <Parameter name="VAPID_PRIVATE_KEY" value="CHANGE_ME" override="false"/>

  <!-- Newsletter PDF: headless Chrome opens <PDF_RENDER_BASE_URL>/print/newsletter/... -->
  <Parameter name="PDF_BROWSER_PATH"    value="/usr/bin/chromium-browser" override="false"/>   <!-- Windows: C:\Program Files\Google\Chrome\Application\chrome.exe -->
  <Parameter name="PDF_RENDER_BASE_URL" value="https://chronicle.campa.gov.in" override="false"/>

  <!-- Hindi (Bhashini): register the domain with Bhashini, or give ULCA keys -->
  <Parameter name="BHASHINI_PLUGIN_ORIGIN" value="https://chronicle.campa.gov.in" override="false"/>
  <Parameter name="BHASHINI_USER_ID" value="" override="false"/>
  <Parameter name="BHASHINI_API_KEY" value="" override="false"/>

  <!-- Social auto-share (optional) -->
  <Parameter name="SOCIAL_TWITTER_WEBHOOK"  value="" override="false"/>
  <Parameter name="SOCIAL_FB_PAGE_ID"       value="" override="false"/>
  <Parameter name="SOCIAL_FB_TOKEN"         value="" override="false"/>
  <Parameter name="SOCIAL_LINKEDIN_WEBHOOK" value="" override="false"/>

  <Parameter name="AI_BASE_URL" value="" override="false"/>
  <Parameter name="AI_API_KEY"  value="" override="false"/>
</Context>
```

> Protect both XML files: `chmod 640` and owner `tomcat` – they contain passwords.

---

## 6. Database setup (DBA)

### 6A. MySQL 8
```sql
-- run as root (mysql -u root -p)
CREATE DATABASE monitoring_evaluation CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;   -- TPM&E
CREATE DATABASE campa_chronicle       CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;   -- Chronicle

CREATE USER 'campa_tpme'@'%'      IDENTIFIED BY 'CHANGE_ME';
CREATE USER 'campa_chronicle'@'%' IDENTIFIED BY 'CHANGE_ME';
GRANT ALL PRIVILEGES ON monitoring_evaluation.* TO 'campa_tpme'@'%';
GRANT ALL PRIVILEGES ON campa_chronicle.*       TO 'campa_chronicle'@'%';
FLUSH PRIVILEGES;
```
(Use the app server IP instead of `'%'` if the DBA prefers.)

Data:
```bash
# TPM&E – leave EMPTY. Tables + master data + admin user are created on first start;
#         CAMPA works / activities come from PARIVESH by the sync (section 9).
# Chronicle – import the ready data (homepage content, users, repository, newsletters):
mysql -u root -p < campa_chronicle_mysql.sql
```
> Import Chronicle **before** the first start of `chronicle-api`. The dump creates/uses the `campa_chronicle` database.

### 6B. Microsoft SQL Server
1. SQL Server Configuration Manager → Network Configuration → **TCP/IP = Enabled** (port 1433) → restart the SQL Server service.
2. SSMS → Server Properties → Security → **SQL Server and Windows Authentication mode**.
3. Run in SSMS / sqlcmd:
```sql
CREATE DATABASE campa_tpme;
CREATE DATABASE campa_chronicle;
GO
CREATE LOGIN campa_tpme      WITH PASSWORD = 'CHANGE_ME', CHECK_POLICY = ON;
CREATE LOGIN campa_chronicle WITH PASSWORD = 'CHANGE_ME', CHECK_POLICY = ON;
GO
USE campa_tpme;      CREATE USER campa_tpme      FOR LOGIN campa_tpme;      ALTER ROLE db_owner ADD MEMBER campa_tpme;
GO
USE campa_chronicle; CREATE USER campa_chronicle FOR LOGIN campa_chronicle; ALTER ROLE db_owner ADD MEMBER campa_chronicle;
GO
```
4. Data:
```bat
REM TPM&E – leave EMPTY (auto-created on first start).
REM Chronicle – schema + data (drops/recreates app tables: only on an EMPTY database):
sqlcmd -S DB_HOST -U campa_chronicle -P CHANGE_ME -d campa_chronicle -i campa_chronicle_sqlserver.sql
```
Text columns are `nvarchar`, so Hindi is stored correctly.

---

## 7. Web server (Nginx or Apache)

Frontend folders:
```bash
sudo mkdir -p /var/www/tpme /var/www/chronicle
sudo unzip -o tpme-frontend.zip      -d /var/www/tpme
sudo unzip -o chronicle-frontend.zip -d /var/www/chronicle
```

### 7A. Nginx – `/etc/nginx/conf.d/campa.conf`
```nginx
# ---------- TPM&E ----------
server {
    listen 443 ssl http2;
    server_name tpme.campa.gov.in;
    ssl_certificate     /etc/ssl/campa/fullchain.pem;
    ssl_certificate_key /etc/ssl/campa/privkey.pem;

    root /var/www/tpme;
    index index.html;
    client_max_body_size 260m;

    location /api/ {
        proxy_pass http://127.0.0.1:8080/campa-tpme/api/;
        proxy_set_header Host              $host;
        proxy_set_header X-Real-IP         $remote_addr;
        proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 300s;
        proxy_send_timeout 300s;
    }
    # PWA: never cache these, so new versions reach users
    location = /index.html       { add_header Cache-Control "no-cache"; }
    location = /ngsw.json        { add_header Cache-Control "no-cache"; }
    location = /ngsw-worker.js   { add_header Cache-Control "no-cache"; }
    location = /manifest.webmanifest { add_header Cache-Control "no-cache"; }
    # Angular routes (/dashboard, /kml/..., ...) → index.html
    location / { try_files $uri $uri/ /index.html; }
}

# ---------- Chronicle ----------
server {
    listen 443 ssl http2;
    server_name chronicle.campa.gov.in;
    ssl_certificate     /etc/ssl/campa/fullchain.pem;
    ssl_certificate_key /etc/ssl/campa/privkey.pem;

    root /var/www/chronicle;
    index index.html;
    client_max_body_size 260m;

    location /api/ {
        proxy_pass http://127.0.0.1:8080/chronicle-api/api/;
        proxy_set_header Host              $host;
        proxy_set_header X-Real-IP         $remote_addr;
        proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 300s;
        proxy_send_timeout 300s;
    }
    location = /index.html       { add_header Cache-Control "no-cache"; }
    location = /ngsw.json        { add_header Cache-Control "no-cache"; }
    location = /ngsw-worker.js   { add_header Cache-Control "no-cache"; }
    location / { try_files $uri $uri/ /index.html; }
}

# HTTP → HTTPS
server {
    listen 80;
    server_name tpme.campa.gov.in chronicle.campa.gov.in;
    return 301 https://$host$request_uri;
}
```
```bash
sudo nginx -t && sudo systemctl reload nginx
```

### 7B. Apache httpd 2.4 (instead of Nginx)
Enable modules: `mod_ssl mod_proxy mod_proxy_http mod_rewrite mod_headers`.
```apache
<VirtualHost *:443>
    ServerName tpme.campa.gov.in
    SSLEngine on
    SSLCertificateFile    /etc/ssl/campa/fullchain.pem
    SSLCertificateKeyFile /etc/ssl/campa/privkey.pem

    DocumentRoot /var/www/tpme
    ProxyPreserveHost On
    ProxyTimeout 300
    RequestHeader set X-Forwarded-Proto "https"
    ProxyPass        /api/ http://127.0.0.1:8080/campa-tpme/api/
    ProxyPassReverse /api/ http://127.0.0.1:8080/campa-tpme/api/

    <Directory /var/www/tpme>
        Require all granted
        FallbackResource /index.html
    </Directory>
    <FilesMatch "^(index\.html|ngsw\.json|ngsw-worker\.js|manifest\.webmanifest)$">
        Header set Cache-Control "no-cache"
    </FilesMatch>
</VirtualHost>

<VirtualHost *:443>
    ServerName chronicle.campa.gov.in
    SSLEngine on
    SSLCertificateFile    /etc/ssl/campa/fullchain.pem
    SSLCertificateKeyFile /etc/ssl/campa/privkey.pem

    DocumentRoot /var/www/chronicle
    ProxyPreserveHost On
    ProxyTimeout 300
    RequestHeader set X-Forwarded-Proto "https"
    ProxyPass        /api/ http://127.0.0.1:8080/chronicle-api/api/
    ProxyPassReverse /api/ http://127.0.0.1:8080/chronicle-api/api/

    <Directory /var/www/chronicle>
        Require all granted
        FallbackResource /index.html
    </Directory>
    <FilesMatch "^(index\.html|ngsw\.json|ngsw-worker\.js|manifest\.webmanifest)$">
        Header set Cache-Control "no-cache"
    </FilesMatch>
</VirtualHost>
```
```bash
sudo apachectl configtest && sudo systemctl reload httpd     # Ubuntu: apache2
```

> **Only one domain available?** Use sub-paths instead, e.g. `https://campa.gov.in/tpme/`. Then build with `npm run build:prod -- --base-href /tpme/` (Chronicle: `npx ng build --base-href /chronicle/`), set the proxy as `location /tpme/api/ → http://127.0.0.1:8080/campa-tpme/api/`, and in TPM&E set `apiUrl: '/tpme'`. Talk to the developer before choosing this option.

---

## 8. Tomcat setup + deployment (DevOps) – Linux

### 8.1 One-time
```bash
# Java 21 LTS + Tomcat 10.1
sudo dnf install -y java-21-openjdk          # Ubuntu: sudo apt install -y openjdk-21-jdk
cd /opt
sudo curl -LO https://dlcdn.apache.org/tomcat/tomcat-10/v10.1.62/bin/apache-tomcat-10.1.62.tar.gz
sudo tar xzf apache-tomcat-10.1.62.tar.gz && sudo ln -s /opt/apache-tomcat-10.1.62 /opt/tomcat
sudo useradd -r -s /sbin/nologin tomcat
sudo mkdir -p /opt/campa/tpme/uploads /opt/campa/chronicle/uploads /opt/tomcat/conf/Catalina/localhost
sudo chown -R tomcat:tomcat /opt/apache-tomcat-10.1.62 /opt/campa

# Chronicle PDF needs Chrome/Chromium
sudo dnf install -y chromium                 # Ubuntu: sudo apt install -y chromium-browser
```

`/opt/tomcat/bin/setenv.sh` (JVM options ONLY – no app settings here):
```bash
export JAVA_HOME=/path/to/your/java-21-jdk
export CATALINA_OPTS="-Xms1g -Xmx4g -Dfile.encoding=UTF-8 -Duser.timezone=Asia/Kolkata -Djava.awt.headless=true"
```

Bind Tomcat to localhost only (Nginx/Apache is the public face) – in `/opt/tomcat/conf/server.xml`:
```xml
<Connector port="8080" address="127.0.0.1" protocol="HTTP/1.1"
           connectionTimeout="20000" maxPostSize="-1" URIEncoding="UTF-8" />
```
Remove the sample apps: `sudo rm -rf /opt/tomcat/webapps/{docs,examples,host-manager,manager}`

systemd service `/etc/systemd/system/tomcat.service`:
```ini
[Unit]
Description=Apache Tomcat 10.1 (CAMPA)
After=network.target

[Service]
Type=forking
User=tomcat
Group=tomcat
ExecStart=/opt/tomcat/bin/startup.sh
ExecStop=/opt/tomcat/bin/shutdown.sh
Restart=on-failure

[Install]
WantedBy=multi-user.target
```
```bash
sudo systemctl daemon-reload && sudo systemctl enable tomcat
```

### 8.2 Deploy (first time and every release)
```bash
# 1. context files (first time, or when settings change)
sudo cp campa-tpme.xml chronicle-api.xml /opt/tomcat/conf/Catalina/localhost/
sudo chown tomcat:tomcat /opt/tomcat/conf/Catalina/localhost/*.xml && sudo chmod 640 /opt/tomcat/conf/Catalina/localhost/*.xml

# 2. Chronicle uploads (first time, together with the Chronicle data import)
sudo unzip -o uploads.zip -d /opt/campa/chronicle/uploads && sudo chown -R tomcat:tomcat /opt/campa

# 3. WARs
sudo systemctl stop tomcat
sudo rm -rf /opt/tomcat/webapps/campa-tpme /opt/tomcat/webapps/chronicle-api      # old exploded folders
sudo cp campa-tpme.war chronicle-api.war /opt/tomcat/webapps/
sudo chown tomcat:tomcat /opt/tomcat/webapps/*.war
sudo systemctl start tomcat

# 4. watch the start (each app takes ~30-60 s)
sudo tail -f /opt/tomcat/logs/catalina.out        # wait for "Started TpmeApplication" and "Started ChronicleApplication"

# 5. frontends
sudo rm -rf /var/www/tpme/* /var/www/chronicle/*
sudo unzip -o tpme-frontend.zip      -d /var/www/tpme
sudo unzip -o chronicle-frontend.zip -d /var/www/chronicle
```

### 8.3 Windows Server (if NIC gives Windows)
- Install Tomcat 10.1 with the Windows service installer. Set Java options in **Tomcat10w.exe → Java tab**: `-Dfile.encoding=UTF-8`, `-Duser.timezone=Asia/Kolkata`, Max memory `4096`.
- Context files go in `C:\Program Files\Apache Software Foundation\Tomcat 10.1\conf\Catalina\localhost\`. Use paths like `D:/campa/tpme/uploads` (forward slashes are fine).
- Deploy:
```powershell
Stop-Service Tomcat10
Remove-Item "$env:CATALINA_HOME\webapps\campa-tpme","$env:CATALINA_HOME\webapps\chronicle-api" -Recurse -Force -ErrorAction SilentlyContinue
Copy-Item campa-tpme.war, chronicle-api.war "$env:CATALINA_HOME\webapps\"
Start-Service Tomcat10
Get-Content "$env:CATALINA_HOME\logs\catalina.$(Get-Date -f yyyy-MM-dd).log" -Wait
```
- Frontend: IIS site + the **URL Rewrite** and **ARR** modules (rewrite `/api/*` → `http://127.0.0.1:8080/campa-tpme/api/{R:1}`, everything else that is not a file → `/index.html`). Or install Nginx for Windows with the section 7A config.

---

## 9. After the first start (one-time steps)

### 9.1 Health checks (on the server)
```bash
curl -s http://127.0.0.1:8080/campa-tpme/actuator/health        # {"status":"UP"}
curl -s http://127.0.0.1:8080/chronicle-api/actuator/health     # {"status":"UP"}
curl -s https://tpme.campa.gov.in/api/auth/me -o /dev/null -w "%{http_code}\n"       # 401 = proxy OK
curl -s https://chronicle.campa.gov.in/api/public/newsletters -o /dev/null -w "%{http_code}\n"   # 200 = proxy OK (not 404/502)
```

### 9.2 TPM&E – load PARIVESH data (National admin)
Log in at `https://tpme.campa.gov.in` as `national.admin` with `ADMIN_PASSWORD`, then **change the password** (Profile).

The nightly sync runs at 01:30 IST by itself. To load the data immediately (takes a while: every state × every FY from 2018-2019):
```bash
TOKEN=$(curl -s -H "Content-Type: application/json" \
  -d '{"username":"national.admin","password":"<ADMIN_PASSWORD>"}' \
  https://tpme.campa.gov.in/api/auth/login | sed -E 's/.*"token":"([^"]+)".*/\1/')

curl -s -X POST -H "Authorization: Bearer $TOKEN" https://tpme.campa.gov.in/api/campa-works/sync-all    # start full sync
curl -s        -H "Authorization: Bearer $TOKEN" https://tpme.campa.gov.in/api/campa-works/sync-all    # check status / last run
```
KML boundaries for the "KML Overlaps" menu – index a state (PARIVESH `state_id`), one state at a time:
```bash
curl -s -X POST -H "Authorization: Bearer $TOKEN" "https://tpme.campa.gov.in/api/kml/index?stateId=<STATE_ID>"
curl -s        -H "Authorization: Bearer $TOKEN" https://tpme.campa.gov.in/api/kml/stats
```
Then National creates Facilitators → Facilitators create Team Leads / Ground Workers, and National builds the Log Frames.

### 9.3 Chronicle
- Log in as `national.admin` (password = the imported data's password, or `ADMIN_PASSWORD` on an empty DB) → change the password.
- Check the homepage, open one newsletter → **PDF** (tests Chrome) → Hindi edition (tests Bhashini).

### 9.4 Smoke test checklist
- [ ] Both sites open over HTTPS; a refresh on a deep link (e.g. `/dashboard`) works (SPA fallback)
- [ ] TPM&E local login + PARIVESH login (captcha)
- [ ] Chronicle ↔ TPM&E cross links point to the production URLs
- [ ] File upload (photo in an inspection / image in Chronicle) and download
- [ ] Phone: "Add to Home Screen" works; push notification "Enable" works (needs HTTPS + VAPID keys)
- [ ] TPM&E → Monitoring → KML Overlaps → open a KML → Land use tab loads (needs Overpass outbound)
- [ ] Excel / PDF / Print exports

---

## 10. Update / rollback / backup

**Update (new release):** build again (section 4) → repeat 8.2 steps 3–5. Context XML files and uploads stay as they are. `DB_DDL=update` adds new tables/columns automatically; existing data is kept. After a frontend update, the PWA updates itself on the next visit (users may need one refresh).

**Rollback:** keep the previous WARs/zips (e.g. `/opt/campa/releases/<date>/`). Stop Tomcat → copy the old WAR back → start. Take a DB backup before every release.

**Backups (daily cron):**
```bash
# MySQL
mysqldump -u root -p --single-transaction --routines monitoring_evaluation | gzip > /backup/tpme_$(date +%F).sql.gz
mysqldump -u root -p --single-transaction --routines campa_chronicle       | gzip > /backup/chronicle_$(date +%F).sql.gz
# uploads
tar czf /backup/uploads_$(date +%F).tgz /opt/campa
```
SQL Server: `BACKUP DATABASE campa_tpme TO DISK='D:\backup\campa_tpme.bak' WITH INIT;` (same for `campa_chronicle`), or a SQL Agent maintenance plan.

**Logs:** `/opt/tomcat/logs/catalina.out` (Windows: `logs\catalina.<date>.log`, `logs\tomcat10-stdout.<date>.log`).

---

## 11. Troubleshooting

| Symptom | Cause / fix |
|---|---|
| WAR doesn't start, `ClassNotFoundException jakarta.servlet...` | Tomcat 9 in use → use **Tomcat 10.1** |
| Both apps show the same data / wrong DB | DB settings were put in `setenv.sh` / OS env → move them into the per-app context XML |
| Context XML is ignored | The file name must match the WAR (`campa-tpme.xml` ↔ `campa-tpme.war`) and sit in `conf/Catalina/localhost/`; check for an unescaped `&` (must be `&amp;`) |
| `Communications link failure` / `TCP/IP connection ... failed` | DB host/port/firewall; SQL Server TCP/IP not enabled |
| `Login failed for user` (SQL Server) | SQL authentication mode not enabled, or a wrong `DB_USER` (set both `DB_USER` and `DB_USERNAME`) |
| Browser 404 on `/api/...` | Reverse proxy path wrong – must end with `/campa-tpme/api/` (or `/chronicle-api/api/`) |
| Refresh on `/dashboard` gives 404 | SPA fallback missing (`try_files … /index.html` / `FallbackResource`) |
| CORS error in browser console | Add the exact frontend URL to `CORS_ORIGINS` |
| 413 Request Entity Too Large | `client_max_body_size 260m` (Nginx) / `LimitRequestBody 0` (Apache) |
| PARIVESH login fails | Wrong `PARIVESH_SECRET_KEY`, or no outbound access to `parivesh.nic.in` |
| `PKIX path building failed` | Outbound HTTPS goes through an SSL-inspecting proxy → import the proxy root CA into the JDK `cacerts` (`keytool -importcert -cacerts -alias proxyca -file proxy.crt`) |
| Land use tab: "OpenStreetMap service not reachable" | Overpass hosts blocked → allow them (section 1); the result is cached once loaded |
| Push notifications don't arrive | Site not on HTTPS, or VAPID keys empty/changed |
| Chronicle PDF fails | `PDF_BROWSER_PATH` wrong / Chromium not installed, or the server cannot open `PDF_RENDER_BASE_URL` → use an address the server itself can reach |
| Hindi translation not working | Register the domain with Bhashini (plugin) or set the ULCA keys |
| OutOfMemoryError | Increase `-Xmx` in `setenv.sh` |

---

## 12. Default ports & names (reference)

| Item | TPM&E | Chronicle |
|---|---|---|
| WAR / context path | `campa-tpme` | `chronicle-api` |
| Standalone run (`java -jar x.war`) port | 8080 (`SERVER_PORT`) | 8081 (`PORT`) |
| MySQL DB | `monitoring_evaluation` | `campa_chronicle` |
| SQL Server DB (`DB_URL` override) | `campa_tpme` | `campa_chronicle` |
| Bootstrap admin | `national.admin` / `ADMIN_PASSWORD` | `national.admin` / `ADMIN_PASSWORD` |
| Health URL | `/campa-tpme/actuator/health` | `/chronicle-api/actuator/health` |
