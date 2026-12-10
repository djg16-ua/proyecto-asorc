registrarResumen(9, {
    intro: "Tema 208 del examen 202: servir web con Apache 2.4 (configuración, virtual hosts, control de acceso, autenticación, módulos de scripting y límites de procesos), añadir HTTPS con OpenSSL y mod_ssl, montar un proxy caché con Squid y usar Nginx como servidor web y proxy inverso. Suma 11 puntos de peso (4+3+2+2), así que espera unas 8-9 preguntas de las 60 del examen 202, con Apache como protagonista.",
    secciones: [
        {
            titulo: "HTTP en lo justo: peticiones, métodos y códigos de estado",
            objetivo: "208.1",
            bloques: [
                "HTTP es un protocolo petición-respuesta. La petición lleva método, ruta y versión, cabeceras y cuerpo opcional; la respuesta lleva versión, código de estado, cabeceras y cuerpo. La cabecera `Host` es obligatoria en HTTP/1.1 y es lo que permite el virtual hosting por nombre. Puertos: 80 (HTTP) y 443 (HTTPS).",
                { codigo: "GET /index.html HTTP/1.1\nHost: www.ejemplo.test\nConnection: close\n\nHTTP/1.1 200 OK\nContent-Type: text/html\nContent-Length: 45" },
                { lista: [
                    "`GET` obtiene un recurso; `HEAD` igual pero solo cabeceras (lo que hace `curl -I`).",
                    "`POST` envía datos para procesar; `PUT` crea o sustituye; `DELETE` elimina.",
                    "`OPTIONS` informa de capacidades; `TRACE` devuelve la petición (eco de depuración, se desactiva con `TraceEnable Off`); `CONNECT` abre túneles a través de proxies.",
                    "HTTP no guarda estado: cookies y sesiones lo simulan. `Keep-Alive` reutiliza la conexión TCP."
                ] },
                { tabla: { cabecera: ["Familia", "Significado", "Ejemplos"], filas: [
                    ["1xx", "Información", "100 Continue"],
                    ["2xx", "Éxito", "200 OK, 201 Created, 204 No Content"],
                    ["3xx", "Redirección", "301 permanente, 302 temporal, 304 Not Modified"],
                    ["4xx", "Error del cliente", "400, 401 Unauthorized, 403 Forbidden, 404 Not Found"],
                    ["5xx", "Error del servidor o intermediario", "500, 502 Bad Gateway, 503, 504 Gateway Timeout"]
                ] } },
                { clave: "Distingue 401 (falta autenticarse), 403 (prohibido aunque estés autenticado o por regla Require/permisos) y 404 (no existe). 502/504 apuntan a un problema entre proxy y backend." }
            ]
        },
        {
            titulo: "Apache 2.4: instalación, nombres y ficheros",
            objetivo: "208.1",
            bloques: [
                "Apache HTTP Server es modular: TLS, proxy, autenticación y lenguajes se añaden con módulos. El nombre del paquete, del binario y del servicio cambia según la familia de distribución, y el examen lo pregunta.",
                { tabla: { cabecera: ["Aspecto", "Debian/Ubuntu", "RHEL/CentOS"], filas: [
                    ["Paquete / servicio", "apache2", "httpd"],
                    ["Fichero principal", "/etc/apache2/apache2.conf", "/etc/httpd/conf/httpd.conf"],
                    ["Ficheros extra", "sites-available/, sites-enabled/, mods-available/, mods-enabled/, conf-available/", "/etc/httpd/conf.d/*.conf, conf.modules.d/"],
                    ["Logs", "/var/log/apache2/", "/var/log/httpd/"],
                    ["Herramienta de control", "apache2ctl (y apachectl)", "apachectl"],
                    ["Usuario del proceso", "www-data", "apache"]
                ] } },
                { codigo: "sudo apt install apache2          # Debian; en RHEL: dnf install httpd\nsystemctl status apache2\nss -ltnp | grep :80               # ¿escucha?\ncurl -I http://localhost/         # petición HEAD local\napachectl -v                      # versión\napachectl -t                      # comprobar sintaxis (= configtest)\napachectl -S                      # listar VirtualHosts activos\napachectl -M                      # módulos cargados\napachectl graceful                # recarga sin cortar conexiones\na2ensite web.conf ; a2dissite web.conf   # Debian: activar/desactivar sitio\na2enmod ssl ; a2dismod status            # Debian: activar/desactivar módulo\nsystemctl reload apache2" },
                "Directivas básicas: `Listen` (IP/puerto de escucha), `ServerName` y `ServerAlias`, `DocumentRoot` (directorio servido), `DirectoryIndex` (fichero por defecto, p. ej. index.html), `ServerRoot`, `User`/`Group`, `ErrorLog`, `CustomLog`, `LogLevel`, `Include`/`IncludeOptional` para trocear la configuración. Para módulos: `LoadModule nombre_module ruta/mod_x.so`.",
                { aviso: "`a2ensite`, `a2enmod` y compañía solo existen en Debian/Ubuntu (crean enlaces en *-enabled). En RHEL se edita conf.d o conf.modules.d directamente." }
            ]
        },
        {
            titulo: "Rendimiento: MPM y límites de procesos y clientes",
            objetivo: "208.1",
            bloques: [
                "Apache atiende peticiones según el MPM (Multi-Processing Module) cargado: `prefork` (un proceso por conexión, sin hilos; necesario para mod_php clásico), `worker` (procesos con varios hilos) o `event` (como worker pero optimiza keep-alive; el predeterminado hoy). Solo puede haber un MPM activo.",
                { tabla: { cabecera: ["Directiva", "Qué controla", "Nombre antiguo (2.2)"], filas: [
                    ["StartServers", "Procesos hijo que se crean al arrancar", "igual"],
                    ["MinSpareServers / MaxSpareServers", "Procesos ociosos mínimos/máximos (prefork)", "igual"],
                    ["MinSpareThreads / MaxSpareThreads", "Hilos ociosos (worker/event)", "igual"],
                    ["MaxRequestWorkers", "Máximo de peticiones simultáneas (clientes)", "MaxClients"],
                    ["ServerLimit", "Tope superior para MaxRequestWorkers", "igual"],
                    ["MaxConnectionsPerChild", "Conexiones que sirve un hijo antes de reciclarse (0 = sin límite)", "MaxRequestsPerChild"],
                    ["KeepAlive / MaxKeepAliveRequests / KeepAliveTimeout", "Reutilización de conexiones", "igual"],
                    ["Timeout", "Segundos de espera de E/S", "igual"]
                ] } },
                { codigo: "<IfModule mpm_prefork_module>\n    StartServers            5\n    MinSpareServers         5\n    MaxSpareServers        10\n    MaxRequestWorkers     150   # antes MaxClients\n    MaxConnectionsPerChild  0   # antes MaxRequestsPerChild\n</IfModule>" },
                "Para monitorizar carga: `mod_status` publica `/server-status` (con `ExtendedStatus On` da más detalle), además de `top`, `ps`, `ss` y los logs.",
                { clave: "Te preguntarán qué directiva limita el número máximo de clientes simultáneos: `MaxRequestWorkers` (en 2.4) o `MaxClients` (nombre 2.2, aún aceptado). Y cuál recicla procesos: `MaxConnectionsPerChild`/`MaxRequestsPerChild`." }
            ]
        },
        {
            titulo: "Virtual hosts por nombre y por IP",
            objetivo: "208.1",
            bloques: [
                "Un VirtualHost permite servir varios sitios desde un servidor. Por nombre: varios dominios comparten IP y Apache elige el bloque según la cabecera `Host` (y en HTTPS según SNI). Por IP: cada sitio tiene su propia IP (o puerto) y el bloque se elige por la dirección de destino.",
                { codigo: "# Por nombre: misma IP, distinto ServerName\n<VirtualHost *:80>\n    ServerName www.ejemplo.test\n    ServerAlias ejemplo.test\n    DocumentRoot /var/www/ejemplo\n    ErrorLog ${APACHE_LOG_DIR}/ejemplo-error.log\n    CustomLog ${APACHE_LOG_DIR}/ejemplo-access.log combined\n</VirtualHost>\n\n# Por IP: un bloque por dirección dedicada\n<VirtualHost 192.0.2.20:80>\n    ServerName web2.test\n    DocumentRoot /var/www/web2\n</VirtualHost>" },
                { lista: [
                    "Si ningún ServerName coincide, responde el primer VirtualHost definido para esa IP:puerto (el sitio por defecto).",
                    "`Listen` abre el puerto; `VirtualHost` decide qué configuración se aplica. Un `<VirtualHost *:8080>` sin `Listen 8080` nunca recibirá tráfico.",
                    "`apachectl -S` muestra qué vhost atiende cada nombre y cuál es el predeterminado.",
                    "DNS (o /etc/hosts) debe apuntar el nombre al servidor y el contenido debe ser legible por el usuario de Apache."
                ] },
                { aviso: "`NameVirtualHost` era obligatorio en Apache 2.2 para vhosts por nombre; en 2.4 está obsoleto y no hace nada (solo genera un aviso)." },
                { clave: "Listen no crea sitios; VirtualHost no abre puertos. Vhost por nombre = cabecera Host; vhost por IP = dirección de destino." }
            ]
        },
        {
            titulo: "Control de acceso: Directory, Require y .htaccess",
            objetivo: "208.1",
            bloques: [
                "Contenedores: `<Directory>` (ruta real en disco), `<Location>` (ruta URL), `<Files>` (nombre de fichero) y sus variantes con expresiones regulares (`<DirectoryMatch>`, `<FilesMatch>`...). Dentro se ponen `Options`, `AllowOverride` y reglas de acceso.",
                { codigo: "<Directory /var/www/ejemplo/privado>\n    Options -Indexes +FollowSymLinks   # sin listado de directorio\n    AllowOverride None                 # ignora .htaccess aquí\n    Require ip 192.0.2.0/24            # solo esa red\n</Directory>\n\n<Files \".ht*\">\n    Require all denied                 # nunca servir .htaccess/.htpasswd\n</Files>" },
                { tabla: { cabecera: ["Apache 2.2 (mod_access_compat)", "Apache 2.4 (mod_authz_host / mod_authz_core)"], filas: [
                    ["Order deny,allow + Deny from all", "Require all denied"],
                    ["Order allow,deny + Allow from all", "Require all granted"],
                    ["Allow from 192.0.2.0/24", "Require ip 192.0.2.0/24"],
                    ["Allow from .ejemplo.test", "Require host ejemplo.test"],
                    ["(no existe)", "Require valid-user / Require user ana / Require group admins"],
                    ["Satisfy any|all", "<RequireAny> / <RequireAll> / <RequireNone>"]
                ] } },
                "`.htaccess` permite que cada directorio traiga su propia configuración. Solo funciona si el `<Directory>` correspondiente lo permite con `AllowOverride` (`None`, `All` o categorías: `AuthConfig`, `Limit`, `Options`, `FileInfo`, `Indexes`). El nombre se cambia con `AccessFileName`. Tiene coste: Apache busca .htaccess en cada directorio de la ruta en cada petición.",
                { aviso: "Order/Allow/Deny es sintaxis 2.2; en 2.4 solo funciona si se carga `mod_access_compat`. Mezclar ambos estilos en el mismo bloque da resultados inesperados." },
                { clave: "Módulos del objetivo: `mod_auth_basic` (autenticación Basic), `mod_authz_host` (Require ip/host), `mod_access_compat` (Order/Allow/Deny heredado)." }
            ]
        },
        {
            titulo: "Autenticación de clientes: htpasswd, AuthUserFile y AuthGroupFile",
            objetivo: "208.1",
            bloques: [
                "Basic auth pide usuario y contraseña al navegador. Participan `mod_auth_basic` (el mecanismo), `mod_authn_file` (comprobar contra fichero) y `mod_authz_user`/`mod_authz_groupfile` (decidir quién entra). Las credenciales viajan en base64, sin cifrar: úsala siempre con HTTPS.",
                { codigo: "sudo htpasswd -c /etc/apache2/.htpasswd alumno   # -c CREA (y sobrescribe) el fichero\nsudo htpasswd /etc/apache2/.htpasswd otra        # añadir usuario: SIN -c\nsudo htpasswd -D /etc/apache2/.htpasswd otra     # borrar usuario\nhtpasswd -B ...                                  # usar bcrypt" },
                { codigo: "# /etc/apache2/grupos-web  (formato: grupo: usuario1 usuario2)\nadmins: alumno otra\n\n<Directory /var/www/ejemplo/privado>\n    AuthType Basic\n    AuthName \"Zona restringida\"           # texto del reino (realm)\n    AuthUserFile /etc/apache2/.htpasswd\n    AuthGroupFile /etc/apache2/grupos-web\n    Require group admins                   # o Require valid-user\n</Directory>" },
                "`AuthType Digest` (mod_auth_digest, fichero creado con `htdigest`) evita enviar la contraseña en claro, pero hoy se prefiere Basic sobre TLS. Las mismas directivas pueden ir en un `.htaccess` si `AllowOverride AuthConfig`.",
                { clave: "`htpasswd -c` sobre un fichero existente borra todos los usuarios anteriores. `AuthUserFile` = usuarios y contraseñas; `AuthGroupFile` = grupos. El fichero de contraseñas debe quedar fuera de DocumentRoot." }
            ]
        },
        {
            titulo: "Logs de Apache",
            objetivo: "208.1",
            bloques: [
                "Hay dos registros: el de acceso (`CustomLog`, cada petición) y el de errores (`ErrorLog`, fallos, permisos, arranque). `LogLevel` fija el detalle del de errores (emerg ... warn ... debug, trace1-8). `LogFormat` define formatos con nombre, como `common` y `combined`.",
                { codigo: "LogFormat \"%h %l %u %t \\\"%r\\\" %>s %b \\\"%{Referer}i\\\" \\\"%{User-Agent}i\\\"\" combined\nCustomLog ${APACHE_LOG_DIR}/access.log combined\nErrorLog ${APACHE_LOG_DIR}/error.log\nLogLevel warn\n\n# Línea típica del access.log (formato combined):\n# 192.0.2.5 - ana [10/Dec/2026:10:00:00 +0100] \"GET /privado/ HTTP/1.1\" 200 512 \"-\" \"curl/8.5\"" },
                { lista: [
                    "`%h` IP cliente, `%u` usuario autenticado, `%t` fecha, `%r` primera línea de la petición, `%>s` código de estado final, `%b` bytes enviados.",
                    "Formato `common` = sin Referer ni User-Agent; `combined` = con ellos.",
                    "Rutas: /var/log/apache2/access.log y error.log (Debian); /var/log/httpd/access_log y error_log (RHEL).",
                    "Rotación con logrotate o con `rotatelogs` en un pipe: `CustomLog \"|/usr/bin/rotatelogs ...\"`."
                ] },
                { codigo: "sudo tail -f /var/log/apache2/error.log\njournalctl -u apache2 -b\ncurl -v http://localhost/prueba" },
                { clave: "Diagnóstico por código: 403 = reglas Require o permisos de fichero; 404 = DocumentRoot o ruta; 500 = error.log, módulos y aplicación." }
            ]
        },
        {
            titulo: "Contenido dinámico: CGI, PHP y mod_perl",
            objetivo: "208.1",
            bloques: [
                "CGI ejecuta un programa externo por petición; Apache le pasa datos en variables de entorno (`REQUEST_METHOD`, `QUERY_STRING`, `CONTENT_TYPE`...) y el programa devuelve cabeceras y cuerpo. Se habilita con `ScriptAlias` o con `Options +ExecCGI` más `AddHandler cgi-script .cgi`.",
                { tabla: { cabecera: ["Método", "Cómo funciona", "Configuración típica"], filas: [
                    ["CGI (mod_cgi/mod_cgid)", "Un proceso nuevo por petición", "ScriptAlias /cgi-bin/ /usr/lib/cgi-bin/"],
                    ["mod_php", "Intérprete PHP dentro de cada proceso Apache (requiere MPM prefork)", "LoadModule php_module ...; AddHandler/SetHandler application/x-httpd-php; php.ini"],
                    ["PHP-FPM", "Pool de procesos PHP separado vía FastCGI (lo actual)", "mod_proxy_fcgi + SetHandler \"proxy:unix:/run/php/php-fpm.sock|fcgi://localhost\""],
                    ["mod_perl", "Intérprete Perl persistente embebido en Apache", "LoadModule perl_module ...; SetHandler perl-script; PerlResponseHandler Mod::X"]
                ] } },
                { codigo: "# mod_perl: ejecutar scripts Perl con el intérprete residente\nLoadModule perl_module modules/mod_perl.so\nAlias /perl /var/www/perl\n<Directory /var/www/perl>\n    SetHandler perl-script\n    PerlResponseHandler ModPerl::Registry\n    Options +ExecCGI\n</Directory>\n\n# mod_php (Debian): a2enmod php8.2 ; configuración en /etc/php/8.2/apache2/php.ini\nDirectoryIndex index.php index.html" },
                { aviso: "No actives ExecCGI ni handlers PHP en directorios donde los usuarios suben ficheros: sería ejecución de código arbitrario." },
                { clave: "CGI = programa externo por petición; mod_perl = Perl embebido; PHP = mod_php embebido o PHP-FPM por FastCGI." }
            ]
        },
        {
            titulo: "Redirecciones y reescritura",
            objetivo: "208.1",
            bloques: [
                "El objetivo pide usar redirecciones para personalizar el acceso a ficheros. `Redirect` (mod_alias) responde al cliente con un 3xx y la nueva URL; `Alias` sirve otra ruta del disco sin que el cliente lo note; `RewriteRule` (mod_rewrite) permite reglas con expresiones regulares y condiciones.",
                { codigo: "Redirect permanent /viejo https://www.ejemplo.test/nuevo   # 301\nRedirect temp /promo /ofertas.html                          # 302\nRedirectMatch 301 ^/docs/(.*)\\.htm$ /docs/$1.html\nAlias /manual /usr/share/doc/manual                         # sin redirección\n\nRewriteEngine On\nRewriteCond %{HTTPS} off\nRewriteRule ^/?(.*)$ https://%{HTTP_HOST}/$1 [R=301,L]\n\nErrorDocument 404 /errores/404.html" },
                { aviso: "Redirect dice al navegador que vaya a otra URL; ProxyPass (mod_proxy) hace que el servidor pida la URL al backend y devuelva la respuesta. Son cosas distintas." }
            ]
        },
        {
            titulo: "Certificados con OpenSSL: clave, CSR, autofirmado y CA",
            objetivo: "208.2",
            bloques: [
                "HTTPS es HTTP sobre TLS: cifrado e integridad en tránsito y autenticación del servidor. Un certificado X.509 une un nombre (CN y SAN) con una clave pública y lo firma una CA. La clave privada se queda en el servidor (permisos 600, fuera de la web).",
                { codigo: "# 1) Clave privada + CSR para una CA comercial\nopenssl genrsa -out servidor.key 3072\nopenssl req -new -key servidor.key -out servidor.csr        # pide CN, O, C...\n#    (o todo junto: openssl req -new -newkey rsa:3072 -nodes -keyout servidor.key -out servidor.csr)\n\n# 2) Certificado autofirmado (pruebas)\nopenssl req -x509 -nodes -days 365 -newkey rsa:3072 \\\n    -keyout servidor.key -out servidor.crt\n\n# 3) Inspeccionar y probar\nopenssl req  -in servidor.csr -noout -text\nopenssl x509 -in servidor.crt -noout -text -dates\nopenssl s_client -connect www.ejemplo.test:443 -servername www.ejemplo.test\n\n# CA propia con el script CA.pl (Debian: /usr/lib/ssl/misc/CA.pl)\nCA.pl -newca      # crea la CA (demoCA/)\nCA.pl -newreq     # nueva clave + petición\nCA.pl -signreq    # la CA firma la petición" },
                { tabla: { cabecera: ["Pieza", "Qué es", "¿Se comparte?"], filas: [
                    ["Clave privada (.key)", "Secreto del servidor; firma/descifra en TLS", "Nunca"],
                    ["CSR (.csr)", "Petición de firma: clave pública + datos de identidad", "Se envía a la CA"],
                    ["Certificado (.crt/.pem)", "Clave pública firmada por la CA", "Público, lo envía el servidor"],
                    ["Certificado intermedio / cadena", "Enlaza tu certificado con la CA raíz", "Público, el servidor debe enviarlo"],
                    ["Certificado raíz de CA", "Ancla de confianza instalada en clientes", "Público"]
                ] } },
                "Rutas habituales: /etc/ssl/certs y /etc/ssl/private (Debian), /etc/pki/tls/certs y /etc/pki/tls/private (RHEL). `-nodes` deja la clave sin frase de paso (si no, Apache la pedirá al arrancar).",
                { clave: "Certificado ≠ clave privada; CSR ≠ certificado firmado. Un autofirmado sirve para laboratorio pero el navegador lo marcará como no confiable." }
            ]
        },
        {
            titulo: "Apache con HTTPS: mod_ssl, SNI y endurecimiento",
            objetivo: "208.2",
            bloques: [
                { codigo: "# Debian: a2enmod ssl ; a2ensite default-ssl   (RHEL: dnf install mod_ssl -> conf.d/ssl.conf)\nListen 443\n<VirtualHost *:443>\n    ServerName www.ejemplo.test\n    DocumentRoot /var/www/ejemplo\n    SSLEngine on\n    SSLCertificateFile    /etc/ssl/certs/ejemplo.crt\n    SSLCertificateKeyFile /etc/ssl/private/ejemplo.key\n    SSLCACertificateFile  /etc/ssl/certs/ca-intermedia.pem   # cadena / CA de clientes\n    # SSLCACertificatePath /etc/ssl/certs/                   # directorio de CAs (hash)\n</VirtualHost>\n\n<VirtualHost *:80>\n    ServerName www.ejemplo.test\n    Redirect permanent / https://www.ejemplo.test/\n</VirtualHost>" },
                { tabla: { cabecera: ["Directiva", "Para qué"], filas: [
                    ["SSLEngine on", "Activa TLS en ese VirtualHost"],
                    ["SSLCertificateFile", "Certificado del servidor (puede incluir la cadena en 2.4.8+)"],
                    ["SSLCertificateKeyFile", "Clave privada"],
                    ["SSLCertificateChainFile", "Intermedios (obsoleta desde 2.4.8, se concatenan en SSLCertificateFile)"],
                    ["SSLCACertificateFile / SSLCACertificatePath", "CAs en un fichero / en un directorio; se usan para verificar clientes y completar cadenas"],
                    ["SSLProtocol", "Versiones permitidas, p. ej. all -SSLv3 -TLSv1 -TLSv1.1"],
                    ["SSLCipherSuite / SSLHonorCipherOrder", "Cifrados permitidos y si manda el orden del servidor"],
                    ["ServerTokens Prod", "Cabecera Server sin versión ni módulos"],
                    ["ServerSignature Off", "Sin firma de versión en páginas de error"],
                    ["TraceEnable Off", "Rechaza el método TRACE"]
                ] } },
                { codigo: "SSLProtocol all -SSLv3 -TLSv1 -TLSv1.1\nSSLCipherSuite HIGH:!aNULL:!MD5:!RC4:!3DES\nSSLHonorCipherOrder on\nServerTokens Prod\nServerSignature Off\nTraceEnable Off" },
                "SNI (Server Name Indication): el cliente envía el nombre del sitio en el saludo TLS, antes de que exista la cabecera Host, y así Apache puede elegir el certificado correcto entre varios vhosts HTTPS que comparten IP y puerto 443. Sin SNI (clientes muy antiguos) solo se puede presentar un certificado por IP:puerto, que era el gran problema histórico del virtual hosting con SSL; las alternativas eran una IP por sitio o un certificado con varios SAN/comodín.",
                { aviso: "SSLv2/SSLv3 (POODLE), TLS 1.0/1.1 y cifrados RC4, DES/3DES, MD5, NULL o EXPORT se consideran inseguros y deben desactivarse." },
                { clave: "SNI resuelve varios certificados en una misma IP. Si el certificado no coincide con el nombre (CN/SAN), está caducado, falta el intermedio o la hora del sistema está mal, el cliente da error de certificado." }
            ]
        },
        {
            titulo: "Proxy directo vs proxy inverso",
            objetivo: "208.3",
            bloques: [
                "Un proxy directo (forward) atiende a clientes internos que salen a Internet: aplica políticas, autentica y cachea. Un proxy inverso (reverse) está delante de servidores internos y recibe a clientes externos: publica backends, termina TLS, balancea y cachea.",
                { tabla: { cabecera: ["", "Proxy directo", "Proxy inverso"], filas: [
                    ["A quién sirve", "Clientes de la red interna", "Servidores de backend"],
                    ["Quién lo configura", "El cliente (navegador, http_proxy) o modo transparente", "Nadie en el cliente: es el sitio público"],
                    ["Herramienta en LPIC-2", "Squid", "Nginx (también Apache mod_proxy)"],
                    ["Puerto típico", "3128", "80/443"]
                ] } },
                { clave: "Squid se estudia como proxy caché directo; Nginx como servidor web y proxy inverso. El proxy inverso no sustituye al servidor de aplicación: se pone delante." }
            ]
        },
        {
            titulo: "Squid: squid.conf, caché y recursos",
            objetivo: "208.3",
            bloques: [
                "Configuración en /etc/squid/squid.conf (en Squid 3 de Debian antiguo: /etc/squid3/squid.conf). Logs en /var/log/squid/ (access.log de peticiones, cache.log de diagnóstico). Caché en disco en /var/spool/squid.",
                { codigo: "http_port 3128                                # puerto de escucha\ncache_mem 256 MB                              # RAM para objetos en caché\nmaximum_object_size 64 MB\ncache_dir ufs /var/spool/squid 1000 16 256    # tipo ruta MB dir1 dir2\nvisible_hostname proxy.ejemplo.test\ncache_mgr admin@ejemplo.test" },
                "`cache_dir ufs /var/spool/squid 1000 16 256` = almacenamiento tipo ufs (también aufs, diskd, rock), 1000 MB, 16 directorios de primer nivel y 256 subdirectorios en cada uno.",
                { codigo: "sudo squid -k parse          # validar squid.conf\nsudo squid -z               # crear la estructura de cache_dir (primera vez)\nsudo squid -k reconfigure    # recargar configuración\nsudo squid -k rotate         # rotar logs\ntail -f /var/log/squid/access.log\ncurl -x http://127.0.0.1:3128 -I http://ejemplo.test   # probar a través del proxy" },
                { aviso: "Los clientes deben apuntar al proxy (navegador, variable http_proxy, WPAD/PAC) salvo que se use modo transparente (`http_port 3128 intercept` + redirección en el cortafuegos)." }
            ]
        },
        {
            titulo: "Squid: ACL, http_access y autenticación",
            objetivo: "208.3",
            bloques: [
                "`acl` define condiciones con nombre; `http_access allow|deny` decide usando esas ACL. Las reglas http_access se evalúan en orden y gana la primera que coincide; varias ACL en la misma línea se combinan con Y (AND), varias líneas con O. Si ninguna coincide, se aplica lo contrario de la última regla, por eso se termina siempre con `http_access deny all`.",
                { codigo: "acl red_interna src 192.0.2.0/24\nacl prohibidos dstdomain .bloqueado.test .otro.test\nacl horario time MTWHF 08:00-18:00\nacl SSL_ports port 443\nacl CONNECT method CONNECT\n\nhttp_access deny CONNECT !SSL_ports\nhttp_access deny prohibidos\nhttp_access allow red_interna horario     # red interna Y en horario\nhttp_access deny all" },
                { tabla: { cabecera: ["Tipo de acl", "Coincide con"], filas: [
                    ["src / dst", "IP o red de origen / destino"],
                    ["dstdomain / srcdomain", "Dominio de destino / origen (.dom incluye subdominios)"],
                    ["url_regex / urlpath_regex", "Expresión regular sobre la URL / solo la ruta"],
                    ["port / method / proto", "Puerto destino / método HTTP / protocolo"],
                    ["time", "Días (SMTWHFA) y franja horaria"],
                    ["proxy_auth", "Usuario autenticado (REQUIRED = cualquiera válido)"]
                ] } },
                "Autenticación: `auth_param` indica qué helper externo valida las credenciales (fichero htpasswd con basic_ncsa_auth, PAM, LDAP...), y luego una acl `proxy_auth` la exige.",
                { codigo: "auth_param basic program /usr/lib/squid/basic_ncsa_auth /etc/squid/passwd\nauth_param basic children 5\nauth_param basic realm Proxy de la empresa\nauth_param basic credentialsttl 2 hours\nacl autenticados proxy_auth REQUIRED\nhttp_access allow red_interna autenticados\nhttp_access deny all\n\n# usuarios: htpasswd -c /etc/squid/passwd ana" },
                { aviso: "En versiones antiguas el helper se llamaba `ncsa_auth` / `pam_auth`; en Squid 3.2+ `basic_ncsa_auth` / `basic_pam_auth`." },
                { clave: "acl define, http_access decide, el orden importa y se cierra con deny all. Un proxy abierto a Internet es un problema grave de seguridad." }
            ]
        },
        {
            titulo: "Nginx: servidor web básico",
            objetivo: "208.4",
            bloques: [
                "Nginx usa un proceso maestro y varios workers orientados a eventos, con poco consumo por conexión. Su configuración está en /etc/nginx/nginx.conf, con includes de /etc/nginx/conf.d/*.conf y, en Debian, /etc/nginx/sites-available/ + sites-enabled/ (enlaces a mano, no hay a2ensite). Contextos: main, `events`, `http`, `server`, `location`. Cada directiva termina en punto y coma.",
                { codigo: "server {\n    listen 80 default_server;\n    server_name www.ejemplo.test ejemplo.test;\n    root /var/www/ejemplo;\n    index index.html;\n    access_log /var/log/nginx/ejemplo.access.log;\n\n    location / {\n        try_files $uri $uri/ =404;\n    }\n    location /privado/ {\n        allow 192.0.2.0/24;\n        deny all;\n        auth_basic \"Zona restringida\";\n        auth_basic_user_file /etc/nginx/.htpasswd;\n    }\n}" },
                { codigo: "nginx -t                 # validar configuración\nnginx -T                 # validar y volcar la configuración efectiva\nnginx -s reload          # recargar (también: systemctl reload nginx)\nnginx -s stop | quit     # parada rápida | ordenada\nnginx -V                 # versión y módulos compilados" },
                { tabla: { cabecera: ["Apache", "Nginx"], filas: [
                    ["<VirtualHost>", "server { }"],
                    ["Listen / ServerName", "listen / server_name"],
                    ["DocumentRoot", "root"],
                    ["DirectoryIndex", "index"],
                    ["<Location>", "location"],
                    ["ProxyPass", "proxy_pass"],
                    [".htaccess", "No existe: todo en la configuración central"]
                ] } },
                { aviso: "Nginx no ejecuta PHP por sí mismo: lo pasa a PHP-FPM con `fastcgi_pass`. Tampoco admite .htaccess." }
            ]
        },
        {
            titulo: "Nginx como proxy inverso",
            objetivo: "208.4",
            bloques: [
                "`proxy_pass` dentro de un `location` reenvía la petición al backend. Con `proxy_set_header` se pasa al backend el Host original y la IP real del cliente. Un bloque `upstream` agrupa varios backends para balancear (round-robin por defecto; también `least_conn`, `ip_hash`).",
                { codigo: "upstream aplicacion {\n    server 127.0.0.1:8000;\n    server 127.0.0.1:8001;\n}\nserver {\n    listen 443 ssl;\n    server_name app.ejemplo.test;\n    ssl_certificate     /etc/nginx/ssl/app.crt;\n    ssl_certificate_key /etc/nginx/ssl/app.key;\n    ssl_protocols TLSv1.2 TLSv1.3;\n\n    location / {\n        proxy_pass http://aplicacion;\n        proxy_set_header Host $host;\n        proxy_set_header X-Real-IP $remote_addr;\n        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\n        proxy_set_header X-Forwarded-Proto $scheme;\n    }\n}" },
                "Problemas típicos: 502 Bad Gateway (backend caído o puerto erróneo en proxy_pass) y 504 Gateway Timeout (backend lento; revisar `proxy_read_timeout`). El error.log de Nginx suele decir \"connect() failed\" o \"upstream timed out\".",
                { clave: "`root` sirve ficheros del disco; `proxy_pass` reenvía a otro servidor. Comprobación ordenada: nginx -t / apachectl -t, systemctl, ss, curl -v, logs y por último DNS, red, certificados o backend." }
            ]
        }
    ],
    comandos: [
        ["apachectl -t / apachectl configtest", "Comprobar la sintaxis de la configuración de Apache"],
        ["apachectl -S", "Mostrar los VirtualHosts y cuál es el predeterminado"],
        ["apachectl -M", "Listar los módulos cargados"],
        ["apachectl graceful", "Recargar Apache sin cortar conexiones activas"],
        ["apache2ctl start|stop|restart", "Control de Apache en Debian (equivale a apachectl)"],
        ["httpd -v / apache2 -v", "Versión del binario de Apache (RHEL / Debian)"],
        ["a2ensite / a2dissite", "Activar / desactivar un sitio en Debian"],
        ["a2enmod / a2dismod", "Activar / desactivar un módulo en Debian"],
        ["a2enconf / a2disconf", "Activar / desactivar fragmentos de conf-available"],
        ["systemctl reload apache2 | httpd", "Recargar la configuración vía systemd"],
        ["htpasswd -c fichero usuario", "Crear fichero de contraseñas con el primer usuario (sobrescribe)"],
        ["htpasswd fichero usuario", "Añadir o cambiar un usuario en un fichero existente"],
        ["htpasswd -D fichero usuario", "Eliminar un usuario"],
        ["htdigest -c fichero reino usuario", "Crear credenciales para AuthType Digest"],
        ["curl -I http://host/", "Pedir solo cabeceras (HEAD)"],
        ["curl -v https://host/", "Ver petición, respuesta y negociación TLS"],
        ["openssl genrsa -out srv.key 3072", "Generar una clave privada RSA"],
        ["openssl req -new -key srv.key -out srv.csr", "Generar una CSR para una CA"],
        ["openssl req -x509 -nodes -days 365 -newkey rsa:3072 -keyout k -out c", "Crear clave y certificado autofirmado"],
        ["openssl x509 -in srv.crt -noout -text", "Ver el contenido de un certificado"],
        ["openssl s_client -connect host:443 -servername host", "Probar TLS y SNI contra un servidor"],
        ["CA.pl -newca / -newreq / -signreq", "Script de OpenSSL para montar una CA y firmar peticiones"],
        ["squid -k parse", "Validar squid.conf"],
        ["squid -z", "Crear los directorios de caché"],
        ["squid -k reconfigure", "Recargar la configuración de Squid"],
        ["squid -k rotate", "Rotar logs de Squid"],
        ["curl -x http://proxy:3128 URL", "Probar una URL a través del proxy"],
        ["nginx -t", "Validar la configuración de Nginx"],
        ["nginx -T", "Validar y volcar la configuración completa"],
        ["nginx -s reload|stop|quit|reopen", "Enviar señales al proceso maestro"],
        ["ss -ltnp | grep -E ':(80|443|3128)'", "Ver qué proceso escucha en los puertos web/proxy"],
        ["journalctl -u apache2 | nginx | squid", "Logs del servicio en systemd"]
    ],
    ficheros: [
        ["/etc/httpd/conf/httpd.conf", "Configuración principal de Apache en RHEL/CentOS"],
        ["/etc/httpd/conf.d/", "Fragmentos de configuración en RHEL (ssl.conf, vhosts)"],
        ["/etc/apache2/apache2.conf", "Configuración principal de Apache en Debian/Ubuntu"],
        ["/etc/apache2/ports.conf", "Directivas Listen en Debian"],
        ["/etc/apache2/sites-available/ y sites-enabled/", "VirtualHosts disponibles y activos (enlaces) en Debian"],
        ["/etc/apache2/mods-available/ y mods-enabled/", "Módulos disponibles y activos en Debian"],
        ["/etc/apache2/envvars", "Variables como APACHE_LOG_DIR, APACHE_RUN_USER (Debian)"],
        [".htaccess", "Configuración por directorio; requiere AllowOverride"],
        [".htpasswd (AuthUserFile)", "Usuarios y contraseñas creados con htpasswd"],
        ["AuthGroupFile", "Fichero de grupos: grupo: usuario1 usuario2"],
        ["/var/log/apache2/access.log, error.log", "Logs de Apache en Debian"],
        ["/var/log/httpd/access_log, error_log", "Logs de Apache en RHEL"],
        ["/var/www/html", "DocumentRoot por defecto"],
        ["/usr/lib/cgi-bin, /var/www/cgi-bin", "Directorio de ScriptAlias para CGI (Debian / RHEL)"],
        ["/etc/ssl/certs, /etc/ssl/private", "Certificados y claves en Debian"],
        ["/etc/pki/tls/certs, /etc/pki/tls/private", "Certificados y claves en RHEL"],
        ["/etc/ssl/openssl.cnf, /etc/pki/tls/openssl.cnf", "Configuración de OpenSSL (valores por defecto de req, CA)"],
        ["/usr/lib/ssl/misc/CA.pl", "Script para gestionar una CA propia (Debian)"],
        ["/etc/squid/squid.conf", "Configuración de Squid (antes /etc/squid3/squid.conf)"],
        ["/var/spool/squid", "Caché en disco de Squid (cache_dir)"],
        ["/var/log/squid/access.log, cache.log", "Peticiones atendidas y diagnóstico de Squid"],
        ["/etc/nginx/nginx.conf", "Configuración principal de Nginx"],
        ["/etc/nginx/conf.d/, sites-available/, sites-enabled/", "Bloques server de Nginx"],
        ["/var/log/nginx/access.log, error.log", "Logs de Nginx"]
    ],
    trampas: [
        "`htpasswd -c` sobre un fichero existente lo sobrescribe y pierdes los usuarios anteriores: -c solo para el primero.",
        "`Listen` abre el puerto pero no crea sitios; un VirtualHost en un puerto sin Listen no recibe nada.",
        "`NameVirtualHost` ya no hace falta en Apache 2.4; si una opción lo propone como obligatorio, es la de 2.2.",
        "`MaxClients` (2.2) se llama `MaxRequestWorkers` en 2.4, y `MaxRequestsPerChild` es ahora `MaxConnectionsPerChild`.",
        "Order/Allow/Deny es 2.2 y solo funciona en 2.4 con mod_access_compat; lo nativo es `Require`.",
        "`.htaccess` no tiene efecto si el directorio tiene `AllowOverride None`.",
        "401 = hay que autenticarse; 403 = prohibido. No son intercambiables.",
        "Basic auth no cifra la contraseña (solo base64): necesita HTTPS.",
        "La CSR no es el certificado: se envía a la CA, que devuelve el certificado firmado. La clave privada nunca sale del servidor.",
        "Sin SNI solo se puede servir un certificado por IP:puerto; SNI va en el saludo TLS, no en la cabecera Host.",
        "`ServerTokens` controla la cabecera Server; `ServerSignature` el pie de las páginas de error. `TraceEnable Off` desactiva TRACE.",
        "En Squid `acl` no permite ni deniega nada: lo hace `http_access`, y en orden (gana la primera coincidencia).",
        "Varias ACL en la misma línea http_access se combinan con AND, no con OR.",
        "Squid usa el puerto 3128 por defecto (no 8080); `squid -z` crea la caché, `squid -k parse` valida.",
        "En Nginx las directivas acaban en `;` y no hay .htaccess ni a2ensite; `nginx -s reload` recarga."
    ],
    repaso: [
        ["¿Nombre del servicio Apache en Debian y en RHEL?", "apache2 en Debian, httpd en RHEL."],
        ["¿Qué hace `apachectl -S`?", "Lista los VirtualHosts configurados y el predeterminado."],
        ["¿Qué usa Apache para elegir un vhost por nombre?", "La cabecera Host (y en TLS, el SNI)."],
        ["¿Directiva 2.4 para el máximo de clientes simultáneos?", "MaxRequestWorkers (antes MaxClients)."],
        ["¿Qué controla MaxConnectionsPerChild?", "Cuántas conexiones atiende un hijo antes de reciclarse (antes MaxRequestsPerChild)."],
        ["¿Equivalente 2.4 de `Order allow,deny` + `Allow from all`?", "Require all granted."],
        ["¿Qué módulo da compatibilidad con Order/Allow/Deny?", "mod_access_compat."],
        ["¿Qué directiva permite que funcionen los .htaccess?", "AllowOverride (por ejemplo AllowOverride AuthConfig o All)."],
        ["¿Tres directivas mínimas de Basic auth además de Require?", "AuthType Basic, AuthName y AuthUserFile."],
        ["¿Formato de un AuthGroupFile?", "Una línea por grupo: grupo: usuario1 usuario2."],
        ["¿Diferencia entre formatos de log common y combined?", "combined añade Referer y User-Agent."],
        ["¿Cómo se integra Perl de forma persistente en Apache?", "Con mod_perl (SetHandler perl-script)."],
        ["¿Qué genera `openssl req -new -key k -out r.csr`?", "Una solicitud de firma de certificado (CSR)."],
        ["¿Qué opción crea un autofirmado con openssl req?", "-x509 (con -days, y -nodes para clave sin frase)."],
        ["¿Para qué sirve SSLCACertificateFile?", "Indicar el fichero con certificados de CA (cadena o CAs para verificar clientes)."],
        ["¿Qué es SNI?", "Extensión TLS donde el cliente indica el nombre del sitio para elegir certificado en una IP compartida."],
        ["¿Cómo desactivar SSLv3 y TLS 1.0/1.1 en Apache?", "SSLProtocol all -SSLv3 -TLSv1 -TLSv1.1."],
        ["¿Puerto por defecto de Squid y directiva?", "3128, con http_port."],
        ["¿Qué significan los números de `cache_dir ufs /var/spool/squid 1000 16 256`?", "1000 MB, 16 directorios de primer nivel, 256 de segundo nivel."],
        ["¿Qué directiva de Squid define el helper de autenticación?", "auth_param (luego acl ... proxy_auth REQUIRED)."],
        ["¿Con qué debe acabar la lista http_access?", "http_access deny all."],
        ["¿Comando para validar la configuración de Nginx?", "nginx -t."],
        ["¿Directiva de Nginx que reenvía a un backend?", "proxy_pass (dentro de location; backends en upstream)."],
        ["¿Qué suele significar un 502 en un proxy inverso?", "El backend no responde o proxy_pass apunta a un puerto/host incorrecto."]
    ]
});
