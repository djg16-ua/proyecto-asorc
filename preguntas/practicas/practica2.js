// Práctica 2: servicios básicos e infraestructura.
// La opción correcta va siempre la primera: la web baraja las opciones en cada test.
registrarPreguntas("practicas", 102, [
    // ===== P2.0 Red del laboratorio y gestión de servicios =====
    {
        objetivo: "P2.0",
        text: "¿Qué IP estática tiene cada servidor en la red Host-Only de las prácticas 2 y 3?",
        options: ["Linux .10, FreeBSD .11 y Windows .12 (192.168.26.0/24)", "Linux .11, FreeBSD .12 y Windows .13 (192.168.26.0/24)", "Linux .10, FreeBSD .11 y Windows .12 (192.168.56.0/24)", "Windows .10, Linux .11 y FreeBSD .12 (192.168.26.0/24)"],
        correct: 0,
        justification: "El anfitrión es 192.168.26.1 y los servidores .10, .11 y .12. La red 192.168.56.0/24 es la que trae VirtualBox por defecto."
    },
    {
        objetivo: "P2.0",
        text: "¿Por qué no se configura puerta de enlace en la interfaz Host-Only (`enp0s8`)?",
        options: ["Porque la salida a Internet ya va por la interfaz NAT", "Porque VirtualBox no admite puertas de enlace en ninguna interfaz", "Porque nmcli no permite definir la puerta de enlace con IP manual", "Porque las IP privadas no pueden tener puerta de enlace"],
        correct: 0,
        justification: "Solo debe existir una ruta por defecto, la de la red NAT. La red Host-Only se alcanza por enlace directo."
    },
    {
        objetivo: "P2.0",
        text: "¿Qué órdenes asignan la IP fija a Rocky Linux en `enp0s8`?",
        options: ["nmcli con mod enp0s8 ipv4.addresses 192.168.26.10/24 ipv4.method manual", "nmcli con mod enp0s8 ipv4.addresses 192.168.26.10/24 ipv4.method auto", "ip addr show enp0s8 y systemctl restart sshd", "nmcli device ip enp0s8 192.168.26.10 static"],
        correct: 0,
        justification: "Se define la dirección, se pone el método en `manual` y se reactiva la conexión con `nmcli con down` / `nmcli con up`. Con `auto` se vuelve a DHCP."
    },
    {
        objetivo: "P2.0",
        text: "¿Qué línea de `/etc/rc.conf` pone IP fija a FreeBSD?",
        options: ["ifconfig_em1=\"inet 192.168.26.11 netmask 255.255.255.0\"", "ifconfig_em1=\"DHCP 192.168.26.11 netmask 255.255.255.0\"", "defaultrouter=\"192.168.26.11\"", "em1_address=\"192.168.26.11/24\""],
        correct: 0,
        justification: "Después se aplica con `service netif restart`. `defaultrouter` define la puerta de enlace, que aquí no se debe poner."
    },
    {
        objetivo: "P2.0",
        text: "¿Qué orden muestra en Linux los puertos TCP y UDP en escucha con el proceso que los usa?",
        options: ["ss -tunlp", "ip -tunlp", "ss -r", "sockstat -4l"],
        correct: 0,
        justification: "`-t` TCP, `-u` UDP, `-n` numérico, `-l` en escucha y `-p` proceso. `sockstat -4l` es el equivalente en FreeBSD."
    },
    {
        objetivo: "P2.0",
        text: "¿Qué orden usas en FreeBSD para ver los puertos IPv4 en escucha?",
        options: ["sockstat -4l", "ss -tunlp", "sockstat -6l", "service -l"],
        correct: 0,
        justification: "`sockstat -4l` para IPv4 y `sockstat -6l` para IPv6. `ss` es de Linux (iproute2)."
    },
    {
        objetivo: "P2.0",
        text: "¿Qué orden inicia un servicio y lo deja habilitado para los siguientes arranques en Rocky?",
        options: ["systemctl enable --now servicio", "systemctl start servicio", "systemctl enable servicio", "systemctl reload servicio"],
        correct: 0,
        justification: "`enable` solo afecta al arranque y `start` solo al momento actual; `enable --now` hace las dos cosas."
    },
    {
        objetivo: "P2.0",
        text: "¿Qué orden de FreeBSD deja habilitado `xrdp` en el arranque escribiendo en `/etc/rc.conf`?",
        options: ["sysrc xrdp_enable=\"YES\"", "systemctl enable xrdp", "service xrdp start", "sysctl xrdp_enable=YES"],
        correct: 0,
        justification: "`sysrc` edita `/etc/rc.conf` de forma segura. `sysctl` cambia parámetros del kernel, y `service … start` solo arranca el servicio."
    },
    {
        objetivo: "P2.0",
        text: "¿Cuál es el equivalente moderno de `arp -n` en iproute2?",
        options: ["ip n", "ip r", "ip a", "ip l"],
        correct: 0,
        justification: "`ip n` (neighbor) muestra los vecinos. `ip a` equivale a `ifconfig` e `ip r` a `route -n`."
    },
    {
        objetivo: "P2.0",
        text: "Has ejecutado `firewall-cmd --permanent --add-port=8022/tcp`, pero el puerto sigue cerrado. ¿Qué falta?",
        options: ["Ejecutar firewall-cmd --reload", "Reiniciar NetworkManager", "Añadir --zone=drop", "Ejecutar setenforce 1"],
        correct: 0,
        justification: "`--permanent` guarda la regla en disco, pero no la aplica hasta recargar. Sin `--permanent` se aplica ya, pero se pierde al recargar."
    },

    // ===== P2.1 SSH =====
    {
        objetivo: "P2.1",
        text: "En `/etc/ssh/sshd_config` pones `AllowUsers alumno1 alumno2`. ¿Qué efecto tiene?",
        options: ["Solo esos dos usuarios pueden entrar por SSH; el resto queda rechazado", "Esos usuarios pueden entrar sin contraseña", "Esos usuarios quedan encerrados en su directorio", "Esos usuarios pueden entrar además de los del grupo wheel"],
        correct: 0,
        justification: "`AllowUsers` es una lista blanca: quien no aparece es rechazado aunque su contraseña sea correcta."
    },
    {
        objetivo: "P2.1",
        text: "¿Qué permisos debe tener el directorio `~/.ssh` y el fichero `authorized_keys` del servidor?",
        options: ["700 el directorio y 600 el fichero", "755 el directorio y 644 el fichero", "600 el directorio y 700 el fichero", "777 el directorio y 600 el fichero"],
        correct: 0,
        justification: "Si otros usuarios pueden escribir en ellos, sshd (con `StrictModes`) rechaza la autenticación por clave."
    },
    {
        objetivo: "P2.1",
        text: "Para entrar por clave pública desde el anfitrión Windows, ¿qué se copia al `authorized_keys` del servidor?",
        options: ["La clave pública (.pub) del anfitrión", "La clave privada del anfitrión", "La clave de host del servidor", "El fichero known_hosts del anfitrión"],
        correct: 0,
        justification: "La clave privada nunca sale del cliente. `known_hosts` guarda las claves de los servidores en el cliente."
    },
    {
        objetivo: "P2.1",
        text: "¿Para qué sirve `ssh-add .\\rocky` en el anfitrión?",
        options: ["Carga la clave privada en el agente SSH", "Copia la clave pública al servidor Rocky", "Crea un par de claves llamado rocky", "Añade el servidor a known_hosts"],
        correct: 0,
        justification: "Requiere tener en marcha el servicio `ssh-agent`. Copiar la clave al servidor lo hace `ssh-copy-id`, y crearla `ssh-keygen`."
    },
    {
        objetivo: "P2.1",
        text: "El servidor SSH escucha en el puerto 8022. ¿Cómo te conectas?",
        options: ["ssh -p 8022 alumno@192.168.26.11", "ssh -P 8022 alumno@192.168.26.11", "ssh alumno@192.168.26.11/8022", "ssh --listen 8022 alumno@192.168.26.11"],
        correct: 0,
        justification: "En `ssh` el puerto es `-p` minúscula. En `scp` y `sftp` es `-P` mayúscula, una confusión típica."
    },
    {
        objetivo: "P2.1",
        text: "¿Qué directiva de `sshd_config` impide entrar directamente como root?",
        options: ["PermitRootLogin no", "AllowRoot no", "DenyUsers wheel", "PasswordAuthentication no"],
        correct: 0,
        justification: "`PasswordAuthentication no` desactiva las contraseñas para todos, pero no impide que root entre con clave."
    },
    {
        objetivo: "P2.1",
        text: "La práctica exige registros detallados de SSH. ¿Qué directiva los activa?",
        options: ["LogLevel VERBOSE (o DEBUG)", "SyslogFacility VERBOSE", "PrintMotd yes", "MaxAuthTries DEBUG"],
        correct: 0,
        justification: "`LogLevel` fija el detalle. `SyslogFacility` indica la categoría de syslog (por ejemplo AUTH), no el nivel."
    },
    {
        objetivo: "P2.1",
        text: "En `/etc/rsyslog.d/sshd.conf` escribes:\n```bash\nif $programname == 'sshd' then /var/log/sshd.log\n```\n¿Qué consigues?",
        options: ["Que los mensajes de sshd se guarden en su propio fichero", "Que sshd deje de registrar mensajes", "Que sshd arranque junto con rsyslog", "Que se borre /var/log/sshd.log al reiniciar"],
        correct: 0,
        justification: "Es un filtro de rsyslog por nombre de programa. Hay que reiniciar `rsyslog` para aplicarlo."
    },
    {
        objetivo: "P2.1",
        text: "¿Qué orden comprueba la sintaxis de `sshd_config` antes de reiniciar el servicio?",
        options: ["sshd -t", "ssh -v", "sshd -D", "ssh-keygen -l"],
        correct: 0,
        justification: "Si no muestra nada, la sintaxis es correcta. Evita quedarse sin acceso por un error de configuración."
    },
    {
        objetivo: "P2.1",
        text: "Reinstalas Rocky con la misma IP y el cliente muestra «REMOTE HOST IDENTIFICATION HAS CHANGED!». ¿Cómo lo arreglas?",
        options: ["ssh-keygen -R 192.168.26.10 en el cliente", "ssh-copy-id 192.168.26.10 en el cliente", "Borrar authorized_keys en el servidor", "chmod 600 ~/.ssh/known_hosts en el servidor"],
        correct: 0,
        justification: "La clave de host ha cambiado, y hay que eliminar la antigua del `known_hosts` del cliente. En un entorno real podría ser un ataque Man-in-the-Middle."
    },
    {
        objetivo: "P2.1",
        text: "¿Qué afirmación sobre SFTP es correcta?",
        options: ["Va cifrado por la misma conexión SSH y no necesita puertos adicionales", "Es FTP con certificados TLS en el puerto 21", "Usa el puerto 20 para los datos y el 22 para el control", "Solo permite descargar ficheros, no subirlos"],
        correct: 0,
        justification: "SFTP es un subsistema de SSH. FTP con TLS es FTPS, un protocolo distinto."
    },

    // ===== P2.2 VNC y RDP =====
    {
        objetivo: "P2.2",
        text: "¿En qué puerto escucha RDP por defecto?",
        options: ["TCP 3389", "TCP 5900", "TCP 3260", "TCP 5901"],
        correct: 0,
        justification: "3389 es RDP, 5900+N es VNC y 3260 es iSCSI."
    },
    {
        objetivo: "P2.2",
        text: "Un servidor VNC atiende el display `:1`. ¿Qué puerto TCP hay que abrir?",
        options: ["5901", "5900", "3389", "6001"],
        correct: 0,
        justification: "VNC usa 5900 + número de display. El 6001 sería el del propio servidor X11 `:1`."
    },
    {
        objetivo: "P2.2",
        text: "¿Qué diferencia fundamental hay entre VNC y RDP?",
        options: ["VNC envía píxeles; RDP, sobre todo primitivas de dibujo", "VNC solo funciona en Linux y RDP solo en Windows", "VNC va cifrado por defecto y RDP no", "VNC usa UDP y RDP ICMP"],
        correct: 0,
        justification: "VNC (protocolo RFB) transmite mapas de bits, por lo que consume más ancho de banda. Los dos existen en varios sistemas."
    },
    {
        objetivo: "P2.2",
        text: "¿Por qué los servidores clásicos de VNC y xrdp fallan con Wayland?",
        options: ["Porque Wayland no deja capturar la pantalla global", "Porque Wayland no tiene controladores de red", "Porque Wayland ocupa el puerto 5901", "Porque Wayland solo admite sesiones de root"],
        correct: 0,
        justification: "Se soluciona usando X11 (`WaylandEnable=false` en GDM), un escritorio sobre X11 como XFCE, o herramientas pensadas para Wayland como GNOME Remote Desktop o WayVNC."
    },
    {
        objetivo: "P2.2",
        text: "En el RDP de FreeBSD se instala `xorgxrdp` además de `xrdp`. ¿Para qué sirve?",
        options: ["Conecta xrdp con una sesión gráfica de Xorg", "Es el cliente RDP para conectarse a Windows", "Es el gestor de contraseñas de xrdp", "Sirve para cifrar la conexión VNC"],
        correct: 0,
        justification: "xrdp recibe la conexión RDP y la traslada a una sesión X11 a través de xorgxrdp."
    },
    {
        objetivo: "P2.2",
        text: "¿Qué fichero de xrdp se edita en FreeBSD para que la sesión arranque KDE Plasma?",
        options: ["/usr/local/etc/xrdp/startwm.sh", "/usr/local/etc/xrdp/sesman.log", "/etc/X11/kde.conf", "/boot/loader.conf"],
        correct: 0,
        justification: "`startwm.sh` lanza el gestor de ventanas: `exec ck-launch-session startplasma-x11`."
    },
    {
        objetivo: "P2.2",
        text: "¿Qué hace la opción `-display :0` en `x11vnc -display :0 -rfbport 5901`?",
        options: ["Comparte la sesión gráfica que ya está abierta en la pantalla real", "Crea un escritorio virtual nuevo e independiente", "Desactiva la pantalla mientras hay alguien conectado", "Fuerza el uso del puerto 5900"],
        correct: 0,
        justification: "x11vnc comparte el display existente. TigerVNC (`vncserver`), en cambio, crea escritorios virtuales."
    },

    // ===== P2.3 iSCSI =====
    {
        objetivo: "P2.3",
        text: "¿Qué comparte iSCSI, a diferencia de NFS o Samba?",
        options: ["Discos sin formato (dispositivos de bloques)", "Carpetas ya formateadas por el servidor", "Impresoras y colas de trabajos", "Sesiones gráficas completas"],
        correct: 0,
        justification: "iSCSI es almacenamiento a nivel de bloques (SAN) y el cliente crea su sistema de archivos. NFS y Samba comparten ficheros (NAS)."
    },
    {
        objetivo: "P2.3",
        text: "En el montaje de la práctica, ¿quién es el target y quién el initiator?",
        options: ["TrueNAS es el target; Rocky, FreeBSD y Windows son initiators", "Rocky es el target; TrueNAS es el initiator", "El anfitrión es el target; TrueNAS es el initiator", "Todos son targets y el anfitrión el initiator"],
        correct: 0,
        justification: "El target ofrece el disco (servidor) y el initiator se conecta a él (cliente)."
    },
    {
        objetivo: "P2.3",
        text: "¿Qué puerto usa iSCSI por defecto?",
        options: ["TCP 3260", "TCP 2049", "TCP 3389", "UDP 69"],
        correct: 0,
        justification: "2049 es NFS, 3389 RDP y 69/UDP TFTP."
    },
    {
        objetivo: "P2.3",
        text: "¿Qué orden descubre los targets que ofrece TrueNAS?",
        options: ["iscsiadm -m discovery -t sendtargets -p 192.168.26.13", "iscsiadm -m session -o show -p 192.168.26.13", "iscsiadm -m node --login", "showmount -e 192.168.26.13"],
        correct: 0,
        justification: "Primero se descubre y después se inicia sesión con `iscsiadm -m node -T <iqn> -p <ip> --login`. `showmount -e` es para NFS."
    },
    {
        objetivo: "P2.3",
        text: "¿En qué fichero de Rocky se define el nombre IQN del iniciador?",
        options: ["/etc/iscsi/initiatorname.iscsi", "/etc/iscsi/iscsid.conf", "/etc/iscsi/initiator.conf", "/etc/fstab"],
        correct: 0,
        justification: "`iscsid.conf` contiene tiempos de espera y credenciales CHAP. `/etc/iscsi.conf` es el fichero de FreeBSD."
    },
    {
        objetivo: "P2.3",
        text: "¿Por qué se añade `_netdev` a la línea del disco iSCSI en `/etc/fstab`?",
        options: ["Para que no se intente montar hasta que la red esté disponible", "Para compartir el disco con el resto de la red", "Para montarlo en solo lectura si falla la red", "Para que el disco se monte antes que la raíz"],
        correct: 0,
        justification: "Sin `_netdev` el arranque puede fallar al buscar un disco que depende de la red. `nofail` hace además que el arranque siga si no aparece."
    },
    {
        objetivo: "P2.3",
        text: "¿Por qué se monta el disco por UUID y no como `/dev/sdb1`?",
        options: ["Porque la letra del disco puede cambiar entre arranques", "Porque XFS solo admite montaje por UUID", "Porque así el disco se monta más rápido", "Porque /dev/sdb1 está reservado al sistema"],
        correct: 0,
        justification: "Es habitual que un disco pase de `sdb` a `sdd` tras reiniciar. El UUID se obtiene con `blkid`."
    },
    {
        objetivo: "P2.3",
        text: "¿Qué orden lista las sesiones iSCSI activas en FreeBSD?",
        options: ["iscsictl -L", "iscsiadm -m session", "geom disk list", "service iscsid list"],
        correct: 0,
        justification: "FreeBSD usa `iscsictl` y el demonio `iscsid`, con `/etc/iscsi.conf`. `iscsiadm` es de Linux (open-iscsi)."
    },
    {
        objetivo: "P2.3",
        text: "¿Cuál de estos nombres tiene el formato correcto de un IQN?",
        options: ["iqn.2005-10.org.freenas.ctl:rocky-iscsi", "iqn.freenas.org:2005-10:rocky", "org.freenas.iqn-2005/rocky", "iscsi://freenas.org/rocky-iscsi"],
        correct: 0,
        justification: "El formato es `iqn.AAAA-MM.dominio-invertido:identificador`."
    },

    // ===== P2.4 RAID =====
    {
        objetivo: "P2.4",
        text: "Creas un RAID 5 con 4 discos de 1 GB. ¿Qué capacidad útil tiene y cuántos fallos tolera?",
        options: ["3 GB y el fallo de 1 disco", "4 GB y el fallo de 1 disco", "2 GB y el fallo de 2 discos", "3 GB y el fallo de 2 discos"],
        correct: 0,
        justification: "RAID 5 ofrece (N−1) × capacidad: un disco equivale a la paridad. Para tolerar 2 fallos hace falta RAID 6."
    },
    {
        objetivo: "P2.4",
        text: "¿Qué orden crea el RAID 5 de la práctica en Rocky?",
        options: ["mdadm --create /dev/md0 --level=5 --raid-devices=4 /dev/sd[b-e]1", "mdadm --assemble /dev/md0 --level=5 /dev/sd[b-e]1", "mdadm --create /dev/md0 --level=4 --raid-devices=5 /dev/sd[b-e]1", "mdadm --add /dev/md0 --level=5 /dev/sd[b-e]1"],
        correct: 0,
        justification: "`--level` es el nivel y `--raid-devices` el número de discos. `--assemble` monta un RAID ya creado."
    },
    {
        objetivo: "P2.4",
        text: "¿Cuál es el orden correcto para simular un fallo y sustituir el disco en caliente con `mdadm`?",
        options: ["--fail, --remove y --add", "--remove, --fail y --add", "--add, --fail y --remove", "--stop, --remove y --create"],
        correct: 0,
        justification: "No se puede retirar un disco activo: primero se marca como fallido, luego se retira y por último se añade el nuevo, lo que inicia la reconstrucción."
    },
    {
        objetivo: "P2.4",
        text: "En `/proc/mdstat` ves `[4/3] [_UUU]`. ¿Qué significa?",
        options: ["Está degradado: falta uno de los cuatro discos", "El RAID se ha perdido por completo", "Hay tres discos de reserva (spare)", "El RAID tiene un 75 % del espacio ocupado"],
        correct: 0,
        justification: "4 discos previstos y 3 activos. Cada `U` es un disco correcto y `_` uno ausente. En perfecto estado sería `[4/4] [UUUU]`."
    },
    {
        objetivo: "P2.4",
        text: "¿Para qué se ejecuta `mdadm --detail --scan >> /etc/mdadm.conf`?",
        options: ["Para que se ensamble con el mismo nombre al arrancar", "Para formatear el RAID con ext4", "Para iniciar la reconstrucción de la paridad", "Para enviar un correo con el estado del RAID"],
        correct: 0,
        justification: "Sin esa línea puede aparecer como `/dev/md127`. El correo de aviso se define en el mismo fichero con `MAILADDR`."
    },
    {
        objetivo: "P2.4",
        text: "Al preparar los discos con `fdisk`, ¿qué código de tipo corresponde a «Linux raid autodetect»?",
        options: ["fd", "8e", "83", "82"],
        correct: 0,
        justification: "`8e` es Linux LVM, `83` Linux y `82` swap."
    },
    {
        objetivo: "P2.4",
        text: "¿Qué orden crea en FreeBSD el equivalente a RAID 5 con ZFS?",
        options: ["zpool create raid5 raidz1 ada1 ada2 ada3 ada4", "zpool create raid5 mirror ada1 ada2 ada3 ada4", "zfs create raid5 raidz2 ada1 ada2 ada3 ada4", "gmirror label raid5 ada1 ada2 ada3 ada4"],
        correct: 0,
        justification: "`raidz1` tolera el fallo de un disco, como RAID 5. `mirror` equivale a RAID 1 y `raidz2` a RAID 6."
    },
    {
        objetivo: "P2.4",
        text: "¿Cómo se simula y se recupera el fallo de un disco en el pool ZFS de la práctica?",
        options: ["zpool offline raid5 ada2 y después zpool online raid5 ada2", "zpool destroy raid5 y después zpool create raid5", "mdadm --fail ada2 y después mdadm --add ada2", "zfs unmount raid5 y después zfs mount raid5"],
        correct: 0,
        justification: "El estado se comprueba con `zpool status` (DEGRADED mientras falta el disco). `zpool destroy` eliminaría los datos."
    },
    {
        objetivo: "P2.4",
        text: "En Windows Server, tras volver a conectar el disco que faltaba del volumen RAID-5, ¿qué opción de Administración de discos lo repara?",
        options: ["Reactivar volumen", "Extender volumen", "Inicializar disco", "Marcar partición como activa"],
        correct: 0,
        justification: "«Reactivar volumen» resincroniza el RAID-5. Inicializar el disco borraría su información."
    },

    // ===== P2.5 Copias de seguridad =====
    {
        objetivo: "P2.5",
        text: "¿Qué copia una copia de seguridad diferencial?",
        options: ["Todo lo modificado desde la última copia completa", "Lo modificado desde la última copia de cualquier tipo", "Todos los ficheros siempre", "Solo los ficheros borrados desde la última copia"],
        correct: 0,
        justification: "La que parte de la última copia de cualquier tipo es la incremental."
    },
    {
        objetivo: "P2.5",
        text: "Con copias completas los sábados y diferenciales el resto de días, ¿qué necesitas para restaurar el jueves?",
        options: ["La completa del sábado y la última diferencial", "La completa y todas las diferenciales desde el sábado", "Solo la última diferencial", "Solo la completa del sábado"],
        correct: 0,
        justification: "Cada diferencial acumula todos los cambios desde la completa. Con incrementales sí harían falta todas las intermedias, en orden."
    },
    {
        objetivo: "P2.5",
        text: "¿Cuándo se ejecuta esta línea de crontab?\n```bash\n0 1 * * 6 /bin/sh /root/backup.sh -a\n```",
        options: ["Los sábados a la 01:00", "El día 6 de cada mes a la 01:00", "Todos los días a las 06:01", "En junio, todos los días a la 01:00"],
        correct: 0,
        justification: "Los campos son minuto, hora, día del mes, mes y día de la semana. En este último 0 (o 7) es domingo y 6 sábado."
    },
    {
        objetivo: "P2.5",
        text: "¿Qué hace la opción `-N FECHA` de `tar` en el script de copias?",
        options: ["Incluye solo los ficheros más nuevos que esa fecha", "Pone esa fecha en el nombre del fichero", "Borra del archivo los ficheros más viejos que esa fecha", "Programa la copia para esa fecha"],
        correct: 0,
        justification: "`-N` (`--newer`) permite hacer la copia diferencial tomando como fecha la de la última completa."
    },
    {
        objetivo: "P2.5",
        text: "El script de Linux usa `date --date=\"14 days ago\"`. ¿Cuál es el equivalente en FreeBSD?",
        options: ["date -v-14d", "date -d -14", "date --ago 14", "date -r 14d"],
        correct: 0,
        justification: "El `date` de BSD ajusta fechas con `-v`. `--date` es propio de GNU."
    },
    {
        objetivo: "P2.5",
        text: "En un crontab, una línea termina en `>/dev/NULL`, en mayúsculas. ¿Qué ocurre?",
        options: ["Crea un fichero llamado NULL en /dev", "Funciona igual que /dev/null", "Cron rechaza la línea por error de sintaxis", "Envía la salida al correo de root"],
        correct: 0,
        justification: "El dispositivo que descarta la salida es `/dev/null`, en minúsculas."
    },
    {
        objetivo: "P2.5",
        text: "¿Qué hace la opción `--delete` de `rsync` al sincronizar una carpeta?",
        options: ["Borra en el destino lo que ya no existe en el origen", "Borra los ficheros del origen tras copiarlos", "Borra el destino completo antes de empezar", "Borra los ficheros temporales de rsync"],
        correct: 0,
        justification: "Deja el destino como un espejo exacto. Para borrar el origen tras la copia existe `--remove-source-files`."
    },
    {
        objetivo: "P2.5",
        text: "¿Qué hay que instalar en Windows Server para programar copias con la herramienta nativa?",
        options: ["La característica Copias de seguridad de Windows Server", "El rol Servicios de archivos y almacenamiento, con iSCSI", "El rol Hyper-V", "La característica Cliente NFS"],
        correct: 0,
        justification: "Es una característica (no un rol) y luego se abre desde Herramientas."
    },

    // ===== P2.6 Monitorización =====
    {
        objetivo: "P2.6",
        text: "¿En qué puerto escucha el agente NRPE de Nagios?",
        options: ["TCP 5666", "TCP 5222", "UDP 161", "TCP 8080"],
        correct: 0,
        justification: "5222 es XMPP y 161/UDP es SNMP."
    },
    {
        objetivo: "P2.6",
        text: "¿Qué orden valida la configuración de Nagios antes de arrancarlo?",
        options: ["nagios -v /etc/nagios/nagios.cfg", "nagios -t", "systemctl check nagios", "check_nrpe -v /etc/nagios"],
        correct: 0,
        justification: "`-v` verifica la configuración e informa de los errores en hosts, servicios y comandos."
    },
    {
        objetivo: "P2.6",
        text: "¿Para qué sirve NRPE en Nagios?",
        options: ["Para ejecutar comprobaciones locales en el equipo remoto", "Para crear los usuarios del panel web", "Para comprobar si responde el puerto HTTP desde fuera", "Para guardar el histórico en una base de datos"],
        correct: 0,
        justification: "Los datos internos (CPU, disco, procesos) no se ven desde la red. `check_http` o `check_ssh` sí se comprueban desde fuera, sin agente."
    },
    {
        objetivo: "P2.6",
        text: "En `check_disk -w 20% -c 10% -p /`, ¿cuándo se produce el estado crítico?",
        options: ["Cuando queda menos del 10 % de espacio libre", "Cuando se ocupa más del 10 % del disco", "Cuando se escribe más del 10 % en una hora", "Cuando queda menos del 20 % de espacio libre"],
        correct: 0,
        justification: "En `check_disk` los umbrales son de espacio libre: `-w` es aviso (20 %) y `-c` crítico (10 %)."
    },
    {
        objetivo: "P2.6",
        text: "¿Qué orden crea el usuario del panel web de Nagios?",
        options: ["htpasswd /etc/nagios/passwd nagiosadmin", "useradd -d /etc/nagios nagiosadmin", "nagios --adduser nagiosadmin", "smbpasswd -a nagiosadmin"],
        correct: 0,
        justification: "El acceso web usa la autenticación básica de Apache. Con `-c` además se crea el fichero si no existe."
    },
    {
        objetivo: "P2.6",
        text: "¿Qué programa se usa para monitorizar Windows Server en la práctica, y cómo se llama en él cada comprobación?",
        options: ["PRTG, y cada comprobación es un sensor", "Nagios, y cada comprobación es un plugin", "Zabbix, y cada comprobación es un trigger", "Cacti, y cada comprobación es un grafo"],
        correct: 0,
        justification: "En PRTG se añade un dispositivo y sensores de PING, CPU y memoria."
    },

    // ===== P2.7 PXE =====
    {
        objetivo: "P2.7",
        text: "¿Cuál es el orden de los servicios en un arranque PXE con raíz por red?",
        options: ["DHCP, TFTP y NFS", "TFTP, DHCP y NFS", "NFS, TFTP y DHCP", "DNS, NFS y TFTP"],
        correct: 0,
        justification: "DHCP da la IP y dice de dónde arrancar; por TFTP se bajan el cargador, el kernel y el initrd; y por NFS se monta el sistema raíz."
    },
    {
        objetivo: "P2.7",
        text: "¿Qué indican las opciones DHCP 66 y 67 en un arranque PXE?",
        options: ["66, el servidor TFTP; 67, el fichero de arranque", "66, el fichero de arranque; 67, el servidor DNS", "66, la puerta de enlace; 67, la máscara", "66, el servidor NFS; 67, el tiempo de concesión"],
        correct: 0,
        justification: "En `dhcpd.conf` equivalen a `next-server` y `filename \"pxelinux.0\"`."
    },
    {
        objetivo: "P2.7",
        text: "¿Qué puerto usa TFTP?",
        options: ["UDP 69", "TCP 69", "TCP 21", "UDP 67"],
        correct: 0,
        justification: "TFTP va sobre UDP. 21/TCP es el control de FTP y 67/UDP el servidor DHCP."
    },
    {
        objetivo: "P2.7",
        text: "¿Qué fichero carga PXELINUX si no encuentra una configuración específica para la MAC o la IP del cliente?",
        options: ["pxelinux.cfg/default", "pxelinux.0", "pxelinux.cfg/menu.c32", "pxelinux.cfg/grub.cfg"],
        correct: 0,
        justification: "`pxelinux.0` es el cargador y `menu.c32` el módulo del menú; la configuración genérica es `default`."
    },
    {
        objetivo: "P2.7",
        text: "En el menú PXE aparece esta línea. ¿Qué indica `root=nfs:…`?\n```bash\nAPPEND initrd=initrd.img root=nfs:192.168.26.10:/srv/nfs/rootfs rw ip=dhcp\n```",
        options: ["Que el sistema raíz se monta por NFS", "Que el kernel se descarga por NFS", "Que solo root puede arrancar esa opción", "Que el cliente instalará el sistema en su disco"],
        correct: 0,
        justification: "`APPEND` pasa parámetros al kernel. Así el cliente funciona sin disco local. El kernel y el initrd ya han llegado por TFTP."
    },
    {
        objetivo: "P2.7",
        text: "¿Por qué se exporta el rootfs de los clientes PXE con `no_root_squash`?",
        options: ["Para que el root del cliente conserve sus privilegios", "Para que el cliente solo pueda leer los ficheros del servidor", "Para cifrar el tráfico NFS", "Para que solo root pueda montarlo"],
        correct: 0,
        justification: "Por defecto NFS convierte a root en un usuario anónimo (`root_squash`), y el sistema arrancado no podría funcionar bien."
    },

    // ===== P2.8 Kickstart y WOL =====
    {
        objetivo: "P2.8",
        text: "¿Qué es un fichero Kickstart (`ks.cfg`)?",
        options: ["Las respuestas del instalador, para no tener que intervenir", "El menú de arranque que PXELINUX muestra a los clientes", "El paquete mágico que enciende un equipo", "Una imagen comprimida del sistema"],
        correct: 0,
        justification: "Lo interpreta Anaconda, el instalador de la familia Red Hat. En Debian el equivalente es Preseed."
    },
    {
        objetivo: "P2.8",
        text: "¿Qué parámetro del kernel indica al instalador dónde está el Kickstart?",
        options: ["inst.ks=http://192.168.26.10/ks.cfg", "root=nfs:192.168.26.10:/ks.cfg", "initrd=ks.cfg", "autoinst=/var/www/ks.cfg"],
        correct: 0,
        justification: "Se añade en la línea `APPEND` del menú PXE, y el fichero se sirve por HTTP."
    },
    {
        objetivo: "P2.8",
        text: "¿Qué sección de un Kickstart contiene las órdenes que se ejecutan después de instalar?",
        options: ["%post", "%packages", "%pre", "%end"],
        correct: 0,
        justification: "`%packages` lista los paquetes, `%pre` se ejecuta antes de instalar y `%end` cierra cada sección."
    },
    {
        objetivo: "P2.8",
        text: "¿Qué contiene el paquete mágico (magic packet) de Wake-on-LAN?",
        options: ["6 bytes FF seguidos de la MAC de destino repetida 16 veces", "La IP de destino repetida 16 veces", "La MAC del emisor seguida de una contraseña", "6 bytes 00 seguidos de la IP y la MAC"],
        correct: 0,
        justification: "En total son 102 bytes: 6 + 16 × 6. Trabaja con la MAC, porque un equipo apagado no tiene IP."
    },
    {
        objetivo: "P2.8",
        text: "¿Cómo se envía normalmente un paquete Wake-on-LAN en la red local?",
        options: ["Por difusión (broadcast), en UDP 7 o 9", "Por TCP al puerto 22 del equipo", "Por ICMP a la IP del equipo", "Por TFTP al puerto 69"],
        correct: 0,
        justification: "El equipo apagado no puede responder a ARP ni abrir una conexión TCP; por eso se usa broadcast."
    },
    {
        objetivo: "P2.8",
        text: "¿Qué orden enciende un equipo mediante Wake-on-LAN?",
        options: ["wol 00:11:22:33:44:55", "ping -w 192.168.26.50", "systemctl start 192.168.26.50", "wol 192.168.26.50"],
        correct: 0,
        justification: "`wol` recibe la dirección MAC. La BIOS/UEFI y la tarjeta de red del equipo deben tener WOL activado."
    },

    // ===== P2.9 CUPS =====
    {
        objetivo: "P2.9",
        text: "¿En qué puerto se accede a la interfaz web de CUPS?",
        options: ["631", "9100", "515", "8080"],
        correct: 0,
        justification: "631 es IPP. 515 es LPD y 9100 la impresión directa (JetDirect)."
    },
    {
        objetivo: "P2.9",
        text: "¿Qué hace `lpadmin -p PDF_Printer -v cups-pdf:/ -E`?",
        options: ["Crea y activa la impresora PDF_Printer", "Imprime un PDF de prueba", "Elimina la impresora PDF_Printer", "Muestra la cola de PDF_Printer"],
        correct: 0,
        justification: "`-p` nombre, `-v` dispositivo y `-E` habilita y acepta trabajos. Para eliminarla se usa `lpadmin -x`."
    },
    {
        objetivo: "P2.9",
        text: "¿Qué diferencia hay entre `cupsenable` y `cupsaccept`?",
        options: ["cupsenable activa la impresión; cupsaccept, la entrada de trabajos", "cupsenable comparte la impresora; cupsaccept la elimina", "Son dos nombres para la misma orden", "cupsenable arranca CUPS; cupsaccept abre el cortafuegos"],
        correct: 0,
        justification: "Son dos estados independientes: una impresora parada puede seguir aceptando trabajos en cola."
    },
    {
        objetivo: "P2.9",
        text: "¿Qué orden comparte por la red una impresora ya creada en CUPS?",
        options: ["lpadmin -p PDF_Printer -o printer-is-shared=true", "cupsaccept -p PDF_Printer -o share=true", "lp -d PDF_Printer -o share", "cupsenable PDF_Printer --network"],
        correct: 0,
        justification: "Además, `cupsd.conf` debe escuchar en la red (`Listen 0.0.0.0:631`) y permitir el acceso a los clientes."
    },
    {
        objetivo: "P2.9",
        text: "En `cups-pdf.conf`, ¿qué define la directiva `Out`?",
        options: ["La carpeta donde se guardan los PDF", "El puerto de salida del servidor", "El usuario que puede imprimir", "El formato del fichero de log"],
        correct: 0,
        justification: "En la práctica es `/var/spool/cups-pdf/ANONYMOUS`. El usuario de los trabajos anónimos es `AnonUser`."
    },
    {
        objetivo: "P2.9",
        text: "¿Para qué sirven los bloques `<Location />` y `<Location /admin>` de `cupsd.conf`?",
        options: ["Para controlar quién accede a cada parte del servidor", "Para indicar dónde están instaladas las impresoras", "Para definir las carpetas de los PDF", "Para elegir el controlador de cada impresora"],
        correct: 0,
        justification: "Con `Order`, `Allow` y `Require` se limita el acceso a la web, a la administración y a las colas (`/printers`)."
    },

    // ===== P2.10 DHCP =====
    {
        objetivo: "P2.10",
        text: "¿Por qué hay que desactivar el servidor DHCP de VirtualBox en la red Host-Only?",
        options: ["Porque también respondería a los clientes", "Porque impide usar IP estáticas", "Porque bloquea el puerto 53", "Porque VirtualBox no permite dos redes con DHCP"],
        correct: 0,
        justification: "Con dos servidores DHCP en la misma red, el cliente puede aceptar la oferta del equivocado."
    },
    {
        objetivo: "P2.10",
        text: "¿Qué hace la línea `port=0` en `dnsmasq.conf`?",
        options: ["Desactiva el DNS y deja solo el DHCP", "Hace que elija un puerto al azar", "Desactiva el servidor DHCP", "Escucha en todos los puertos"],
        correct: 0,
        justification: "dnsmasq es a la vez DNS y DHCP. Con `port=0` se libera el puerto 53, que puede usar BIND."
    },
    {
        objetivo: "P2.10",
        text: "¿Qué significa `dhcp-range=192.168.26.51,192.168.26.100,12h`?",
        options: ["Reparte de la .51 a la .100 con concesiones de 12 horas", "Reserva 12 direcciones entre la .51 y la .100", "Excluye del reparto de la .51 a la .100 durante 12 horas", "Reparte de la .51 a la .100 a partir de las 12:00"],
        correct: 0,
        justification: "Primera IP, última IP y duración de la concesión (lease)."
    },
    {
        objetivo: "P2.10",
        text: "En dnsmasq, ¿qué envía al cliente `dhcp-option=3,192.168.26.1`?",
        options: ["La puerta de enlace", "El servidor DNS", "La máscara de red", "El servidor TFTP"],
        correct: 0,
        justification: "La opción 3 es el router y la 6 los servidores DNS. La 1 es la máscara y la 66 el servidor TFTP."
    },
    {
        objetivo: "P2.10",
        text: "¿Cuál es la secuencia de mensajes con la que un cliente obtiene su IP por DHCP?",
        options: ["Discover, Offer, Request y Acknowledge", "Request, Offer, Discover y Acknowledge", "Discover, Request, Offer y Acknowledge", "Offer, Discover, Acknowledge y Request"],
        correct: 0,
        justification: "Se recuerda como DORA. El servidor escucha en UDP 67 y el cliente en UDP 68."
    },
    {
        objetivo: "P2.10",
        text: "¿Qué rango de DHCP corresponde al servidor FreeBSD según el enunciado?",
        options: ["192.168.26.101 – 192.168.26.150", "192.168.26.51 – 192.168.26.100", "192.168.26.151 – 192.168.26.200", "192.168.26.2 – 192.168.26.40"],
        correct: 0,
        justification: "Linux .51–.100, FreeBSD .101–.150 y Windows .151–.200. Los rangos no se solapan."
    },
    {
        objetivo: "P2.10",
        text: "¿Cómo se llama en Windows Server el conjunto de direcciones IP que reparte el servidor DHCP?",
        options: ["Ámbito (scope)", "Zona", "Bosque", "Pool de aplicaciones"],
        correct: 0,
        justification: "Se crea en el Administrador DHCP, dentro de IPv4. Las zonas son de DNS y los bosques de Active Directory."
    },

    // ===== P2.11 DNS =====
    {
        objetivo: "P2.11",
        text: "¿Para qué sirve el bloque `forwarders` de `named.conf`?",
        options: ["Para reenviar las consultas que no resuelve él mismo", "Para copiar las zonas a los servidores secundarios", "Para redirigir el tráfico web a otro servidor", "Para limitar qué clientes pueden preguntar"],
        correct: 0,
        justification: "En la práctica son los DNS de la UA y 8.8.8.8. `allow-query` limita quién pregunta y `allow-transfer` quién copia las zonas."
    },
    {
        objetivo: "P2.11",
        text: "¿Cómo se llama la zona inversa de la red 192.168.26.0/24?",
        options: ["26.168.192.in-addr.arpa", "192.168.26.in-addr.arpa", "0.26.168.192.arpa", "26.168.192.reverse.local"],
        correct: 0,
        justification: "Los octetos de red se escriben al revés, seguidos de `in-addr.arpa`."
    },
    {
        objetivo: "P2.11",
        text: "En la zona inversa, ¿qué registro asocia la IP 192.168.26.10 a un nombre?",
        options: ["10 IN PTR ns1.almendraslaavellana.com.", "10 IN A ns1.almendraslaavellana.com.", "ns1 IN PTR 192.168.26.10", "10 IN CNAME ns1.almendraslaavellana.com."],
        correct: 0,
        justification: "PTR traduce de IP a nombre. A va de nombre a IPv4 y CNAME es un alias."
    },
    {
        objetivo: "P2.11",
        text: "En un fichero de zona escribes `@ IN NS ns1.almendraslaavellana.com` sin el punto final. ¿Qué pasa?",
        options: ["BIND le añade detrás el nombre del dominio", "BIND lo interpreta bien, el punto es opcional", "BIND lo toma como un comentario", "El registro se convierte en un CNAME"],
        correct: 0,
        justification: "Un nombre sin punto final es relativo al dominio de la zona (`$ORIGIN`)."
    },
    {
        objetivo: "P2.11",
        text: "Modificas un registro de una zona maestra. ¿Qué campo del SOA hay que aumentar?",
        options: ["Serial", "Refresh", "Expire", "Minimum TTL"],
        correct: 0,
        justification: "Los secundarios comparan el número de serie para saber si deben copiar la zona. Se suele usar el formato AAAAMMDDNN."
    },
    {
        objetivo: "P2.11",
        text: "¿Qué orden comprueba un fichero de zona de BIND?",
        options: ["named-checkzone dominio fichero", "named-checkconf dominio", "nslookup dominio fichero", "rndc reload fichero"],
        correct: 0,
        justification: "`named-checkconf` valida `named.conf`; `named-checkzone` valida cada zona."
    },
    {
        objetivo: "P2.11",
        text: "¿Qué comprueba `nslookup www.google.com 192.168.26.10`?",
        options: ["Que nuestro servidor resuelve nombres externos", "Que Google resuelve nuestros dominios", "Que la zona inversa funciona", "Que hay conexión HTTP con Google"],
        correct: 0,
        justification: "El segundo argumento es el servidor DNS al que se pregunta. Como no es autoritativo de google.com, reenvía la consulta."
    },
    {
        objetivo: "P2.11",
        text: "`named` no arranca y el log dice que el puerto 53 está en uso. dnsmasq está activo en la misma máquina. ¿Qué solución deja los dos servicios funcionando?",
        options: ["Poner port=0 en dnsmasq para que solo haga DHCP", "Poner port=53 en dnsmasq y reiniciar los dos", "Cambiar dhcp-range en dnsmasq", "Quitar los forwarders de named.conf"],
        correct: 0,
        justification: "Dos servicios no pueden escuchar en la misma IP y puerto. Con `port=0` dnsmasq deja de hacer de DNS."
    },
    {
        objetivo: "P2.11",
        text: "¿Qué hace `forward only;` en las opciones de BIND?",
        options: ["Solo pregunta a los reenviadores y no intenta resolver por su cuenta si fallan", "Reenvía todas las consultas, incluso las de sus propias zonas", "Desactiva la recursión para los clientes", "Reenvía solo las consultas inversas"],
        correct: 0,
        justification: "Con `forward first` (por defecto), si los reenviadores fallan, BIND intenta resolver desde los servidores raíz. Sus propias zonas las sigue respondiendo él."
    },
    {
        objetivo: "P2.11",
        text: "¿En qué carpeta se guardan `named.conf` y las zonas de BIND en FreeBSD?",
        options: ["/usr/local/etc/namedb", "/etc/bind", "/var/named/chroot/etc", "/etc/named.d"],
        correct: 0,
        justification: "FreeBSD instala el software de terceros en `/usr/local`. `/var/named` es de la familia Red Hat y `/etc/bind` de Debian."
    }
]);
