registrarResumen(10, {
    intro: "Compartir archivos desde Linux: Samba (SMB/CIFS) para clientes Windows y Linux, incluido el papel de miembro de Active Directory y la compartición de impresoras; NFS para montar directorios remotos con semántica Unix; y servidores FTP (vsftpd, Pure-FTPd y nociones de ProFTPd). Son los objetivos 209.1, 209.2 y 212.2 del examen 202, con 10 puntos de peso (5+3+2): unas 7-8 preguntas, y Samba es el objetivo con más peso de todo el examen 202.",
    secciones: [
        {
            titulo: "Panorama: Samba, NFS y FTP",
            objetivo: "209.1",
            bloques: [
                "SMB y NFS presentan un directorio remoto como si fuera un sistema de ficheros local; FTP en cambio es un servicio de transferencia: el usuario lista, sube y descarga en una sesión.",
                { tabla: { cabecera: ["Tecnología", "Uso principal", "Puertos"], filas: [
                    ["Samba / SMB", "Carpetas e impresoras compartidas con Windows (y Linux)", "TCP 445 (SMB directo); NetBIOS heredado: UDP 137, UDP 138, TCP 139"],
                    ["NFS", "Exportar y montar directorios con permisos Unix", "TCP/UDP 2049; NFSv3 además rpcbind 111 y mountd/statd/lockd"],
                    ["FTP", "Transferencia de ficheros", "TCP 21 control; TCP 20 datos en modo activo; puertos altos en pasivo"]
                ] } },
                { clave: "Escenario Windows o recursos SMB: Samba. Directorio Unix montado en remoto: NFS. Transferir ficheros: FTP/FTPS/SFTP, sin confundir los tres protocolos." }
            ]
        },
        {
            titulo: "Samba 4: demonios, paquetes y documentación",
            objetivo: "209.1",
            bloques: [
                "Samba implementa SMB/CIFS. Puede ser servidor independiente (standalone), miembro de un dominio (NT4 o Active Directory) o, con samba-tool, controlador de dominio AD.",
                { tabla: { cabecera: ["Demonio", "Función"], filas: [
                    ["smbd", "Recursos de ficheros e impresoras, autenticación y bloqueos SMB"],
                    ["nmbd", "Nombres NetBIOS y exploración de red (WINS, anuncios); heredado"],
                    ["winbindd", "Traduce usuarios y grupos de un dominio Windows a UID/GID Unix (NSS/PAM)"],
                    ["samba", "Demonio único cuando Samba actúa como controlador de dominio AD"]
                ] } },
                { codigo: "sudo apt install samba smbclient cifs-utils winbind   # RHEL: samba samba-client cifs-utils\nsudo systemctl status smbd nmbd winbind               # RHEL: smb nmb winbind\nss -tlnp | grep -E ':(139|445)'\nsmbd -b | less              # opciones de compilación y rutas\nman smb.conf                # documentación de todas las directivas" },
                "Documentación de Samba 4: páginas man (`smb.conf(5)`, `smbd(8)`, `samba-tool(8)`...), la wiki oficial wiki.samba.org y /usr/share/doc/samba*. El comentario de cada parámetro en smb.conf de ejemplo también ayuda.",
                { clave: "smbd = ficheros/impresoras; nmbd = NetBIOS; winbindd = identidades de dominio. No son intercambiables. TCP 445 es SMB directo; 137-139 son NetBIOS y no deberían abrirse sin necesidad." }
            ]
        },
        {
            titulo: "smb.conf: [global], recursos y parámetros",
            objetivo: "209.1",
            bloques: [
                "El fichero central es /etc/samba/smb.conf, en formato INI. `[global]` define el servidor; cada otra sección es un recurso. Hay secciones especiales: `[homes]` (comparte el directorio personal de cada usuario automáticamente) y `[printers]` (todas las impresoras). Los comentarios empiezan por `#` o `;`.",
                { codigo: "[global]\n    workgroup = OFICINA\n    netbios name = SERVIDOR\n    server string = Samba %v\n    server role = standalone server\n    security = user\n    passdb backend = tdbsam\n    map to guest = Never\n    hosts allow = 192.0.2. 127.\n    log file = /var/log/samba/log.%m\n    max log size = 1000\n\n[homes]\n    browseable = no\n    read only = no\n\n[proyectos]\n    path = /srv/samba/proyectos\n    comment = Proyectos del equipo\n    browseable = yes\n    read only = no            # equivale a writable = yes\n    valid users = @proyectos  # @ = grupo Unix\n    write list = ana\n    create mask = 0660\n    directory mask = 0770\n    force group = proyectos" },
                { tabla: { cabecera: ["Parámetro", "Efecto"], filas: [
                    ["path", "Directorio real que se comparte"],
                    ["browseable", "Si aparece al listar recursos"],
                    ["read only / writable / writeable", "Escritura a nivel de recurso (read only = no equivale a writable = yes)"],
                    ["valid users / invalid users", "Quién puede (o no) conectarse; @grupo para grupos"],
                    ["read list / write list", "Excepciones de solo lectura / escritura"],
                    ["guest ok / public", "Acceso sin contraseña como usuario invitado (guest account)"],
                    ["hosts allow / hosts deny", "Restricción por IP o red"],
                    ["create mask / directory mask", "Permisos máximos de ficheros / directorios nuevos"],
                    ["force user / force group", "Todas las operaciones se hacen como ese usuario o grupo"]
                ] } },
                { codigo: "testparm            # valida smb.conf y muestra la configuración efectiva\ntestparm -s         # sin pausa ('press enter')\ntestparm -v         # incluye valores por defecto\nsmbcontrol smbd reload-config   # recargar sin reiniciar\nsudo systemctl restart smbd" },
                { aviso: "Samba no anula los permisos Unix: read only = no no sirve si el directorio no es escribible por el usuario Linux correspondiente. testparm valida sintaxis, no que el recurso funcione." }
            ]
        },
        {
            titulo: "Niveles de seguridad y cuentas Samba",
            objetivo: "209.1",
            bloques: [
                { tabla: { cabecera: ["security =", "Quién autentica", "Notas"], filas: [
                    ["user", "El propio servidor, con su base de cuentas (passdb)", "Predeterminado en standalone"],
                    ["ads", "Un dominio Active Directory vía Kerberos", "Requiere realm, unión al dominio y winbind"],
                    ["domain", "Un controlador de dominio NT4", "Heredado"],
                    ["share / server", "Contraseña por recurso / otro servidor", "Eliminados en Samba 4 (no válidos)"]
                ] } },
                "Seguridad a nivel de recurso se consigue hoy con `valid users`, `read only`, `write list`, `hosts allow` y `guest ok` en cada sección; a nivel de usuario con passdb; y a nivel AD con `security = ads`.",
                "Las cuentas Samba son independientes de /etc/shadow, pero cada usuario Samba debe existir como usuario Unix (o venir de winbind). Backends de cuentas (`passdb backend`): `tdbsam` (predeterminado), `smbpasswd` (fichero de texto heredado) y `ldapsam` (LDAP).",
                { codigo: "sudo useradd -m ana            # primero la cuenta Unix\nsudo smbpasswd -a ana          # añadir a Samba y fijar contraseña\nsudo smbpasswd -e ana          # habilitar (-d deshabilita, -x borra)\nsudo pdbedit -L                # listar cuentas de passdb (-v detalle)\nsudo chgrp proyectos /srv/samba/proyectos\nsudo chmod 2770 /srv/samba/proyectos   # setgid: los ficheros heredan el grupo" },
                { clave: "Una contraseña Samba y una Unix pueden ser distintas. Fallo de autenticación (credenciales) no es lo mismo que access denied por permisos del directorio." }
            ]
        },
        {
            titulo: "Mapeo de usuarios Windows a Linux",
            objetivo: "209.1",
            bloques: [
                "Cuando el nombre de usuario de Windows no coincide con el de Linux se usa `username map` en [global]. El fichero tiene líneas `usuario_unix = usuario_windows`; los nombres con espacios van entre comillas.",
                { codigo: "# smb.conf\n[global]\n    username map = /etc/samba/username.map\n\n# /etc/samba/username.map\nana = AnaGarcia\nroot = Administrator admin\nkryan = \"Kevin E Ryan\"" },
                "En un dominio, winbind asigna UID/GID a los SID de Windows según el backend `idmap` (tdb, rid, ad, autorid) y rangos configurados; `wbinfo` permite consultarlo.",
                { codigo: "wbinfo -u                 # usuarios del dominio\nwbinfo -g                 # grupos del dominio\nwbinfo -t                 # comprobar la confianza con el DC\ngetent passwd 'OFICINA\\ana'   # ver la cuenta vía NSS (nsswitch: winbind)" },
                { clave: "Formato del mapa: unix = windows (el usuario Linux a la izquierda)." }
            ]
        },
        {
            titulo: "Samba como miembro de Active Directory",
            objetivo: "209.1",
            bloques: [
                "Para que los usuarios del dominio entren con sus credenciales, Samba se une a AD con `security = ads`, Kerberos configurado (/etc/krb5.conf) y DNS apuntando a los controladores. Después winbind proporciona usuarios y grupos al sistema (nsswitch.conf con `winbind`).",
                { codigo: "[global]\n    workgroup = EMPRESA\n    realm = EMPRESA.TEST\n    security = ads\n    idmap config * : backend = tdb\n    idmap config * : range = 3000-7999\n    idmap config EMPRESA : backend = rid\n    idmap config EMPRESA : range = 10000-999999\n    winbind use default domain = yes\n\n# unión y comprobación\nsudo net ads join -U Administrator\nsudo net ads testjoin\nsudo net ads info\nsudo systemctl restart winbind smbd" },
                "`net` es la navaja suiza de administración (similar al net de Windows): `net ads` (AD), `net rpc` (NT4/RPC), `net rap`, `net usershare`, `net conf`... `samba-tool` administra Samba cuando es controlador de dominio AD: `samba-tool domain provision`, `samba-tool user create`, `samba-tool group add`, `samba-tool dns`.",
                { aviso: "`net ads join` une Samba como miembro; `samba-tool domain provision` crea un dominio nuevo con Samba como DC. Son cosas muy distintas." }
            ]
        },
        {
            titulo: "Compartir impresoras con Samba",
            objetivo: "209.1",
            bloques: [
                "Samba comparte las colas de CUPS a clientes SMB. La sección `[printers]` publica todas las impresoras de printcap; los trabajos se dejan en un directorio de spool y se pasan a CUPS.",
                { codigo: "[global]\n    printing = cups\n    printcap name = cups\n    load printers = yes\n\n[printers]\n    comment = Impresoras\n    path = /var/spool/samba    # spool, con sticky bit (chmod 1777)\n    printable = yes            # imprescindible: es un recurso de impresión\n    browseable = no\n    guest ok = no\n    read only = yes\n\n[print$]\n    path = /var/lib/samba/printers   # drivers para clientes Windows\n    read only = yes\n    write list = @admins" },
                { clave: "`printable = yes` marca un recurso como impresora (puede escribirse en el spool aunque read only = yes). Los errores se buscan en Samba y en CUPS." }
            ]
        },
        {
            titulo: "Cliente Linux: smbclient, mount.cifs y fstab",
            objetivo: "209.1",
            bloques: [
                { codigo: "smbclient -L //192.0.2.10 -U ana          # listar recursos del servidor\nsmbclient -L //192.0.2.10 -N              # sin contraseña (anónimo)\nsmbclient //192.0.2.10/proyectos -U ana   # sesión tipo FTP: ls, get, put, mget, quit\n\nsudo mkdir -p /mnt/proyectos\nsudo mount -t cifs //192.0.2.10/proyectos /mnt/proyectos \\\n     -o credentials=/root/.cred-smb,uid=ana,gid=proyectos,vers=3.0\n# equivalente: mount.cifs //192.0.2.10/proyectos /mnt/proyectos -o ...\n\n# /root/.cred-smb (chmod 600)\nusername=ana\npassword=Secreto\ndomain=OFICINA\n\n# /etc/fstab\n//192.0.2.10/proyectos /mnt/proyectos cifs credentials=/root/.cred-smb,_netdev,vers=3.0 0 0" },
                { lista: [
                    "`mount.cifs` (paquete cifs-utils) es el ayudante que usa `mount -t cifs`. El antiguo `smbmount`/`smbfs` está obsoleto.",
                    "Opciones útiles: `username=`, `password=`, `credentials=`, `domain=`, `uid=`, `gid=`, `file_mode=`, `dir_mode=`, `vers=`, `sec=`.",
                    "No pongas la contraseña en fstab (es legible por todos): usa un fichero de credenciales con permisos 600."
                ] }
            ]
        },
        {
            titulo: "Diagnóstico de Samba",
            objetivo: "209.1",
            bloques: [
                "Sigue la cadena: servicio y puerto 445, resolución de nombres, testparm, usuario Samba, permisos Unix y logs. Si solo falla un usuario, sospecha de credenciales, mapeo o ACL antes que de la red.",
                { codigo: "sudo systemctl status smbd\nss -tlnp | grep :445\ntestparm -s\nsmbclient -L //localhost -U ana\nsmbstatus                    # conexiones, recursos en uso y ficheros bloqueados\nsmbstatus -b | -S | -L       # solo procesos | recursos | bloqueos\nsmbcontrol smbd debug 3      # subir nivel de depuración en caliente\nsmbcontrol all reload-config\nnmblookup SERVIDOR           # resolver nombre NetBIOS a IP\nnmblookup -A 192.0.2.10      # tabla de nombres NetBIOS de una IP\nnmblookup -S OFICINA         # estado de nodos del grupo\nls /var/log/samba/           # log.smbd, log.nmbd, log.<maquina>\njournalctl -u smbd -n 30 --no-pager" },
                { tabla: { cabecera: ["Herramienta", "Para qué"], filas: [
                    ["testparm", "Sintaxis de smb.conf"],
                    ["smbclient", "Probar como cliente"],
                    ["smbstatus", "Ver sesiones y bloqueos activos"],
                    ["smbcontrol", "Enviar mensajes a los demonios en marcha (reload-config, debug, close-share, shutdown)"],
                    ["nmblookup", "Consultas NetBIOS"],
                    ["pdbedit / smbpasswd", "Cuentas de Samba"],
                    ["net / samba-tool / wbinfo", "Dominio: unión, administración AD, winbind"]
                ] } },
                { clave: "Para endurecer: limitar redes (hosts allow, interfaces + bind interfaces only), SMB moderno (`server min protocol = SMB2`), sin invitados con escritura, y revisar permisos Unix y SELinux/AppArmor." }
            ]
        },
        {
            titulo: "NFS: versiones, RPC y servicios",
            objetivo: "209.2",
            bloques: [
                "NFS permite montar directorios del servidor como locales. Se basa en RPC: los servicios se registran en el portmapper (hoy `rpcbind`, puerto 111), y el cliente le pregunta en qué puerto está cada uno.",
                { tabla: { cabecera: ["Aspecto", "NFSv3", "NFSv4"], filas: [
                    ["Puertos", "2049 + rpcbind 111 + mountd, statd, lockd (dinámicos salvo que se fijen)", "Solo TCP 2049"],
                    ["Transporte", "UDP o TCP", "TCP"],
                    ["Montaje", "Protocolo MOUNT aparte (rpc.mountd)", "Integrado en el protocolo; pseudo-sistema de ficheros"],
                    ["Estado y bloqueos", "Sin estado; bloqueos con NLM (lockd/statd)", "Con estado; bloqueos integrados"],
                    ["Identidades", "UID/GID numéricos (AUTH_SYS)", "Nombres usuario@dominio (rpc.idmapd) y Kerberos"],
                    ["showmount", "Funciona", "Puede no mostrar exports v4 puros"]
                ] } },
                { lista: [
                    "Servidor: `nfsd` (hilos del kernel), `rpc.mountd` (peticiones de montaje y comprobación de /etc/exports), `rpcbind` (portmapper), `rpc.statd` y `lockd` (bloqueos v3), `rpc.idmapd` (v4).",
                    "Paquetes: nfs-kernel-server / nfs-common (Debian), nfs-utils (RHEL). Servicio: nfs-kernel-server o nfs-server.",
                    "NFSv4 con Kerberos: `sec=krb5` (autenticación), `krb5i` (más integridad), `krb5p` (más cifrado)."
                ] },
                { codigo: "rpcinfo -p 192.0.2.10     # servicios RPC registrados y sus puertos\nrpcinfo -t 192.0.2.10 nfs 4\nsystemctl status rpcbind nfs-server" },
                { clave: "portmapper = rpcbind (puerto 111). mountd atiende los montajes en v3. NFSv4 solo necesita el 2049, por eso es fácil de pasar por un cortafuegos." }
            ]
        },
        {
            titulo: "/etc/exports y exportfs",
            objetivo: "209.2",
            bloques: [
                "Cada línea: ruta exportada y una lista de clientes, cada uno con sus opciones entre paréntesis pegadas al nombre. Clientes: host, IP, red (CIDR o máscara), comodín (*.ejemplo.test) o @netgroup.",
                { codigo: "# /etc/exports\n/srv/nfs/proyectos  192.168.26.0/24(rw,sync,root_squash) sala1.ejemplo.test(ro)\n/srv/nfs/publico    *(ro,all_squash,anonuid=65534,anongid=65534)\n/srv/nfs4           192.168.26.0/24(rw,fsid=0,no_subtree_check)   # raíz NFSv4\n\n# ¡Ojo con el espacio!\n/srv/datos host1(rw)     # host1 con lectura/escritura\n/srv/datos host1 (rw)    # host1 con opciones por defecto (ro) y TODO EL MUNDO con rw" },
                { tabla: { cabecera: ["Opción", "Efecto"], filas: [
                    ["ro / rw", "Solo lectura (defecto) / lectura-escritura"],
                    ["sync / async", "Confirmar escrituras tras guardarlas en disco (defecto, seguro) / antes (rápido, riesgo)"],
                    ["root_squash", "root remoto se convierte en nobody (defecto)"],
                    ["no_root_squash", "root remoto es root en el servidor (peligroso)"],
                    ["all_squash", "Todos los usuarios se mapean al anónimo"],
                    ["anonuid / anongid", "UID/GID del usuario anónimo"],
                    ["subtree_check / no_subtree_check", "Verificar o no que el fichero está dentro del subárbol exportado"],
                    ["secure / insecure", "Exigir puerto de origen menor de 1024 (defecto) o no"],
                    ["fsid=0", "Marca la raíz del pseudo-sistema de ficheros NFSv4"],
                    ["sec=krb5|krb5i|krb5p", "Seguridad Kerberos"]
                ] } },
                { codigo: "sudo exportfs -ra      # re-exportar todo según /etc/exports (tras editarlo)\nsudo exportfs -v       # listar exports activos con opciones\nsudo exportfs -a       # exportar todo\nsudo exportfs -ua      # retirar todos los exports\nsudo exportfs -o rw,sync 192.0.2.5:/srv/tmp   # exportar algo temporalmente\ncat /var/lib/nfs/etab  # tabla de exports activos que lee mountd" },
                { clave: "Tras editar /etc/exports: `exportfs -ra`. Un espacio entre cliente y paréntesis cambia por completo el significado. NFS no concede permisos por sí mismo: se suman export, UID/GID y permisos del disco." }
            ]
        },
        {
            titulo: "Cliente NFS: montaje, opciones y fstab",
            objetivo: "209.2",
            bloques: [
                { codigo: "sudo apt install nfs-common            # RHEL: nfs-utils\nshowmount -e 192.0.2.10                # exports que ofrece el servidor\nsudo mount -t nfs -o vers=4 192.0.2.10:/srv/nfs/proyectos /mnt/remoto\nsudo mount -t nfs4 192.0.2.10:/ /mnt/raiz   # v4 relativo a fsid=0\nfindmnt /mnt/remoto\ngrep nfs /proc/mounts                   # montajes activos según el kernel\nnfsstat -m                              # opciones de cada montaje NFS\nsudo umount /mnt/remoto\n\n# /etc/fstab\n192.0.2.10:/srv/nfs/proyectos  /mnt/remoto  nfs  defaults,_netdev,hard,vers=4,nofail  0 0" },
                { tabla: { cabecera: ["Opción de montaje", "Significado"], filas: [
                    ["hard (defecto)", "Reintenta indefinidamente si el servidor no responde: no corrompe, pero bloquea"],
                    ["soft", "Tras retrans intentos devuelve error de E/S a la aplicación"],
                    ["timeo= / retrans=", "Tiempo de espera (décimas de segundo) / número de reintentos"],
                    ["intr", "Permitía interrumpir operaciones colgadas (ignorada en kernels modernos)"],
                    ["rsize= / wsize=", "Tamaño de bloque de lectura / escritura"],
                    ["bg / fg", "Reintentar el montaje en segundo plano / primer plano si falla al arrancar"],
                    ["vers= (nfsvers=)", "Versión del protocolo: 3, 4, 4.1, 4.2"],
                    ["proto=tcp|udp", "Transporte"],
                    ["_netdev", "Esperar a la red antes de montar"],
                    ["ro / rw, noexec, nosuid", "Opciones genéricas de mount"]
                ] } },
                "Para evitar bloqueos al arrancar si el servidor no está, se puede usar automontaje con autofs o `x-systemd.automount` en fstab.",
                { aviso: "/proc/mounts (o /etc/mtab, que hoy es un enlace a él) refleja lo que está montado ahora; /etc/fstab solo lo que se montará al arrancar." }
            ]
        },
        {
            titulo: "Seguridad NFS, TCP Wrappers y diagnóstico",
            objetivo: "209.2",
            bloques: [
                "NFSv3 con AUTH_SYS se fía del UID/GID que envía el cliente. Medidas: exportar a hosts/redes concretas, `root_squash`, cortafuegos, fijar puertos de mountd/statd para poder filtrarlos, y NFSv4 con Kerberos donde sea posible.",
                "TCP Wrappers (libwrap) filtran servicios enlazados con esa biblioteca como rpcbind/portmap y mountd. Primero se lee /etc/hosts.allow; si coincide se permite; si no, /etc/hosts.deny; si nada coincide se permite.",
                { codigo: "# /etc/hosts.deny\nrpcbind mountd : ALL\n# /etc/hosts.allow\nrpcbind mountd : 192.168.26.0/255.255.255.0\n# (en sistemas antiguos el demonio se llama portmap)" },
                { aviso: "TCP Wrappers es un mecanismo heredado: muchas distribuciones actuales (RHEL 8+, Fedora) ya no compilan rpcbind ni otros servicios con libwrap. Para el examen sigue siendo materia; en la práctica se usa el cortafuegos." },
                { codigo: "sudo exportfs -v\nrpcinfo -p 192.0.2.10\nshowmount -e 192.0.2.10     # exports del servidor\nshowmount -a 192.0.2.10     # clientes y directorios montados (v3)\nshowmount -d 192.0.2.10     # solo directorios montados por clientes\nnfsstat -s                  # estadísticas del servidor\nnfsstat -c                  # estadísticas del cliente\njournalctl -u nfs-server --no-pager | tail -25" },
                { clave: "Si el cliente ve permission denied: revisa la lista de clientes en /etc/exports, root_squash y los UID/GID. Si no conecta o se cuelga: red, cortafuegos, rpcbind/2049 y versión NFS." }
            ]
        },
        {
            titulo: "FTP: conexiones activas y pasivas",
            objetivo: "212.2",
            bloques: [
                "FTP usa dos conexiones: control (cliente al servidor, TCP 21) y datos (listados y ficheros). Usuario y contraseña viajan en claro. FTPS = FTP sobre TLS; SFTP es otro protocolo distinto que va sobre SSH (puerto 22).",
                { tabla: { cabecera: ["", "Modo activo (PORT)", "Modo pasivo (PASV/EPSV)"], filas: [
                    ["Conexión de control", "Cliente abre hacia el puerto 21 del servidor", "Igual"],
                    ["Conexión de datos", "El SERVIDOR conecta desde su puerto 20 a un puerto que anuncia el cliente", "El CLIENTE conecta a un puerto alto que anuncia el servidor"],
                    ["Problema típico", "Cortafuegos/NAT del cliente bloquean la conexión entrante", "El servidor debe abrir y anunciar un rango pasivo (y su IP pública tras NAT)"]
                ] } },
                "Comandos del protocolo: USER, PASS, PWD, CWD, LIST, RETR (descargar), STOR (subir), PORT, PASV, TYPE I (binario) / TYPE A (ASCII), QUIT. Respuestas: 2xx éxito, 3xx pendiente, 4xx error temporal, 5xx error permanente (530 no autenticado, 550 operación no permitida o fichero inexistente).",
                { clave: "En activo es el servidor quien abre la conexión de datos; en pasivo, el cliente abre las dos. Si se autentica pero LIST o la transferencia se cuelga, sospecha del modo pasivo/activo y del cortafuegos." }
            ]
        },
        {
            titulo: "vsftpd: usuarios locales, anónimos y subidas",
            objetivo: "212.2",
            bloques: [
                "vsftpd (Very Secure FTP Daemon) se configura en /etc/vsftpd.conf (Debian) o /etc/vsftpd/vsftpd.conf (RHEL). Formato `directiva=valor` sin espacios alrededor del igual. El usuario anónimo se mapea a la cuenta `ftp` y entra en su directorio (por ejemplo /srv/ftp o /var/ftp).",
                { codigo: "# Usuarios locales con chroot y pasivo\nlisten=YES\nanonymous_enable=NO\nlocal_enable=YES               # cuentas de /etc/passwd\nwrite_enable=YES               # permite STOR, DELE, MKD... (global)\nlocal_umask=022\nchroot_local_user=YES          # encierra a cada usuario en su home\nallow_writeable_chroot=YES\npasv_enable=YES\npasv_min_port=40000\npasv_max_port=40100\nuserlist_enable=YES            # usuarios de userlist_file no pueden entrar\nuserlist_file=/etc/vsftpd.user_list\nxferlog_enable=YES             # registro de transferencias\nssl_enable=YES                 # FTPS\nrsa_cert_file=/etc/ssl/certs/ftp.pem" },
                { codigo: "# Anónimo: descarga + subida a una carpeta separada\nanonymous_enable=YES\nanon_root=/srv/ftp\nwrite_enable=YES               # necesario también para subidas anónimas\nanon_upload_enable=YES\nanon_mkdir_write_enable=NO\nanon_other_write_enable=NO     # no borrar ni renombrar\nchown_uploads=YES              # lo subido pasa a ser de chown_username\nchown_username=nobody\nanon_umask=077                 # lo subido no se puede descargar\n\n# preparación del directorio de subida\nmkdir /srv/ftp/upload\nchown ftp:ftp /srv/ftp/upload && chmod 730 /srv/ftp/upload\n# la raíz anónima NO debe ser escribible por ftp" },
                { lista: [
                    "/etc/ftpusers: usuarios a los que nunca se permite FTP (root, cuentas del sistema), vía PAM.",
                    "Precauciones con subidas anónimas: directorio de subida separado del de descarga, sin listado ni lectura de lo subido (evita que el servidor se use para distribuir contenido ilegal o warez), cuotas o espacio limitado, y revisión periódica.",
                    "Logs: /var/log/vsftpd.log y /var/log/xferlog."
                ] },
                { clave: "anonymous_enable / local_enable / write_enable / anon_upload_enable / chroot_local_user son las directivas que más se preguntan. Para subir anónimamente hacen falta write_enable=YES y anon_upload_enable=YES y permisos Unix." }
            ]
        },
        {
            titulo: "Pure-FTPd y ProFTPd",
            objetivo: "212.2",
            bloques: [
                "Pure-FTPd no usa un fichero de directivas al estilo vsftpd: se configura con opciones de línea de órdenes. En CentOS hay /etc/pure-ftpd/pure-ftpd.conf; en Debian, un fichero por opción en /etc/pure-ftpd/conf/ que el script `pure-ftpd-wrapper` convierte en argumentos.",
                { tabla: { cabecera: ["Opción", "Opción larga", "Efecto"], filas: [
                    ["-B", "--daemonize", "Arrancar en segundo plano"],
                    ["-A", "--chrooteveryone", "Chroot para todos menos root"],
                    ["-e", "--anonymousonly", "Solo usuarios anónimos"],
                    ["-E", "--noanonymous", "Solo usuarios con cuenta, sin anónimo"],
                    ["-i", "--anonymouscantupload", "Prohibir subidas anónimas"],
                    ["-M", "--anonymouscancreatedirs", "Permitir que el anónimo cree directorios"],
                    ["-u uid", "--minuid", "Rechazar usuarios con UID menor (cuentas del sistema)"],
                    ["-c / -C num", "--maxclientsnumber / --maxclientsperip", "Máximo de clientes totales / por IP"],
                    ["-I min", "--maxidletime", "Desconectar tras minutos de inactividad"],
                    ["-k pct", "--maxdiskusagepct", "No admitir subidas si la partición supera ese %"],
                    ["-p min:max", "--passiveportrange", "Rango de puertos pasivos"],
                    ["-j", "--createhomedir", "Crear el home si no existe"]
                ] } },
                { codigo: "pure-ftpd -B -A -E -u 1000 -p 40000:40100   # demonio, chroot, sin anónimos, UID>=1000\n# Debian: echo yes > /etc/pure-ftpd/conf/NoAnonymous ; systemctl restart pure-ftpd\n# CentOS: AnonymousCantUpload no   en /etc/pure-ftpd/pure-ftpd.conf\n\n# Usuarios virtuales (no son cuentas Linux)\npure-pw useradd pepe -u ftpuser -d /srv/ftp/pepe   # añadir\npure-pw passwd pepe\npure-pw list\npure-pw mkdb             # generar /etc/pure-ftpd/pureftpd.pdb desde pureftpd.passwd\npure-ftpwho              # sesiones activas" },
                "ProFTPd: servidor modular con un único fichero /etc/proftpd/proftpd.conf de sintaxis parecida a Apache (directivas y bloques como `<Anonymous ~ftp>`, `<Directory>`, `<Limit WRITE>`). Basta con conocerlo.",
                { codigo: "# Fragmento de proftpd.conf\nServerName \"FTP de pruebas\"\nPort 21\nDefaultRoot ~\n<Anonymous ~ftp>\n    User ftp\n    UserAlias anonymous ftp\n    <Limit WRITE>\n        DenyAll\n    </Limit>\n</Anonymous>" },
                { aviso: "No mezcles directivas: `anonymous_enable` es de vsftpd, `NoAnonymous`/`-E` de Pure-FTPd y `<Anonymous>` de ProFTPd." }
            ]
        },
        {
            titulo: "Clientes FTP y diagnóstico unificado",
            objetivo: "212.2",
            bloques: [
                { codigo: "ftp 192.0.2.10              # cliente clásico (usuario anonymous)\nlftp -u usuario ftp://192.0.2.10\n#   ls, pwd, cd, get, put, mget, mput, binary, passive, bye\nss -tlnp | grep :21\njournalctl -u vsftpd --no-pager | tail -30" },
                { tabla: { cabecera: ["Síntoma", "Primera comprobación"], filas: [
                    ["SMB no aparece o no abre el recurso", "smbd, TCP 445, testparm, smbclient -L, usuario Samba y permisos Unix"],
                    ["NFS access denied", "/etc/exports, exportfs -v, cliente autorizado, root_squash, UID/GID"],
                    ["NFS no monta o se queda colgado", "Red, versión v3/v4, rpcinfo, puerto 2049, cortafuegos, hard/soft"],
                    ["FTP conecta pero no lista", "Rango pasivo, NAT, cortafuegos"],
                    ["FTP autentica pero no sube", "write_enable, permisos Unix, chroot, directorio de subida"],
                    ["FTP 530", "Credenciales, userlist/ftpusers, local_enable o anónimo deshabilitado"]
                ] } },
                { clave: "Orden de diagnóstico para cualquier servicio de compartición: identificar protocolo, comprobar puertos, autenticación y permisos, y logs con una prueba desde el cliente." }
            ]
        }
    ],
    comandos: [
        ["testparm [-s] [-v]", "Validar smb.conf y mostrar la configuración efectiva"],
        ["smbclient -L //servidor -U usuario", "Listar recursos compartidos de un servidor SMB"],
        ["smbclient //servidor/recurso -U usuario", "Sesión interactiva tipo FTP contra un recurso"],
        ["mount -t cifs //srv/rec /mnt -o credentials=f", "Montar un recurso SMB (usa mount.cifs)"],
        ["smbpasswd -a | -e | -d | -x usuario", "Añadir, habilitar, deshabilitar o borrar un usuario Samba"],
        ["pdbedit -L [-v]", "Listar las cuentas de la base passdb"],
        ["smbstatus", "Conexiones, recursos en uso y bloqueos de Samba"],
        ["smbcontrol smbd reload-config", "Enviar órdenes a demonios Samba en marcha (recargar, debug...)"],
        ["nmblookup nombre / -A IP", "Resolver nombres NetBIOS / ver la tabla de nombres de una IP"],
        ["net ads join -U Administrator", "Unir Samba a un dominio Active Directory"],
        ["net ads testjoin / net ads info", "Comprobar la unión al dominio"],
        ["samba-tool domain provision", "Crear un dominio AD con Samba como DC"],
        ["samba-tool user create usuario", "Crear usuario en un DC Samba"],
        ["wbinfo -u | -g | -t", "Usuarios y grupos del dominio vía winbind / comprobar confianza"],
        ["exportfs -ra", "Re-exportar todo tras editar /etc/exports"],
        ["exportfs -v", "Listar exports activos con opciones"],
        ["exportfs -ua", "Retirar todos los exports"],
        ["showmount -e servidor", "Ver los exports que ofrece un servidor NFS"],
        ["showmount -a servidor", "Ver qué clientes tienen montado qué (v3)"],
        ["rpcinfo -p servidor", "Servicios RPC registrados en el portmapper/rpcbind"],
        ["nfsstat -s | -c | -m", "Estadísticas de servidor / cliente / opciones de montajes"],
        ["mount -t nfs -o vers=4 srv:/ruta /mnt", "Montar un export NFS"],
        ["findmnt /mnt  ;  cat /proc/mounts", "Ver montajes activos"],
        ["vsftpd (systemctl start vsftpd)", "Arrancar el servidor vsftpd"],
        ["pure-ftpd -B -E -A", "Arrancar Pure-FTPd en segundo plano, sin anónimos y con chroot"],
        ["pure-pw useradd | passwd | list | mkdb", "Gestionar usuarios virtuales de Pure-FTPd"],
        ["pure-ftpwho", "Sesiones activas de Pure-FTPd"],
        ["ftp / lftp -u usuario host", "Clientes FTP para pruebas"],
        ["ss -tlnp | grep -E ':(21|445|2049|111)'", "Comprobar que los servicios escuchan"]
    ],
    ficheros: [
        ["/etc/samba/smb.conf", "Configuración principal de Samba"],
        ["/etc/samba/username.map", "Mapa usuario Linux = usuario Windows (username map)"],
        ["/etc/samba/smbpasswd", "Base de cuentas heredada (passdb backend = smbpasswd)"],
        ["/var/lib/samba/private/passdb.tdb", "Base de cuentas tdbsam (ruta según distribución)"],
        ["/var/log/samba/", "Logs de Samba: log.smbd, log.nmbd, log.<cliente>"],
        ["/var/spool/samba", "Spool de impresión de Samba"],
        ["/etc/krb5.conf", "Kerberos, necesario para security = ads"],
        ["/etc/nsswitch.conf", "Añadir winbind a passwd/group para usuarios de dominio"],
        ["/root/.cred-smb (ejemplo)", "Fichero de credenciales para mount.cifs (permisos 600)"],
        ["/etc/exports", "Directorios exportados por NFS y sus opciones"],
        ["/var/lib/nfs/etab", "Exports activos (lo que mountd usa)"],
        ["/var/lib/nfs/rmtab", "Montajes de clientes registrados (v3)"],
        ["/etc/fstab", "Montajes permanentes (nfs, cifs)"],
        ["/proc/mounts", "Montajes activos según el kernel"],
        ["/etc/idmapd.conf", "Dominio de mapeo de identidades de NFSv4"],
        ["/etc/hosts.allow, /etc/hosts.deny", "TCP Wrappers para rpcbind/portmap y mountd"],
        ["/etc/vsftpd.conf o /etc/vsftpd/vsftpd.conf", "Configuración de vsftpd (Debian / RHEL)"],
        ["/etc/vsftpd.user_list (userlist_file)", "Usuarios a los que vsftpd deniega (o permite) el acceso"],
        ["/etc/ftpusers", "Usuarios que nunca pueden entrar por FTP"],
        ["/srv/ftp, /var/ftp", "Directorio raíz del usuario anónimo ftp"],
        ["/var/log/vsftpd.log, /var/log/xferlog", "Logs de vsftpd y de transferencias"],
        ["/etc/pure-ftpd/pure-ftpd.conf", "Configuración de Pure-FTPd (CentOS)"],
        ["/etc/pure-ftpd/conf/", "Un fichero por opción en Pure-FTPd (Debian, vía pure-ftpd-wrapper)"],
        ["/etc/pure-ftpd/pureftpd.passwd y pureftpd.pdb", "Usuarios virtuales de Pure-FTPd"],
        ["/etc/proftpd/proftpd.conf", "Configuración de ProFTPd (sintaxis tipo Apache)"]
    ],
    trampas: [
        "`security = share` ya no existe en Samba 4: los valores válidos son user, ads y domain (más auto).",
        "`read only = no` no basta para escribir: los permisos Unix del directorio también deben permitirlo.",
        "El usuario Samba debe existir antes como usuario Linux; `smbpasswd -a` no crea la cuenta Unix.",
        "testparm solo comprueba la sintaxis de smb.conf, no la conectividad ni los permisos.",
        "smbstatus muestra sesiones y bloqueos; smbcontrol envía órdenes a los demonios; no confundirlos.",
        "En username map el usuario Linux va a la izquierda: `ana = AnaGarcia`.",
        "En /etc/exports, `host (rw)` con espacio da rw a todo el mundo y opciones por defecto a host.",
        "Tras editar /etc/exports hay que ejecutar `exportfs -ra`; reiniciar el cliente no sirve.",
        "root_squash es el valor por defecto; no_root_squash es el peligroso.",
        "El portmapper hoy se llama rpcbind (puerto 111); NFSv4 solo necesita el 2049.",
        "`hard` es el valor por defecto en el cliente NFS; `soft` puede devolver errores de E/S y corromper datos de aplicaciones.",
        "En FTP activo quien abre la conexión de datos es el servidor (desde el puerto 20), no el cliente.",
        "SFTP no es FTP sobre TLS: eso es FTPS. SFTP va sobre SSH.",
        "En vsftpd las subidas anónimas requieren write_enable=YES además de anon_upload_enable=YES.",
        "Pure-FTPd se configura con opciones del demonio (-E sin anónimos, -e solo anónimos): no lleva directivas tipo vsftpd."
    ],
    repaso: [
        ["¿Qué demonio sirve ficheros e impresoras en Samba?", "smbd."],
        ["¿Para qué sirve nmbd?", "Nombres NetBIOS y exploración de red (WINS)."],
        ["¿Qué hace winbindd?", "Da usuarios y grupos de un dominio Windows al sistema (UID/GID)."],
        ["¿Puerto de SMB directo?", "TCP 445 (139 y 137/138 son NetBIOS)."],
        ["¿Qué sección de smb.conf comparte los directorios personales?", "[homes]."],
        ["¿Qué parámetro marca un recurso como impresora?", "printable = yes."],
        ["¿Comando para añadir un usuario a Samba?", "smbpasswd -a usuario."],
        ["¿Qué backend de cuentas usa Samba por defecto?", "tdbsam."],
        ["¿Qué parámetro mapea nombres Windows a Linux?", "username map = /etc/samba/username.map."],
        ["¿security necesario para ser miembro de AD?", "security = ads (con realm y net ads join)."],
        ["¿Con qué herramienta se crea un DC AD en Samba?", "samba-tool domain provision."],
        ["¿Cómo resolver un nombre NetBIOS?", "nmblookup nombre (o -A IP para la inversa)."],
        ["¿Comando tras modificar /etc/exports?", "exportfs -ra."],
        ["¿Qué hace root_squash?", "Convierte el root del cliente en nobody en el servidor."],
        ["¿Diferencia sync / async?", "sync confirma tras escribir en disco (seguro); async antes (rápido, riesgo)."],
        ["¿Cómo ver los exports de un servidor desde el cliente?", "showmount -e servidor."],
        ["¿Qué muestra rpcinfo -p?", "Los programas RPC registrados en rpcbind y sus puertos."],
        ["¿Nombre actual del portmapper?", "rpcbind."],
        ["¿Qué ficheros usan los TCP Wrappers?", "/etc/hosts.allow y /etc/hosts.deny."],
        ["¿Fichero que refleja los montajes actuales?", "/proc/mounts."],
        ["¿En FTP pasivo quién abre la conexión de datos?", "El cliente, a un puerto que anuncia el servidor."],
        ["¿Directiva de vsftpd para permitir cuentas locales?", "local_enable=YES."],
        ["¿Directiva de vsftpd que encierra a los usuarios en su home?", "chroot_local_user=YES."],
        ["¿Opción de Pure-FTPd para impedir el acceso anónimo?", "-E (--noanonymous)."],
        ["¿Fichero de configuración de ProFTPd?", "/etc/proftpd/proftpd.conf (sintaxis tipo Apache)."]
    ]
});
