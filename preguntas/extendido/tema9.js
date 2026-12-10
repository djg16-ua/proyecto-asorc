registrarPreguntas("extendido", 9, [
    // --- 208.1 Configuración básica de Apache ---
    {
        objetivo: "208.1",
        text: "¿Cómo se llaman el archivo de configuración principal y el binario del servidor Apache en Debian/Ubuntu y en Red Hat/CentOS, respectivamente?",
        options: [
            "Debian: `/etc/apache2/apache2.conf` y `apache2`; Red Hat: `/etc/httpd/conf/httpd.conf` y `httpd`",
            "Debian: `/etc/httpd/conf/httpd.conf` y `httpd`; Red Hat: `/etc/apache2/apache2.conf` y `apache2`",
            "Debian: `/etc/apache2/httpd.conf` y `httpd`; Red Hat: `/etc/httpd/apache2.conf` y `apache2`",
            "Debian: `/etc/apache/apache.conf` y `apached`; Red Hat: `/etc/httpd/httpd.conf` y `apached`"
        ],
        correct: 0,
        justification: "Debian usa apache2.conf (con mods-, sites- y conf-available/enabled) y el control `apache2ctl`; Red Hat usa httpd.conf más `/etc/httpd/conf.d/` y `apachectl`."
    },
    {
        objetivo: "208.1",
        text: "En Debian has creado `/etc/apache2/sites-available/tienda.conf`. ¿Qué haces para activar el sitio?",
        options: [
            "Ejecutar `a2ensite tienda` y recargar Apache",
            "Ejecutar `a2enmod tienda` y recargar Apache",
            "Copiar el archivo a `/etc/apache2/mods-enabled/` y reiniciar Apache",
            "Añadir `Include sites-available/tienda.conf` a `ports.conf`"
        ],
        correct: 0,
        justification: "`a2ensite` crea el enlace simbólico en sites-enabled (y `a2dissite` lo elimina); después hay que recargar con `systemctl reload apache2`."
    },
    {
        objetivo: "208.1",
        tipo: "texto",
        text: "En Debian/Ubuntu, escribe el comando (solo el nombre) que habilita un módulo de Apache creando su enlace en `mods-enabled`, por ejemplo `____ rewrite`.",
        answers: ["a2enmod"],
        justification: "`a2enmod` habilita módulos y `a2dismod` los deshabilita; los cambios se aplican al recargar o reiniciar Apache."
    },
    {
        objetivo: "208.1",
        text: "Estás migrando a Apache 2.4 esta configuración heredada de 2.2 (sintaxis de mod_access_compat):\n```bash\nOrder deny,allow\nDeny from all\nAllow from 192.168.1\n```\n¿Cuál es su equivalente nativo en Apache 2.4?",
        options: [
            "`Require ip 192.168.1`",
            "`Require host 192.168.1`",
            "`Require all denied 192.168.1`",
            "`Require not ip 192.168.1`"
        ],
        correct: 0,
        justification: "`Require ip` (mod_authz_host) admite direcciones parciales, redes y CIDR. `Require host` compara nombres de host obtenidos por DNS inverso."
    },
    {
        objetivo: "208.1",
        text: "¿Qué módulos de Apache 2.4 proporcionan, respectivamente, el método de autenticación Basic y la comprobación de credenciales contra un archivo creado con htpasswd? (Elige DOS)",
        options: [
            "`mod_auth_basic`",
            "`mod_authn_file`",
            "`mod_authz_host`",
            "`mod_ssl`",
            "`mod_alias`"
        ],
        correct: [0, 1],
        justification: "mod_auth_basic implementa el protocolo Basic y mod_authn_file es el proveedor que lee AuthUserFile. mod_authz_host autoriza por IP o nombre de host."
    },
    {
        objetivo: "208.1",
        text: "Dado el archivo `/etc/httpd/grupos` con la línea `admins: ana luis`, ¿qué configuración permite el acceso solo a los miembros del grupo admins?",
        options: [
            "`AuthGroupFile /etc/httpd/grupos` y `Require group admins`",
            "`AuthUserFile /etc/httpd/grupos` y `Require user admins`",
            "`AuthGroupFile /etc/httpd/grupos` y `Require valid-group admins`",
            "`AuthGroupFile /etc/httpd/grupos` y `Allow from group admins`"
        ],
        correct: 0,
        justification: "AuthGroupFile (mod_authz_groupfile) usa líneas `grupo: usuario1 usuario2`; `Require group` autoriza a sus miembros. Sigue haciendo falta AuthUserFile para validar las contraseñas."
    },
    {
        objetivo: "208.1",
        text: "El archivo `/etc/httpd/.htpasswd` ya tiene 40 usuarios. Un administrador ejecuta `htpasswd -c /etc/httpd/.htpasswd marta`. ¿Qué ocurre?",
        options: [
            "El archivo se recrea y solo contiene a marta; se pierden los 40 usuarios anteriores",
            "Se añade marta al archivo, conservando a los 40 usuarios anteriores",
            "htpasswd se niega a continuar porque el archivo ya existe",
            "Se crea una copia de seguridad `.htpasswd.bak` y después se añade marta"
        ],
        correct: 0,
        justification: "`-c` crea el archivo y sobrescribe uno existente. Para añadir usuarios a un archivo existente se ejecuta htpasswd sin `-c`."
    },
    {
        objetivo: "208.1",
        text: "Quieres que el registro de errores de Apache incluya también los mensajes de advertencia, pero no los informativos ni los de depuración. ¿Qué directiva usas?",
        options: [
            "`LogLevel warn`",
            "`ErrorLog warn`",
            "`LogFormat warn`",
            "`CustomLog warn`"
        ],
        correct: 0,
        justification: "`LogLevel` fija la gravedad mínima registrada en ErrorLog (debug, info, notice, warn, error, crit, alert, emerg); `warn` registra warn y todos los niveles más graves."
    },
    {
        objetivo: "208.1",
        text: "¿Qué información añade el formato de registro `combined` respecto al formato `common`?",
        options: [
            "Las cabeceras Referer y User-Agent de la petición",
            "El tiempo de servicio de la petición y el nombre del host virtual",
            "La dirección IP del cliente y el código de estado HTTP",
            "El tamaño de la respuesta en bytes y la fecha de la petición"
        ],
        correct: 0,
        justification: "combined es common (`%h %l %u %t \"%r\" %>s %b`) más `\"%{Referer}i\" \"%{User-Agent}i\"`."
    },
    {
        objetivo: "208.1",
        text: "El servidor tiene dos direcciones IP y cada sitio debe responder únicamente en una de ellas. ¿Qué cabecera de host virtual corresponde a un host virtual basado en IP?",
        options: [
            "`<VirtualHost 192.168.1.10:80>`",
            "`<VirtualHost *:80>`",
            "`<VirtualHost _default_:443>`",
            "`<VirtualHost www.example.com>`"
        ],
        correct: 0,
        justification: "En los hosts virtuales basados en IP se indica la dirección concreta; con `*:80` todos los sitios comparten las IP y se distinguen por el nombre."
    },
    {
        objetivo: "208.1",
        text: "Un cliente accede por IP a un servidor con varios `<VirtualHost *:80>` basados en nombre, y la cabecera Host no coincide con ningún `ServerName` ni `ServerAlias`. ¿Qué host virtual le responde?",
        options: [
            "El primero definido para esa dirección y puerto en la configuración",
            "El último definido para esa dirección y puerto en la configuración",
            "Ninguno; Apache devuelve siempre un error 404",
            "El host virtual cuyo DocumentRoot sea `/var/www/html`"
        ],
        correct: 0,
        justification: "Si ningún nombre coincide, Apache usa el primer host virtual que aparece para ese IP:puerto; por eso se suele definir primero un sitio por defecto."
    },
    {
        objetivo: "208.1",
        text: "El host virtual de `www.example.com` también debe responder a `example.com` y a `web.example.com`. ¿Qué directiva añades?",
        options: [
            "`ServerAlias example.com web.example.com`",
            "`ServerName example.com web.example.com`",
            "`Alias example.com web.example.com`",
            "`Redirect example.com web.example.com`"
        ],
        correct: 0,
        justification: "`ServerAlias` admite varios nombres alternativos (incluso comodines). `ServerName` solo acepta un nombre y `Alias` asigna URL a rutas del disco."
    },
    {
        objetivo: "208.1",
        text: "¿Qué diferencia hay entre `apachectl graceful` y `apachectl restart`?",
        options: [
            "graceful deja que los hijos terminen sus peticiones en curso antes de aplicar la nueva configuración; restart los termina de inmediato",
            "graceful solo comprueba la sintaxis de la configuración; restart la comprueba y la aplica",
            "graceful detiene el servidor tras atender las peticiones en curso; restart lo vuelve a arrancar",
            "graceful relee únicamente los archivos .htaccess; restart relee también httpd.conf"
        ],
        correct: 0,
        justification: "graceful (SIGUSR1) recarga sin cortar conexiones activas; restart (SIGHUP) mata los hijos y relee la configuración. Ambos mantienen el proceso padre."
    },
    {
        objetivo: "208.1",
        text: "¿Por qué mod_php se usa habitualmente con el MPM prefork en lugar de worker o event?",
        options: [
            "Porque muchas extensiones de PHP no son seguras con hilos y prefork atiende cada petición en un proceso independiente",
            "Porque prefork es el único MPM que permite cargar módulos con LoadModule",
            "Porque worker y event no admiten hosts virtuales basados en nombre",
            "Porque prefork usa hilos y PHP necesita compartir memoria entre peticiones"
        ],
        correct: 0,
        justification: "prefork no usa hilos; worker y event sí. Con estos últimos se recomienda ejecutar PHP aparte mediante PHP-FPM (FastCGI)."
    },
    {
        objetivo: "208.1",
        text: "Los procesos hijo de Apache crecen en memoria con el tiempo por una fuga en un módulo. ¿Qué directiva hace que cada hijo termine y se sustituya tras atender un número determinado de conexiones?",
        options: [
            "`MaxConnectionsPerChild`",
            "`MaxSpareServers`",
            "`MaxRequestWorkers`",
            "`KeepAliveTimeout`"
        ],
        correct: 0,
        justification: "`MaxConnectionsPerChild` (antes `MaxRequestsPerChild`) recicla los hijos; con 0 nunca terminan. `MaxSpareServers` fija el máximo de hijos inactivos."
    },
    {
        objetivo: "208.1",
        text: "¿Qué configuración publica la página de estado de mod_status solo para la red de administración?",
        options: [
            "`<Location \"/server-status\">` con `SetHandler server-status` y `Require ip 10.0.0.0/24`",
            "`<Directory \"/server-status\">` con `AddHandler status` y `Require all granted`",
            "`<Location \"/server-status\">` con `Options +Status` y `Require ip 10.0.0.0/24`",
            "`<Files \"server-status\">` con `ScriptAlias status` y `Require valid-user`"
        ],
        correct: 0,
        justification: "mod_status atiende la URL a la que se asigna el manejador `server-status`; con `ExtendedStatus On` muestra más detalle. Conviene restringirla con Require."
    },
    {
        objetivo: "208.1",
        text: "Un directorio sin archivo `index.html` muestra al visitante la lista de todos sus archivos. ¿Qué directiva lo evita?",
        options: [
            "`Options -Indexes`",
            "`DirectoryIndex none`",
            "`AllowOverride -Indexes`",
            "`IndexIgnore off`"
        ],
        correct: 0,
        justification: "Sin la opción Indexes, mod_autoindex no genera el listado y Apache responde 403. `AllowOverride Indexes` solo controla qué se puede cambiar desde .htaccess."
    },
    {
        objetivo: "208.1",
        text: "¿Qué módulo de Apache integra un intérprete Perl persistente en el servidor, evitando lanzar un proceso nuevo para cada script como ocurre con CGI?",
        options: [
            "`mod_perl`",
            "`mod_cgi`",
            "`mod_include`",
            "`mod_php`"
        ],
        correct: 0,
        justification: "mod_perl carga el intérprete Perl en los procesos de Apache, igual que mod_php hace con PHP; mod_cgi ejecuta un proceso por petición."
    },

    // --- 208.2 Configuración de Apache para HTTPS ---
    {
        objetivo: "208.2",
        text: "Dentro de un `<VirtualHost *:443>`, ¿qué directiva activa TLS/SSL para ese host virtual?",
        options: [
            "`SSLEngine on`",
            "`SSLProtocol on`",
            "`SSLRequireSSL on`",
            "`Listen 443 ssl`"
        ],
        correct: 0,
        justification: "`SSLEngine on` habilita mod_ssl en el host virtual. `SSLRequireSSL` deniega el acceso si la conexión no usa SSL y `Listen 443` solo abre el puerto."
    },
    {
        objetivo: "208.2",
        text: "Generaste la clave del servidor con `openssl genrsa -aes256 -out server.key 2048`. ¿Qué consecuencia tiene para Apache?",
        options: [
            "La clave está cifrada con una frase de paso, que se pedirá cada vez que se arranque Apache",
            "La clave usa AES-256 como algoritmo asimétrico en lugar de RSA",
            "El certificado resultante solo admitirá cifrados AES de 256 bits",
            "Apache no puede usar la clave hasta convertirla a formato DER"
        ],
        correct: 0,
        justification: "`-aes256` protege la clave privada con una frase de paso; Apache la solicita al arrancar (o mediante `SSLPassPhraseDialog`), lo que impide arranques desatendidos."
    },
    {
        objetivo: "208.2",
        text: "¿Qué comando elimina la frase de paso de una clave RSA cifrada para que Apache pueda arrancar sin intervención?",
        options: [
            "`openssl rsa -in server.key -out server-nopass.key`",
            "`openssl req -nodes -in server.key -out server-nopass.key`",
            "`openssl x509 -in server.key -out server-nopass.key`",
            "`openssl genrsa -nodes -in server.key -out server-nopass.key`"
        ],
        correct: 0,
        justification: "`openssl rsa` pide la frase de paso y escribe la clave sin cifrar si no se indica un algoritmo de cifrado de salida. El archivo resultante debe protegerse con permisos 600 o 400."
    },
    {
        objetivo: "208.2",
        text: "¿Qué comando muestra en texto legible el contenido de un certificado (emisor, sujeto, fechas de validez...)?",
        options: [
            "`openssl x509 -in server.crt -noout -text`",
            "`openssl req -in server.crt -noout -text`",
            "`openssl rsa -in server.crt -noout -text`",
            "`openssl verify -text server.crt`"
        ],
        correct: 0,
        justification: "`openssl x509` trabaja con certificados; `-text` los decodifica y `-noout` omite la versión codificada. `openssl req -text` se usa para las CSR."
    },
    {
        objetivo: "208.2",
        text: "Antes de enviar `server.csr` a la CA quieres comprobar que el Common Name y los demás datos son correctos. ¿Qué comando usas?",
        options: [
            "`openssl req -in server.csr -noout -text`",
            "`openssl x509 -in server.csr -noout -text`",
            "`openssl ca -in server.csr -noout -text`",
            "`openssl s_client -in server.csr -text`"
        ],
        correct: 0,
        justification: "Las CSR se examinan con `openssl req -text`. `openssl ca` firmaría la solicitud con una CA local y `x509` espera un certificado."
    },
    {
        objetivo: "208.2",
        text: "¿Qué hace el script `CA.pl -newca` incluido con OpenSSL?",
        options: [
            "Crea la estructura de una CA propia (por defecto en `demoCA/`) con su clave y certificado raíz",
            "Envía una CSR a una CA comercial y descarga el certificado firmado",
            "Genera una nueva clave privada para el servidor web y su CSR",
            "Instala los certificados raíz de las CA comerciales en `/etc/ssl/certs`"
        ],
        correct: 0,
        justification: "CA.pl automatiza una CA básica: `-newca` crea la CA, `-newreq` una solicitud y `-sign` la firma con la CA."
    },
    {
        objetivo: "208.2",
        text: "Configuras `SSLCACertificatePath /etc/httpd/ssl/ca/` y copias en él varios certificados de CA, pero Apache no los encuentra. ¿Qué falta?",
        options: [
            "Crear los enlaces simbólicos con el hash de cada certificado, con `c_rehash` u `openssl rehash`",
            "Concatenar todos los certificados en un único archivo llamado `ca-bundle.crt`",
            "Convertir los certificados a formato DER con extensión `.der`",
            "Añadir cada certificado también con la directiva `SSLCertificateChainFile`"
        ],
        correct: 0,
        justification: "SSLCACertificatePath busca los certificados por nombres de hash (`xxxxxxxx.0`). Para un único archivo concatenado se usa `SSLCACertificateFile`."
    },
    {
        objetivo: "208.2",
        text: "Quieres que solo los clientes con un certificado emitido por tu CA interna puedan acceder al sitio HTTPS. ¿Qué combinación de directivas usas?",
        options: [
            "`SSLVerifyClient require` y `SSLCACertificateFile /etc/pki/tls/certs/ca-interna.crt`",
            "`SSLVerifyClient none` y `SSLCertificateFile /etc/pki/tls/certs/ca-interna.crt`",
            "`SSLRequireSSL` y `SSLCertificateChainFile /etc/pki/tls/certs/ca-interna.crt`",
            "`SSLEngine require` y `SSLCertificateKeyFile /etc/pki/tls/certs/ca-interna.crt`"
        ],
        correct: 0,
        justification: "`SSLVerifyClient require` exige un certificado de cliente válido, que se comprueba con las CA de SSLCACertificateFile o SSLCACertificatePath."
    },
    {
        objetivo: "208.2",
        text: "Sin SNI, ¿por qué no se pueden tener varios hosts virtuales HTTPS basados en nombre con certificados distintos en la misma IP y puerto?",
        options: [
            "Porque el handshake TLS, con el envío del certificado, ocurre antes de que el servidor pueda leer la cabecera Host",
            "Porque el protocolo HTTP/1.1 no envía la cabecera Host en las conexiones cifradas",
            "Porque Apache solo permite una directiva `SSLEngine on` por cada dirección IP",
            "Porque un certificado X.509 solo puede ligarse a una dirección IP y no a un nombre"
        ],
        correct: 0,
        justification: "El servidor debe presentar el certificado antes de recibir la petición HTTP cifrada; SNI resuelve esto enviando el nombre en el ClientHello."
    },
    {
        objetivo: "208.2",
        text: "¿Qué valor de `SSLCipherSuite` evita los cifrados sin autenticación, los de exportación y los que usan MD5 o RC4?",
        options: [
            "`HIGH:!aNULL:!EXPORT:!MD5:!RC4`",
            "`ALL:+aNULL:+EXPORT:+MD5:+RC4`",
            "`HIGH:-TLSv1:-SSLv3:-MD5:-RC4`",
            "`LOW:!HIGH:!MEDIUM:!aNULL`"
        ],
        correct: 0,
        justification: "En las listas de cifrados de OpenSSL, `!` elimina de forma permanente los conjuntos indicados. Las versiones de protocolo (TLSv1, SSLv3) se controlan con `SSLProtocol`."
    },
    {
        objetivo: "208.2",
        text: "Un análisis de seguridad indica que el servidor responde al método HTTP TRACE, lo que facilita ataques Cross-Site Tracing. ¿Qué directiva lo desactiva?",
        options: [
            "`TraceEnable Off`",
            "`ServerTokens Off`",
            "`LimitRequestBody 0`",
            "`ServerSignature Off`"
        ],
        correct: 0,
        justification: "`TraceEnable Off` hace que Apache responda 405 a las peticiones TRACE. ServerTokens y ServerSignature controlan la información de versión."
    },
    {
        objetivo: "208.2",
        text: "¿Qué directorios son ubicaciones habituales de certificados y claves en las distribuciones Linux? (Elige DOS)",
        options: [
            "`/etc/pki/tls/` en Red Hat/CentOS",
            "`/etc/ssl/` en Debian/Ubuntu",
            "`/var/lib/ssl/keys/` en Red Hat/CentOS",
            "`/usr/share/apache2/certs/` en Debian/Ubuntu",
            "`/etc/httpd/certs.d/` en todas las distribuciones"
        ],
        correct: [0, 1],
        justification: "Red Hat usa `/etc/pki/tls/certs` y `/etc/pki/tls/private`; Debian usa `/etc/ssl/certs` y `/etc/ssl/private`."
    },
    {
        objetivo: "208.2",
        tipo: "texto",
        text: "Escribe el nombre del módulo de Apache que proporciona soporte para HTTPS (SSL/TLS) y que define directivas como `SSLEngine`.",
        answers: ["mod_ssl", "ssl", "ssl_module"],
        justification: "mod_ssl implementa SSL/TLS usando OpenSSL; en Debian se activa con `a2enmod ssl` y en Red Hat se instala el paquete mod_ssl."
    },
    {
        objetivo: "208.2",
        text: "¿Qué comando permite probar desde la línea de comandos el handshake TLS con un sitio concreto, indicando el nombre para SNI y viendo la cadena de certificados enviada?",
        options: [
            "`openssl s_client -connect www.example.com:443 -servername www.example.com`",
            "`openssl s_server -connect www.example.com:443 -servername www.example.com`",
            "`openssl x509 -connect www.example.com:443 -servername www.example.com`",
            "`openssl verify -connect www.example.com:443 -servername www.example.com`"
        ],
        correct: 0,
        justification: "`s_client` actúa como cliente TLS genérico; `-servername` envía la extensión SNI y `-showcerts` muestra todos los certificados de la cadena. `s_server` actúa como servidor."
    },

    // --- 208.3 Squid como proxy caché ---
    {
        objetivo: "208.3",
        text: "¿Qué controla la directiva `cache_mem 256 MB` en Squid?",
        options: [
            "La memoria dedicada a guardar objetos en caché (en tránsito, populares y negativos), no el consumo total del proceso",
            "El límite máximo de memoria total que puede ocupar el proceso squid",
            "El tamaño máximo de un objeto individual que se guarda en la caché de disco",
            "La memoria reservada para el índice de los objetos almacenados en cache_dir"
        ],
        correct: 0,
        justification: "cache_mem solo limita la caché de objetos en memoria; Squid usa memoria adicional, por ejemplo para el índice de la caché en disco."
    },
    {
        objetivo: "208.3",
        text: "En la línea `cache_dir ufs /var/spool/squid 100 16 256`, ¿qué significan los valores numéricos?",
        options: [
            "100 MB de caché en disco, 16 subdirectorios de primer nivel y 256 de segundo nivel en cada uno",
            "100 GB de caché en disco, 16 procesos de escritura y 256 objetos por directorio",
            "100 MB de caché en memoria, 16 MB por objeto y 256 objetos como máximo",
            "100 directorios de primer nivel, 16 de segundo nivel y 256 MB de tamaño total"
        ],
        correct: 0,
        justification: "El formato es `cache_dir tipo ruta MB L1 L2`: tamaño en megabytes y número de subdirectorios de primer y segundo nivel."
    },
    {
        objetivo: "208.3",
        tipo: "texto",
        text: "Escribe la opción de línea de comandos de `squid` que crea la estructura de directorios de caché definida en `cache_dir` antes del primer arranque.",
        answers: ["-z", "squid -z"],
        justification: "`squid -z` crea los directorios de intercambio (swap) de la caché; debe ejecutarse al configurar un cache_dir nuevo."
    },
    {
        objetivo: "208.3",
        text: "Has modificado `squid.conf`. ¿Qué comando hace que Squid, ya en ejecución, relea la configuración?",
        options: [
            "`squid -k reconfigure`",
            "`squid -k rotate`",
            "`squid -z reconfigure`",
            "`squid -k parse`"
        ],
        correct: 0,
        justification: "`squid -k reconfigure` envía la orden de releer la configuración. `-k parse` solo comprueba la sintaxis y `-k rotate` rota los registros."
    },
    {
        objetivo: "208.3",
        text: "¿Qué configuración impide acceder a `facebook.com` y a todos sus subdominios a través del proxy?",
        options: [
            "`acl redes dstdomain .facebook.com` seguida de `http_access deny redes` antes de las reglas allow",
            "`acl redes src .facebook.com` seguida de `http_access deny redes` antes de las reglas allow",
            "`acl redes dstdomain facebook.com` seguida de `http_access deny redes` después de `http_access allow all`",
            "`acl redes url_regex facebook` seguida de `http_access allow !redes` después de `http_access deny all`"
        ],
        correct: 0,
        justification: "dstdomain compara el dominio de destino y el punto inicial incluye los subdominios. La regla deny debe aparecer antes que cualquier allow que coincida, porque gana la primera."
    },
    {
        objetivo: "208.3",
        text: "¿Qué ACL coincide con el horario de lunes a viernes de 8:00 a 15:00?",
        options: [
            "`acl laboral time MTWHF 08:00-15:00`",
            "`acl laboral time LMXJV 08:00-15:00`",
            "`acl laboral hours MTWTF 08-15`",
            "`acl laboral time 1-5 08:00-15:00`"
        ],
        correct: 0,
        justification: "Las ACL `time` usan las letras S M T W H F A (domingo a sábado; H es jueves) y un intervalo HH:MM-HH:MM."
    },
    {
        objetivo: "208.3",
        text: "Analiza esta configuración:\n```bash\nacl lan src 192.168.1.0/24 192.168.2.0/24\nacl laboral time MTWHF 08:00-15:00\nhttp_access allow lan laboral\nhttp_access deny all\n```\n¿Quién puede navegar?",
        options: [
            "Los clientes de cualquiera de las dos redes, pero solo en horario laboral",
            "Los clientes de ambas redes a cualquier hora, y el resto solo en horario laboral",
            "Solo los clientes que pertenecen a la vez a las dos redes, en horario laboral",
            "Cualquier cliente en horario laboral, y los de las dos redes a cualquier hora"
        ],
        correct: 0,
        justification: "Los valores de una misma ACL se combinan con OR, y varias ACL en la misma línea http_access se combinan con AND."
    },
    {
        objetivo: "208.3",
        text: "Si una petición no coincide con ninguna de las reglas `http_access` existentes en `squid.conf`, ¿qué hace Squid?",
        options: [
            "Aplica lo contrario de la acción de la última regla `http_access`",
            "Permite siempre la petición, porque la política por defecto es allow",
            "Aplica la acción de la primera regla `http_access` del archivo",
            "Deniega la petición y detiene el proceso hasta revisar la configuración"
        ],
        correct: 0,
        justification: "Por eso se recomienda terminar con un `http_access deny all` explícito. Si no hay ninguna regla http_access, la petición se deniega."
    },
    {
        objetivo: "208.3",
        text: "Quieres que Squid funcione como proxy transparente, recibiendo el tráfico HTTP redirigido por el cortafuegos sin configurar los navegadores. ¿Qué línea añades?",
        options: [
            "`http_port 3129 intercept`",
            "`http_port 3129 accel`",
            "`http_access 3129 transparent`",
            "`cache_peer 3129 intercept`"
        ],
        correct: 0,
        justification: "La opción `intercept` (antes `transparent`) indica que el puerto recibe tráfico interceptado por NAT. `accel` se usa para el modo de acelerador o proxy inverso."
    },

    // --- 208.4 Nginx como servidor web y proxy inverso ---
    {
        objetivo: "208.4",
        text: "¿Dónde se suele colocar la configuración de cada sitio en Nginx, de modo que `/etc/nginx/nginx.conf` la incluya?",
        options: [
            "En `/etc/nginx/conf.d/*.conf` o en `/etc/nginx/sites-enabled/` según la distribución",
            "En `/etc/nginx/mods-enabled/` como enlaces a `mods-available/`",
            "En `/var/www/nginx/` junto a los archivos del sitio",
            "En archivos `.htaccess` dentro del directorio raíz de cada sitio"
        ],
        correct: 0,
        justification: "nginx.conf incluye con `include` los archivos de conf.d (Red Hat y paquetes oficiales) o de sites-enabled (Debian/Ubuntu)."
    },
    {
        objetivo: "208.4",
        text: "¿Qué bloque `location` de Nginx coincide SOLO con la URI exacta `/login`, con la máxima prioridad?",
        options: [
            "`location = /login { ... }`",
            "`location ~ /login { ... }`",
            "`location ^~ /login { ... }`",
            "`location ~* /login { ... }`"
        ],
        correct: 0,
        justification: "`=` es coincidencia exacta. `^~` es de prefijo y evita las expresiones regulares; `~` y `~*` son expresiones regulares sensible e insensible a mayúsculas."
    },
    {
        objetivo: "208.4",
        text: "Con esta configuración, ¿qué URI recibe el backend cuando un cliente pide `/app/usuarios`?\n```bash\nlocation /app/ {\n    proxy_pass http://127.0.0.1:8080/;\n}\n```",
        options: [
            "`/usuarios`",
            "`/app/usuarios`",
            "`/app/app/usuarios`",
            "`/8080/usuarios`"
        ],
        correct: 0,
        justification: "Si proxy_pass incluye una URI (aquí `/`), sustituye a la parte que coincide con el location. Sin la barra final (`http://127.0.0.1:8080`) se pasaría `/app/usuarios` sin cambios."
    },
    {
        objetivo: "208.4",
        text: "Las imágenes están en `/data/fotos/` y se publican en la URL `/img/`. ¿Qué configuración sirve `/img/gato.png` desde `/data/fotos/gato.png`?",
        options: [
            "`location /img/ { alias /data/fotos/; }`",
            "`location /img/ { root /data/fotos/; }`",
            "`location /img/ { root /data/fotos/img/; }`",
            "`location /img/ { try_files /data/fotos/; }`"
        ],
        correct: 0,
        justification: "`alias` sustituye la parte del location por la ruta indicada; `root` le añade la URI completa, así que `root /data/fotos/` buscaría `/data/fotos/img/gato.png`."
    },
    {
        objetivo: "208.4",
        text: "¿Qué directiva de Nginx envía los scripts PHP a un proceso PHP-FPM que escucha en 127.0.0.1:9000?",
        options: [
            "`fastcgi_pass 127.0.0.1:9000;`",
            "`proxy_pass http://127.0.0.1:9000;`",
            "`php_handler 127.0.0.1:9000;`",
            "`cgi_pass 127.0.0.1:9000;`"
        ],
        correct: 0,
        justification: "Nginx no ejecuta PHP; lo delega por FastCGI con `fastcgi_pass` (más `include fastcgi_params` y `SCRIPT_FILENAME`). PHP-FPM no habla HTTP, así que proxy_pass no sirve."
    },
    {
        objetivo: "208.4",
        tipo: "texto",
        text: "Escribe el nombre del bloque de Nginx, definido en el contexto `http`, que agrupa varios servidores backend para que `proxy_pass` reparta la carga entre ellos.",
        answers: ["upstream"],
        justification: "`upstream backend { server 10.0.0.1; server 10.0.0.2; }` y después `proxy_pass http://backend;` reparte las peticiones (round robin por defecto)."
    },
    {
        objetivo: "208.4",
        text: "¿Qué hace la directiva `try_files $uri $uri/ =404;` dentro de un `location /`?",
        options: [
            "Busca un archivo con la URI pedida, después un directorio y, si no existe ninguno, responde 404",
            "Reintenta la petición contra el backend hasta tres veces antes de devolver un 404",
            "Registra en el log de errores las URI que han devuelto un código 404",
            "Redirige al cliente a la URI terminada en barra cuando recibe un 404"
        ],
        correct: 0,
        justification: "try_files comprueba en orden la existencia de cada ruta y usa la primera que encuentra; el último parámetro es la URI o el código de respaldo."
    },
    {
        objetivo: "208.4",
        text: "¿Qué directivas se necesitan en un bloque `server` de Nginx para servir HTTPS con un certificado propio? (Elige DOS)",
        options: [
            "`ssl_certificate /etc/nginx/ssl/sitio.crt;`",
            "`ssl_certificate_key /etc/nginx/ssl/sitio.key;`",
            "`SSLEngine on;`",
            "`SSLCertificateFile /etc/nginx/ssl/sitio.crt;`",
            "`ssl_engine_key /etc/nginx/ssl/sitio.key;`"
        ],
        correct: [0, 1],
        justification: "Junto con `listen 443 ssl;`, Nginx usa `ssl_certificate` (que puede incluir los intermedios concatenados) y `ssl_certificate_key`. SSLEngine y SSLCertificateFile son directivas de Apache."
    },
    {
        objetivo: "208.4",
        text: "Migras un sitio de Apache a Nginx y las reglas de los archivos `.htaccess` dejan de aplicarse. ¿Por qué?",
        options: [
            "Nginx no lee archivos `.htaccess`; la configuración debe trasladarse a los bloques server/location",
            "Nginx solo lee `.htaccess` si se habilita con `AllowOverride All` en el bloque server",
            "Nginx lee `.htaccess` solo cuando el sitio se sirve mediante proxy_pass",
            "Nginx necesita que los `.htaccess` se renombren a `.nginx` en cada directorio"
        ],
        correct: 0,
        justification: "Nginx no admite configuración distribuida por directorio; así evita comprobar archivos en cada petición. Las reglas deben reescribirse en su configuración central."
    }
]);
