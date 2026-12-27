// Práctica 3: servicios de aplicación, directorio y seguridad.
// La opción correcta va siempre la primera: la web baraja las opciones en cada test.
registrarPreguntas("practicas", 103, [
    // ===== P3.1 FTP =====
    {
        objetivo: "P3.1",
        text: "En `vsftpd.conf` tienes esta configuración. ¿Qué pasa con los usuarios incluidos en `chroot_list`?\n```bash\nchroot_local_user=YES\nchroot_list_enable=YES\nchroot_list_file=/etc/vsftpd/chroot_list\n```",
        options: ["Quedan libres: la lista es de excepciones", "Quedan encerrados y el resto libres", "No pueden conectarse por FTP", "Solo pueden descargar ficheros"],
        correct: 0,
        justification: "Con `chroot_local_user=YES` todos están enjaulados y la lista contiene a quienes se libran. Con `NO`, la lista sería la de los enjaulados."
    },
    {
        objetivo: "P3.1",
        text: "¿Qué efecto tiene `userlist_enable=YES` junto con `userlist_deny=NO` en vsftpd?",
        options: ["Solo pueden entrar los usuarios que están en user_list", "Los usuarios de user_list tienen prohibido el acceso", "La lista se ignora", "Los usuarios de user_list entran sin contraseña"],
        correct: 0,
        justification: "Con `userlist_deny=NO` la lista funciona como lista blanca. Con `YES`, el valor por defecto, es una lista negra."
    },
    {
        objetivo: "P3.1",
        text: "¿Para qué se pone `allow_writeable_chroot=YES` en vsftpd?",
        options: ["Para admitir jaulas cuya raíz sea escribible", "Para que el usuario pueda salir de su jaula", "Para permitir la escritura a usuarios anónimos", "Para que root pueda entrar por FTP"],
        correct: 0,
        justification: "Por seguridad, vsftpd rechaza por defecto a un usuario enjaulado cuya carpeta raíz sea escribible."
    },
    {
        objetivo: "P3.1",
        text: "¿Por qué se abren los puertos 40000-40100 en el cortafuegos para FTP?",
        options: ["Son los puertos de datos del modo pasivo", "Son los puertos de control de cada usuario", "Son los puertos del modo activo", "Son los puertos del FTP cifrado"],
        correct: 0,
        justification: "En modo pasivo el cliente abre la conexión de datos hacia un puerto que indica el servidor. El control va por el 21, y el modo activo usa el 20."
    },
    {
        objetivo: "P3.1",
        text: "En FTP activo, ¿quién inicia la conexión de datos?",
        options: ["El servidor, desde su puerto 20 hacia el cliente", "El cliente, hacia el puerto 20 del servidor", "El cliente, hacia un puerto alto del servidor", "El servidor, desde su puerto 21 hacia el cliente"],
        correct: 0,
        justification: "Por eso suele fallar si el cliente está tras un cortafuegos o NAT. En modo pasivo la inicia el cliente."
    },
    {
        objetivo: "P3.1",
        text: "En FreeBSD, los usuarios FTP tienen la shell `/sbin/nologin` y vsftpd los rechaza. ¿Qué hay que hacer?",
        options: ["Añadir /sbin/nologin a /etc/shells", "Añadirlos al grupo wheel", "Añadirlos a /etc/ftpusers", "Poner anonymous_enable=YES"],
        correct: 0,
        justification: "Se comprueba que la shell del usuario figure como válida en `/etc/shells`. `/etc/ftpusers` es una lista de usuarios a los que se deniega el FTP."
    },
    {
        objetivo: "P3.1",
        text: "¿Con qué se monta el servidor FTP de Windows Server en la práctica?",
        options: ["Con el servicio FTP de IIS", "Con el rol Servidor de archivos", "Con vsftpd para Windows", "Con el rol Acceso remoto"],
        correct: 0,
        justification: "Se crea un sitio FTP desde el Administrador de IIS y se autoriza al grupo `ftpgroup`."
    },

    // ===== P3.2 NFS y Samba =====
    {
        objetivo: "P3.2",
        text: "¿En qué fichero se definen las carpetas compartidas por NFS?",
        options: ["/etc/exports", "/etc/fstab", "/etc/nfs/shares", "/etc/samba/smb.conf"],
        correct: 0,
        justification: "`/etc/fstab` se usa para montar. Tras editar `/etc/exports` se aplica con `exportfs -ra`."
    },
    {
        objetivo: "P3.2",
        text: "¿Qué orden aplica los cambios de `/etc/exports` sin reiniciar el servicio en Linux?",
        options: ["exportfs -rav", "showmount -e", "mount -a", "testparm -s"],
        correct: 0,
        justification: "`-r` reexporta, `-a` todo y `-v` muestra el detalle. `showmount -e` solo lista lo exportado."
    },
    {
        objetivo: "P3.2",
        text: "¿Qué hace la opción `no_root_squash` en una exportación NFS?",
        options: ["El root del cliente conserva sus privilegios", "Impide que root monte la carpeta", "Convierte a todos los usuarios en anónimos", "Comprime los datos que envía root"],
        correct: 0,
        justification: "Es un riesgo de seguridad: por defecto (`root_squash`) root pasa a ser un usuario sin privilegios."
    },
    {
        objetivo: "P3.2",
        text: "¿Qué línea de `/etc/exports` es válida en FreeBSD para compartir con toda la red del laboratorio?",
        options: ["/srv/nfs_share -alldirs -maproot=root -network 192.168.26.0 -mask 255.255.255.0", "/srv/nfs_share 192.168.26.0/24(rw,sync,no_root_squash,no_subtree_check)", "/srv/nfs_share *(rw)", "[nfs_share] path=/srv/nfs_share hosts allow=192.168.26."],
        correct: 0,
        justification: "La sintaxis con paréntesis es la de Linux. `-maproot=root` equivale a `no_root_squash`."
    },
    {
        objetivo: "P3.2",
        text: "¿Qué puerto usa NFSv4?",
        options: ["TCP 2049", "TCP 445", "TCP 111", "TCP 139"],
        correct: 0,
        justification: "NFSv4 solo necesita el 2049. El 111 es rpcbind (necesario en NFSv3) y 445 y 139 son de Samba."
    },
    {
        objetivo: "P3.2",
        text: "¿Qué orden comprueba desde otro equipo qué carpetas exporta un servidor NFS?",
        options: ["showmount -e 192.168.26.10", "exportfs -v 192.168.26.10", "smbclient -L 192.168.26.10", "mount -o anon 192.168.26.10"],
        correct: 0,
        justification: "`exportfs` se ejecuta en el propio servidor y `smbclient -L` lista los recursos de Samba."
    },
    {
        objetivo: "P3.2",
        text: "¿Qué hay que hacer en Windows antes de poder usar `mount.exe -o anon \\\\192.168.26.10\\srv\\nfs_share N:`?",
        options: ["Activar el Cliente para NFS", "Instalar Samba para Windows", "Unir el equipo al dominio", "Abrir el puerto 3260"],
        correct: 0,
        justification: "El cliente NFS es una característica opcional. `-o anon` monta el recurso como usuario anónimo."
    },
    {
        objetivo: "P3.2",
        text: "¿Qué orden da de alta al usuario en la base de datos de contraseñas de Samba?",
        options: ["smbpasswd -a user_samba", "smbpasswd -e user_samba", "useradd user_samba", "passwd user_samba"],
        correct: 0,
        justification: "El usuario debe existir antes en el sistema. `-a` lo añade a Samba y `-e` lo habilita."
    },
    {
        objetivo: "P3.2",
        text: "¿Qué orden valida la sintaxis de `smb.conf`?",
        options: ["testparm", "smbstatus", "smbclient -L", "nmblookup"],
        correct: 0,
        justification: "`smbstatus` muestra las conexiones activas y `smbclient -L` los recursos de un servidor."
    },
    {
        objetivo: "P3.2",
        text: "¿Qué directiva de un recurso de Samba limita el acceso a un usuario concreto?",
        options: ["valid users = user_samba", "browsable = user_samba", "security = user_samba", "workgroup = user_samba"],
        correct: 0,
        justification: "`browsable` solo controla si el recurso se ve al explorar. `security = user` es el modo de autenticación global."
    },
    {
        objetivo: "P3.2",
        text: "¿Qué función tienen los servicios `smb` y `nmb`?",
        options: ["smb comparte los ficheros; nmb resuelve nombres NetBIOS", "smb resuelve nombres; nmb comparte impresoras", "smb es el cliente y nmb el servidor", "smb es para Windows y nmb para Linux"],
        correct: 0,
        justification: "`smbd` usa TCP 445 (y 139) y `nmbd` UDP 137 y 138."
    },
    {
        objetivo: "P3.2",
        text: "¿Cómo conectas desde Windows el recurso Samba a la unidad `S:`?",
        options: ["net use S: \\\\192.168.26.10\\samba_share /user:user_samba", "mount -t cifs S: \\\\192.168.26.10\\samba_share", "net share S: \\\\192.168.26.10\\samba_share", "smbclient S: \\\\192.168.26.10\\samba_share"],
        correct: 0,
        justification: "`net use S: /delete` lo desconecta. `net share` comparte una carpeta local."
    },

    // ===== P3.3 Web =====
    {
        objetivo: "P3.3",
        text: "Dos `VirtualHost *:80` comparten la misma IP. ¿Cómo sabe Apache qué web servir?",
        options: ["Por el nombre de la cabecera Host", "Por la IP del cliente", "Por el orden en que llegan las peticiones", "Por el DocumentRoot que pide el navegador"],
        correct: 0,
        justification: "Si no coincide ninguno, responde el primer VirtualHost definido. Es lo que ocurre al entrar por la IP."
    },
    {
        objetivo: "P3.3",
        text: "Sin un DNS configurado, ¿cómo consigues que el navegador de Windows abra `almendraslaavellana.com` en tu servidor?",
        options: ["Añadiendo el dominio al fichero hosts de Windows", "Añadiendo el dominio a ServerAlias en Apache", "Ejecutando ipconfig /renew", "Creando una carpeta con el nombre del dominio"],
        correct: 0,
        justification: "El fichero está en `C:\\Windows\\System32\\drivers\\etc\\hosts`. Después conviene vaciar la caché con `ipconfig /flushdns`. `ServerAlias` solo afecta al servidor."
    },
    {
        objetivo: "P3.3",
        text: "¿Qué orden comprueba la configuración de Apache en Rocky antes de reiniciarlo?",
        options: ["httpd -t", "nginx -t", "httpd -v", "systemctl test httpd"],
        correct: 0,
        justification: "En FreeBSD se usa `apachectl configtest`. `httpd -v` muestra la versión."
    },
    {
        objetivo: "P3.3",
        text: "¿Qué permite `AllowOverride All` en un bloque `<Directory>`?",
        options: ["Que los .htaccess cambien la configuración", "Que cualquier usuario escriba en esa carpeta", "Que se liste el contenido de la carpeta", "Que se siga cualquier enlace simbólico"],
        correct: 0,
        justification: "WordPress lo necesita para sus enlaces permanentes. Listar el contenido depende de `Options Indexes`."
    },
    {
        objetivo: "P3.3",
        text: "¿Qué hace esta línea de un VirtualHost?\n```bash\nSetHandler \"proxy:unix:/run/php-fpm/www.sock|fcgi://localhost\"\n```",
        options: ["Envía los ficheros .php a PHP-FPM a través de un socket Unix", "Convierte Apache en un proxy para los clientes", "Redirige el tráfico HTTP a HTTPS", "Guarda en caché las páginas PHP"],
        correct: 0,
        justification: "Está dentro de `<FilesMatch \\.php$>`. PHP-FPM ejecuta el código y Apache devuelve el resultado."
    },
    {
        objetivo: "P3.3",
        text: "Apache no arranca porque la dirección ya está en uso, y tienes nginx instalado. ¿Qué pasa?",
        options: ["nginx ya está ocupando el puerto 80", "Apache y nginx no pueden estar instalados a la vez", "Falta abrir el puerto 80 en el cortafuegos", "SELinux bloquea a los dos"],
        correct: 0,
        justification: "En la práctica se resuelve con `systemctl disable --now nginx`. Se pueden instalar los dos, pero no escuchar en el mismo puerto."
    },
    {
        objetivo: "P3.3",
        text: "¿En qué fichero de WordPress se indican la base de datos, el usuario y la contraseña?",
        options: ["wp-config.php", "config.inc.php", "configuration.php", "php.ini"],
        correct: 0,
        justification: "Se crea a partir de `wp-config-sample.php`. `configuration.php` es de Joomla y `config.inc.php` de Roundcube."
    },
    {
        objetivo: "P3.3",
        text: "¿Por qué se pone cada servicio de la práctica en su propio disco o partición?",
        options: ["Para que, si se llena, no afecte al resto del sistema", "Para que el servicio funcione más rápido", "Porque Apache y MariaDB no pueden compartir disco", "Para no tener que abrir puertos"],
        correct: 0,
        justification: "Es el particionado preventivo que exige el enunciado: evita que los usuarios de un servicio degraden todo el servidor."
    },

    // ===== P3.4 Bases de datos =====
    {
        objetivo: "P3.4",
        text: "¿Qué hace `bind-address = 0.0.0.0` en la configuración de MariaDB?",
        options: ["Hace que escuche en todas las interfaces", "Impide cualquier conexión de red", "Permite entrar sin contraseña", "Limita el acceso al propio servidor"],
        correct: 0,
        justification: "Con `127.0.0.1` solo se aceptarían conexiones locales. El usuario debe tener además permiso desde ese origen."
    },
    {
        objetivo: "P3.4",
        text: "En MariaDB creas `'user_db'@'192.168.26.%'`. ¿Desde dónde puede conectarse ese usuario?",
        options: ["Desde cualquier equipo de 192.168.26.0/24", "Solo desde el propio servidor", "Desde cualquier equipo de Internet", "Solo desde el equipo 192.168.26.1"],
        correct: 0,
        justification: "`%` es un comodín. Para MariaDB, `'user_db'@'localhost'` es una cuenta distinta."
    },
    {
        objetivo: "P3.4",
        text: "¿Qué puerto usa MariaDB / MySQL por defecto?",
        options: ["TCP 3306", "TCP 5432", "TCP 1433", "TCP 3389"],
        correct: 0,
        justification: "5432 es PostgreSQL, 1433 SQL Server y 3389 RDP."
    },
    {
        objetivo: "P3.4",
        text: "¿Qué registra `slow_query_log` con `long_query_time = 2`?",
        options: ["Las consultas que tardan más de 2 segundos", "Todas las consultas de los últimos 2 días", "Las 2 consultas más lentas de cada hora", "Las consultas con más de 2 tablas"],
        correct: 0,
        justification: "Todas las consultas las guarda el registro general (`general_log`)."
    },
    {
        objetivo: "P3.4",
        text: "¿Qué paquete permite a PHP conectarse a MariaDB en Rocky?",
        options: ["php-mysqlnd", "php-fpm", "php-gd", "php-mbstring"],
        correct: 0,
        justification: "`mysqlnd` aporta `mysqli` y PDO MySQL. `php-gd` es para imágenes y `php-fpm` ejecuta PHP como servicio."
    },
    {
        objetivo: "P3.4",
        text: "¿Qué sentencia da a un usuario todos los permisos solo sobre la base de datos `db_practica3`?",
        options: ["GRANT ALL PRIVILEGES ON db_practica3.* TO 'user_db'@'localhost';", "GRANT ALL PRIVILEGES ON *.* TO 'user_db'@'localhost';", "ALTER USER 'user_db'@'localhost' ALLOW db_practica3;", "INSERT INTO db_practica3 VALUES ('user_db');"],
        correct: 0,
        justification: "`db.*` son todas las tablas de esa base de datos; `*.*` serían todas las bases de datos del servidor."
    },

    // ===== P3.5 Proxy Squid =====
    {
        objetivo: "P3.5",
        text: "¿En qué puerto escucha Squid por defecto?",
        options: ["3128", "8080", "1080", "3260"],
        correct: 0,
        justification: "8080 es habitual en otros proxys, pero el de Squid es 3128. 1080 es SOCKS."
    },
    {
        objetivo: "P3.5",
        text: "En `squid.conf`, ¿qué pasa si `http_access allow all` va antes que `http_access deny denegados`?",
        options: ["No se bloquea nada: gana la primera que coincide", "Se bloquea igual, porque deny tiene prioridad", "Squid no arranca por el conflicto", "Se bloquea solo el tráfico HTTPS"],
        correct: 0,
        justification: "Las reglas `http_access` se evalúan en orden, así que las denegaciones tienen que ir antes."
    },
    {
        objetivo: "P3.5",
        text: "En la lista de dominios de Squid se escribe `.elpais.com`, con un punto delante. ¿Para qué?",
        options: ["Para incluir también los subdominios", "Para que el fichero quede oculto", "Para bloquear solo la portada", "Para indicar que es una expresión regular"],
        correct: 0,
        justification: "Con `dstdomain`, `.elpais.com` cubre el dominio y todos sus subdominios, como `www.elpais.com`."
    },
    {
        objetivo: "P3.5",
        text: "¿Qué tipo de ACL de Squid busca palabras dentro de la URL completa?",
        options: ["url_regex", "dstdomain", "src", "port"],
        correct: 0,
        justification: "`dstdomain` compara el dominio de destino y `src` la IP del cliente. Con `-i` no distingue mayúsculas."
    },
    {
        objetivo: "P3.5",
        text: "¿Qué caracteriza a un proxy transparente?",
        options: ["El cliente no configura nada: el tráfico se intercepta en la puerta de enlace", "El cliente escribe la IP y el puerto del proxy en el navegador", "El proxy no guarda nada en caché", "El proxy no puede bloquear páginas"],
        correct: 0,
        justification: "Con proxy explícito sí se configura el navegador (`192.168.26.10:3128`). El enunciado de la P3 pide el modo transparente."
    },
    {
        objetivo: "P3.5",
        text: "¿Qué directiva de Squid activa el modo transparente?",
        options: ["http_port 3128 intercept", "http_port 3128 hidden", "http_access allow transparent", "cache_dir intercept"],
        correct: 0,
        justification: "Además hay que redirigir en el cortafuegos el puerto 80 al 3128 y activar el reenvío de paquetes."
    },
    {
        objetivo: "P3.5",
        text: "Además de Squid, ¿qué necesita el servidor Linux para actuar como proxy transparente y puerta de enlace?",
        options: ["Reenvío IP y una regla que lleve el puerto 80 al 3128", "Un servidor DHCP y otro DNS en la misma máquina", "Una regla que abra el puerto 25", "Un certificado en cada servidor web visitado"],
        correct: 0,
        justification: "Los clientes lo usan como puerta de enlace y el cortafuegos desvía el tráfico web hacia Squid."
    },
    {
        objetivo: "P3.5",
        text: "¿Qué hace `squid -z`?",
        options: ["Crea las carpetas de la caché en disco", "Comprueba la sintaxis de squid.conf", "Borra los registros de acceso", "Detiene Squid"],
        correct: 0,
        justification: "Se ejecuta antes del primer arranque. La sintaxis se comprueba con `squid -k parse`."
    },
    {
        objetivo: "P3.5",
        text: "¿Por qué es más difícil filtrar HTTPS con un proxy transparente?",
        options: ["Porque el proxy recibe el contenido cifrado", "Porque HTTPS no usa TCP", "Porque Squid no puede escuchar en puertos mayores de 443", "Porque HTTPS no pasa por la puerta de enlace"],
        correct: 0,
        justification: "En modo transparente haría falta SSL Bump, con un certificado propio instalado en los clientes. Con proxy explícito el navegador envía `CONNECT dominio:443`, y al menos el dominio se puede bloquear."
    },

    // ===== P3.6 Git y Nextcloud =====
    {
        objetivo: "P3.6",
        text: "¿Qué tiene de particular un repositorio creado con `git init --bare`?",
        options: ["No tiene copia de trabajo, solo el historial", "No guarda historial, solo la última versión", "Solo admite un usuario", "Es de solo lectura"],
        correct: 0,
        justification: "Por eso es el tipo adecuado para recibir `push`. Por convención su nombre acaba en `.git`."
    },
    {
        objetivo: "P3.6",
        text: "¿Por qué protocolo se envían los `push` y `pull` al servidor Git de la práctica?",
        options: ["SSH", "HTTP", "FTP", "NFS"],
        correct: 0,
        justification: "Se usa el usuario `git` con autenticación por clave pública; no hace falta otro servicio."
    },
    {
        objetivo: "P3.6",
        text: "El servidor SSH usa el puerto 8022. ¿Dónde lo indicas en el cliente para que `git clone` funcione sin más opciones?",
        options: ["En ~/.ssh/config, con la opción Port", "En ~/.gitignore, con Port 8022", "En ~/.ssh/known_hosts", "En el fichero HEAD del repositorio"],
        correct: 0,
        justification: "Ahí se definen `Host`, `Port`, `User` e `IdentityFile`. Git usa el cliente SSH, así que respeta su fichero de configuración."
    },
    {
        objetivo: "P3.6",
        text: "Entras en Nextcloud por la IP y dice que accedes desde un dominio no de confianza. ¿Qué modificas?",
        options: ["trusted_domains en config.php", "ServerName en php.ini", "datadirectory en config.php", "AllowOverride en nextcloud.conf"],
        correct: 0,
        justification: "Hay que añadir la IP o el dominio con el que entras. `datadirectory` es la carpeta de los ficheros."
    },
    {
        objetivo: "P3.6",
        text: "¿Qué es `occ` en Nextcloud?",
        options: ["Su herramienta de línea de comandos", "Su cliente de escritorio", "Su base de datos integrada", "El módulo de Apache que lo publica"],
        correct: 0,
        justification: "Se ejecuta con el usuario del servidor web, por ejemplo `sudo -u apache php occ maintenance:install …`."
    },
    {
        objetivo: "P3.6",
        text: "En `config.php` de Nextcloud, ¿qué valor de `loglevel` registra más detalle?",
        options: ["0 (depuración)", "1 (información)", "2 (avisos)", "4 (errores fatales)"],
        correct: 0,
        justification: "Va de 0 (DEBUG) a 4 (FATAL). Es al revés que en ejabberd, donde el 5 es el más detallado."
    },
    {
        objetivo: "P3.6",
        text: "¿Quién debe ser el propietario de los ficheros de Nextcloud?",
        options: ["El usuario con el que se ejecuta el servidor web", "root, tanto en Rocky como en FreeBSD", "El usuario git", "El usuario mysql"],
        correct: 0,
        justification: "Es `apache` en Rocky y `www` en FreeBSD. PHP se ejecuta con ese usuario y necesita escribir en la carpeta de datos y en la configuración."
    },

    // ===== P3.7 Correo =====
    {
        objetivo: "P3.7",
        text: "En el servidor de correo de la práctica, ¿qué hace cada programa?",
        options: ["Postfix envía y recibe por SMTP; Dovecot permite leer el buzón por IMAP", "Postfix da acceso IMAP; Dovecot envía por SMTP", "Postfix es el antivirus; Dovecot es el webmail", "Postfix filtra el spam; Dovecot guarda la base de datos"],
        correct: 0,
        justification: "Roundcube es el webmail y usa los dos: SMTP para enviar e IMAP para leer."
    },
    {
        objetivo: "P3.7",
        text: "¿Qué puertos corresponden a SMTP, IMAP e IMAPS?",
        options: ["25, 143 y 993", "25, 110 y 995", "143, 25 y 993", "587, 993 y 143"],
        correct: 0,
        justification: "110 es POP3 y 995 POP3S. El 587 es el envío de clientes (submission)."
    },
    {
        objetivo: "P3.7",
        text: "¿Cómo funciona una lista gris (greylisting) como Postgrey?",
        options: ["Rechaza temporalmente el primer intento de un desconocido", "Rechaza siempre los correos de IP que figuran en una lista pública", "Analiza el contenido y puntúa el correo", "Marca como spam los correos sin asunto"],
        correct: 0,
        justification: "Muchos emisores de spam no reintentan. Las IP de listas públicas son las listas negras (RBL) y la puntuación la hace SpamAssassin."
    },
    {
        objetivo: "P3.7",
        text: "¿Qué hace `reject_rbl_client zen.spamhaus.org` en Postfix?",
        options: ["Rechaza a los clientes cuya IP está en la lista negra de Spamhaus", "Reenvía el spam a Spamhaus", "Aplica la lista gris a los correos de Spamhaus", "Permite solo los correos comprobados por Spamhaus"],
        correct: 0,
        justification: "RBL = Realtime Blackhole List, una lista negra que se consulta por DNS."
    },
    {
        objetivo: "P3.7",
        text: "¿Para qué sirve `reject_unauth_destination` en Postfix?",
        options: ["Para no actuar como relay abierto hacia dominios ajenos", "Para rechazar destinatarios que no existen en LDAP", "Para rechazar los adjuntos peligrosos", "Para obligar a usar TLS"],
        correct: 0,
        justification: "Rechaza el correo externo dirigido a dominios que no gestiona. Un relay abierto acaba usándose para enviar spam."
    },
    {
        objetivo: "P3.7",
        text: "¿Por qué los correos enviados desde la red del laboratorio no pasan por Postgrey ni por las listas negras?",
        options: ["Porque permit_mynetworks los acepta antes", "Porque Postgrey solo analiza HTTPS", "Porque el puerto 25 está cerrado para ellos", "Porque Dovecot los intercepta antes"],
        correct: 0,
        justification: "Las restricciones se evalúan en orden y la red 192.168.26.0/24 está en `mynetworks`."
    },
    {
        objetivo: "P3.7",
        text: "¿Qué diferencia hay entre `main.cf` y `master.cf` de Postfix?",
        options: ["main.cf tiene los parámetros; master.cf, los servicios", "main.cf es para el envío y master.cf para la recepción", "main.cf es el original y master.cf su copia de seguridad", "main.cf es de Postfix y master.cf de Dovecot"],
        correct: 0,
        justification: "Por eso el filtro de SpamAssassin (`content_filter` en el servicio smtp y el servicio `pipe`) se define en `master.cf`."
    },
    {
        objetivo: "P3.7",
        text: "¿Qué orden cambia un parámetro de `main.cf` desde la terminal?",
        options: ["postconf -e \"parametro = valor\"", "postconf -n \"parametro = valor\"", "postfix check \"parametro = valor\"", "postalias \"parametro = valor\""],
        correct: 0,
        justification: "`postconf -n` muestra los parámetros distintos de los predeterminados y `postfix check` busca errores."
    },
    {
        objetivo: "P3.7",
        text: "¿Qué cadenas estándar se usan para probar el antispam y el antivirus?",
        options: ["GTUBE para el antispam y EICAR para el antivirus", "EICAR para el antispam y GTUBE para el antivirus", "RBL para el antispam y SPF para el antivirus", "HELO para el antispam y DATA para el antivirus"],
        correct: 0,
        justification: "Las dos son inofensivas, pero todos los programas las detectan. GTUBE produce `X-Spam-Flag: YES`."
    },
    {
        objetivo: "P3.7",
        text: "`clamd` no arranca en una instalación nueva. ¿Qué hay que hacer primero?",
        options: ["Descargar las firmas con freshclam", "Ejecutar sa-update como root", "Reiniciar Postfix", "Crear los buzones Maildir"],
        correct: 0,
        justification: "Sin base de firmas, clamd no arranca. `sa-update` actualiza las reglas de SpamAssassin."
    },
    {
        objetivo: "P3.7",
        text: "¿Qué papel tiene `clamav-milter`?",
        options: ["Conecta Postfix con clamd para analizar el correo", "Actualiza las firmas del antivirus", "Guarda los correos infectados en Maildir", "Muestra el antivirus en Roundcube"],
        correct: 0,
        justification: "Con `OnInfected Reject`, Postfix rechaza el correo con un error 550 durante la conexión, y no llega al buzón."
    },
    {
        objetivo: "P3.7",
        text: "Un servidor SMTP responde con un código 4xx. ¿Qué significa?",
        options: ["Error temporal: el emisor debe reintentarlo más tarde", "Error permanente: no hay que reintentarlo", "El correo se ha aceptado", "El servidor espera el contenido del mensaje"],
        correct: 0,
        justification: "2xx es éxito, 354 pide los datos, 4xx es un fallo temporal (lo usa la lista gris) y 5xx un fallo permanente."
    },
    {
        objetivo: "P3.7",
        text: "¿Qué hace `home_mailbox = Maildir/` en Postfix?",
        options: ["Guarda cada correo en un fichero distinto", "Guarda todos los correos en un único fichero", "Envía una copia de cada correo a root", "Almacena el correo en MariaDB"],
        correct: 0,
        justification: "Maildir tiene las subcarpetas `new`, `cur` y `tmp`. El formato de un solo fichero es mbox. La barra final es la que indica Maildir."
    },
    {
        objetivo: "P3.7",
        text: "Al instalar Postfix en FreeBSD, ¿por qué se desactiva Sendmail?",
        options: ["Porque los dos necesitan el puerto 25", "Porque Sendmail borra los buzones Maildir", "Porque Sendmail solo funciona en Linux", "Porque Postfix usa Sendmail como antivirus"],
        correct: 0,
        justification: "Se hace con `sysrc sendmail_enable=\"NO\"` y las demás variables de Sendmail."
    },
    {
        objetivo: "P3.7",
        text: "¿Qué servidor de correo se usa en Windows Server en la práctica?",
        options: ["hMailServer", "Postfix", "Openfire", "Exchange Online"],
        correct: 0,
        justification: "hMailServer da SMTP e IMAP, y Roundcube se publica en IIS con PHP por FastCGI. Openfire es el servidor de chat."
    },

    // ===== P3.8 Groupware =====
    {
        objetivo: "P3.8",
        text: "¿Qué protocolos usa SOGo para sincronizar calendarios y contactos?",
        options: ["CalDAV para calendarios y CardDAV para contactos", "IMAP para calendarios y SMTP para contactos", "CardDAV para calendarios y CalDAV para contactos", "LDAP para calendarios y XMPP para contactos"],
        correct: 0,
        justification: "El correo lo gestiona con IMAP y SMTP. ActiveSync se usa para los dispositivos móviles."
    },
    {
        objetivo: "P3.8",
        text: "SOGo escucha en `127.0.0.1:20000`. ¿Cómo se accede a él desde el anfitrión?",
        options: ["A través de Apache, como proxy inverso", "Directamente en http://192.168.26.10:20000", "Con un cliente IMAP en el puerto 143", "Por medio de Squid"],
        correct: 0,
        justification: "Al escuchar solo en local no es accesible desde fuera. Apache publica `/SOGo` y reenvía las peticiones."
    },
    {
        objetivo: "P3.8",
        text: "¿Para qué usa SOGo `memcached`?",
        options: ["Como caché en memoria de sesiones y datos", "Para guardar de forma permanente los calendarios", "Para enviar las invitaciones por correo", "Para cifrar las contraseñas"],
        correct: 0,
        justification: "Escucha en el puerto 11211 y se limita a local. Los datos permanentes están en MariaDB o PostgreSQL."
    },
    {
        objetivo: "P3.8",
        text: "¿Qué significa la línea `ProxyPass /SOGo/WebServerResources/ !`?",
        options: ["Que Apache sirve esa ruta sin usar el proxy", "Que esa ruta queda bloqueada", "Que esa ruta tiene prioridad en el proxy", "Que esa ruta exige autenticación"],
        correct: 0,
        justification: "`!` excluye la ruta del proxy. Debe ir antes de la regla general `ProxyPass /SOGo`."
    },
    {
        objetivo: "P3.8",
        text: "¿Qué ventaja tiene crear un tablespace en PostgreSQL para SOGo?",
        options: ["Permite guardar su base de datos en otro disco sin mover el resto", "Permite acceder a la base de datos sin contraseña", "Convierte la base de datos a MariaDB", "Hace una copia de seguridad automática"],
        correct: 0,
        justification: "`CREATE TABLESPACE … LOCATION '/var/db/sogo/pgsql'` sitúa los datos en el disco dedicado."
    },
    {
        objetivo: "P3.8",
        text: "¿Qué orden muestra si a un programa como `/usr/sbin/sogod` le falta alguna biblioteca?",
        options: ["ldd", "ldconfig", "lsof", "strip"],
        correct: 0,
        justification: "Las que faltan aparecen como «not found». `ldconfig` actualiza la caché de bibliotecas tras añadir una ruta en `/etc/ld.so.conf.d/`."
    },

    // ===== P3.9 Chat =====
    {
        objetivo: "P3.9",
        text: "¿Qué protocolo usan ejabberd y Openfire?",
        options: ["XMPP", "IRC", "SIP", "SMTP"],
        correct: 0,
        justification: "XMPP (antes Jabber) es un protocolo abierto basado en XML. Pidgin y Gajim son clientes."
    },
    {
        objetivo: "P3.9",
        text: "¿Para qué sirve cada puerto de ejabberd: 5222, 5269 y 5280?",
        options: ["5222 clientes, 5269 otros servidores y 5280 web de administración", "5222 web de administración, 5269 clientes y 5280 otros servidores", "5222 otros servidores, 5269 web de administración y 5280 clientes", "5222 mensajes, 5269 ficheros y 5280 llamadas"],
        correct: 0,
        justification: "c2s (cliente-servidor) 5222, s2s (servidor-servidor) 5269 y HTTP/WebSocket 5280."
    },
    {
        objetivo: "P3.9",
        text: "¿Qué orden crea un usuario de chat en ejabberd?",
        options: ["ejabberdctl register chatuser1 almendraslaavellana.com contraseña", "useradd chatuser1@almendraslaavellana.com", "ejabberdctl adduser chatuser1 almendraslaavellana.com", "ejabberd --new-user chatuser1"],
        correct: 0,
        justification: "El orden es usuario, dominio y contraseña. Se comprueba con `ejabberdctl registered_users almendraslaavellana.com`."
    },
    {
        objetivo: "P3.9",
        text: "¿Cómo se llama y qué forma tiene el identificador de un usuario XMPP?",
        options: ["JID: usuario@dominio/recurso", "DN: uid=usuario,dc=dominio", "IQN: iqn.fecha.dominio:usuario", "UPN: DOMINIO\\usuario"],
        correct: 0,
        justification: "El recurso distingue los dispositivos de un mismo usuario. DN es de LDAP e IQN de iSCSI."
    },
    {
        objetivo: "P3.9",
        text: "¿En qué lenguaje y con qué base de datos integrada funciona ejabberd?",
        options: ["Erlang y Mnesia", "Java y H2", "PHP y SQLite", "Python y Redis"],
        correct: 0,
        justification: "Openfire, el usado en Windows, está escrito en Java y por eso necesita el JRE."
    },
    {
        objetivo: "P3.9",
        text: "El cliente no conecta por STARTTLS y el log de ejabberd muestra `no_certfile`. ¿Qué falta?",
        options: ["Configurar un certificado en certfiles", "Abrir el puerto 443", "Registrar de nuevo a los usuarios", "Instalar Java"],
        correct: 0,
        justification: "En la práctica se crea uno autofirmado con `openssl req -x509 …` y se une con la clave en `server.pem`."
    },

    // ===== P3.10 LDAP y Active Directory =====
    {
        objetivo: "P3.10",
        text: "En `uid=ldapuser1,ou=People,dc=almendraslaavellana,dc=com`, ¿qué representa el conjunto?",
        options: ["El DN, el nombre único de la entrada", "La contraseña cifrada del usuario", "El esquema del directorio", "El grupo al que pertenece el usuario"],
        correct: 0,
        justification: "`ou` es una unidad organizativa y `dc` un componente del dominio."
    },
    {
        objetivo: "P3.10",
        text: "¿Qué formato tienen los ficheros que se cargan con `ldapadd -f`?",
        options: ["LDIF", "YAML", "CSV", "JSON"],
        correct: 0,
        justification: "LDIF = LDAP Data Interchange Format. YAML es el formato de `ejabberd.yml`."
    },
    {
        objetivo: "P3.10",
        text: "¿Qué indican `-x`, `-D` y `-w` en `ldapadd -x -D \"cn=admin,…\" -w clave -f base.ldif`?",
        options: ["Autenticación simple, DN de acceso y contraseña", "Modo de prueba, dominio y tiempo de espera", "Exportar, directorio y sobrescribir", "Cifrado, depuración y base de búsqueda"],
        correct: 0,
        justification: "Con `-W` pediría la contraseña de forma interactiva. La base de búsqueda es `-b`, en `ldapsearch`."
    },
    {
        objetivo: "P3.10",
        text: "¿Qué orden genera el hash de la contraseña del administrador de OpenLDAP?",
        options: ["slappasswd", "ldappasswd", "slaptest", "smbpasswd"],
        correct: 0,
        justification: "`ldappasswd` cambia la contraseña de una entrada del directorio y `slaptest` comprueba la configuración."
    },
    {
        objetivo: "P3.10",
        text: "¿Qué orden cambia la contraseña de `ldapuser1` en el servidor LDAP?",
        options: ["ldappasswd", "slappasswd", "ldapsearch", "slapcat"],
        correct: 0,
        justification: "Es el cambio de contraseña en vivo que pide la evaluación. `slappasswd` solo imprime un hash."
    },
    {
        objetivo: "P3.10",
        text: "`getent passwd ldapuser1` muestra al usuario, pero no está en `/etc/passwd`. ¿Por qué?",
        options: ["Porque NSS también consulta LDAP", "Porque getent lee solo /etc/shadow", "Porque el usuario se creó con useradd -r", "Porque PAM lo ha copiado al fichero"],
        correct: 0,
        justification: "NSS decide dónde se buscan los usuarios y grupos (`passwd: files ldap`). PAM se encarga de autenticarlos."
    },
    {
        objetivo: "P3.10",
        text: "En la autenticación LDAP del sistema, ¿qué hace NSS y qué hace PAM?",
        options: ["NSS obtiene los datos de usuarios y grupos; PAM comprueba la contraseña", "NSS comprueba la contraseña; PAM obtiene los datos de usuarios", "NSS cifra la conexión; PAM crea la base de datos", "NSS es el servidor y PAM el cliente"],
        correct: 0,
        justification: "En FreeBSD `nslcd` sirve las consultas; en Rocky se puede usar SSSD con `authselect`."
    },
    {
        objetivo: "P3.10",
        text: "¿Qué puertos usan LDAP y LDAPS?",
        options: ["389 y 636", "636 y 389", "88 y 464", "3268 y 443"],
        correct: 0,
        justification: "636 es LDAP sobre TLS. 88 es Kerberos y 3268 el catálogo global de Active Directory."
    },
    {
        objetivo: "P3.10",
        text: "En PowerShell, ¿qué orden promueve Windows Server a controlador de dominio de un bosque nuevo?",
        options: ["Install-ADDSForest", "Install-WindowsFeature AD-Domain-Services", "New-ADOrganizationalUnit", "Add-Computer"],
        correct: 0,
        justification: "`Install-WindowsFeature` solo instala el rol. `Add-Computer` une un equipo a un dominio ya existente."
    },
    {
        objetivo: "P3.10",
        text: "¿Qué servicio necesita Active Directory para que los equipos localicen el controlador de dominio?",
        options: ["DNS", "DHCP", "FTP", "NFS"],
        correct: 0,
        justification: "Por eso se instala con `-InstallDns` y el servidor se usa a sí mismo como DNS."
    },

    // ===== P3.11 Router, cortafuegos y VPN =====
    {
        objetivo: "P3.11",
        text: "¿Qué tipo de claves usa WireGuard y qué se pone en cada extremo?",
        options: ["Un par de claves por extremo; se intercambian las públicas", "Una única clave compartida con usuario y contraseña", "Certificados firmados por una CA en los dos extremos", "La clave privada del servidor se copia al cliente"],
        correct: 0,
        justification: "`PrivateKey` va en `[Interface]` y `PublicKey` (la del otro) en `[Peer]`. OpenVPN es el que suele usar certificados."
    },
    {
        objetivo: "P3.11",
        text: "¿Qué puerto y protocolo usa WireGuard en la práctica?",
        options: ["UDP 51820", "TCP 51820", "UDP 1194", "TCP 443"],
        correct: 0,
        justification: "WireGuard solo funciona sobre UDP. 1194/UDP es el puerto de OpenVPN."
    },
    {
        objetivo: "P3.11",
        text: "¿Qué orden genera el par de claves del servidor WireGuard?",
        options: ["wg genkey | tee server_private.key | wg pubkey > server_public.key", "ssh-keygen -t wireguard", "openssl req -x509 -newkey rsa:2048", "wg pubkey | tee server_public.key | wg genkey > server_private.key"],
        correct: 0,
        justification: "La clave pública se calcula a partir de la privada, por eso `genkey` va primero."
    },
    {
        objetivo: "P3.11",
        text: "En el `[Peer]` del cliente aparece `AllowedIPs = 10.8.0.0/24, 192.168.26.0/24`. ¿Qué significa?",
        options: ["Que el tráfico hacia esas redes se envía por el túnel", "Que solo esas redes pueden conectarse al cliente", "Que el cliente usará una IP de cada red", "Que esas redes quedan bloqueadas"],
        correct: 0,
        justification: "`AllowedIPs` sirve a la vez de tabla de rutas y de filtro. Con `0.0.0.0/0` pasaría todo el tráfico por la VPN."
    },
    {
        objetivo: "P3.11",
        text: "¿Cómo se levanta la interfaz `wg0` y se deja activa en cada arranque?",
        options: ["systemctl enable --now wg-quick@wg0", "systemctl enable --now wireguard", "wg show wg0", "ip link delete wg0"],
        correct: 0,
        justification: "Lee `/etc/wireguard/wg0.conf`. `wg show` solo muestra el estado, incluido el último handshake."
    },
    {
        objetivo: "P3.11",
        text: "¿Qué permisos debe tener `/etc/wireguard/wg0.conf` y por qué?",
        options: ["600, porque contiene la clave privada", "644, para que lo lean los clientes", "755, porque es un ejecutable", "777, para que lo modifique wg-quick"],
        correct: 0,
        justification: "Solo root debe poder leerlo. Quien obtenga la clave privada puede suplantar al servidor."
    },
    {
        objetivo: "P3.11",
        text: "¿Qué cortafuegos se usa en FreeBSD y en qué fichero están sus reglas?",
        options: ["PF, en /etc/pf.conf", "firewalld, en /etc/firewalld", "nftables, en /etc/nftables.conf", "PF, en /etc/rc.firewall"],
        correct: 0,
        justification: "Se gestiona con `pfctl`. firewalld y nftables son de Linux."
    },
    {
        objetivo: "P3.11",
        text: "¿Qué orden comprueba la sintaxis de `pf.conf` sin aplicar las reglas?",
        options: ["pfctl -nf /etc/pf.conf", "pfctl -f /etc/pf.conf", "pfctl -s rules", "pfctl -d"],
        correct: 0,
        justification: "`-n` solo analiza. `-f` carga las reglas, `-s rules` las muestra y `-d` desactiva PF."
    },
    {
        objetivo: "P3.11",
        text: "En PF, si varias reglas coinciden con un paquete, ¿cuál se aplica?",
        options: ["La última, salvo que una anterior lleve quick", "Siempre la primera que coincide con el paquete", "Siempre la más restrictiva", "La que tenga log"],
        correct: 0,
        justification: "`quick` detiene la evaluación en esa regla. Es la diferencia clave con iptables, donde manda la primera coincidencia."
    },
    {
        objetivo: "P3.11",
        text: "¿Qué consigue esta parte de una regla de PF?\n```bash\nkeep state (max-src-conn-rate 3/60, overload <ssh_abuse> flush global)\n```",
        options: ["Bloquea a quien supere 3 conexiones en 60 segundos", "Permite un máximo de 60 usuarios SSH", "Cierra las conexiones SSH a los 3 minutos", "Registra 3 de cada 60 paquetes"],
        correct: 0,
        justification: "Frena los ataques de fuerza bruta. Otra regla bloquea el tráfico de esa tabla, y se consulta con `pfctl -t ssh_abuse -T show`."
    },
    {
        objetivo: "P3.11",
        text: "¿Cómo se ven en tiempo real los paquetes que PF registra?",
        options: ["tcpdump -n -e -ttt -i pflog0", "tail -f /var/log/pflog", "journalctl -k -f", "pfctl -s all"],
        correct: 0,
        justification: "`pflog0` es una interfaz virtual. `/var/log/pflog` está en formato binario, así que `tail` no sirve: se lee con `tcpdump -r`."
    },
    {
        objetivo: "P3.11",
        text: "¿Qué parámetro del kernel convierte un servidor Linux en router IPv4?",
        options: ["net.ipv4.ip_forward = 1", "net.ipv4.conf.all.rp_filter = 0", "net.ipv4.tcp_syncookies = 1", "net.ipv4.icmp_echo_ignore_all = 1"],
        correct: 0,
        justification: "Permite pasar paquetes de una interfaz a otra. Para que sea permanente se guarda en `/etc/sysctl.d/`."
    },
    {
        objetivo: "P3.11",
        text: "¿Qué hace el masquerading (`firewall-cmd --add-masquerade`)?",
        options: ["Cambia la IP de origen por la del router", "Oculta los puertos abiertos del servidor", "Cifra el tráfico entre las dos redes", "Cambia la IP de destino por la de un servidor interno"],
        correct: 0,
        justification: "Es NAT de origen (SNAT) con IP dinámica. Cambiar el destino es DNAT, es decir, redirección de puertos."
    },
    {
        objetivo: "P3.11",
        text: "¿Qué servicio perimetral se monta en Windows Server y con qué rol?",
        options: ["Enrutamiento con NAT (Acceso remoto)", "La VPN, con WireGuard como servicio", "El cortafuegos, con PF", "El proxy, con el rol IIS"],
        correct: 0,
        justification: "El enunciado pide un servicio distinto en cada sistema: VPN en Rocky, cortafuegos en FreeBSD y router en Windows."
    },
    {
        objetivo: "P3.11",
        text: "Para probar el router de Windows pones 192.168.26.12 como puerta de enlace del anfitrión y ejecutas `tracert 8.8.8.8`. ¿Qué confirma que funciona?",
        options: ["Que el primer salto sea 192.168.26.12", "Que haya un único salto", "Que el primer salto sea 192.168.26.1", "Que todos los saltos den tiempo de espera agotado"],
        correct: 0,
        justification: "El primer salto es la puerta de enlace. Conviene desactivar el Wi-Fi para que el tráfico no salga por otro camino."
    }
]);
