registrarPreguntas("extendido", 10, [
    // --- 209.1 Samba ---
    {
        objetivo: "209.1",
        text: "¿Qué puertos utiliza el demonio `smbd` para atender a los clientes SMB/CIFS?",
        options: ["TCP 139 y TCP 445", "UDP 137 y UDP 138", "TCP 137 y TCP 138", "TCP 389 y TCP 636"],
        correct: 0,
        justification: "smbd escucha en TCP 139 (SMB sobre NetBIOS) y TCP 445 (SMB directo). Los puertos UDP 137/138 son de nmbd; 389/636 son de LDAP."
    },
    {
        objetivo: "209.1",
        text: "Estás configurando el cortafuegos de un servidor Samba. ¿Qué dos puertos usa `nmbd` para el servicio de nombres y de datagramas NetBIOS? (Elige DOS)",
        options: ["UDP 137", "UDP 138", "TCP 445", "TCP 139", "TCP 2049"],
        correct: [0, 1],
        justification: "nmbd usa UDP 137 (NetBIOS Name Service) y UDP 138 (NetBIOS Datagram Service). TCP 139 y 445 corresponden a smbd y 2049 a NFS."
    },
    {
        objetivo: "209.1",
        text: "¿Cuál es la función principal del demonio `winbindd`?",
        options: [
            "Resolver usuarios y grupos de un dominio Windows/AD y asignarles UID/GID (idmap) para que NSS y PAM los usen",
            "Responder a consultas de nombres NetBIOS y mantener las listas de exploración de la red",
            "Gestionar las colas de impresión publicadas a través de la sección [printers]",
            "Sincronizar automáticamente las contraseñas de smbpasswd con las de /etc/shadow"
        ],
        correct: 0,
        justification: "winbindd consulta al controlador de dominio y, mediante idmap, presenta a los usuarios y grupos del dominio como cuentas Linux (nss_winbind, pam_winbind). Lo de NetBIOS corresponde a nmbd."
    },
    {
        objetivo: "209.1",
        text: "Has modificado smb.conf y quieres que el `smbd` en ejecución relea la configuración sin reiniciar el servicio ni cortar las conexiones. ¿Qué comando usarías?",
        options: ["smbcontrol smbd reload-config", "smbstatus --reload smbd", "testparm --reload smbd", "pdbedit --reload-config"],
        correct: 0,
        justification: "smbcontrol envía mensajes a los demonios Samba en ejecución; reload-config les pide releer smb.conf. smbstatus y testparm no envían señales a los demonios."
    },
    {
        objetivo: "209.1",
        text: "¿Qué comando lista todas las cuentas de usuario almacenadas en la base de datos passdb de Samba (por ejemplo, con el backend tdbsam)?",
        options: ["pdbedit -L", "smbclient -L localhost", "smbstatus -L", "nmblookup -S localhost"],
        correct: 0,
        justification: "pdbedit -L lista las cuentas (y -v añade el detalle). smbclient -L lista comparticiones, smbstatus -L muestra solo los bloqueos y nmblookup -S el estado de nodo NetBIOS."
    },
    {
        objetivo: "209.1",
        text: "El usuario `pepe` estará de baja un mes. Quieres impedir temporalmente su acceso a Samba sin borrar su cuenta. ¿Qué comando usarías?",
        options: ["smbpasswd -d pepe", "smbpasswd -x pepe", "smbpasswd -a pepe", "smbpasswd -n pepe"],
        correct: 0,
        justification: "smbpasswd -d deshabilita la cuenta y -e la vuelve a habilitar. -x la elimina de la base de datos, -a la añade y -n le pone una contraseña nula."
    },
    {
        objetivo: "209.1",
        text: "Dada esta configuración, ¿qué ocurre al acceder a la compartición `publico`?\n```bash\n[global]\n   security = user\n   map to guest = Bad User\n\n[publico]\n   path = /srv/publico\n   guest ok = yes\n   read only = yes\n   browseable = yes\n```",
        options: [
            "Cualquiera, incluso sin cuenta en el servidor, puede verla en la lista y leer su contenido, pero no escribir",
            "Solo los usuarios con cuenta en passdb pueden acceder, y con permisos de escritura",
            "La compartición no aparece en la lista, aunque se puede montar indicando su nombre",
            "Los invitados pueden leer y escribir porque guest ok anula a read only"
        ],
        correct: 0,
        justification: "Con map to guest = Bad User los usuarios inexistentes se convierten en invitados; guest ok = yes admite invitados, read only = yes impide escribir y browseable = yes la muestra en la lista."
    },
    {
        objetivo: "209.1",
        text: "Según la página de manual de smb.conf, ¿qué parámetro debe estar activo en la sección [printers] para que Samba cargue la configuración?",
        options: ["printable = yes", "browseable = yes", "writable = yes", "load printers = no"],
        correct: 0,
        justification: "Una sección [printers] tiene que ser imprimible (printable = yes); si se indica lo contrario, el servidor rechaza cargar la configuración. load printers es un parámetro global que hace lo contrario de lo que se busca."
    },
    {
        objetivo: "209.1",
        text: "¿Por qué se suele poner `browseable = no` en la sección [homes]?",
        options: [
            "Para que no aparezca en la lista una compartición llamada literalmente homes; cada usuario sigue viendo y usando su compartición con su nombre",
            "Para impedir que los usuarios puedan acceder a su directorio personal mediante SMB",
            "Para que los directorios personales se ofrezcan solo en modo lectura",
            "Para que el directorio personal solo sea accesible desde el propio servidor"
        ],
        correct: 0,
        justification: "browseable = no oculta la entrada genérica homes, pero Samba crea de forma dinámica la compartición con el nombre del usuario, que sí aparece y es accesible."
    },
    {
        objetivo: "209.1",
        text: "En `smb.conf`, ¿qué variable se sustituye por el nombre del usuario de la sesión actual (por ejemplo, para construir `path = /srv/perfiles/<usuario>`)?",
        options: ["%U", "%m", "%S", "%L"],
        correct: 0,
        justification: "%U es el nombre de usuario de la sesión. %m es el nombre NetBIOS del cliente, %S el nombre del servicio (compartición) y %L el nombre NetBIOS del servidor."
    },
    {
        objetivo: "209.1",
        text: "¿Qué efecto tiene esta línea en la sección [global]?\n```bash\nlog file = /var/log/samba/log.%m\n```",
        options: [
            "Se crea un archivo de registro distinto por cada nombre NetBIOS de cliente que se conecta",
            "Se crea un archivo de registro distinto por cada usuario autenticado",
            "Se crea un archivo de registro distinto por cada compartición",
            "Se rota el registro cada mes, añadiendo el número de mes al nombre"
        ],
        correct: 0,
        justification: "%m se expande al nombre NetBIOS de la máquina cliente, así que cada cliente tiene su propio log.<equipo>, lo que facilita diagnosticar problemas."
    },
    {
        objetivo: "209.1",
        text: "¿Qué hace esta línea en una compartición de smb.conf?\n```bash\nhosts allow = 192.168.10. 127.\n```",
        options: [
            "Solo acepta conexiones desde la red 192.168.10.0/24 y desde la interfaz de loopback",
            "Rechaza las conexiones desde 192.168.10.0/24 y desde la interfaz de loopback",
            "Solo acepta conexiones desde los hosts 192.168.10.0 y 127.0.0.0 exactamente",
            "Es una sintaxis no válida; hay que usar notación CIDR"
        ],
        correct: 0,
        justification: "Un prefijo terminado en punto equivale a toda la red con ese inicio. hosts allow (o allow hosts) limita el acceso a esas direcciones; hosts deny haría lo contrario."
    },
    {
        objetivo: "209.1",
        text: "En Samba 4, ¿qué ocurre con el nivel de seguridad `security = share`?",
        options: [
            "Ya no está admitido; para comparticiones sin contraseña se usa security = user con guest ok y map to guest",
            "Es el valor por defecto en un servidor independiente",
            "Delega la autenticación en un controlador de dominio NT4",
            "Activa la autenticación Kerberos frente a Active Directory"
        ],
        correct: 0,
        justification: "La seguridad a nivel de compartición se eliminó en Samba 4.0. El acceso anónimo se consigue con autenticación de usuario y acceso de invitado."
    },
    {
        objetivo: "209.1",
        text: "¿Qué parámetro de [global] define el nombre del grupo de trabajo o del dominio NetBIOS al que pertenece el servidor Samba?",
        options: ["workgroup", "netbios name", "realm", "server string"],
        correct: 0,
        justification: "workgroup indica el grupo de trabajo o el nombre corto del dominio. netbios name es el nombre del propio servidor, realm el dominio Kerberos/AD y server string una descripción."
    },
    {
        objetivo: "209.1",
        text: "¿Qué comando se usa en Samba 4 para crear (aprovisionar) un dominio nuevo en el que el servidor actúe como controlador de dominio de Active Directory?",
        options: ["samba-tool domain provision", "net ads provision", "smbpasswd -D provision", "pdbedit --provision"],
        correct: 0,
        justification: "samba-tool domain provision crea la base de datos de AD, el DNS interno y el smb.conf del controlador de dominio. net ads sirve para unirse a un dominio que ya existe."
    },
    {
        objetivo: "209.1",
        tipo: "texto",
        text: "Escribe el nombre de la herramienta principal de administración de Samba 4 como controlador de dominio AD, usada en comandos como `___ user add` o `___ group list`.",
        answers: ["samba-tool"],
        justification: "samba-tool administra usuarios, grupos, DNS, GPO y el propio dominio en un AD DC de Samba 4."
    },
    {
        objetivo: "209.1",
        text: "Estás dentro de una sesión interactiva `smbclient //fs01/docs -U ana`. ¿Qué comando descarga el archivo `informe.pdf` al directorio local actual?",
        options: ["get informe.pdf", "fetch informe.pdf", "download informe.pdf", "copy informe.pdf"],
        correct: 0,
        justification: "smbclient ofrece una interfaz similar a la de un cliente FTP: get descarga, put sube, ls lista y mget/mput trabajan con varios archivos."
    },
    {
        objetivo: "209.1",
        text: "Montas como root una compartición CIFS y quieres que los archivos aparezcan en Linux como propiedad del usuario local `maria` (UID y GID 1001). ¿Qué opciones de mount.cifs usarías?",
        options: [
            "-o username=maria,uid=1001,gid=1001",
            "-o username=maria,owner=1001,group=1001",
            "-o username=maria,all_squash,anonuid=1001",
            "-o username=maria,idmap=1001:1001"
        ],
        correct: 0,
        justification: "Las opciones uid= y gid= de mount.cifs fijan el propietario local de los archivos cuando el servidor no aporta extensiones Unix. all_squash y anonuid son opciones de /etc/exports (NFS)."
    },
    {
        objetivo: "209.1",
        text: "¿Qué contenido debe tener el archivo indicado con la opción `credentials=` de mount.cifs?",
        options: [
            "Líneas username=, password= y, opcionalmente, domain=",
            "Una única línea usuario:contraseña:dominio",
            "Una sección [credentials] con las claves login y pass",
            "El hash NT de la contraseña generado con smbpasswd"
        ],
        correct: 0,
        justification: "El archivo de credenciales contiene username=valor, password=valor y opcionalmente domain=valor. Debe protegerse con permisos 600 porque guarda la contraseña en claro."
    },
    {
        objetivo: "209.1",
        text: "¿Qué opción de `testparm` muestra también los parámetros que tienen su valor por defecto, además de los definidos en smb.conf?",
        options: ["-v", "-s", "--suppress-prompt", "-d"],
        correct: 0,
        justification: "testparm -v (verbose) vuelca todos los parámetros, incluidos los que tienen valor por defecto. -s (--suppress-prompt) evita la pausa antes del volcado y -d fija el nivel de depuración."
    },
    {
        objetivo: "209.1",
        text: "¿Qué dos herramientas permiten crear, modificar o eliminar cuentas en la base de datos passdb de Samba? (Elige DOS)",
        options: ["smbpasswd", "pdbedit", "smbstatus", "nmblookup", "testparm"],
        correct: [0, 1],
        justification: "smbpasswd y pdbedit gestionan cuentas en passdb (pdbedit es más completo). smbstatus, nmblookup y testparm sirven para monitorizar, resolver nombres y validar la configuración."
    },
    {
        objetivo: "209.1",
        text: "Con `passdb backend = tdbsam`, ¿dónde guarda Samba las cuentas y los hashes de contraseña?",
        options: [
            "En un archivo TDB (passdb.tdb) del directorio privado de Samba, p. ej. /var/lib/samba/private/",
            "En el archivo de texto /etc/samba/smbpasswd",
            "En /etc/shadow, junto con las contraseñas de Linux",
            "En un servidor LDAP indicado con ldap suffix"
        ],
        correct: 0,
        justification: "tdbsam usa una base de datos TDB (passdb.tdb) en el directorio privado. El backend smbpasswd usa el archivo de texto y ldapsam guarda las cuentas en LDAP."
    },
    {
        objetivo: "209.1",
        text: "Un cliente no consigue conectarse al servidor Samba. ¿En qué directorio se encuentran por defecto los registros de smbd y nmbd en la mayoría de distribuciones?",
        options: ["/var/log/samba/", "/var/lib/samba/", "/etc/samba/logs/", "/var/spool/samba/"],
        correct: 0,
        justification: "Los registros (log.smbd, log.nmbd y log.<cliente>) están en /var/log/samba/. /var/lib/samba guarda las bases TDB y /var/spool/samba los trabajos de impresión."
    },
    {
        objetivo: "209.1",
        text: "¿Qué efecto tiene `map to guest = Bad User` en [global]?",
        options: [
            "Si el usuario no existe se le trata como invitado; si existe pero la contraseña es incorrecta, se rechaza el acceso",
            "Si la contraseña es incorrecta, el usuario existente entra como invitado",
            "Todos los usuarios, existan o no, se convierten en invitados",
            "Los usuarios sin contraseña SMB se bloquean y se registra un aviso"
        ],
        correct: 0,
        justification: "Bad User solo convierte en invitado los intentos con un usuario desconocido. Bad Password también aceptaría como invitado a usuarios existentes con contraseña errónea, algo poco recomendable."
    },

    // --- 209.2 NFS ---
    {
        objetivo: "209.2",
        text: "¿En qué puerto escucha el portmapper (rpcbind), del que depende NFSv3 para localizar servicios como mountd?",
        options: ["111", "2049", "635", "20048"],
        correct: 0,
        justification: "rpcbind/portmapper escucha en el puerto 111 (TCP y UDP) y traduce números de programa RPC a puertos. 2049 es el puerto de nfsd."
    },
    {
        objetivo: "209.2",
        tipo: "texto",
        text: "Escribe el número de puerto estándar en el que escucha el servicio NFS (nfsd), que es el único necesario en NFSv4.",
        answers: ["2049"],
        justification: "nfsd usa el puerto 2049; en NFSv4 basta con abrir 2049/TCP en el cortafuegos."
    },
    {
        objetivo: "209.2",
        text: "¿Qué información muestra `showmount -a servidor`?",
        options: [
            "Los clientes y los directorios que tienen montados, según el registro de mountd",
            "La lista de exportaciones con los hosts autorizados",
            "Las estadísticas de llamadas NFS del servidor",
            "Los servicios RPC registrados en el portmapper"
        ],
        correct: 0,
        justification: "-a muestra pares cliente:directorio de montajes registrados por mountd, -e la lista de exportaciones y -d solo los directorios montados."
    },
    {
        objetivo: "209.2",
        text: "Quieres dejar de exportar `/srv/tmp` al cliente 10.0.0.5 de inmediato, sin editar /etc/exports. ¿Qué comando usarías?",
        options: ["exportfs -u 10.0.0.5:/srv/tmp", "exportfs -r 10.0.0.5:/srv/tmp", "exportfs -a 10.0.0.5:/srv/tmp", "showmount -d 10.0.0.5:/srv/tmp"],
        correct: 0,
        justification: "exportfs -u (unexport) retira una exportación concreta. El cambio no es permanente: si la línea sigue en /etc/exports, volverá a exportarse con exportfs -ra o al reiniciar."
    },
    {
        objetivo: "209.2",
        text: "¿Qué comando muestra en el servidor las exportaciones activas junto con todas sus opciones efectivas (incluidas las aplicadas por defecto)?",
        options: ["exportfs -v", "showmount -a", "nfsstat -s", "rpcinfo -s"],
        correct: 0,
        justification: "exportfs -v lista lo que está exportado y con qué opciones, incluidas las implícitas como root_squash o no_subtree_check."
    },
    {
        objetivo: "209.2",
        text: "En un cliente NFS quieres ver estadísticas de llamadas NFS y RPC solo del lado cliente. ¿Qué comando usarías?",
        options: ["nfsstat -c", "nfsstat -s", "showmount -c", "rpcinfo -c"],
        correct: 0,
        justification: "nfsstat -c muestra las estadísticas del cliente y -s las del servidor; sin opciones muestra ambas."
    },
    {
        objetivo: "209.2",
        text: "Con las opciones por defecto de /etc/exports, ¿qué ocurre cuando root en un cliente crea un archivo en el directorio exportado?",
        options: [
            "El archivo queda a nombre del usuario anónimo (nobody o nfsnobody, UID 65534 por defecto)",
            "El archivo queda a nombre de root, igual que en el cliente",
            "El archivo queda a nombre del propietario del directorio exportado",
            "La operación se rechaza siempre con permiso denegado"
        ],
        correct: 0,
        justification: "root_squash está activo por defecto y mapea el UID 0 remoto al usuario anónimo definido por anonuid (65534 por defecto). Que la escritura funcione dependerá de los permisos del directorio."
    },
    {
        objetivo: "209.2",
        text: "¿Cuál es la diferencia entre las opciones `sync` y `async` en /etc/exports?",
        options: [
            "Con sync el servidor no confirma una escritura hasta guardarla en almacenamiento estable; async confirma antes, es más rápido pero arriesga datos si el servidor cae",
            "Con sync el cliente guarda una copia local de los archivos; async trabaja siempre contra el servidor",
            "sync obliga a usar TCP y async permite UDP",
            "sync sincroniza los UID con el servidor; async los traduce mediante idmapd"
        ],
        correct: 0,
        justification: "sync es el valor por defecto en nfs-utils modernos y garantiza la integridad. async mejora el rendimiento a costa de poder perder o corromper datos ante una caída."
    },
    {
        objetivo: "209.2",
        text: "Un cliente monta un recurso NFS con la opción `soft`. ¿Qué ocurre si el servidor deja de responder?",
        options: [
            "Tras agotar los reintentos, la operación devuelve un error a la aplicación",
            "La aplicación queda bloqueada reintentando indefinidamente hasta que vuelva el servidor",
            "El cliente cambia automáticamente a NFSv4 y reintenta",
            "El montaje pasa a solo lectura y las escrituras se guardan en caché local"
        ],
        correct: 0,
        justification: "soft devuelve un error tras retrans reintentos (según timeo). hard, el valor por defecto, reintenta indefinidamente, lo que protege la integridad de los datos pero puede bloquear procesos."
    },
    {
        objetivo: "209.2",
        text: "En un cliente, ¿cómo compruebas qué sistemas NFS están montados realmente y con qué opciones efectivas (versión, rsize, wsize...)?",
        options: ["grep nfs /proc/mounts", "cat /etc/exports", "showmount -e localhost", "cat /var/lib/nfs/etab"],
        correct: 0,
        justification: "/proc/mounts refleja los montajes reales del kernel con todas sus opciones (también nfsstat -m). /etc/exports y etab son archivos del servidor."
    },
    {
        objetivo: "209.2",
        text: "¿Qué línea de `/etc/fstab` monta con NFSv4 el recurso `/export/home` del servidor `srv01` en `/home` al arrancar, esperando a que la red esté disponible?",
        options: [
            "srv01:/export/home  /home  nfs4  defaults,_netdev  0 0",
            "//srv01/export/home  /home  nfs4  defaults,_netdev  0 0",
            "/home  srv01:/export/home  nfs4  defaults,_netdev  0 0",
            "srv01:/export/home  /home  cifs  vers=4,_netdev  0 0"
        ],
        correct: 0,
        justification: "Para NFS el origen se escribe servidor:/ruta, seguido del punto de montaje y del tipo (nfs4, o nfs con vers=4). _netdev retrasa el montaje hasta que la red está activa."
    },
    {
        objetivo: "209.2",
        text: "Con NFSv3, ¿cómo puedes usar TCP Wrappers para restringir qué hosts acceden a los servicios RPC, si rpcbind y mountd están compilados con soporte para libwrap?",
        options: [
            "Con reglas en /etc/hosts.allow y /etc/hosts.deny para demonios como rpcbind (o portmap) y mountd",
            "Añadiendo la opción tcpwrap=yes a cada línea de /etc/exports",
            "Con la directiva allow-hosts en /etc/nfs.conf",
            "Listando los hosts permitidos en /etc/securetty"
        ],
        correct: 0,
        justification: "TCP Wrappers lee hosts.allow y hosts.deny usando el nombre del demonio. Es una capa adicional al control de acceso por host de /etc/exports."
    },
    {
        objetivo: "209.2",
        text: "¿Qué dos entradas de /etc/exports exportan correctamente `/srv` en solo lectura a toda la red 192.168.1.0/24? (Elige DOS)",
        options: [
            "/srv 192.168.1.0/24(ro)",
            "/srv 192.168.1.0/255.255.255.0(ro)",
            "/srv 192.168.1.*(ro)",
            "/srv 192.168.1.0-255(ro)",
            "/srv (ro) 192.168.1.0/24"
        ],
        correct: [0, 1],
        justification: "Las redes IP se indican como dirección/máscara, en formato CIDR o con máscara completa. Los comodines están pensados para nombres de host, no para IP, y los rangos no existen."
    },
    {
        objetivo: "209.2",
        text: "En una configuración NFSv4 con pseudo-sistema de archivos, ¿qué opción de /etc/exports marca el directorio que actuará como raíz de las exportaciones?",
        options: ["fsid=0", "no_subtree_check", "nohide", "insecure"],
        correct: 0,
        justification: "fsid=0 (o fsid=root) identifica la raíz del pseudo-sistema de archivos NFSv4, de modo que el cliente monta servidor:/ relativo a ella."
    },
    {
        objetivo: "209.2",
        text: "En un montaje NFSv4, todos los archivos aparecen en el cliente como propiedad de `nobody` aunque los UID coinciden en ambos equipos. ¿Qué es lo primero que deberías revisar?",
        options: [
            "Que el parámetro Domain de /etc/idmapd.conf coincida en cliente y servidor (rpc.idmapd o nfsidmap)",
            "Que la exportación tenga no_root_squash",
            "Que rpcinfo -p muestre mountd en el cliente",
            "Que el cliente monte con la opción soft"
        ],
        correct: 0,
        justification: "NFSv4 envía usuario@dominio; si el dominio de idmapd no coincide, la traducción falla y se usa el usuario anónimo nobody."
    },
    {
        objetivo: "209.2",
        text: "¿Qué dos programas RPC deben aparecer registrados en `rpcinfo -p` de un servidor NFSv3 para que los clientes puedan montar y acceder a los archivos? (Elige DOS)",
        options: ["mountd", "nfs", "ypserv", "smbd", "winbindd"],
        correct: [0, 1],
        justification: "mountd atiende las peticiones de montaje y nfs (nfsd) el acceso a los archivos. ypserv es NIS y smbd/winbindd pertenecen a Samba, que no usa RPC de Sun."
    },

    // --- 212.2 FTP ---
    {
        objetivo: "212.2",
        text: "¿Qué comando del protocolo FTP envía el cliente para pedir al servidor que entre en modo pasivo?",
        options: ["PASV", "PORT", "PASS", "LIST"],
        correct: 0,
        justification: "PASV (o EPSV en su versión extendida) hace que el servidor abra un puerto de datos y lo anuncie al cliente. PORT se usa en modo activo y PASS envía la contraseña."
    },
    {
        objetivo: "212.2",
        text: "¿Qué dos afirmaciones sobre los modos FTP activo y pasivo son correctas? (Elige DOS)",
        options: [
            "En modo activo, el servidor abre la conexión de datos desde su puerto 20",
            "En modo pasivo, el cliente abre tanto la conexión de control como la de datos",
            "En modo pasivo, la conexión de datos llega al puerto 20 del servidor",
            "El modo activo es el que mejor funciona con clientes detrás de NAT",
            "La conexión de control utiliza el puerto 20"
        ],
        correct: [0, 1],
        justification: "En modo pasivo el cliente inicia ambas conexiones, por eso atraviesa mejor un NAT o un cortafuegos del lado cliente. La conexión de control siempre va al puerto 21."
    },
    {
        objetivo: "212.2",
        text: "Quieres que vsftpd use solo los puertos 40000-40100 para las conexiones de datos pasivas, y así abrir ese rango en el cortafuegos. ¿Qué directivas usarías?",
        options: [
            "pasv_min_port=40000 y pasv_max_port=40100",
            "listen_port=40000 y listen_max_port=40100",
            "ftp_data_port=40000 y ftp_data_max=40100",
            "connect_from_port_20=NO y data_ports=40000-40100"
        ],
        correct: 0,
        justification: "pasv_min_port y pasv_max_port limitan el rango de puertos que vsftpd anuncia en modo pasivo. ftp_data_port define el puerto de origen de las conexiones activas (20 por defecto)."
    },
    {
        objetivo: "212.2",
        text: "Vas a permitir subidas anónimas en un servidor FTP. ¿Qué precaución se recomienda?",
        options: [
            "Usar un directorio de subida donde el usuario anónimo pueda escribir pero no listar ni descargar lo subido, para que el servidor no se use como almacén de material ajeno",
            "Dar permisos 777 a la raíz del árbol anónimo para evitar errores de escritura",
            "Usar el mismo directorio para descargas y subidas para simplificar la gestión",
            "Activar local_enable=YES para que los anónimos se autentiquen como usuarios locales"
        ],
        correct: 0,
        justification: "Un directorio de solo escritura (sin permiso de lectura para el usuario ftp) evita que terceros distribuyan archivos a través de tu servidor. Además, la raíz anónima no debe ser escribible."
    },
    {
        objetivo: "212.2",
        text: "¿Qué efecto tiene esta configuración de vsftpd?\n```bash\nuserlist_enable=YES\nuserlist_deny=NO\nuserlist_file=/etc/vsftpd/user_list\n```",
        options: [
            "Solo los usuarios incluidos en user_list pueden iniciar sesión",
            "Los usuarios incluidos en user_list tienen prohibido iniciar sesión",
            "Los usuarios de user_list quedan encerrados con chroot en su directorio personal",
            "Solo los usuarios de user_list pueden subir archivos"
        ],
        correct: 0,
        justification: "Con userlist_deny=NO la lista actúa como lista blanca: solo esos usuarios pueden entrar. Con el valor por defecto YES funciona como lista negra."
    },
    {
        objetivo: "212.2",
        text: "En muchas distribuciones, vsftpd deniega el acceso a root y a otras cuentas del sistema mediante el archivo `ftpusers`. ¿Qué mecanismo lo aplica?",
        options: [
            "El módulo pam_listfile con sense=deny en /etc/pam.d/vsftpd",
            "La directiva deny_users=ftpusers de vsftpd.conf",
            "El demonio xinetd mediante only_from",
            "Las reglas de TCP Wrappers en /etc/hosts.deny"
        ],
        correct: 0,
        justification: "/etc/pam.d/vsftpd suele incluir pam_listfile.so item=user sense=deny file=.../ftpusers, que rechaza a los usuarios de la lista durante la autenticación."
    },
    {
        objetivo: "212.2",
        text: "¿Qué servidor FTP usa una sintaxis de configuración parecida a la de Apache, con bloques como `<Anonymous ~ftp>` y `<Directory>`?",
        options: ["ProFTPd", "vsftpd", "Pure-FTPd", "tftpd"],
        correct: 0,
        justification: "ProFTPd se configura en proftpd.conf con directivas y contenedores al estilo Apache. vsftpd usa pares clave=valor y Pure-FTPd se configura sobre todo con opciones de línea de comandos."
    },
    {
        objetivo: "212.2",
        tipo: "texto",
        text: "Escribe el comando (solo el nombre) de Pure-FTPd que gestiona usuarios virtuales (useradd, passwd, mkdb...) en el archivo pureftpd.passwd.",
        answers: ["pure-pw"],
        justification: "pure-pw crea y modifica usuarios virtuales; pure-pw mkdb genera la base pureftpd.pdb que usa el demonio."
    },
    {
        objetivo: "212.2",
        text: "¿Qué comando muestra las sesiones activas en un servidor Pure-FTPd (usuario, IP, archivo en transferencia)?",
        options: ["pure-ftpwho", "pure-pw list", "pure-uploadscript", "pure-statsdecode"],
        correct: 0,
        justification: "pure-ftpwho lista las conexiones actuales. pure-pw list muestra las cuentas virtuales, pure-uploadscript ejecuta un script tras cada subida y pure-statsdecode traduce los logs."
    },
    {
        objetivo: "212.2",
        text: "Tras activar `chroot_local_user=YES`, los usuarios reciben `500 OOPS: vsftpd: refusing to run with writable root inside chroot()`. ¿Cómo se soluciona?",
        options: [
            "Quitando el permiso de escritura al directorio raíz del chroot o, en vsftpd 3.x, poniendo allow_writeable_chroot=YES",
            "Poniendo write_enable=NO para que el usuario no pueda escribir en ningún sitio",
            "Cambiando local_umask=000 para que los permisos coincidan",
            "Activando anonymous_enable=YES y definiendo anon_root"
        ],
        correct: 0,
        justification: "Por seguridad, vsftpd se niega a hacer chroot a un directorio escribible por el usuario. Se usa un home sin escritura con un subdirectorio escribible, o allow_writeable_chroot=YES."
    }
]);
