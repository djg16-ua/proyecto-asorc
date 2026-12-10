registrarPreguntas("oficial", 9, [
    // --- 208.1 Configuración básica de Apache ---
    {
        objetivo: "208.1",
        text: "En Apache 2.4, ¿qué directiva permite el acceso a un directorio a todos los clientes?",
        options: [
            "`Require all granted`",
            "`Allow from all`",
            "`Require any granted`",
            "`Access all allowed`"
        ],
        correct: 0,
        justification: "Apache 2.4 usa `Require` (mod_authz_core/mod_authz_host). `Order`/`Allow from all` es la sintaxis heredada de 2.2 y solo funciona si se carga mod_access_compat."
    },
    {
        objetivo: "208.1",
        tipo: "texto",
        text: "Escribe el comando (solo el nombre) que crea o actualiza el archivo de usuarios y contraseñas usado por `AuthUserFile` en la autenticación básica de Apache.",
        answers: ["htpasswd", "htpasswd2"],
        justification: "`htpasswd -c /etc/httpd/.htpasswd usuario` crea el archivo con el primer usuario; sin `-c` añade o modifica usuarios en un archivo existente."
    },
    {
        objetivo: "208.1",
        text: "Tienes varios `<VirtualHost *:80>` en la misma dirección IP. ¿Qué directiva compara Apache con la cabecera `Host` de la petición para elegir el host virtual?",
        options: [
            "`ServerName`",
            "`DocumentRoot`",
            "`ServerAdmin`",
            "`NameVirtualHost`"
        ],
        correct: 0,
        justification: "En los hosts virtuales basados en nombre se elige el bloque cuyo `ServerName` (o `ServerAlias`) coincide con la cabecera Host. `NameVirtualHost` está obsoleta desde Apache 2.4."
    },
    {
        objetivo: "208.1",
        text: "Los usuarios quieren proteger sus directorios con contraseña mediante archivos `.htaccess`, pero Apache ignora las directivas `AuthType` y `Require` que contienen. ¿Qué debe permitirse en el bloque `<Directory>` correspondiente?",
        options: [
            "`AllowOverride AuthConfig`",
            "`AllowOverride None`",
            "`AllowOverride Indexes`",
            "`Options +Includes`"
        ],
        correct: 0,
        justification: "`AllowOverride AuthConfig` permite directivas de autorización (AuthType, AuthName, AuthUserFile, Require...) en .htaccess. Con `None` Apache ni siquiera lee los .htaccess."
    },
    {
        objetivo: "208.1",
        text: "¿Qué comandos comprueban la sintaxis de la configuración de Apache sin reiniciar el servidor? (Elige DOS)",
        options: [
            "`apachectl configtest`",
            "`apachectl -t`",
            "`apachectl graceful`",
            "`apachectl status`",
            "`apachectl -k start`"
        ],
        correct: [0, 1],
        justification: "`configtest` y `-t` analizan los archivos y muestran `Syntax OK` o el error. `graceful` reinicia de forma ordenada y `status` muestra el estado de mod_status."
    },
    {
        objetivo: "208.1",
        text: "La página `/antiguo` se ha trasladado definitivamente a `https://www.example.com/nuevo`. ¿Qué directiva, de mod_alias, envía al cliente una redirección 301?",
        options: [
            "`Redirect permanent /antiguo https://www.example.com/nuevo`",
            "`Redirect permanent https://www.example.com/nuevo /antiguo`",
            "`Alias /antiguo https://www.example.com/nuevo`",
            "`ScriptAlias /antiguo https://www.example.com/nuevo`"
        ],
        correct: 0,
        justification: "`Redirect [estado] ruta-URL URL-destino` responde con un código 3xx; `permanent` equivale a 301. `Alias` solo asigna una ruta local del sistema de archivos."
    },
    {
        objetivo: "208.1",
        text: "Con el MPM prefork de Apache 2.4, ¿qué directiva limita el número máximo de peticiones que se atienden simultáneamente (es decir, de procesos hijo)?",
        options: [
            "`MaxRequestWorkers`",
            "`MaxConnectionsPerChild`",
            "`MaxKeepAliveRequests`",
            "`StartServers`"
        ],
        correct: 0,
        justification: "`MaxRequestWorkers` (llamada `MaxClients` antes de 2.4) fija el máximo de peticiones simultáneas. `MaxConnectionsPerChild` limita cuántas conexiones atiende un hijo antes de reciclarse."
    },
    {
        objetivo: "208.1",
        tipo: "texto",
        text: "Escribe la directiva de Apache que define el archivo de registro de accesos de un host virtual y su formato, por ejemplo `____ logs/example_access.log combined`.",
        answers: ["CustomLog"],
        justification: "`CustomLog archivo formato` define el registro de accesos usando un formato de `LogFormat` (common, combined...). Los errores van a `ErrorLog`."
    },
    {
        objetivo: "208.1",
        text: "Completa la configuración para que solo puedan entrar los usuarios que figuren en el archivo de contraseñas:\n```bash\n<Directory \"/var/www/html/privado\">\n    AuthType Basic\n    AuthName \"Zona privada\"\n    AuthUserFile /etc/httpd/.htpasswd\n    ________\n</Directory>\n```",
        options: [
            "`Require valid-user`",
            "`Require all granted`",
            "`AuthBasicProvider valid-user`",
            "`Allow from valid-user`"
        ],
        correct: 0,
        justification: "`Require valid-user` exige que el usuario se autentique correctamente contra AuthUserFile. `Require all granted` dejaría entrar a cualquiera sin pedir credenciales."
    },

    // --- 208.2 Configuración de Apache para HTTPS ---
    {
        objetivo: "208.2",
        text: "Ya dispones de la clave privada `server.key`. ¿Qué comando genera la solicitud de firma de certificado (CSR) que enviarás a una CA comercial?",
        options: [
            "`openssl req -new -key server.key -out server.csr`",
            "`openssl x509 -req -in server.key -out server.csr`",
            "`openssl genrsa -key server.key -out server.csr`",
            "`openssl req -x509 -key server.key -out server.csr`"
        ],
        correct: 0,
        justification: "`openssl req -new` crea una CSR a partir de la clave indicada con `-key`. Añadiendo `-x509` se generaría un certificado autofirmado en lugar de una solicitud."
    },
    {
        objetivo: "208.2",
        text: "¿Qué opción de `openssl req` hace que se genere directamente un certificado autofirmado en lugar de una CSR?",
        options: [
            "`-x509`",
            "`-nodes`",
            "`-newkey`",
            "`-selfsign`"
        ],
        correct: 0,
        justification: "Por ejemplo `openssl req -x509 -newkey rsa:2048 -nodes -keyout server.key -out server.crt -days 365`. `-nodes` deja la clave sin cifrar y `-newkey` genera una clave nueva."
    },
    {
        objetivo: "208.2",
        tipo: "texto",
        text: "Escribe la directiva de mod_ssl que indica la ruta de la clave privada del servidor en un host virtual HTTPS.",
        answers: ["SSLCertificateKeyFile"],
        justification: "`SSLCertificateKeyFile` apunta a la clave privada y `SSLCertificateFile` al certificado del servidor."
    },
    {
        objetivo: "208.2",
        text: "Quieres alojar varios sitios HTTPS basados en nombre, cada uno con su propio certificado, en una sola dirección IP y en el puerto 443. ¿Qué tecnología lo hace posible?",
        options: [
            "SNI (Server Name Indication)",
            "HSTS (HTTP Strict Transport Security)",
            "OCSP stapling",
            "Perfect Forward Secrecy"
        ],
        correct: 0,
        justification: "Con SNI el cliente envía el nombre del sitio durante el handshake TLS, antes de la cabecera Host, y el servidor puede elegir el certificado adecuado."
    },
    {
        objetivo: "208.2",
        text: "¿Qué directivas reducen la información sobre la versión de Apache y del sistema operativo que se muestra a los clientes? (Elige DOS)",
        options: [
            "`ServerTokens Prod`",
            "`ServerSignature Off`",
            "`SSLEngine Off`",
            "`HostnameLookups Off`",
            "`UseCanonicalName Off`"
        ],
        correct: [0, 1],
        justification: "`ServerTokens Prod` deja la cabecera Server en «Apache» y `ServerSignature Off` quita el pie con la versión de las páginas de error. Las demás no afectan a esa información."
    },
    {
        objetivo: "208.2",
        text: "La CA te entrega, además del certificado del servidor, un archivo con los certificados intermedios. En configuraciones de Apache anteriores a la 2.4.8, ¿con qué directiva se indicaba ese archivo para enviarlo a los clientes?",
        options: [
            "`SSLCertificateChainFile`",
            "`SSLCACertificateFile`",
            "`SSLCACertificatePath`",
            "`SSLCertificateKeyFile`"
        ],
        correct: 0,
        justification: "`SSLCertificateChainFile` enviaba la cadena intermedia; desde 2.4.8 está obsoleta y los intermedios se concatenan en el archivo de `SSLCertificateFile`. `SSLCACertificateFile/Path` sirven para verificar certificados de cliente."
    },
    {
        objetivo: "208.2",
        text: "¿Qué línea permite todos los protocolos excepto SSLv3, TLS 1.0 y TLS 1.1?",
        options: [
            "`SSLProtocol all -SSLv3 -TLSv1 -TLSv1.1`",
            "`SSLCipherSuite all -SSLv3 -TLSv1 -TLSv1.1`",
            "`SSLProtocol -all +SSLv3 +TLSv1 +TLSv1.1`",
            "`SSLEngine all -SSLv3 -TLSv1 -TLSv1.1`"
        ],
        correct: 0,
        justification: "`SSLProtocol` selecciona las versiones del protocolo; `-` excluye una versión de la lista. `SSLCipherSuite` selecciona algoritmos de cifrado, no versiones del protocolo."
    },

    // --- 208.3 Squid como proxy caché ---
    {
        objetivo: "208.3",
        text: "¿Qué directiva de `squid.conf` define el puerto en el que escucha el proxy, y cuál es su valor por defecto?",
        options: [
            "`http_port`, 3128",
            "`http_port`, 8080",
            "`proxy_port`, 3128",
            "`listen_port`, 8080"
        ],
        correct: 0,
        justification: "Squid escucha por defecto con `http_port 3128`."
    },
    {
        objetivo: "208.3",
        text: "Observa esta parte de `squid.conf`:\n```bash\nacl redlocal src 192.168.1.0/24\nhttp_access deny all\nhttp_access allow redlocal\n```\n¿Qué ocurre cuando un cliente de 192.168.1.50 intenta usar el proxy?",
        options: [
            "Se le deniega el acceso, porque se aplica la primera regla `http_access` que coincide",
            "Se le permite el acceso, porque la regla `allow` más específica prevalece sobre `deny all`",
            "Se le permite el acceso, porque Squid aplica la última regla que coincide",
            "Squid no arranca, porque `deny all` no puede preceder a una regla `allow`"
        ],
        correct: 0,
        justification: "Las reglas `http_access` se evalúan en orden y gana la primera que coincide. `deny all` coincide con todos, así que la regla `allow` nunca se alcanza."
    },
    {
        objetivo: "208.3",
        tipo: "texto",
        text: "Escribe la directiva de `squid.conf` que permite o deniega el acceso al proxy de los clientes que coinciden con una o varias ACL (por ejemplo `____ allow redlocal`).",
        answers: ["http_access"],
        justification: "`http_access allow|deny nombre_acl` aplica las ACL definidas con `acl`."
    },
    {
        objetivo: "208.3",
        text: "¿Qué directivas de `squid.conf` controlan cuánta memoria y cuánto espacio en disco usa Squid para almacenar objetos en caché? (Elige DOS)",
        options: [
            "`cache_mem`",
            "`cache_dir`",
            "`http_port`",
            "`visible_hostname`",
            "`auth_param`"
        ],
        correct: [0, 1],
        justification: "`cache_mem` fija la memoria para objetos en caché y `cache_dir` define el tipo, la ubicación y el tamaño de la caché en disco."
    },
    {
        objetivo: "208.3",
        text: "Completa la configuración para exigir usuario y contraseña a los clientes del proxy:\n```bash\nauth_param basic program /usr/lib/squid/basic_ncsa_auth /etc/squid/passwd\nacl usuarios ________\nhttp_access allow usuarios\nhttp_access deny all\n```",
        options: [
            "`proxy_auth REQUIRED`",
            "`src REQUIRED`",
            "`auth_param basic`",
            "`login REQUIRED`"
        ],
        correct: 0,
        justification: "Una ACL de tipo `proxy_auth` con `REQUIRED` coincide con cualquier usuario autenticado correctamente mediante el programa definido en `auth_param`."
    },

    // --- 208.4 Nginx ---
    {
        objetivo: "208.4",
        text: "¿Qué bloque de configuración de Nginx sirve el sitio `www.example.com` por el puerto 80 con los archivos de `/srv/www`?",
        options: [
            "`server { listen 80; server_name www.example.com; root /srv/www; }`",
            "`server { port 80; host www.example.com; DocumentRoot /srv/www; }`",
            "`location { listen 80; server_name www.example.com; root /srv/www; }`",
            "`<VirtualHost *:80> server_name www.example.com; root /srv/www; </VirtualHost>`"
        ],
        correct: 0,
        justification: "En Nginx cada sitio virtual es un bloque `server` (dentro del contexto `http`) con `listen`, `server_name` y `root`."
    },
    {
        objetivo: "208.4",
        tipo: "texto",
        text: "Escribe la directiva de Nginx que, dentro de un bloque `location`, reenvía las peticiones a un servidor backend, como en `location / { ____ http://127.0.0.1:8080; }`.",
        answers: ["proxy_pass"],
        justification: "`proxy_pass` convierte a Nginx en proxy inverso del servidor o grupo `upstream` indicado."
    },
    {
        objetivo: "208.4",
        text: "Has modificado `/etc/nginx/nginx.conf`. ¿Qué secuencia comprueba la configuración y, si es correcta, la aplica sin cortar las conexiones en curso?",
        options: [
            "`nginx -t && nginx -s reload`",
            "`nginx -c && nginx -s restart`",
            "`nginx -s check && nginx -s reload`",
            "`nginx -T && nginx -s quit`"
        ],
        correct: 0,
        justification: "`nginx -t` prueba la configuración y `nginx -s reload` hace que el proceso maestro la relea y sustituya ordenadamente a los workers. `-s quit` detiene Nginx y no existe la señal `restart`."
    },
    {
        objetivo: "208.4",
        text: "Nginx actúa como proxy inverso y la aplicación backend registra siempre la IP del proxy en lugar de la del cliente. ¿Qué directiva añades en el bloque `location`?",
        options: [
            "`proxy_set_header X-Real-IP $remote_addr;`",
            "`proxy_pass_header X-Real-IP;`",
            "`add_header X-Real-IP $remote_addr;`",
            "`proxy_set_header Host $remote_addr;`"
        ],
        correct: 0,
        justification: "`proxy_set_header` añade cabeceras a la petición enviada al backend. `add_header` actúa sobre la respuesta al cliente y `proxy_pass_header` deja pasar cabeceras de la respuesta del backend."
    }
]);
