registrarPreguntas("oficial", 10, [
    // --- 209.1 Samba ---
    {
        objetivo: "209.1",
        text: "Tras editar `/etc/samba/smb.conf`, ¿qué comando comprueba la sintaxis del archivo y muestra la configuración efectiva antes de recargar el servicio?",
        options: ["testparm", "smbstatus", "smbcontrol", "nmblookup"],
        correct: 0,
        justification: "`testparm` analiza smb.conf, informa de parámetros desconocidos o erróneos y vuelca la configuración resultante. `smbstatus` muestra conexiones y `smbcontrol` envía mensajes a los demonios."
    },
    {
        objetivo: "209.1",
        tipo: "texto",
        text: "Escribe el comando (solo el nombre) que, ejecutado como root con la opción `-a juan`, añade al usuario juan a la base de contraseñas de Samba y que, ejecutado por un usuario normal sin argumentos, le permite cambiar su propia contraseña SMB.",
        answers: ["smbpasswd"],
        justification: "`smbpasswd -a usuario` crea la cuenta Samba (el usuario debe existir en Linux) y, sin argumentos, cambia la contraseña SMB del usuario que lo ejecuta."
    },
    {
        objetivo: "209.1",
        text: "¿Qué sección especial de `smb.conf` comparte automáticamente el directorio personal de cada usuario que se conecta, sin definir una compartición por usuario?",
        options: ["[homes]", "[global]", "[printers]", "[netlogon]"],
        correct: 0,
        justification: "Si un cliente pide una compartición con el nombre de su usuario y no existe, Samba usa [homes] y la asocia a su directorio personal. [printers] hace lo mismo con las impresoras y [global] contiene la configuración general."
    },
    {
        objetivo: "209.1",
        text: "Desde un cliente Linux quieres ver la lista de comparticiones que ofrece el servidor `fs01`, autenticándote como el usuario `ana`. ¿Qué comando usarías?",
        options: ["smbclient -L //fs01 -U ana", "smbstatus -L //fs01 -U ana", "nmblookup -L //fs01 -U ana", "testparm -L //fs01 -U ana"],
        correct: 0,
        justification: "`smbclient -L host` lista las comparticiones disponibles en el servidor y `-U` indica el usuario. smbstatus solo informa del servidor local y nmblookup resuelve nombres NetBIOS."
    },
    {
        objetivo: "209.1",
        text: "¿Qué línea de `/etc/fstab` monta la compartición `datos` del servidor `fs01` en `/mnt/datos`, leyendo usuario y contraseña de un archivo protegido?",
        options: [
            "//fs01/datos  /mnt/datos  cifs  credentials=/root/.smbcred,_netdev  0 0",
            "fs01:/datos  /mnt/datos  cifs  credentials=/root/.smbcred,_netdev  0 0",
            "//fs01/datos  /mnt/datos  nfs  credentials=/root/.smbcred,_netdev  0 0",
            "/mnt/datos  //fs01/datos  cifs  credentials=/root/.smbcred,_netdev  0 0"
        ],
        correct: 0,
        justification: "Las comparticiones CIFS se escriben como //servidor/recurso, el tipo es cifs (mount.cifs) y la opción credentials= apunta al archivo con username= y password=. La sintaxis servidor:/ruta es la de NFS."
    },
    {
        objetivo: "209.1",
        text: "¿Qué comando muestra en el servidor Samba qué clientes están conectados, a qué comparticiones y qué archivos tienen bloqueados?",
        options: ["smbstatus", "testparm", "pdbedit", "nmblookup"],
        correct: 0,
        justification: "`smbstatus` informa de las sesiones, los recursos en uso y los bloqueos de archivos. pdbedit gestiona cuentas y testparm valida la configuración."
    },
    {
        objetivo: "209.1",
        text: "Un servidor Samba independiente debe servir archivos e impresoras por SMB y responder a la resolución de nombres NetBIOS. ¿Qué dos demonios deben estar en ejecución? (Elige DOS)",
        options: ["smbd", "nmbd", "winbindd", "rpcbind", "cupsd"],
        correct: [0, 1],
        justification: "smbd atiende el acceso a archivos e impresoras (TCP 139/445) y nmbd los servicios de nombres y exploración NetBIOS (UDP 137/138). winbindd solo hace falta para integrar usuarios de un dominio Windows."
    },
    {
        objetivo: "209.1",
        text: "Quieres que el servidor Samba sea miembro de un dominio de Active Directory y autentique a los usuarios mediante Kerberos. ¿Qué valor de `security` debes poner en [global]?",
        options: ["security = ads", "security = user", "security = domain", "security = share"],
        correct: 0,
        justification: "`security = ads` hace que Samba actúe como miembro de un dominio AD usando Kerberos (junto con el parámetro realm). `domain` es para dominios de estilo NT4 y `user` para la autenticación local."
    },
    {
        objetivo: "209.1",
        text: "Ya has configurado `security = ads`, `workgroup` y `realm` en smb.conf, y Kerberos funciona. ¿Qué comando une el servidor al dominio de Active Directory?",
        options: ["net ads join -U Administrator", "samba-tool domain provision -U Administrator", "smbcontrol smbd join Administrator", "winbindd --join -U Administrator"],
        correct: 0,
        justification: "`net ads join` crea la cuenta de máquina en AD. `samba-tool domain provision` sirve para crear un dominio nuevo (Samba como controlador de dominio), no para unirse a uno existente."
    },
    {
        objetivo: "209.1",
        tipo: "texto",
        text: "Escribe el comando (solo el nombre) de la suite Samba que consulta nombres NetBIOS en la red, por ejemplo para averiguar la IP de un equipo Windows a partir de su nombre NetBIOS.",
        answers: ["nmblookup"],
        justification: "`nmblookup nombre` hace una consulta de nombres NetBIOS (sobre UDP 137) y devuelve la dirección IP asociada."
    },
    {
        objetivo: "209.1",
        text: "¿Qué dos parámetros de una compartición en `smb.conf` permiten a los usuarios autorizados escribir en ella? (Elige DOS)",
        options: ["read only = no", "writable = yes", "browseable = yes", "guest ok = yes", "printable = no"],
        correct: [0, 1],
        justification: "`writable = yes` (o `writeable`, `write ok`) es sinónimo inverso de `read only = no`. browseable solo controla si se muestra en la lista y guest ok permite el acceso de invitado."
    },
    {
        objetivo: "209.1",
        text: "Quieres que el usuario de Windows `Administrator` se asigne a la cuenta Linux `root` al conectarse al servidor Samba. ¿Qué parámetro de [global] lo permite?",
        options: [
            "username map = /etc/samba/smbusers",
            "map to guest = /etc/samba/smbusers",
            "passdb backend = /etc/samba/smbusers",
            "idmap backend = /etc/samba/smbusers"
        ],
        correct: 0,
        justification: "`username map` apunta a un archivo con líneas `usuario_unix = nombre_windows` (p. ej. `root = Administrator`), que traduce nombres de Windows a cuentas Linux."
    },

    // --- 209.2 NFS ---
    {
        objetivo: "209.2",
        text: "Has añadido una línea nueva a `/etc/exports` en un servidor NFS en producción. ¿Qué comando aplica los cambios reexportando todo sin reiniciar el servicio?",
        options: ["exportfs -ra", "showmount -e", "nfsstat -r", "rpcinfo -a"],
        correct: 0,
        justification: "`exportfs -r` resincroniza la tabla de exportaciones con /etc/exports y `-a` actúa sobre todas las entradas. showmount solo consulta y nfsstat muestra estadísticas."
    },
    {
        objetivo: "209.2",
        tipo: "texto",
        text: "Escribe el comando (solo el nombre) que, con la opción `-e servidor`, muestra desde un cliente la lista de directorios exportados por un servidor NFS.",
        answers: ["showmount"],
        justification: "`showmount -e servidor` consulta a mountd en el servidor y muestra la lista de exportaciones y los clientes autorizados."
    },
    {
        objetivo: "209.2",
        text: "En `/etc/exports`, ¿qué opción hace que el usuario root de un cliente conserve sus privilegios de root sobre el sistema de archivos exportado?",
        options: ["no_root_squash", "root_squash", "all_squash", "no_all_squash"],
        correct: 0,
        justification: "Por defecto se aplica root_squash, que convierte al root remoto en el usuario anónimo (nobody). no_root_squash desactiva esa conversión, lo que tiene implicaciones de seguridad."
    },
    {
        objetivo: "209.2",
        text: "Un administrador escribe esta línea en `/etc/exports`. ¿Cuál es su efecto?\n```bash\n/srv/datos  192.168.1.10 (rw)\n```",
        options: [
            "192.168.1.10 obtiene acceso de solo lectura y cualquier otro host obtiene lectura/escritura",
            "192.168.1.10 obtiene lectura/escritura y ningún otro host tiene acceso",
            "La línea es rechazada por exportfs y no se exporta nada",
            "192.168.1.10 obtiene lectura/escritura y el resto de hosts solo lectura"
        ],
        correct: 0,
        justification: "El espacio separa dos clientes: 192.168.1.10 con las opciones por defecto (ro) y `(rw)` sin host, que equivale a todo el mundo con lectura/escritura. Es un error clásico."
    },
    {
        objetivo: "209.2",
        text: "¿Qué comando muestra los programas RPC registrados en el portmapper de un servidor (nfs, mountd, nlockmgr...) junto con sus versiones, protocolos y puertos?",
        options: ["rpcinfo -p servidor", "nfsstat -p servidor", "showmount -p servidor", "exportfs -p servidor"],
        correct: 0,
        justification: "`rpcinfo -p` consulta al portmapper/rpcbind (puerto 111) y lista los servicios RPC registrados. Es la primera comprobación cuando un cliente NFSv3 no puede montar."
    },
    {
        objetivo: "209.2",
        text: "¿Qué dos afirmaciones describen correctamente NFSv4 frente a NFSv3? (Elige DOS)",
        options: [
            "Funciona sobre un único puerto TCP conocido (2049) sin necesitar el portmapper ni mountd para montar",
            "Transmite las identidades como nombres usuario@dominio, que rpc.idmapd traduce a UID/GID",
            "Solo puede funcionar sobre UDP",
            "Requiere obligatoriamente rpc.statd y el portmapper en el puerto 111",
            "No admite autenticación con Kerberos"
        ],
        correct: [0, 1],
        justification: "NFSv4 integra montaje y bloqueo en el protocolo y usa solo el puerto 2049/TCP; además identifica usuarios por nombre (idmapd). Admite Kerberos (sec=krb5, krb5i, krb5p)."
    },
    {
        objetivo: "209.2",
        text: "Quieres que en la exportación `/srv/publico` todos los usuarios de los clientes, incluido root, se traten como el UID/GID local 1500. ¿Qué opciones usarías?",
        options: [
            "(rw,all_squash,anonuid=1500,anongid=1500)",
            "(rw,root_squash,anonuid=1500,anongid=1500)",
            "(rw,no_root_squash,anonuid=1500,anongid=1500)",
            "(rw,no_all_squash,anonuid=1500,anongid=1500)"
        ],
        correct: 0,
        justification: "all_squash convierte a todos los usuarios remotos en el usuario anónimo, y anonuid/anongid fijan qué UID/GID es ese usuario. root_squash solo afectaría a root."
    },
    {
        objetivo: "209.2",
        tipo: "texto",
        text: "Escribe la ruta completa del archivo del servidor en el que se definen los directorios exportados por NFS y sus opciones de acceso.",
        answers: ["/etc/exports"],
        justification: "/etc/exports contiene una línea por directorio exportado con los clientes autorizados y sus opciones; se aplica con exportfs."
    },

    // --- 212.2 FTP ---
    {
        objetivo: "212.2",
        text: "En una sesión FTP en modo activo, ¿cómo se establece la conexión de datos?",
        options: [
            "El servidor la abre desde su puerto 20 hacia el puerto que el cliente indicó con el comando PORT",
            "El servidor la abre desde su puerto 21 hacia el puerto 20 del cliente",
            "El cliente la abre hacia un puerto alto que el servidor anuncia en la respuesta a PASV",
            "El cliente la abre hacia el puerto 20 del servidor, reutilizando el puerto de control"
        ],
        correct: 0,
        justification: "En modo activo la conexión de control va del cliente al puerto 21 y es el servidor quien abre la de datos desde el puerto 20. En modo pasivo es el cliente quien conecta a un puerto alto anunciado por el servidor."
    },
    {
        objetivo: "212.2",
        text: "En `vsftpd.conf` ya tienes `anonymous_enable=YES`. ¿Qué dos directivas adicionales son necesarias para que los usuarios anónimos puedan subir archivos? (Elige DOS)",
        options: ["write_enable=YES", "anon_upload_enable=YES", "local_enable=YES", "chroot_local_user=YES", "anon_mkdir_write_enable=YES"],
        correct: [0, 1],
        justification: "write_enable habilita globalmente los comandos de escritura y anon_upload_enable permite a los anónimos subir archivos. anon_mkdir_write_enable solo afecta a la creación de directorios."
    },
    {
        objetivo: "212.2",
        text: "¿Qué directiva de `vsftpd.conf` encierra a los usuarios locales en su directorio personal para que no puedan navegar por el resto del sistema de archivos?",
        options: ["chroot_local_user=YES", "local_enable=YES", "userlist_enable=YES", "anon_root=/home"],
        correct: 0,
        justification: "chroot_local_user=YES aplica un chroot al directorio personal de cada usuario local tras el login. local_enable solo permite que los usuarios locales inicien sesión."
    },
    {
        objetivo: "212.2",
        text: "Quieres arrancar Pure-FTPd de forma que los usuarios anónimos puedan descargar archivos pero no subirlos. ¿Qué opción usarías?",
        options: ["pure-ftpd -i", "pure-ftpd -E", "pure-ftpd -e", "pure-ftpd -A"],
        correct: 0,
        justification: "-i (--anonymouscantupload) prohíbe las subidas anónimas. -E desactiva por completo el acceso anónimo, -e permite solo anónimos y -A hace chroot a todos los usuarios."
    },
    {
        objetivo: "212.2",
        tipo: "texto",
        text: "Escribe el nombre del archivo de configuración principal del servidor vsftpd (el nombre del archivo, o su ruta completa).",
        answers: ["vsftpd.conf", "/etc/vsftpd.conf", "/etc/vsftpd/vsftpd.conf"],
        justification: "vsftpd lee vsftpd.conf, ubicado en /etc/vsftpd.conf o en /etc/vsftpd/vsftpd.conf según la distribución."
    }
]);
