registrarResumen(102, {
    intro: "Servicios básicos en los tres servidores: acceso remoto, almacenamiento en red, RAID, copias, monitorización, arranque por red, impresión, DHCP y DNS. De cada uno conviene saber cuatro cosas: para qué sirve, su puerto, su fichero de configuración y la orden que comprueba que funciona. PXE, Kickstart y Wake-on-LAN se basan en la unidad didáctica del profesor.",
    secciones: [
        {
            titulo: "Red del laboratorio y puertos",
            objetivo: "P2.0",
            bloques: [
                { tabla: { cabecera: ["Equipo", "IP fija (Host-Only)", "Rango DHCP que reparte"], filas: [
                    ["Anfitrión", "192.168.26.1", "No reparte"],
                    ["Linux (Rocky)", "192.168.26.10", ".51 – .100"],
                    ["Unix (FreeBSD)", "192.168.26.11", ".101 – .150"],
                    ["Windows Server", "192.168.26.12", ".151 – .200"],
                    ["TrueNAS", "192.168.26.13", "No reparte"]
                ] } },
                "La tarjeta Host-Only no lleva puerta de enlace: la ruta por defecto ya va por la tarjeta NAT, y dos rutas por defecto darían conflictos.",
                { tabla: { cabecera: ["Servicio", "Puerto"], filas: [
                    ["SSH", "TCP 22 (en la práctica, 8022)"],
                    ["RDP", "TCP 3389"],
                    ["VNC", "TCP 5900 + nº de display"],
                    ["iSCSI", "TCP 3260"],
                    ["NRPE (Nagios)", "TCP 5666"],
                    ["CUPS / IPP", "TCP 631"],
                    ["DHCP", "UDP 67 (servidor) y 68 (cliente)"],
                    ["DNS", "UDP y TCP 53"],
                    ["TFTP", "UDP 69"],
                    ["NFS", "TCP 2049"],
                    ["Wake-on-LAN", "UDP 7 o 9 (broadcast)"]
                ] } },
                { clave: "Apréndete la tabla de puertos: es lo más fácil de preguntar en un test." }
            ]
        },
        {
            titulo: "Órdenes modernas y gestión de servicios",
            objetivo: "P2.0",
            bloques: [
                { tabla: { cabecera: ["Antigua (net-tools)", "Moderna (iproute2)", "FreeBSD"], filas: [
                    ["`ifconfig`", "`ip a`", "`ifconfig`"],
                    ["`route -n`", "`ip r`", "`netstat -rn`"],
                    ["`arp -n`", "`ip n`", "`arp -an`"],
                    ["`netstat -tunlp`", "`ss -tunlp`", "`sockstat -4l`"]
                ] } },
                { tabla: { cabecera: ["Acción", "Rocky", "FreeBSD"], filas: [
                    ["Arrancar ahora", "`systemctl start X`", "`service X start`"],
                    ["Activar en el arranque", "`systemctl enable X`", "`sysrc X_enable=\"YES\"`"],
                    ["Las dos cosas", "`systemctl enable --now X`", "`sysrc …` y `service X start`"],
                    ["Ver el estado", "`systemctl status X`", "`service X status`"],
                    ["Ver los registros", "`journalctl -u X`", "`/var/log/`"]
                ] } },
                "Cortafuegos en Rocky:",
                { codigo: String.raw`firewall-cmd --permanent --add-port=8022/tcp   # o --add-service=dns
firewall-cmd --reload                           # sin esto no se aplica
firewall-cmd --list-all` },
                { clave: "`--permanent` guarda la regla pero no la aplica hasta `--reload`. En FreeBSD, `sysrc` escribe en `/etc/rc.conf`; `sysctl` cambia el kernel." }
            ]
        },
        {
            titulo: "SSH: servidor y claves",
            objetivo: "P2.1",
            bloques: [
                { codigo: String.raw`# /etc/ssh/sshd_config
Port 8022
LogLevel VERBOSE              # registros detallados (o DEBUG)
PermitRootLogin no            # root no entra directamente
AllowUsers usuario1 usuario2  # lista blanca: solo ellos
PubkeyAuthentication yes
PasswordAuthentication no     # cuando las claves ya funcionen` },
                { codigo: String.raw`ssh-keygen -t rsa -b 4096            # en el cliente
ssh-copy-id usuario@192.168.26.10    # copia la clave pública
ssh-add ~/.ssh/id_rsa                # carga la privada en el agente
ssh -p 8022 usuario@192.168.26.10
scp -P 8022 fichero usuario@192.168.26.10:/tmp

sshd -t                              # comprobar la sintaxis
systemctl restart sshd` },
                { tabla: { cabecera: ["Fichero", "Dónde", "Para qué", "Permisos"], filas: [
                    ["`~/.ssh/id_rsa`", "Cliente", "Clave privada, nunca se copia", "600"],
                    ["`~/.ssh/id_rsa.pub`", "Cliente", "Clave pública", "644"],
                    ["`~/.ssh/known_hosts`", "Cliente", "Claves de los servidores conocidos", "644"],
                    ["`~/.ssh/authorized_keys`", "Servidor", "Claves públicas que pueden entrar", "600 (y 700 el directorio)"]
                ] } },
                { aviso: "«REMOTE HOST IDENTIFICATION HAS CHANGED» aparece al reinstalar el servidor con la misma IP, o en un ataque de intermediario. Se limpia con `ssh-keygen -R IP` en el cliente." },
                { clave: "`ssh -p` en minúscula, `scp -P` y `sftp -P` en mayúscula. SFTP va por SSH y no usa más puertos; FTPS es otra cosa (FTP con TLS)." }
            ]
        },
        {
            titulo: "SSH: registros y funcionamiento",
            objetivo: "P2.1",
            bloques: [
                "La práctica pide que cada servicio registre en su propio fichero. Con rsyslog:",
                { codigo: String.raw`# /etc/rsyslog.d/sshd.conf
if $programname == 'sshd' then /var/log/sshd.log

systemctl restart rsyslog` },
                { lista: [
                    "Cifrado asimétrico (clave pública y privada): para autenticar.",
                    "Diffie-Hellman: cliente y servidor acuerdan la clave de sesión sin enviarla.",
                    "Cifrado simétrico (AES, ChaCha20): para los datos, porque es más rápido.",
                    "HMAC: comprueba que nadie ha modificado los paquetes."
                ] }
            ]
        },
        {
            titulo: "Escritorio remoto: VNC y RDP",
            objetivo: "P2.2",
            bloques: [
                { tabla: { cabecera: ["", "VNC", "RDP"], filas: [
                    ["Protocolo", "RFB", "RDP, de Microsoft"],
                    ["Puerto", "5900 + display (`:1` = 5901)", "3389"],
                    ["Qué envía", "Píxeles de la pantalla", "Sobre todo primitivas de dibujo"],
                    ["Consumo de red", "Alto", "Bajo o moderado"],
                    ["Cifrado", "Débil: conviene un túnel SSH", "TLS"],
                    ["Rocky", "TigerVNC, WayVNC", "GNOME Remote Desktop, xrdp"],
                    ["FreeBSD", "x11vnc", "xrdp + xorgxrdp"],
                    ["Windows", "TightVNC", "Nativo (`mstsc` es el cliente)"]
                ] } },
                { lista: [
                    "`x11vnc -display :0` comparte la sesión que ya está abierta. `vncserver` crea escritorios virtuales nuevos.",
                    "`xorgxrdp` conecta xrdp con el servidor gráfico Xorg.",
                    "En FreeBSD, `/usr/local/etc/xrdp/startwm.sh` indica qué escritorio se abre."
                ] },
                { aviso: "Wayland no deja que un programa capture toda la pantalla, así que los VNC y xrdp clásicos fallan. Soluciones: `WaylandEnable=false` en `/etc/gdm/custom.conf`, usar XFCE sobre X11, o herramientas para Wayland." }
            ]
        },
        {
            titulo: "iSCSI con TrueNAS",
            objetivo: "P2.3",
            bloques: [
                "iSCSI ofrece discos por la red: el cliente ve un disco sin formato y crea en él su sistema de archivos. NFS y Samba, en cambio, comparten carpetas ya formateadas.",
                { tabla: { cabecera: ["Término", "Significado"], filas: [
                    ["Target", "El que ofrece el disco: TrueNAS"],
                    ["Initiator", "El que se conecta: Rocky, FreeBSD o Windows"],
                    ["IQN", "Nombre único: `iqn.AAAA-MM.dominio.invertido:nombre`"],
                    ["LUN", "Cada disco que ofrece un target"],
                    ["Portal", "IP y puerto donde escucha (3260)"],
                    ["CHAP", "Autenticación con contraseña compartida"]
                ] } },
                "En TrueNAS: pool → zvol (volumen de bloques) → recurso iSCSI con su portal, iniciadores permitidos y extent.",
                { codigo: String.raw`# Rocky (paquete iscsi-initiator-utils)
iscsiadm -m discovery -t sendtargets -p 192.168.26.13   # 1. descubrir
iscsiadm -m node -T <iqn> -p 192.168.26.13 --login      # 2. conectar
iscsiadm -m session                                     # 3. comprobar
lsblk ; mkfs.xfs /dev/sdb1 ; blkid /dev/sdb1

# /etc/fstab
UUID=...  /mnt/iscsi  xfs  defaults,_netdev,nofail  0 0

# FreeBSD: /etc/iscsi.conf y demonio iscsid
iscsictl -Aa        # conectar todo lo definido
iscsictl -L         # sesiones activas` },
                "En Windows: Iniciador iSCSI → descubrir portal → conectar → en Administración de discos, poner en línea, inicializar y formatear.",
                { clave: "`_netdev` espera a que haya red antes de montar; `nofail` evita que falle el arranque. Se monta por UUID porque la letra del disco puede cambiar." }
            ]
        },
        {
            titulo: "RAID 5: teoría",
            objetivo: "P2.4",
            bloques: [
                { tabla: { cabecera: ["Nivel", "Capacidad útil con N discos", "Fallos que tolera"], filas: [
                    ["RAID 0", "N", "0"],
                    ["RAID 1", "1", "N − 1"],
                    ["RAID 5 / raidz1", "N − 1", "1"],
                    ["RAID 6 / raidz2", "N − 2", "2"],
                    ["RAID 10", "N / 2", "1 por cada pareja"]
                ] } },
                "RAID 5 reparte la paridad entre todos los discos y la calcula con XOR. En la práctica, 4 discos de 1 GB dan 3 GB útiles. Lee rápido, pero cada escritura pequeña cuesta cuatro operaciones.",
                { aviso: "RAID no es una copia de seguridad: protege del fallo de un disco, no de un borrado accidental." }
            ]
        },
        {
            titulo: "RAID 5 en los tres sistemas",
            objetivo: "P2.4",
            bloques: [
                { codigo: String.raw`# Rocky: mdadm (particiones de tipo fd)
mdadm --create /dev/md0 --level=5 --raid-devices=4 /dev/sd[b-e]1
mkfs.ext4 /dev/md0
mdadm --detail --scan >> /etc/mdadm.conf   # para que conserve el nombre
cat /proc/mdstat

# Simular un fallo y sustituir el disco
mdadm /dev/md0 --fail /dev/sdb1
mdadm /dev/md0 --remove /dev/sdb1
mdadm /dev/md0 --add /dev/sdb1             # empieza la reconstrucción
mdadm --detail /dev/md0` },
                { codigo: String.raw`# FreeBSD: ZFS  (zfs_enable="YES" en /etc/rc.conf)
zpool create raid5 raidz1 ada1 ada2 ada3 ada4
zpool status
zpool offline raid5 ada2     # queda DEGRADED
zpool online  raid5 ada2     # resincroniza` },
                "Windows: discos dinámicos → nuevo volumen RAID-5 en Administración de discos. Tras recuperar el disco, «Reactivar volumen».",
                { clave: "`[4/4] [UUUU]` está bien. `[4/3] [_UUU]` está degradado. Orden de sustitución: fail → remove → add." }
            ]
        },
        {
            titulo: "Copias de seguridad: tipos",
            objetivo: "P2.5",
            bloques: [
                { tabla: { cabecera: ["Tipo", "Qué guarda", "Para restaurar"], filas: [
                    ["Completa (absoluta)", "Todo", "Solo esa copia"],
                    ["Diferencial", "Lo cambiado desde la última completa", "La completa y la última diferencial"],
                    ["Incremental", "Lo cambiado desde la última copia de cualquier tipo", "La completa y todas las incrementales, en orden"]
                ] } },
                "Política de la práctica: completa el sábado a la 01:00, diferencial de domingo a viernes a la 01:00, y se borran las de hace 14 días.",
                { clave: "Diferencial: crece cada día y se restaura con dos copias. Incremental: ocupa poco, pero necesita toda la cadena." }
            ]
        },
        {
            titulo: "Copias de seguridad: cron y script",
            objetivo: "P2.5",
            bloques: [
                { codigo: String.raw`# crontab -e      minuto hora día-mes mes día-semana
0 1 * * 6            /bin/sh /root/backup.sh -a >/dev/null
0 1 * * 0,1,2,3,4,5  /bin/sh /root/backup.sh -d >/dev/null` },
                "Idea del script, simplificada:",
                { codigo: String.raw`HOY=$(date +%Y%m%d)
VIEJA=$(date --date="14 days ago" +%Y%m%d)     # FreeBSD: date -v-14d +%Y%m%d
SABADO=$(date -d "last sat" +%Y%m%d)

if [ "$1" = "-d" ]; then
  tar czf /r1data/backup$HOY"_Diff.tgz" -N "$SABADO" /var/www/sitio
  rm -f /r1data/backup$VIEJA"_Diff.tgz"
else
  tar czf /r1data/backup$HOY"_Abs.tgz" /var/www/sitio
  rm -f /r1data/backup$VIEJA"_Abs.tgz"
fi` },
                { lista: [
                    "`tar -N FECHA`: solo ficheros más nuevos que esa fecha.",
                    "`tar -tvf copia.tgz`: ver el contenido sin extraer.",
                    "El servicio se llama `crond` en Rocky y `cron` en FreeBSD y Debian.",
                    "`rsync -av --delete origen/ destino/` deja el destino como un espejo.",
                    "Windows: característica «Copias de seguridad de Windows Server»."
                ] },
                { aviso: "Es `/dev/null`, en minúsculas. `/dev/NULL` crearía un fichero normal. En cron, 0 y 7 son domingo y 6 es sábado." }
            ]
        },
        {
            titulo: "Monitorización con Nagios y PRTG",
            objetivo: "P2.6",
            bloques: [
                { lista: [
                    "Sin agente: `check_ping`, `check_ssh`, `check_http` miran el servicio desde fuera.",
                    "Con agente NRPE (puerto 5666): carga, disco y procesos, que no se ven desde la red."
                ] },
                { tabla: { cabecera: ["Código del plugin", "Estado"], filas: [["0", "OK"], ["1", "WARNING"], ["2", "CRITICAL"], ["3", "UNKNOWN"]] } },
                { codigo: String.raw`# /etc/nagios/servers/hosts.cfg   (cfg_dir=/etc/nagios/servers en nagios.cfg)
define host {
  use        linux-server
  host_name  Servidor_Unix
  address    192.168.26.11
  max_check_attempts 3
}
define service {
  use                  generic-service
  host_name            Servidor_Unix
  service_description  Estado PING
  check_command        check_ping!100.0,20%!500.0,60%
}

# /etc/nagios/nrpe.cfg, en el equipo vigilado
allowed_hosts=127.0.0.1,192.168.26.10
command[check_hda1]=/usr/lib64/nagios/plugins/check_disk -w 20% -c 10% -p /

htpasswd /etc/nagios/passwd nagiosadmin   # usuario web
nagios -v /etc/nagios/nagios.cfg          # comprobar la configuración` },
                { lista: [
                    "`check_ping!100.0,20%!500.0,60%`: aviso con 100 ms o 20 % de pérdida; crítico con 500 ms o 60 %.",
                    "Estado soft: fallo que aún se está reintentando, no avisa. Estado hard: se agotan los intentos (`max_check_attempts`) y avisa.",
                    "Windows se vigila con PRTG, donde cada comprobación es un sensor."
                ] },
                { clave: "`-w` es aviso y `-c` crítico. En `check_disk` los porcentajes son de espacio libre, no ocupado." }
            ]
        },
        {
            titulo: "Arranque por red con PXE",
            objetivo: "P2.7",
            bloques: [
                "Un equipo sin sistema arranca desde la red en este orden:",
                { lista: [
                    "DHCP: recibe la IP, el servidor TFTP y el nombre del fichero de arranque.",
                    "TFTP (UDP 69): descarga `pxelinux.0`, el menú, el kernel y el initrd.",
                    "NFS: monta el sistema raíz desde el servidor."
                ] },
                { codigo: String.raw`# dhcpd.conf
next-server 192.168.26.10;       # opción 66: servidor TFTP
filename "pxelinux.0";           # opción 67: fichero de arranque

# /var/lib/tftpboot/pxelinux.cfg/default
DEFAULT menu.c32
TIMEOUT 300                      # décimas de segundo: 30 s
LABEL linux
  KERNEL vmlinuz
  APPEND initrd=initrd.img root=nfs:192.168.26.10:/srv/nfs/rootfs rw ip=dhcp
LABEL local
  LOCALBOOT 0

# /etc/exports
/srv/nfs/rootfs 192.168.26.0/24(rw,sync,no_root_squash,no_subtree_check)` },
                "PXELINUX busca su configuración por la MAC, después por la IP en hexadecimal y, si no la encuentra, usa `default`. LTSP aplica esta idea a aulas de clientes ligeros.",
                { clave: "DHCP → TFTP → NFS. Opción 66 = servidor TFTP; 67 = fichero de arranque. `no_root_squash` deja que root del cliente siga siendo root." }
            ]
        },
        {
            titulo: "Instalación desatendida y Wake-on-LAN",
            objetivo: "P2.8",
            bloques: [
                "Kickstart es un fichero con las respuestas del instalador. Lo lee Anaconda, el instalador de la familia Red Hat. El equivalente en Debian es Preseed.",
                { codigo: String.raw`# Parámetro del kernel en el menú PXE
APPEND initrd=initrd.img inst.ks=http://192.168.26.10/ks.cfg

# ks.cfg
clearpart --all --initlabel
part / --fstype=xfs --grow
rootpw --iscrypted ...
reboot
%packages
@core
%end
%post
systemctl enable sshd
%end` },
                "Wake-on-LAN enciende un equipo apagado cuya tarjeta sigue alimentada. Hay que activarlo en la BIOS/UEFI.",
                { codigo: String.raw`wol 00:11:22:33:44:55
wol -h 192.168.26.255 -p 9 00:11:22:33:44:55` },
                { clave: "Paquete mágico: 6 bytes FF + la MAC repetida 16 veces = 102 bytes, por broadcast. Usa la MAC porque un equipo apagado no tiene IP." }
            ]
        },
        {
            titulo: "Impresión con CUPS",
            objetivo: "P2.9",
            bloques: [
                { codigo: String.raw`# /etc/cups/cupsd.conf
Listen 0.0.0.0:631        # escuchar en la red
Browsing On               # anunciar las impresoras
<Location />              # quién accede al servidor
  Order allow,deny
  Allow 192.168.26.0/24
</Location>
<Location /admin>         # quién accede a la administración
  ...
</Location>

lpadmin -p PDF_Printer -v cups-pdf:/ -E          # crear y activar
lpadmin -p PDF_Printer -o printer-is-shared=true # compartir
cupsenable PDF_Printer                           # que imprima
cupsaccept PDF_Printer                           # que acepte trabajos
lpstat -t                                        # estado
lpadmin -x PDF_Printer                           # eliminar` },
                { aviso: "Los comentarios de la derecha son explicaciones. En `cupsd.conf` no los copies en la misma línea que la directiva." },
                { lista: [
                    "Web de administración: `http://IP:631`.",
                    "`cups-pdf.conf`: `Out` es la carpeta de los PDF y `AnonUser` el usuario de los trabajos anónimos.",
                    "Windows: rol de impresión con Impresión en Internet, en `http://192.168.26.12/Printers/`."
                ] },
                { clave: "631 es IPP. `cupsenable` afecta a la impresora; `cupsaccept`, a la cola." }
            ]
        },
        {
            titulo: "DHCP con dnsmasq y Windows",
            objetivo: "P2.10",
            bloques: [
                "Proceso DORA: Discover (cliente) → Offer (servidor) → Request (cliente) → Acknowledge (servidor).",
                { codigo: String.raw`# /etc/dnsmasq.conf
port=0                    # desactiva su DNS, deja libre el 53
interface=enp0s8
bind-interfaces
dhcp-range=192.168.26.51,192.168.26.100,12h
dhcp-option=3,192.168.26.1        # 3 = puerta de enlace
dhcp-option=6,192.168.26.10       # 6 = servidor DNS
dhcp-leasefile=/var/lib/dnsmasq/dnsmasq.leases
log-dhcp

dnsmasq --test                    # comprobar la sintaxis` },
                { tabla: { cabecera: ["Opción DHCP", "Qué envía"], filas: [["1", "Máscara"], ["3", "Puerta de enlace"], ["6", "Servidores DNS"], ["15", "Dominio"], ["66", "Servidor TFTP"], ["67", "Fichero de arranque"]] } },
                "En Windows se instala el rol DHCP y se crea un ámbito (scope) con el rango.",
                { aviso: "Desactiva el DHCP de VirtualBox en la red Host-Only: si hay dos servidores, el cliente puede aceptar la oferta equivocada." }
            ]
        },
        {
            titulo: "DNS con BIND: configuración",
            objetivo: "P2.11",
            bloques: [
                { codigo: String.raw`# /etc/named.conf     (FreeBSD: /usr/local/etc/namedb/named.conf)
options {
    listen-on port 53 { 127.0.0.1; 192.168.26.10; };
    allow-query  { localhost; 192.168.26.0/24; };
    recursion yes;
    forwarders { 8.8.8.8; };      # a quién preguntar lo que no sabe
    forward only;                 # si fallan, no lo intenta él
};
zone "almendraslaavellana.com" IN {
    type master;
    file "almendraslaavellana.com.zone";
    allow-update { none; };
};
zone "26.168.192.in-addr.arpa" IN {
    type master;
    file "192.168.26.rev";
};` },
                { lista: [
                    "`forward first` (por defecto): si fallan los reenviadores, resuelve por su cuenta. `forward only`: no.",
                    "Zona inversa: los octetos de red al revés, más `in-addr.arpa`.",
                    "Windows: rol DNS, con zona de búsqueda directa e inversa."
                ] },
                { aviso: "dnsmasq y BIND no pueden usar a la vez el puerto 53 en la misma máquina. Pon `port=0` en dnsmasq." }
            ]
        },
        {
            titulo: "DNS con BIND: zonas y pruebas",
            objetivo: "P2.11",
            bloques: [
                { codigo: String.raw`$TTL 86400
@   IN SOA ns1.almendraslaavellana.com. admin.almendraslaavellana.com. (
        2026122701 ; serial: súbelo en cada cambio
        3600       ; refresh
        1800       ; retry
        604800     ; expire
        86400 )    ; minimum
@    IN NS  ns1.almendraslaavellana.com.
ns1  IN A   192.168.26.10
www  IN A   192.168.26.10

; zona inversa
10   IN PTR ns1.almendraslaavellana.com.` },
                { tabla: { cabecera: ["Registro", "Función"], filas: [["A / AAAA", "Nombre → IPv4 / IPv6"], ["PTR", "IP → nombre"], ["NS", "Servidor DNS de la zona"], ["MX", "Servidor de correo"], ["CNAME", "Alias"], ["SOA", "Datos generales de la zona"]] } },
                { codigo: String.raw`named-checkconf                                   # comprueba named.conf
named-checkzone almendraslaavellana.com fichero   # comprueba una zona
nslookup www.almendraslaavellana.com 192.168.26.10
nslookup 192.168.26.10 192.168.26.10              # inversa` },
                { clave: "Un nombre sin punto final recibe detrás el dominio de la zona. En el SOA, el correo `admin@dominio` se escribe `admin.dominio.`" }
            ]
        }
    ],
    comandos: [
        ["ss -tunlp", "Puertos en escucha con su proceso (Linux)"],
        ["sockstat -4l", "Puertos IPv4 en escucha (FreeBSD)"],
        ["systemctl enable --now X", "Arrancar y activar en el arranque"],
        ["sysrc X_enable=\"YES\"", "Activar un servicio en FreeBSD"],
        ["firewall-cmd --permanent --add-port=N/tcp", "Abrir un puerto (después --reload)"],
        ["sshd -t", "Comprobar sshd_config"],
        ["ssh-copy-id usuario@ip", "Instalar la clave pública en el servidor"],
        ["ssh-keygen -R ip", "Olvidar la clave de un servidor"],
        ["ssh-add clave", "Cargar la clave privada en el agente"],
        ["vncpasswd", "Contraseña de VNC"],
        ["iscsiadm -m discovery -t sendtargets -p ip", "Descubrir targets iSCSI"],
        ["iscsiadm -m node -T iqn -p ip --login", "Conectarse a un target"],
        ["iscsiadm -m session", "Sesiones iSCSI activas"],
        ["iscsictl -L", "Sesiones iSCSI en FreeBSD"],
        ["blkid", "Ver los UUID"],
        ["mdadm --create /dev/md0 --level=5 --raid-devices=4 ...", "Crear un RAID 5"],
        ["mdadm /dev/md0 --fail | --remove | --add disco", "Marcar fallo, retirar y añadir"],
        ["mdadm --detail --scan", "Definición del RAID para mdadm.conf"],
        ["cat /proc/mdstat", "Estado del RAID"],
        ["zpool create nombre raidz1 discos", "Equivalente a RAID 5 en ZFS"],
        ["zpool status | offline | online", "Estado, retirar y recuperar un disco"],
        ["crontab -e", "Editar las tareas programadas"],
        ["tar czf copia.tgz -N fecha dir", "Copia de lo modificado desde una fecha"],
        ["tar -tvf copia.tgz", "Ver el contenido de una copia"],
        ["nagios -v /etc/nagios/nagios.cfg", "Comprobar la configuración de Nagios"],
        ["check_nrpe -H ip", "Probar la conexión con el agente"],
        ["dhcpd -t -cf fichero", "Comprobar la configuración de dhcpd"],
        ["wol MAC", "Encender un equipo por la red"],
        ["lpadmin -p nombre -v dispositivo -E", "Crear una impresora"],
        ["cupsenable / cupsaccept", "Activar la impresión / aceptar trabajos"],
        ["dnsmasq --test", "Comprobar dnsmasq.conf"],
        ["named-checkconf", "Comprobar named.conf"],
        ["named-checkzone dominio fichero", "Comprobar una zona"],
        ["nslookup nombre servidor", "Preguntar a un DNS concreto"]
    ],
    ficheros: [
        ["/etc/ssh/sshd_config", "Servidor SSH"],
        ["~/.ssh/authorized_keys", "Claves públicas autorizadas, en el servidor"],
        ["~/.ssh/known_hosts", "Servidores conocidos, en el cliente"],
        ["/etc/rsyslog.d/", "Reglas para separar registros"],
        ["/etc/sysconfig/selinux", "Modo de SELinux en Rocky"],
        ["/etc/gdm/custom.conf", "WaylandEnable=false para usar X11"],
        ["/usr/local/etc/xrdp/startwm.sh", "Escritorio que abre xrdp en FreeBSD"],
        ["/etc/iscsi/initiatorname.iscsi", "IQN del iniciador en Rocky"],
        ["/etc/iscsi/iscsid.conf", "Tiempos de espera y CHAP en Rocky"],
        ["/etc/iscsi.conf", "Targets iSCSI en FreeBSD"],
        ["/etc/mdadm.conf", "Definición del RAID y MAILADDR"],
        ["/proc/mdstat", "Estado del RAID"],
        ["/etc/nagios/nagios.cfg", "Configuración principal de Nagios"],
        ["/etc/nagios/nrpe.cfg", "Agente NRPE: allowed_hosts y órdenes"],
        ["/etc/nagios/passwd", "Usuarios de la web de Nagios"],
        ["/var/lib/tftpboot/pxelinux.cfg/default", "Menú de arranque PXE"],
        ["/var/www/html/ks.cfg", "Fichero Kickstart servido por HTTP"],
        ["/etc/cups/cupsd.conf", "Servidor CUPS"],
        ["/etc/cups/cups-pdf.conf", "Impresora PDF virtual"],
        ["/etc/dnsmasq.conf", "DHCP y DNS de dnsmasq"],
        ["/etc/named.conf", "BIND en Rocky"],
        ["/var/named/", "Zonas de BIND en Rocky"],
        ["/usr/local/etc/namedb/", "BIND en FreeBSD"]
    ],
    trampas: [
        "El target es el servidor de discos (TrueNAS); el initiator es el cliente.",
        "3260 es iSCSI y 3389 es RDP. 5666 es NRPE y 5222 es XMPP.",
        "`AllowUsers` no añade permisos: excluye a todos los que no estén en la lista.",
        "`PasswordAuthentication no` no impide que root entre con clave; eso es `PermitRootLogin no`.",
        "`authorized_keys` está en el servidor y `known_hosts` en el cliente.",
        "RAID 5 con 4 discos de 1 GB da 3 GB, no 4.",
        "No se puede hacer `--remove` de un disco activo: primero `--fail`.",
        "`raidz1` equivale a RAID 5, no a RAID 1. El equivalente a RAID 1 es `mirror`.",
        "Diferencial se compara con la última completa; incremental, con la última copia de cualquier tipo.",
        "En cron, el quinto campo es el día de la semana y el tercero el día del mes.",
        "TFTP usa UDP 69 y no tiene autenticación; no es FTP.",
        "El kernel llega por TFTP y el sistema raíz por NFS.",
        "`port=0` en dnsmasq apaga el DNS, no el DHCP.",
        "`named-checkconf` no comprueba las zonas; `named-checkzone`, sí.",
        "Si cambias una zona sin subir el serial, los secundarios no la copian."
    ],
    repaso: [
        ["¿IP de Linux, FreeBSD, Windows y TrueNAS?", ".10, .11, .12 y .13 de 192.168.26.0/24."],
        ["¿Equivalente de ss en FreeBSD?", "`sockstat -4l`."],
        ["¿Qué falta tras firewall-cmd --permanent?", "`firewall-cmd --reload`."],
        ["¿Permisos de ~/.ssh y authorized_keys?", "700 y 600."],
        ["¿Directiva de lista blanca en SSH?", "`AllowUsers`."],
        ["¿Puerto del display VNC :2?", "5902."],
        ["¿Por qué falla VNC con Wayland?", "Wayland no permite capturar la pantalla global."],
        ["¿Puerto de iSCSI?", "TCP 3260."],
        ["¿Fichero con el IQN en Rocky?", "`/etc/iscsi/initiatorname.iscsi`."],
        ["¿Para qué sirve _netdev?", "Para no montar hasta que haya red."],
        ["¿Qué significa [4/3] [_UUU]?", "RAID degradado: falta un disco."],
        ["¿Tipo de partición para RAID en fdisk?", "`fd`."],
        ["¿Orden de ZFS equivalente a RAID 5?", "`zpool create nombre raidz1 discos`."],
        ["¿Qué necesitas para restaurar con diferenciales?", "La última completa y la última diferencial."],
        ["¿Cuándo se ejecuta 0 1 * * 6?", "Los sábados a la 01:00."],
        ["¿Puerto de NRPE?", "TCP 5666."],
        ["¿Código de salida CRITICAL en Nagios?", "2."],
        ["¿Orden de servicios en PXE?", "DHCP, TFTP y NFS."],
        ["¿Opciones DHCP 66 y 67?", "Servidor TFTP y fichero de arranque."],
        ["¿Parámetro para indicar el Kickstart?", "`inst.ks=`."],
        ["¿Contenido del paquete mágico?", "6 bytes FF y la MAC 16 veces: 102 bytes."],
        ["¿Puerto de CUPS?", "631."],
        ["¿Pasos de DHCP?", "Discover, Offer, Request y Acknowledge."],
        ["¿Opción DHCP de la puerta de enlace?", "La 3."],
        ["¿Zona inversa de 192.168.26.0/24?", "`26.168.192.in-addr.arpa`."],
        ["¿Registro de IP a nombre?", "PTR."],
        ["¿Qué hay que subir al cambiar una zona?", "El serial del SOA."]
    ]
});
