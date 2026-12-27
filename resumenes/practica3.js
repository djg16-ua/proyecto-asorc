registrarResumen(103, {
    intro: "Servicios de aplicación, directorio y seguridad: ficheros, web, bases de datos, proxy, colaboración, correo, chat, LDAP y perímetro de red. El enunciado repite tres exigencias en todos: un disco o partición propia por servicio, registros detallados en su propio fichero y una prueba desde el anfitrión.",
    secciones: [
        {
            titulo: "Requisitos comunes y puertos",
            objetivo: "P3.1",
            bloques: [
                "Particionado preventivo: cada servicio guarda sus datos en un disco o partición aparte. Si un usuario lo llena, se para ese servicio, pero no el sistema.",
                { tabla: { cabecera: ["Servicio", "Puerto"], filas: [
                    ["FTP", "TCP 21 control, 20 datos en activo, 40000-40100 en pasivo"],
                    ["NFSv4", "TCP 2049"],
                    ["Samba", "TCP 445 y 139; UDP 137 y 138"],
                    ["Web", "TCP 80 y 443"],
                    ["MariaDB / PostgreSQL", "TCP 3306 / 5432"],
                    ["Squid", "TCP 3128"],
                    ["SMTP / submission / SMTPS", "TCP 25 / 587 / 465"],
                    ["IMAP / IMAPS", "TCP 143 / 993"],
                    ["SOGo / memcached", "TCP 20000 / 11211, solo en local"],
                    ["XMPP", "TCP 5222 clientes, 5269 servidores, 5280 web"],
                    ["LDAP / LDAPS", "TCP 389 / 636"],
                    ["WireGuard", "UDP 51820"]
                ] } },
                { aviso: "En los ejemplos, los comentarios a la derecha son explicaciones. vsftpd, Postfix y Apache no los admiten en la misma línea que la directiva: no los copies tal cual." },
                { clave: "Los puertos y «para qué se aísla cada servicio en su disco» son preguntas casi seguras." }
            ]
        },
        {
            titulo: "FTP con vsftpd",
            objetivo: "P3.1",
            bloques: [
                "La demostración pide dos usuarios: uno enjaulado en su carpeta y otro libre.",
                { codigo: String.raw`# /etc/vsftpd/vsftpd.conf      (FreeBSD: /usr/local/etc/vsftpd.conf)
anonymous_enable=NO
local_enable=YES
write_enable=YES

chroot_local_user=YES           # todos enjaulados...
chroot_list_enable=YES          # ...salvo los de la lista
chroot_list_file=/etc/vsftpd/chroot_list
allow_writeable_chroot=YES      # admite una jaula con escritura

userlist_enable=YES
userlist_deny=NO                # user_list pasa a ser lista blanca

pasv_enable=YES
pasv_min_port=40000
pasv_max_port=40100

log_ftp_protocol=YES
xferlog_std_format=NO` },
                { tabla: { cabecera: ["chroot_local_user", "Quién está en chroot_list"], filas: [["YES", "Los que quedan libres"], ["NO", "Los que quedan enjaulados"]] } },
                { tabla: { cabecera: ["Modo", "Quién abre la conexión de datos"], filas: [["Activo", "El servidor, desde su puerto 20, hacia el cliente. Falla con NAT o cortafuegos en el cliente"], ["Pasivo", "El cliente, hacia un puerto alto del servidor"]] } },
                { lista: [
                    "FreeBSD: si el usuario tiene la shell `/sbin/nologin`, hay que añadirla a `/etc/shells`.",
                    "`/etc/ftpusers` es una lista de usuarios a los que se deniega el FTP.",
                    "Windows: servicio FTP de IIS."
                ] },
                { clave: "Con `chroot_local_user=YES`, la lista es de excepciones. Con `userlist_deny=NO`, solo entran los de la lista." }
            ]
        },
        {
            titulo: "NFS",
            objetivo: "P3.2",
            bloques: [
                { codigo: String.raw`# Linux: /etc/exports
/srv/nfs_share 192.168.26.0/24(rw,sync,no_root_squash,no_subtree_check)
exportfs -rav                  # aplicar los cambios
showmount -e 192.168.26.10     # ver lo que exporta un servidor

# FreeBSD: /etc/exports, con otra sintaxis
/srv/nfs_share -alldirs -maproot=root -network 192.168.26.0 -mask 255.255.255.0
service mountd reload

# Clientes
mount -t nfs 192.168.26.10:/srv/nfs_share /mnt
mount.exe -o anon \\192.168.26.10\srv\nfs_share N:   # Windows, con Cliente para NFS` },
                { tabla: { cabecera: ["Opción", "Efecto"], filas: [
                    ["`rw` / `ro`", "Lectura y escritura / solo lectura"],
                    ["`sync`", "Confirma cuando los datos están en disco"],
                    ["`root_squash` (por defecto)", "Convierte al root del cliente en usuario anónimo"],
                    ["`no_root_squash`", "Root sigue siendo root: es un riesgo"],
                    ["`no_subtree_check`", "No comprueba que el fichero siga en el subárbol"]
                ] } },
                { aviso: "En Linux no dejes un espacio entre la red y el paréntesis: `red (rw)` aplica las opciones a todo el mundo." }
            ]
        },
        {
            titulo: "Samba",
            objetivo: "P3.2",
            bloques: [
                { codigo: String.raw`# /etc/samba/smb.conf        (FreeBSD: /usr/local/etc/smb4.conf)
[global]
   workgroup = WORKGROUP
   security = user
   passdb backend = tdbsam
   map to guest = bad user
[samba_share]
   path = /srv/samba_share
   valid users = user_samba
   read only = no
   browsable = yes
   create mask = 0664

testparm -s                    # comprobar la sintaxis
smbpasswd -a user_samba        # alta en Samba (debe existir en el sistema)
smbpasswd -e user_samba        # habilitar
systemctl enable --now smb nmb

net use S: \\192.168.26.10\samba_share /user:user_samba   # Windows
net use S: /delete` },
                "Con SELinux activo, la carpeta necesita la etiqueta `samba_share_t`.",
                { clave: "`smb` comparte los ficheros (TCP 445 y 139) y `nmb` resuelve nombres NetBIOS (UDP 137 y 138). `valid users` limita el acceso; `browsable` solo la visibilidad." }
            ]
        },
        {
            titulo: "Servidor web y CMS",
            objetivo: "P3.3",
            bloques: [
                "Dos dominios en la misma IP, cada uno con un CMS distinto (WordPress y Joomla). Apache elige el sitio por la cabecera Host de la petición.",
                { codigo: String.raw`# /etc/httpd/conf.d/almendras.conf
<VirtualHost *:80>
    ServerName almendraslaavellana.com
    ServerAlias www.almendraslaavellana.com
    DocumentRoot /var/www/almendraslaavellana.com
    <Directory /var/www/almendraslaavellana.com>
        AllowOverride All          # permite .htaccess
        Require all granted
    </Directory>
    <FilesMatch \.php$>
        SetHandler "proxy:unix:/run/php-fpm/www.sock|fcgi://localhost"
    </FilesMatch>
    ErrorLog  /var/log/httpd/almendras_error.log
</VirtualHost>

httpd -t                   # FreeBSD: apachectl configtest` },
                { lista: [
                    "Si ningún ServerName coincide, responde el primer VirtualHost.",
                    "Sin DNS, se añade `IP dominio` a `C:\\Windows\\System32\\drivers\\etc\\hosts` y se ejecuta `ipconfig /flushdns`.",
                    "PHP-FPM ejecuta el PHP y Apache le pasa los .php por un socket.",
                    "WordPress guarda la conexión a la base de datos en `wp-config.php` y Joomla en `configuration.php`.",
                    "SELinux: etiqueta `httpd_sys_content_t` y booleano `httpd_can_network_connect_db`."
                ] },
                { aviso: "nginx y Apache no pueden usar a la vez el puerto 80. En la práctica se desactiva nginx." }
            ]
        },
        {
            titulo: "Base de datos y PHP",
            objetivo: "P3.4",
            bloques: [
                "Se pide una base de datos, un usuario, una tabla con datos y un script PHP que los muestre. XAMPP está prohibido, y cada motor solo puede usarse en uno de los tres sistemas.",
                { codigo: String.raw`# Configuración de MariaDB
[mysqld]
bind-address = 0.0.0.0            # escucha en todas las interfaces
general_log = 1                   # todas las consultas
slow_query_log = 1
long_query_time = 2               # lentas: más de 2 segundos

CREATE DATABASE db_practica3;
CREATE USER 'user_db'@'192.168.26.%' IDENTIFIED BY '...';
GRANT ALL PRIVILEGES ON db_practica3.* TO 'user_db'@'192.168.26.%';
FLUSH PRIVILEGES;` },
                { codigo: String.raw`<?php
$c = new mysqli("localhost", "user_db", "...", "db_practica3");
$r = $c->query("SELECT nombre FROM productos");
while ($f = $r->fetch_assoc()) echo $f["nombre"] . "<br>";` },
                { clave: "Para MariaDB, `'user_db'@'localhost'` y `'user_db'@'192.168.26.%'` son cuentas distintas. PHP necesita el paquete `php-mysqlnd`." }
            ]
        },
        {
            titulo: "Proxy Squid: explícito y transparente",
            objetivo: "P3.5",
            bloques: [
                "El enunciado pide proxy transparente: el servidor sustituye al router como puerta de enlace.",
                { tabla: { cabecera: ["", "Explícito", "Transparente"], filas: [
                    ["Navegador del cliente", "Se configura IP y puerto 3128", "No se toca"],
                    ["Puerta de enlace del cliente", "La de siempre", "El servidor proxy"],
                    ["Directiva", "`http_port 3128`", "`http_port 3128 intercept`"],
                    ["Cortafuegos", "Abrir el 3128", "Redirigir el 80 al 3128"],
                    ["¿El usuario puede evitarlo?", "Sí, si cambia el navegador", "No"],
                    ["HTTPS", "Con el método CONNECT", "Requiere SSL Bump y un certificado en cada cliente"]
                ] } },
                { codigo: String.raw`# Montaje transparente en Rocky
sysctl -w net.ipv4.ip_forward=1
firewall-cmd --permanent --add-masquerade
firewall-cmd --permanent --add-forward-port=port=80:proto=tcp:toport=3128
firewall-cmd --reload` },
                { aviso: "Si en tu memoria configuraste el proxy en el navegador, eso es modo explícito. Ten clara la diferencia, porque el enunciado pide el transparente." }
            ]
        },
        {
            titulo: "Proxy Squid: reglas y caché",
            objetivo: "P3.5",
            bloques: [
                { codigo: String.raw`# /etc/squid/squid.conf
acl localnet src 192.168.26.0/24
acl dominios dstdomain "/etc/squid/blocked_domains.acl"
acl palabras url_regex -i "/etc/squid/blocked_keywords.acl"

http_access deny dominios        # primero los bloqueos
http_access deny palabras
http_access allow localnet       # después los permisos
http_access deny all             # y al final, todo lo demás

cache_mem 256 MB
cache_dir ufs /var/spool/squid 2000 16 256
#              ruta            MB   nivel1 nivel2

squid -k parse        # comprobar la sintaxis
squid -z              # crear las carpetas de la caché
squid -k reconfigure  # recargar sin parar` },
                { lista: [
                    "`.elpais.com`, con punto delante, incluye todos los subdominios.",
                    "`dstdomain` mira el dominio, `url_regex` toda la URL y `src` la IP del cliente.",
                    "En `/var/log/squid/access.log`: TCP_HIT (estaba en caché), TCP_MISS (se descargó), TCP_DENIED (bloqueado)."
                ] },
                { clave: "En `http_access` se aplica la primera regla que coincide. Un `allow all` al principio anula todos los bloqueos." }
            ]
        },
        {
            titulo: "Git y Nextcloud",
            objetivo: "P3.6",
            bloques: [
                { codigo: String.raw`# Servidor
useradd git
git init --bare /srv/git/proyecto.git   # solo historial, sin copia de trabajo
chown -R git:git /srv/git

# Cliente: ~/.ssh/config
Host servidor-git
    HostName 192.168.26.10
    Port 8022
    User git
    IdentityFile ~/.ssh/id_rsa

git clone servidor-git:/srv/git/proyecto.git` },
                "Nextcloud necesita Apache, PHP y una base de datos. Se administra con `occ`, que se ejecuta como el usuario del servidor web:",
                { codigo: String.raw`sudo -u apache php occ status            # FreeBSD: usuario www

# config/config.php
'trusted_domains' => ['192.168.26.10'],  # desde dónde se puede entrar
'datadirectory'   => '/srv/nextcloud',   # en su propio disco
'loglevel'        => 0,                  # 0 = depuración, 4 = solo errores fatales` },
                { clave: "Repositorio central = `--bare`. Error de dominio no de confianza en Nextcloud = `trusted_domains`." }
            ]
        },
        {
            titulo: "Correo: piezas y Postfix",
            objetivo: "P3.7",
            bloques: [
                { tabla: { cabecera: ["Programa", "Función"], filas: [
                    ["Postfix", "Envía y recibe correo (SMTP)"],
                    ["Dovecot", "Da acceso al buzón (IMAP)"],
                    ["Roundcube", "Correo web: usa IMAP y SMTP"],
                    ["Postgrey", "Listas grises"],
                    ["SpamAssassin", "Puntúa el spam por su contenido"],
                    ["ClamAV", "Antivirus"]
                ] } },
                { codigo: String.raw`# /etc/postfix/main.cf
myhostname = mail.almendraslaavellana.com
mydestination = $myhostname, localhost, almendraslaavellana.com
mynetworks = 127.0.0.0/8, 192.168.26.0/24
home_mailbox = Maildir/          # un fichero por correo; la barra importa

smtpd_recipient_restrictions =
    permit_mynetworks,                             # la red local entra directa
    permit_sasl_authenticated,
    reject_unauth_destination,                     # evita ser relay abierto
    reject_rbl_client zen.spamhaus.org,            # lista negra
    check_policy_service inet:127.0.0.1:10023      # lista gris (Postgrey)

postconf -e "parametro = valor"   # cambiar
postconf -n                       # ver lo modificado
postfix check                     # buscar errores` },
                { lista: [
                    "`main.cf`: parámetros. `master.cf`: procesos y servicios, como el filtro de SpamAssassin.",
                    "Maildir usa las carpetas `new`, `cur` y `tmp`; mbox guarda todo en un fichero.",
                    "FreeBSD: hay que desactivar Sendmail, que ocupa el puerto 25.",
                    "Windows: hMailServer."
                ] }
            ]
        },
        {
            titulo: "Correo: antispam, antivirus y SMTP",
            objetivo: "P3.7",
            bloques: [
                { tabla: { cabecera: ["Técnica", "Cómo actúa"], filas: [
                    ["Lista negra (RBL)", "Rechaza si la IP del emisor está en una lista pública, que se consulta por DNS"],
                    ["Lista gris (Postgrey)", "Rechaza el primer intento con un error temporal; los servidores legítimos reintentan"],
                    ["SpamAssassin", "Suma puntos por contenido; desde 5 lo marca con `X-Spam-Flag: YES`"],
                    ["ClamAV + clamav-milter", "Analiza durante la recepción y rechaza con un 550"]
                ] } },
                { lista: [
                    "GTUBE es la cadena de prueba del antispam y EICAR la del antivirus.",
                    "`freshclam` descarga las firmas; sin ellas `clamd` no arranca. `sa-update` actualiza SpamAssassin.",
                    "Con `milter_default_action = accept`, si el antivirus no responde, el correo pasa igualmente."
                ] },
                { codigo: String.raw`$ telnet 192.168.26.10 25
220 mail.almendraslaavellana.com ESMTP
EHLO cliente
MAIL FROM:<a@ejemplo.com>
RCPT TO:<usuario@almendraslaavellana.com>
DATA
354 End data with <CR><LF>.<CR><LF>
Subject: Prueba

Hola
.
250 2.0.0 Ok: queued
QUIT` },
                { tabla: { cabecera: ["Código", "Significado"], filas: [["2xx", "Correcto"], ["354", "Envía el mensaje"], ["4xx", "Error temporal: reintentar"], ["5xx", "Error permanente"]] } },
                { clave: "Lista gris = 4xx temporal. Lista negra o virus = 5xx permanente. Desde la red local no se ven porque `permit_mynetworks` va antes." }
            ]
        },
        {
            titulo: "Dovecot y Roundcube",
            objetivo: "P3.7",
            bloques: [
                { codigo: String.raw`# Dovecot: los ficheros de conf.d se leen en orden, 99-... es el último
doveconf -n                          # configuración efectiva
doveadm auth test usuario            # probar el acceso
doveadm mailbox list -u usuario      # carpetas del buzón

# Roundcube: config/config.inc.php
$config['db_dsnw']   = 'mysql://...';
$config['imap_host'] = 'localhost:143';
$config['smtp_host'] = 'localhost:25';` },
                "Si Roundcube no entra, falla Dovecot (IMAP). Si entra pero no envía, falla Postfix (SMTP)."
            ]
        },
        {
            titulo: "Trabajo en grupo con SOGo",
            objetivo: "P3.8",
            bloques: [
                { lista: [
                    "CalDAV: calendarios. CardDAV: contactos. ActiveSync: móviles. IMAP y SMTP: correo.",
                    "SOGo escucha solo en `127.0.0.1:20000`. Apache lo publica en `/SOGo` como proxy inverso.",
                    "`memcached` (11211) guarda sesiones en memoria; lo permanente está en MariaDB o PostgreSQL.",
                    "Configuración en `/etc/sogo/sogo.conf`; `PREFORK` es el número de procesos."
                ] },
                { codigo: String.raw`ProxyPass /SOGo/WebServerResources/ !       # excepción: lo sirve Apache
ProxyPass /SOGo http://127.0.0.1:20000/SOGo retry=0

ldd /usr/sbin/sogod          # bibliotecas que faltan ("not found")
ldconfig                     # actualizar la caché de bibliotecas

CREATE TABLESPACE sogo LOCATION '/var/db/sogo/pgsql';   -- PostgreSQL en otro disco` },
                { clave: "El `!` excluye una ruta del proxy y debe ir antes de la regla general." }
            ]
        },
        {
            titulo: "Chat XMPP con ejabberd",
            objetivo: "P3.9",
            bloques: [
                "XMPP es un protocolo abierto basado en XML y federado, como el correo. El identificador (JID) es `usuario@dominio/recurso`.",
                { codigo: String.raw`# /etc/ejabberd/ejabberd.yml   (YAML: importa la sangría)
hosts:
  - "almendraslaavellana.com"
loglevel: 5                    # el más detallado
certfiles:
  - /etc/ejabberd/server.pem   # necesario para STARTTLS

ejabberdctl register chatuser1 almendraslaavellana.com CONTRASEÑA
ejabberdctl registered_users almendraslaavellana.com
ejabberdctl status` },
                { lista: [
                    "5222 (c2s): clientes. 5269 (s2s): otros servidores. 5280: web de administración.",
                    "Mensajes XML: `<message>` (texto), `<presence>` (estado), `<iq>` (consultas).",
                    "ejabberd está escrito en Erlang y usa la base de datos Mnesia, en `/var/lib/ejabberd`.",
                    "Clientes: Pidgin y Gajim. En Windows, el servidor es Openfire, en Java."
                ] },
                { clave: "Orden de `register`: usuario, dominio, contraseña. Para los registros, 5 es el máximo en ejabberd y 0 el más detallado en Nextcloud." }
            ]
        },
        {
            titulo: "LDAP: conceptos y órdenes",
            objetivo: "P3.10",
            bloques: [
                "Un directorio LDAP es un árbol optimizado para lecturas. Permite que un usuario entre con la misma cuenta en todos los equipos.",
                { tabla: { cabecera: ["Término", "Significado"], filas: [
                    ["DN", "Nombre único y posición en el árbol"],
                    ["dc", "Componente del dominio"],
                    ["ou", "Unidad organizativa"],
                    ["uid / cn", "Identificador de usuario / nombre común"],
                    ["LDIF", "Formato de texto para cargar entradas"],
                    ["objectClass", "Tipo de entrada: `posixAccount`, `posixGroup`, `inetOrgPerson`"]
                ] } },
                { codigo: String.raw`# usuario.ldif
dn: uid=ldapuser1,ou=People,dc=almendraslaavellana,dc=com
objectClass: inetOrgPerson
objectClass: posixAccount
cn: LDAP User 1
sn: User
uid: ldapuser1
uidNumber: 5001
gidNumber: 5000
homeDirectory: /home/ldapuser1

slappasswd                                          # genera un hash
slaptest                                            # comprueba la configuración
ldapadd -x -D "cn=admin,dc=..." -W -f usuario.ldif  # añadir
ldapsearch -x -b "dc=..." "(objectClass=posixAccount)"
ldappasswd -x -D "cn=admin,dc=..." -W -S "uid=ldapuser1,ou=People,dc=..."` },
                { clave: "`-x` autenticación simple, `-D` con qué DN entras, `-W` pide la contraseña (`-w` la lleva escrita), `-b` desde dónde se busca." }
            ]
        },
        {
            titulo: "Entrar en el sistema con LDAP y Active Directory",
            objetivo: "P3.10",
            bloques: [
                { lista: [
                    "NSS (`/etc/nsswitch.conf`, `passwd: files ldap`): obtiene los datos de usuarios y grupos.",
                    "PAM (`/etc/pam.d/`): comprueba la contraseña.",
                    "Demonio intermedio: `nslcd` en FreeBSD; en Rocky, SSSD con `authselect select sssd with-mkhomedir`.",
                    "`/etc/sssd/sssd.conf` debe tener permisos 600."
                ] },
                { codigo: String.raw`getent passwd ldapuser1     # aparece aunque no esté en /etc/passwd
su - ldapuser1              # probar el acceso

# Active Directory, en PowerShell
Install-WindowsFeature AD-Domain-Services -IncludeManagementTools
Install-ADDSForest -DomainName "almendraslaavellana.com" -InstallDns
New-ADOrganizationalUnit ; New-ADUser ; Add-ADGroupMember
Get-ADUser -Filter *` },
                { clave: "La evaluación pide en vivo una consulta de usuarios (`ldapsearch`) y un cambio de contraseña (`ldappasswd`). Active Directory necesita DNS." }
            ]
        },
        {
            titulo: "VPN WireGuard (Rocky)",
            objetivo: "P3.11",
            bloques: [
                "Router, cortafuegos y VPN se reparten: uno distinto en cada sistema. En la práctica, VPN en Rocky, cortafuegos en FreeBSD y router en Windows.",
                { codigo: String.raw`wg genkey | tee server_private.key | wg pubkey > server_public.key

# /etc/wireguard/wg0.conf en el servidor (permisos 600)
[Interface]
Address = 10.8.0.1/24
ListenPort = 51820
PrivateKey = <privada del servidor>
[Peer]
PublicKey = <pública del cliente>
AllowedIPs = 10.8.0.2/32

# Cliente
[Interface]
Address = 10.8.0.2/24
PrivateKey = <privada del cliente>
[Peer]
PublicKey = <pública del servidor>
Endpoint = 192.168.26.10:51820
AllowedIPs = 10.8.0.0/24, 192.168.26.0/24
PersistentKeepalive = 25

systemctl enable --now wg-quick@wg0
wg show                      # "latest handshake" = funciona` },
                { clave: "Cada extremo tiene su privada y la pública del otro. `AllowedIPs` decide qué tráfico va por el túnel; `0.0.0.0/0` sería todo. Usa solo UDP." }
            ]
        },
        {
            titulo: "Cortafuegos PF (FreeBSD)",
            objetivo: "P3.11",
            bloques: [
                { codigo: String.raw`# /etc/pf.conf
ext_if = "em1"
table <ssh_abuse> persist
set skip on lo0                       # no filtrar loopback
scrub in all                          # normalizar paquetes
block in log all                      # por defecto, bloquear y registrar
block in quick from <ssh_abuse>       # antes de permitir SSH
pass out keep state
pass in on $ext_if proto tcp to port 8022 keep state \
    (max-src-conn-rate 3/60, overload <ssh_abuse> flush global)

pfctl -nf /etc/pf.conf                # comprobar sin aplicar
pfctl -f /etc/pf.conf                 # aplicar
pfctl -s rules ; pfctl -s states
pfctl -t ssh_abuse -T show            # IP bloqueadas
tcpdump -n -e -ttt -i pflog0          # registro en directo` },
                { aviso: "El puerto de la regla debe ser el que usa SSH de verdad (8022, no 22). Y el bloqueo de `<ssh_abuse>` debe ir antes de un `pass quick`, o no se aplicará." },
                { clave: "En PF gana la última regla que coincide, salvo que una lleve `quick`. `keep state` recuerda la conexión y deja pasar las respuestas." }
            ]
        },
        {
            titulo: "Router y NAT (Windows y Linux)",
            objetivo: "P3.11",
            bloques: [
                "Windows: rol Acceso remoto → Enrutamiento → NAT. La tarjeta con Internet es la pública y la Host-Only la privada. El cliente pone 192.168.26.12 como puerta de enlace.",
                { codigo: String.raw`tracert -d 8.8.8.8        # el primer salto debe ser el router (.12)

# Equivalente en Linux
sysctl -w net.ipv4.ip_forward=1
echo "net.ipv4.ip_forward = 1" > /etc/sysctl.d/99-ipforward.conf
firewall-cmd --permanent --zone=external --add-interface=enp0s3
firewall-cmd --permanent --zone=external --add-masquerade
firewall-cmd --reload` },
                { tabla: { cabecera: ["Término", "Qué cambia"], filas: [["SNAT / masquerading", "La IP de origen, para salir a Internet"], ["DNAT / redirección de puertos", "La IP o el puerto de destino, para entrar a un servidor interno"]] } },
                { tabla: { cabecera: ["Estado de conexión", "Significado"], filas: [["NEW", "Empieza una conexión"], ["ESTABLISHED", "Ya existe"], ["RELATED", "Asociada a otra, como los datos de FTP"], ["INVALID", "No se reconoce: se descarta"]] } }
            ]
        }
    ],
    comandos: [
        ["exportfs -rav", "Aplicar /etc/exports en Linux"],
        ["showmount -e ip", "Ver lo que exporta un servidor NFS"],
        ["service mountd reload", "Aplicar /etc/exports en FreeBSD"],
        ["testparm -s", "Comprobar smb.conf"],
        ["smbpasswd -a | -e usuario", "Añadir o habilitar un usuario de Samba"],
        ["net use S: \\\\ip\\recurso /user:usuario", "Conectar un recurso en Windows"],
        ["httpd -t / apachectl configtest", "Comprobar la configuración de Apache"],
        ["ipconfig /flushdns", "Vaciar la caché DNS de Windows"],
        ["GRANT ALL PRIVILEGES ON db.* TO 'u'@'host';", "Dar permisos sobre una base de datos"],
        ["squid -k parse", "Comprobar squid.conf"],
        ["squid -z", "Crear las carpetas de la caché"],
        ["squid -k reconfigure", "Recargar la configuración de Squid"],
        ["git init --bare repo.git", "Crear un repositorio central"],
        ["php occ ...", "Administrar Nextcloud desde la terminal"],
        ["postconf -e / -n", "Cambiar o ver parámetros de Postfix"],
        ["postfix check", "Buscar errores en Postfix"],
        ["doveadm auth test usuario", "Probar el acceso en Dovecot"],
        ["doveconf -n", "Configuración efectiva de Dovecot"],
        ["freshclam", "Descargar firmas de ClamAV"],
        ["sa-update", "Actualizar las reglas de SpamAssassin"],
        ["ldd programa", "Bibliotecas que necesita un programa"],
        ["ejabberdctl register usuario dominio clave", "Crear un usuario de chat"],
        ["ejabberdctl registered_users dominio", "Listar los usuarios de chat"],
        ["slappasswd", "Generar el hash de una contraseña"],
        ["ldapadd -x -D dn -W -f f.ldif", "Añadir entradas"],
        ["ldapsearch -x -b base filtro", "Buscar en el directorio"],
        ["ldappasswd", "Cambiar la contraseña de una entrada"],
        ["getent passwd usuario", "Ver un usuario, local o de LDAP"],
        ["Install-ADDSForest", "Crear un bosque de Active Directory"],
        ["wg genkey / wg pubkey", "Generar la clave privada / pública"],
        ["wg show", "Estado del túnel"],
        ["systemctl enable --now wg-quick@wg0", "Levantar la VPN"],
        ["pfctl -nf /etc/pf.conf", "Comprobar las reglas de PF sin aplicarlas"],
        ["pfctl -t tabla -T show", "Ver el contenido de una tabla de PF"],
        ["tcpdump -i pflog0", "Ver el registro de PF"],
        ["sysctl -w net.ipv4.ip_forward=1", "Activar el reenvío en Linux"],
        ["tracert -d ip", "Ver los saltos desde Windows"]
    ],
    ficheros: [
        ["/etc/vsftpd/vsftpd.conf", "Servidor FTP"],
        ["/etc/vsftpd/chroot_list", "Excepciones a la jaula, o enjaulados"],
        ["/etc/shells", "Shells válidas; afecta al FTP en FreeBSD"],
        ["/etc/exports", "Carpetas exportadas por NFS"],
        ["/etc/samba/smb.conf", "Samba en Linux"],
        ["/usr/local/etc/smb4.conf", "Samba en FreeBSD"],
        ["/etc/httpd/conf.d/", "VirtualHosts de Apache en Rocky"],
        ["C:\\Windows\\System32\\drivers\\etc\\hosts", "Nombres locales en Windows"],
        ["wp-config.php", "Conexión de WordPress a la base de datos"],
        ["/var/lib/mysql", "Datos de MariaDB"],
        ["/etc/squid/squid.conf", "Squid"],
        ["/var/spool/squid", "Caché de Squid"],
        ["/var/log/squid/access.log", "Peticiones atendidas por Squid"],
        ["config/config.php", "Nextcloud: trusted_domains, datadirectory"],
        ["/etc/postfix/main.cf", "Parámetros de Postfix"],
        ["/etc/postfix/master.cf", "Procesos de Postfix"],
        ["/etc/dovecot/conf.d/", "Configuración de Dovecot"],
        ["config/config.inc.php", "Roundcube"],
        ["/etc/sogo/sogo.conf", "SOGo"],
        ["/etc/ejabberd/ejabberd.yml", "ejabberd, en YAML"],
        ["/var/lib/ldap", "Base de datos de OpenLDAP"],
        ["/etc/nsswitch.conf", "Dónde se buscan usuarios y grupos"],
        ["/etc/sssd/sssd.conf", "Cliente SSSD, permisos 600"],
        ["/etc/wireguard/wg0.conf", "Túnel WireGuard, permisos 600"],
        ["/etc/pf.conf", "Reglas de PF"],
        ["/etc/sysctl.d/", "Parámetros del kernel permanentes"]
    ],
    trampas: [
        "`chroot_list` cambia de sentido según `chroot_local_user`: con YES son los libres; con NO, los enjaulados.",
        "En FTP activo es el servidor quien abre la conexión de datos; en pasivo, el cliente.",
        "`no_root_squash` da privilegios de root, no los quita.",
        "La sintaxis de `/etc/exports` es distinta en Linux y en FreeBSD.",
        "`smbpasswd -a` no crea el usuario del sistema: debe existir antes.",
        "`ServerAlias` no sustituye al DNS ni al fichero hosts del cliente.",
        "El proxy transparente no se configura en el navegador.",
        "En Squid gana la primera regla; en PF, la última, salvo `quick`.",
        "`squid -z` crea la caché; la sintaxis se comprueba con `squid -k parse`.",
        "Postfix no sirve buzones: IMAP es cosa de Dovecot.",
        "4xx es temporal y 5xx permanente. La lista gris usa 4xx.",
        "GTUBE es para el spam y EICAR para los virus.",
        "CalDAV es calendario y CardDAV contactos.",
        "5222 es para clientes y 5269 entre servidores.",
        "`slappasswd` solo genera un hash; `ldappasswd` cambia la contraseña.",
        "NSS obtiene los datos del usuario; PAM comprueba la contraseña.",
        "En WireGuard nunca se copia la clave privada al otro extremo.",
        "`pfctl -nf` comprueba; `pfctl -f` aplica.",
        "`/var/log/pflog` es binario: se lee con `tcpdump -r`, no con `tail`."
    ],
    repaso: [
        ["¿Por qué cada servicio va en su propio disco?", "Para que al llenarse no afecte al resto del sistema."],
        ["¿Quién está en chroot_list si chroot_local_user=YES?", "Los usuarios que quedan libres."],
        ["¿Qué hace userlist_deny=NO?", "Solo deja entrar a los de `user_list`."],
        ["¿Puertos de Samba?", "TCP 445 y 139; UDP 137 y 138."],
        ["¿Orden para aplicar /etc/exports en Linux?", "`exportfs -ra`."],
        ["¿Equivalente de no_root_squash en FreeBSD?", "`-maproot=root`."],
        ["¿Cómo elige Apache el VirtualHost?", "Por la cabecera Host."],
        ["¿Qué permite AllowOverride All?", "Usar ficheros `.htaccess`."],
        ["¿Qué significa 'user'@'192.168.26.%'?", "Puede conectarse desde cualquier equipo de esa red."],
        ["¿Puerto de Squid?", "3128."],
        ["¿Directiva del proxy transparente?", "`http_port 3128 intercept`."],
        ["¿Qué necesita además el proxy transparente?", "`ip_forward`, redirigir el 80 al 3128 y ser la puerta de enlace."],
        ["¿Qué es un repositorio bare?", "Uno sin copia de trabajo, solo con el historial."],
        ["¿Qué son Postfix y Dovecot?", "SMTP para enviar y recibir; IMAP para leer."],
        ["¿Cómo funciona una lista gris?", "Rechaza el primer intento con un error temporal."],
        ["¿Qué evita reject_unauth_destination?", "Que el servidor sea un relay abierto."],
        ["¿Quién descarga las firmas de ClamAV?", "`freshclam`."],
        ["¿Protocolos de SOGo para calendario y contactos?", "CalDAV y CardDAV."],
        ["¿Protocolo de ejabberd y Openfire?", "XMPP."],
        ["¿Forma de un JID?", "`usuario@dominio/recurso`."],
        ["¿Puertos de LDAP y LDAPS?", "389 y 636."],
        ["¿Qué formato carga ldapadd?", "LDIF."],
        ["¿Qué orden muestra a un usuario de LDAP como si fuera local?", "`getent passwd usuario`."],
        ["¿Orden que crea un bosque de AD?", "`Install-ADDSForest`."],
        ["¿Puerto de WireGuard?", "UDP 51820."],
        ["¿Qué indica AllowedIPs en el cliente?", "Qué redes van por el túnel."],
        ["¿Qué hace quick en PF?", "Detiene la evaluación en esa regla."],
        ["¿Qué es el masquerading?", "NAT de origen con la IP de salida del router."],
        ["¿Primer salto de tracert si el router es Windows?", "192.168.26.12."]
    ]
});
