registrarPreguntas("extendido", 6, [
    // --- 205.1 Configuración básica de red ---
    {
        objetivo: "205.1",
        text: "Observa la salida siguiente:\n```bash\n$ ip addr show eth0\n2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc fq_codel state UP group default qlen 1000\n    link/ether 52:54:00:12:34:56 brd ff:ff:ff:ff:ff:ff\n    inet 172.16.5.20/20 brd 172.16.15.255 scope global eth0\n```\n¿Qué máscara de red en notación decimal corresponde a la dirección configurada?",
        options: [
            "255.255.255.0",
            "255.255.240.0",
            "255.255.248.0",
            "255.255.0.0"
        ],
        correct: 1,
        justification: "Un prefijo /20 deja 20 bits de red: 255.255.240.0. Por eso la red es 172.16.0.0 y el broadcast 172.16.15.255, como muestra `brd`."
    },
    {
        objetivo: "205.1",
        text: "¿Qué comando de iproute2 activa (levanta) la interfaz `eth1`?",
        options: [
            "ip addr set eth1 up",
            "ip link set eth1 up",
            "ip link enable eth1",
            "ip dev eth1 up"
        ],
        correct: 1,
        justification: "El estado administrativo se cambia con `ip link set [dev] INTERFAZ up|down`. El equivalente heredado es `ifconfig eth1 up`."
    },
    {
        objetivo: "205.1",
        text: "Con la herramienta heredada `ifconfig`, ¿qué comando asigna 10.1.1.5/24 a `eth0` y la activa?",
        options: [
            "ifconfig eth0 10.1.1.5/24 gw 10.1.1.1",
            "ifconfig eth0 10.1.1.5 netmask 255.255.255.0 up",
            "ifconfig eth0 add 10.1.1.5 mask 24 up",
            "ifconfig 10.1.1.5 netmask 255.255.255.0 dev eth0"
        ],
        correct: 1,
        justification: "La sintaxis de `ifconfig` es `ifconfig INTERFAZ DIRECCIÓN netmask MÁSCARA up`. `ifconfig` no gestiona pasarelas; eso lo hace `route`."
    },
    {
        objetivo: "205.1",
        text: "Unos scripts antiguos esperan ver una dirección secundaria como la interfaz alias `eth0:1` en la salida de `ifconfig`. ¿Qué comando `ip` añade 192.168.1.50/24 de forma que aparezca así?",
        options: [
            "ip addr add 192.168.1.50/24 dev eth0 label eth0:1",
            "ip link add eth0:1 type alias 192.168.1.50/24",
            "ip addr add 192.168.1.50/24 dev eth0:1 secondary",
            "ip addr add 192.168.1.50/24 alias eth0:1"
        ],
        correct: 0,
        justification: "`ip` permite varias direcciones por interfaz sin alias; la opción `label eth0:1` etiqueta la dirección para que las herramientas heredadas la muestren como alias."
    },
    {
        objetivo: "205.1",
        text: "¿Qué comando añade la dirección IPv6 2001:db8:1::10 con prefijo /64 a `eth0`?",
        options: [
            "ip -6 addr add 2001:db8:1::10/64 dev eth0",
            "ip -6 route add 2001:db8:1::10/64 dev eth0",
            "ip addr add inet6 2001:db8:1::10 netmask 64 dev eth0",
            "ip -6 link add 2001:db8:1::10/64 dev eth0"
        ],
        correct: 0,
        justification: "Las direcciones IPv6 se añaden igual que las IPv4 con `ip addr add` (la opción `-6` es opcional porque la familia se deduce de la dirección)."
    },
    {
        objetivo: "205.1",
        text: "Antes de reconfigurar `eth0` quieres eliminar de una vez todas sus direcciones IPv4 sin desactivar la interfaz. ¿Qué comando usas?",
        options: [
            "ip addr del all dev eth0",
            "ip -4 addr flush dev eth0",
            "ip link set eth0 down",
            "ip route flush dev eth0"
        ],
        correct: 1,
        justification: "`ip addr flush dev eth0` borra las direcciones (con `-4` solo las IPv4). `ip link set down` desactiva la interfaz y `ip route flush` vacía rutas, no direcciones."
    },
    {
        objetivo: "205.1",
        text: "Con el comando heredado `route`, ¿cómo se añade una ruta a la red 10.20.0.0/16 a través del router 192.168.1.254?",
        options: [
            "route add -net 10.20.0.0 netmask 255.255.0.0 gw 192.168.1.254",
            "route add -host 10.20.0.0 netmask 255.255.0.0 via 192.168.1.254",
            "route add 10.20.0.0/16 via 192.168.1.254",
            "route -net add 10.20.0.0 mask 16 gw 192.168.1.254"
        ],
        correct: 0,
        justification: "`route add -net RED netmask MÁSCARA gw PASARELA`. `-host` es para rutas a un único equipo y `via` es sintaxis de `ip route`."
    },
    {
        objetivo: "205.1",
        text: "Para evitar ataques de suplantación ARP quieres fijar de forma estática la MAC 00:11:22:33:44:55 para la pasarela 192.168.1.1 usando el comando heredado `arp`. ¿Qué comando es el correcto?",
        options: [
            "arp -d 192.168.1.1 00:11:22:33:44:55",
            "arp -s 192.168.1.1 00:11:22:33:44:55",
            "arp -a 192.168.1.1 00:11:22:33:44:55",
            "arp -n 192.168.1.1 00:11:22:33:44:55"
        ],
        correct: 1,
        justification: "`arp -s IP MAC` crea una entrada estática; `-d` borra una entrada, `-a` y `-n` la muestran. Con iproute2: `ip neigh add 192.168.1.1 lladdr 00:11:22:33:44:55 dev eth0 nud permanent`."
    },
    {
        objetivo: "205.1",
        text: "Observa la salida:\n```bash\n$ ip neigh show\n192.168.1.1 dev eth0 lladdr 00:11:22:33:44:55 REACHABLE\n192.168.1.40 dev eth0 lladdr 52:54:00:aa:bb:cc STALE\n192.168.1.77 dev eth0  FAILED\n```\n¿Qué indica el estado de la entrada 192.168.1.77?",
        options: [
            "Que el equipo respondió pero su MAC ha cambiado",
            "Que la resolución ARP no obtuvo respuesta y no se conoce su MAC",
            "Que es una entrada estática configurada por el administrador",
            "Que la entrada es válida pero no se ha usado recientemente"
        ],
        correct: 1,
        justification: "FAILED significa que las solicitudes ARP no obtuvieron respuesta. STALE es una entrada válida no confirmada recientemente y PERMANENT sería una entrada estática."
    },
    {
        objetivo: "205.1",
        text: "¿Qué comando `iw` muestra a qué punto de acceso está asociada `wlan0`, junto con la intensidad de señal y la velocidad del enlace?",
        options: [
            "iw dev wlan0 info",
            "iw dev wlan0 link",
            "iw phy wlan0 status",
            "iw list wlan0"
        ],
        correct: 1,
        justification: "`iw dev wlan0 link` muestra el BSSID, SSID, frecuencia, señal y tasa de la conexión actual. `iw dev wlan0 info` muestra datos de la interfaz (tipo, canal) y `iw list` las capacidades del hardware."
    },
    {
        objetivo: "205.1",
        text: "¿Cuál es el comando equivalente a `iwlist wlan0 scan` con la utilidad moderna `iw`?",
        options: [
            "iw wlan0 scan list",
            "iw dev wlan0 scan",
            "iw phy scan wlan0",
            "iw scan dev wlan0 essid"
        ],
        correct: 1,
        justification: "`iw dev INTERFAZ scan` lanza un escaneo (requiere privilegios) y lista los BSS encontrados."
    },
    {
        objetivo: "205.1",
        text: "Necesitas conectar un servidor sin entorno gráfico a una red WPA2-Personal. ¿Qué componente se encarga de la autenticación y negociación de claves?",
        options: [
            "iwconfig con la opción key",
            "wpa_supplicant",
            "iwlist con la opción auth",
            "hostapd"
        ],
        correct: 1,
        justification: "`iwconfig` e `iw` solo pueden asociarse a redes abiertas o WEP; WPA/WPA2 requieren `wpa_supplicant`. `hostapd` implementa el lado del punto de acceso."
    },
    {
        objetivo: "205.1",
        tipo: "texto",
        text: "Escribe el comando (solo el nombre) que, a partir de un SSID y una frase de paso, genera un bloque `network={...}` con la PSK derivada para pegarlo en `wpa_supplicant.conf`.",
        answers: ["wpa_passphrase"],
        justification: "`wpa_passphrase SSID frase` imprime el bloque de red con la PSK ya calculada, evitando guardar la contraseña en claro."
    },
    {
        objetivo: "205.1",
        text: "¿Qué DOS utilidades pertenecen al paquete heredado wireless-tools (interfaz WEXT)? (Elige DOS)",
        options: [
            "iwconfig",
            "iwlist",
            "iw",
            "nmcli",
            "wpa_cli"
        ],
        correct: [0, 1],
        justification: "`iwconfig` e `iwlist` forman parte de wireless-tools. `iw` es su sustituto basado en nl80211, `nmcli` pertenece a NetworkManager y `wpa_cli` a wpa_supplicant."
    },

    // --- 205.2 Configuración avanzada de red ---
    {
        objetivo: "205.2",
        text: "Observa la salida:\n```bash\n# ss -tlnp\nState  Recv-Q Send-Q Local Address:Port Peer Address:Port Process\nLISTEN 0      128    127.0.0.1:5432     0.0.0.0:*         users:((\"postgres\",pid=812,fd=6))\nLISTEN 0      128    0.0.0.0:22         0.0.0.0:*         users:((\"sshd\",pid=640,fd=3))\nLISTEN 0      511    *:80               *:*               users:((\"nginx\",pid=901,fd=6))\n```\nUn cliente de otra máquina no consigue conectar a PostgreSQL y no hay cortafuegos. ¿Cuál es la causa más probable?",
        options: [
            "PostgreSQL no está en ejecución",
            "PostgreSQL solo escucha en la interfaz de loopback",
            "El puerto 5432 está ocupado por nginx",
            "La cola Send-Q está llena"
        ],
        correct: 1,
        justification: "La dirección local 127.0.0.1:5432 indica que solo acepta conexiones locales. sshd (0.0.0.0) y nginx (*) escuchan en todas las direcciones."
    },
    {
        objetivo: "205.2",
        text: "¿Qué comando muestra las conexiones TCP establecidas cuyo puerto remoto es el 443?",
        options: [
            "ss -tn state established '( dport = :443 )'",
            "ss -tn established port 443",
            "ss -tln '( dport = :443 )'",
            "ss -tn state listening '( sport = :443 )'"
        ],
        correct: 0,
        justification: "`ss` admite filtros de estado (`state established`) y expresiones sobre puertos (`dport` destino/remoto, `sport` origen/local). `-l` mostraría solo sockets en escucha."
    },
    {
        objetivo: "205.2",
        tipo: "texto",
        text: "Escribe el nombre del módulo del kernel que proporciona el etiquetado de VLAN IEEE 802.1Q y que debe estar cargado para crear interfaces como `eth0.20`.",
        answers: ["8021q"],
        justification: "El módulo `8021q` implementa VLAN 802.1Q; `ip link add ... type vlan` lo carga automáticamente en la mayoría de sistemas, o puede cargarse con `modprobe 8021q`."
    },
    {
        objetivo: "205.2",
        text: "¿Qué opción de `netstat` muestra la tabla de interfaces con contadores de paquetes recibidos, transmitidos y errores?",
        options: [
            "-r",
            "-i",
            "-s",
            "-g"
        ],
        correct: 1,
        justification: "`netstat -i` muestra estadísticas por interfaz (equivale a `ip -s link`). `-r` muestra rutas, `-s` estadísticas por protocolo y `-g` grupos multicast."
    },
    {
        objetivo: "205.2",
        text: "Un usuario sin privilegios ejecuta `netstat -tulpn` y en la columna `PID/Program name` aparece `-` para la mayoría de los sockets. ¿Por qué?",
        options: [
            "Porque esos sockets son UDP y no tienen proceso asociado",
            "Porque solo root puede ver la información de procesos de otros usuarios",
            "Porque la opción `-n` oculta los nombres de proceso",
            "Porque netstat está obsoleto y ya no rellena esa columna"
        ],
        correct: 1,
        justification: "Para ver el proceso propietario de sockets de otros usuarios hace falta root (lo mismo ocurre con `ss -p`). `-n` solo evita resolver direcciones y puertos."
    },
    {
        objetivo: "205.2",
        text: "¿Qué comando lista solo los ficheros de red (sockets) abiertos por el proceso con PID 1234?",
        options: [
            "lsof -p 1234 -i",
            "lsof -a -p 1234 -i",
            "lsof -i 1234",
            "lsof -n -p 1234"
        ],
        correct: 1,
        justification: "`lsof` combina los criterios con OR por defecto; `-a` los convierte en AND. Sin `-a`, `-p 1234 -i` mostraría todos los ficheros del PID más todos los sockets del sistema."
    },
    {
        objetivo: "205.2",
        text: "¿Qué comando de netcat comprueba qué puertos entre el 20 y el 25 están abiertos en 192.168.1.10, sin enviar datos y con salida detallada?",
        options: [
            "nc -zv 192.168.1.10 20-25",
            "nc -lv 192.168.1.10 20-25",
            "nc -uv 192.168.1.10 20:25",
            "nc -p 20-25 192.168.1.10"
        ],
        correct: 0,
        justification: "`-z` (zero-I/O) solo intenta conectar y `-v` informa del resultado de cada puerto. `-l` es para escuchar y `-p` fija el puerto de origen."
    },
    {
        objetivo: "205.2",
        text: "Quieres transferir `datos.tar` del equipo A al equipo B (192.168.1.20) con netcat (OpenBSD), por el puerto 9000. ¿Qué pareja de comandos es correcta?",
        options: [
            "En B: `nc -l 9000 > datos.tar`; en A: `nc 192.168.1.20 9000 < datos.tar`",
            "En A: `nc -l 9000 < datos.tar`; en B: `nc -z 192.168.1.20 9000 > datos.tar`",
            "En B: `nc 9000 > datos.tar`; en A: `nc -l 192.168.1.20 9000 < datos.tar`",
            "En B: `nc -u 9000 > datos.tar`; en A: `nc -z 192.168.1.20 9000 < datos.tar`"
        ],
        correct: 0,
        justification: "El receptor escucha con `-l` y redirige la salida a un fichero; el emisor se conecta a la IP y puerto del receptor y le pasa el fichero por la entrada estándar."
    },
    {
        objetivo: "205.2",
        text: "Tienes una captura guardada en `captura.pcap`. ¿Qué comando muestra solo los paquetes HTTP (puerto 80) que contiene, sin resolver nombres?",
        options: [
            "tcpdump -n -w captura.pcap port 80",
            "tcpdump -n -r captura.pcap port 80",
            "tcpdump -n -i captura.pcap port 80",
            "tcpdump -n -F captura.pcap port 80"
        ],
        correct: 1,
        justification: "`-r` lee paquetes de un fichero pcap y se le puede aplicar un filtro BPF. `-F` lee la expresión de filtro desde un fichero, no la captura."
    },
    {
        objetivo: "205.2",
        text: "¿Qué comando captura únicamente el tráfico SSH entre el equipo local y 10.0.0.5?",
        options: [
            "tcpdump -n host 10.0.0.5 and tcp port 22",
            "tcpdump -n host 10.0.0.5 or tcp port 22",
            "tcpdump -n src 10.0.0.5 port 22 udp",
            "tcpdump -n net 10.0.0.5 not port 22"
        ],
        correct: 0,
        justification: "Las primitivas BPF se combinan con `and`, `or` y `not`. Con `or` se capturaría todo el tráfico de 10.0.0.5 y todo el SSH con cualquier equipo."
    },
    {
        objetivo: "205.2",
        text: "Observa esta salida de `tcpdump`:\n```bash\n10:15:02.123456 IP 192.168.1.30.51544 > 192.168.1.10.443: Flags [S], seq 1234567, win 64240, length 0\n10:15:02.123789 IP 192.168.1.10.443 > 192.168.1.30.51544: Flags [R.], seq 0, ack 1234568, win 0, length 0\n```\n¿Qué se deduce?",
        options: [
            "La conexión TLS se ha establecido correctamente",
            "Un cortafuegos intermedio descarta los paquetes en silencio",
            "192.168.1.10 está accesible pero no hay ningún servicio escuchando en el puerto 443",
            "192.168.1.30 ha cerrado la conexión de forma ordenada con FIN"
        ],
        correct: 2,
        justification: "A un SYN (`[S]`) responde un RST+ACK (`[R.]`): el host existe pero el puerto está cerrado. Un descarte silencioso no produciría respuesta alguna."
    },
    {
        objetivo: "205.2",
        text: "¿Qué opción de `tcpdump` muestra el contenido de cada paquete en hexadecimal y ASCII?",
        options: [
            "-A",
            "-X",
            "-e",
            "-v"
        ],
        correct: 1,
        justification: "`-X` vuelca la carga en hexadecimal y ASCII; `-A` solo en ASCII; `-e` muestra la cabecera de enlace (MAC) y `-v` aumenta el detalle de las cabeceras."
    },
    {
        objetivo: "205.2",
        text: "¿Qué opción de `nmap` realiza un escaneo de puertos UDP?",
        options: [
            "-sT",
            "-sU",
            "-sA",
            "-sF"
        ],
        correct: 1,
        justification: "`-sU` escanea UDP (suele ser lento). `-sT` es TCP connect, `-sA` ACK (para mapear reglas de cortafuegos) y `-sF` FIN."
    },
    {
        objetivo: "205.2",
        text: "Quieres saber qué equipos están encendidos en 192.168.1.0/24 sin escanear sus puertos. ¿Qué comando usas?",
        options: [
            "nmap -sn 192.168.1.0/24",
            "nmap -Pn 192.168.1.0/24",
            "nmap -sV 192.168.1.0/24",
            "nmap -p- 192.168.1.0/24"
        ],
        correct: 0,
        justification: "`-sn` (antes `-sP`) hace solo el descubrimiento de hosts. `-Pn` hace lo contrario: omite el descubrimiento y escanea puertos asumiendo que todos los hosts están activos."
    },
    {
        objetivo: "205.2",
        text: "¿Qué opción de `nmap` consulta los puertos abiertos para averiguar el nombre y la versión del software que escucha en ellos?",
        options: [
            "-O",
            "-sV",
            "-sS",
            "-6"
        ],
        correct: 1,
        justification: "`-sV` realiza detección de versiones de servicios. `-O` intenta detectar el sistema operativo, no la versión de cada servicio."
    },
    {
        objetivo: "205.2",
        text: "En un informe de `nmap` aparece `443/tcp filtered https`. ¿Qué significa?",
        options: [
            "Hay un servicio escuchando y aceptó la conexión",
            "No hay servicio y el host respondió con RST",
            "nmap no puede determinar el estado porque un filtro (cortafuegos) impide que lleguen las sondas o sus respuestas",
            "El puerto está abierto pero solo acepta conexiones cifradas"
        ],
        correct: 2,
        justification: "`filtered` indica ausencia de respuesta o un ICMP de inalcanzable administrativo, típico de un cortafuegos. `open` y `closed` corresponden a SYN/ACK y RST respectivamente."
    },
    {
        objetivo: "205.2",
        text: "Ya has creado `bond0` con `ip link add bond0 type bond mode active-backup`. ¿Qué comando añade `eth0` como esclava del bonding?",
        options: [
            "ip link set eth0 master bond0",
            "ip addr add eth0 dev bond0",
            "ip link add eth0 type slave dev bond0",
            "ip link set bond0 slave eth0"
        ],
        correct: 0,
        justification: "Las interfaces se esclavizan con `ip link set ESCLAVA master BOND` (la esclava debe estar desactivada). Se libera con `ip link set eth0 nomaster`."
    },
    {
        objetivo: "205.2",
        text: "¿Qué DOS afirmaciones sobre el modo de bonding `active-backup` (modo 1) son ciertas? (Elige DOS)",
        options: [
            "Solo una interfaz esclava transmite en cada momento",
            "No requiere configuración especial en el switch",
            "Necesita que el switch tenga LACP configurado",
            "Reparte los paquetes en rotación entre todas las esclavas",
            "Exige que las esclavas pertenezcan a VLAN distintas"
        ],
        correct: [0, 1],
        justification: "`active-backup` usa un único enlace activo y conmuta si falla, sin intervención del switch. LACP corresponde al modo 4 (802.3ad) y la rotación al modo 0 (balance-rr)."
    },

    // --- 205.3 Resolución de problemas de red ---
    {
        objetivo: "205.3",
        text: "Dados estos ficheros, y suponiendo que el servicio usa libwrap:\n```bash\n# /etc/hosts.allow\nsshd: 192.168.1.\n# /etc/hosts.deny\nALL: ALL\n```\n¿Qué ocurre cuando 10.0.0.5 intenta conectar a sshd?",
        options: [
            "Se permite, porque no aparece en hosts.allow",
            "Se deniega, porque no coincide con hosts.allow y sí con ALL: ALL en hosts.deny",
            "Se permite, porque hosts.deny solo se aplica a servicios distintos de sshd",
            "Se deniega solo si 10.0.0.5 aparece también en /etc/hosts"
        ],
        correct: 1,
        justification: "Sin coincidencia en hosts.allow se consulta hosts.deny, donde `ALL: ALL` deniega todo. El patrón `192.168.1.` (con punto final) cubre toda esa red. Las versiones recientes de OpenSSH ya no enlazan con libwrap."
    },
    {
        objetivo: "205.3",
        text: "Observa este fichero de un sistema Red Hat:\n```bash\n# /etc/sysconfig/network-scripts/ifcfg-eth0\nDEVICE=eth0\nBOOTPROTO=none\nIPADDR=192.168.50.10\nPREFIX=24\nGATEWAY=192.168.50.1\nONBOOT=no\n```\nLa configuración es correcta pero la interfaz no tiene IP tras reiniciar. ¿Qué debes cambiar?",
        options: [
            "BOOTPROTO=static",
            "ONBOOT=yes",
            "NM_CONTROLLED=yes",
            "PREFIX=255.255.255.0"
        ],
        correct: 1,
        justification: "`ONBOOT=yes` hace que la interfaz se active al arrancar. `BOOTPROTO=none` y `static` son equivalentes para direccionamiento estático."
    },
    {
        objetivo: "205.3",
        text: "En este fragmento de `/etc/network/interfaces` (Debian):\n```bash\nauto eth0\niface eth0 inet dhcp\n```\n¿Qué efecto tiene la línea `auto eth0`?",
        options: [
            "Activa la autonegociación de velocidad y dúplex",
            "Hace que la interfaz se active con `ifup -a`, es decir, durante el arranque",
            "Asigna automáticamente una dirección IPv6 SLAAC",
            "Permite que NetworkManager gestione la interfaz"
        ],
        correct: 1,
        justification: "Las interfaces marcadas con `auto` se levantan con `ifup -a`, que ejecutan los scripts de arranque. El método de direccionamiento lo define `iface ... inet dhcp`."
    },
    {
        objetivo: "205.3",
        tipo: "texto",
        text: "Escribe el comando (solo el nombre) que activa una interfaz según su definición en `/etc/network/interfaces` o en los ficheros `ifcfg-*`.",
        answers: ["ifup"],
        justification: "`ifup INTERFAZ` lee la configuración persistente y activa la interfaz; `ifdown` la desactiva."
    },
    {
        objetivo: "205.3",
        text: "¿Qué comando muestra todos los dispositivos de red e indica si NetworkManager los gestiona (por ejemplo `connected` o `unmanaged`)?",
        options: [
            "nmcli device status",
            "nmcli general permissions",
            "nmcli connection reload",
            "nmcli radio all"
        ],
        correct: 0,
        justification: "`nmcli device status` (o `nmcli dev`) lista dispositivos, tipo, estado y conexión. `nmcli connection reload` relee los ficheros de configuración."
    },
    {
        objetivo: "205.3",
        text: "Editas `/etc/resolv.conf` para cambiar el servidor DNS, pero al cabo de un rato tus cambios desaparecen. ¿Cuál es la causa más probable?",
        options: [
            "El fichero requiere ejecutar `newaliases` tras cada cambio",
            "NetworkManager (o el cliente DHCP) regenera el fichero con los DNS de la conexión",
            "El kernel restaura el fichero desde /proc/net",
            "nsswitch.conf sobrescribe resolv.conf cada minuto"
        ],
        correct: 1,
        justification: "NetworkManager, dhclient o systemd-resolved generan `/etc/resolv.conf`. Los DNS deben configurarse en la conexión (por ejemplo `nmcli con mod ... ipv4.dns`)."
    },
    {
        objetivo: "205.3",
        text: "Con `search ejemplo.local` en `/etc/resolv.conf`, ¿qué ocurre al ejecutar `ping intranet`?",
        options: [
            "Se consulta únicamente el nombre `intranet` en los servidores raíz",
            "El resolvedor prueba también `intranet.ejemplo.local`",
            "Se usa ejemplo.local como servidor DNS",
            "Se busca `intranet` solo en /etc/hosts"
        ],
        correct: 1,
        justification: "`search` define los dominios que se añaden a los nombres cortos. Los servidores se definen con `nameserver`."
    },
    {
        objetivo: "205.3",
        text: "El DNS devuelve la IP nueva de `srv1`, pero `ping srv1` sigue usando la antigua. `/etc/nsswitch.conf` contiene `hosts: files dns`. ¿Dónde está el problema más probable?",
        options: [
            "En /etc/resolv.conf, que tiene un `nameserver` incorrecto",
            "En /etc/hosts, que contiene una entrada antigua de srv1 y se consulta antes que el DNS",
            "En /etc/hostname, que define la IP de srv1",
            "En /etc/networks, que tiene prioridad sobre el DNS"
        ],
        correct: 1,
        justification: "Con `hosts: files dns` se consulta primero `/etc/hosts`; si hay una entrada, no se pregunta al DNS. `getent hosts srv1` muestra lo que resuelve realmente el sistema."
    },
    {
        objetivo: "205.3",
        text: "¿Qué comando indica qué ruta, interfaz y dirección de origen usará el kernel para llegar a 8.8.8.8?",
        options: [
            "ip route get 8.8.8.8",
            "ip route show 8.8.8.8",
            "ip neigh get 8.8.8.8",
            "ss -r 8.8.8.8"
        ],
        correct: 0,
        justification: "`ip route get DESTINO` consulta la tabla como lo haría el kernel para ese paquete. `ip route show 8.8.8.8` solo mostraría una ruta exactamente igual a ese prefijo."
    },
    {
        objetivo: "205.3",
        text: "Observa la tabla de rutas:\n```bash\n$ ip route\ndefault via 192.168.1.1 dev eth0 proto dhcp metric 100\ndefault via 10.0.0.1 dev eth1 proto static metric 50\n192.168.1.0/24 dev eth0 proto kernel scope link src 192.168.1.20\n10.0.0.0/24 dev eth1 proto kernel scope link src 10.0.0.20\n```\n¿Por dónde saldrá el tráfico hacia Internet?",
        options: [
            "Por 192.168.1.1, porque la obtuvo por DHCP",
            "Por 10.0.0.1, porque su ruta por defecto tiene menor métrica",
            "Se reparte a partes iguales entre ambas pasarelas",
            "Por 192.168.1.1, porque aparece primero en la tabla"
        ],
        correct: 1,
        justification: "Entre rutas con el mismo prefijo gana la de métrica más baja (50 < 100). El orden de aparición y el origen (dhcp/static) no deciden."
    },
    {
        objetivo: "205.3",
        text: "En la salida de `traceroute`, uno de los saltos intermedios muestra `* * *` pero los siguientes responden y se llega al destino. ¿Qué indica?",
        options: [
            "Que el destino es inalcanzable",
            "Que ese router no envía respuestas ICMP Time Exceeded (o las limita), aunque reenvía el tráfico",
            "Que hay un bucle de enrutamiento",
            "Que la MTU del enlace es demasiado pequeña"
        ],
        correct: 1,
        justification: "Los asteriscos indican sondas sin respuesta en el tiempo de espera. Si los saltos posteriores responden, el router reenvía el tráfico pero filtra o limita sus mensajes ICMP."
    },
    {
        objetivo: "205.3",
        text: "Desde 192.168.1.20 ejecutas `ping 192.168.1.99` y obtienes:\n```bash\nFrom 192.168.1.20 icmp_seq=1 Destination Host Unreachable\nFrom 192.168.1.20 icmp_seq=2 Destination Host Unreachable\n```\n¿Qué significa?",
        options: [
            "Un router remoto informa de que la red de destino no existe",
            "El equipo local no obtiene respuesta ARP de 192.168.1.99 en la red local",
            "192.168.1.99 tiene un cortafuegos que bloquea ICMP",
            "El DNS no puede resolver la dirección"
        ],
        correct: 1,
        justification: "El mensaje lo genera el propio equipo (From 192.168.1.20): el destino está en la red local y no responde al ARP (apagado, cable o VLAN errónea). Un cortafuegos que descarta ICMP normalmente solo provocaría tiempos de espera."
    },
    {
        objetivo: "205.3",
        text: "¿Qué comando muestra si hay enlace físico detectado en `eth0`, junto con la velocidad y el modo dúplex negociados?",
        options: [
            "ethtool eth0",
            "ip route show dev eth0",
            "hostname -I",
            "ss -i"
        ],
        correct: 0,
        justification: "`ethtool eth0` muestra Speed, Duplex y `Link detected`. `ip link` también indica LOWER_UP/NO-CARRIER, pero no la velocidad."
    },
    {
        objetivo: "205.3",
        text: "¿Qué comando muestra las tarjetas de red PCI junto con el driver del kernel que las está usando?",
        options: [
            "lspci -k",
            "lsusb -t",
            "lsmod -k",
            "dmidecode -t network"
        ],
        correct: 0,
        justification: "`lspci -k` añade las líneas `Kernel driver in use` y `Kernel modules`. `lsmod` lista módulos cargados pero no los asocia a dispositivos."
    },
    {
        objetivo: "205.3",
        text: "¿Qué comando muestra únicamente los mensajes de la unidad NetworkManager desde el arranque actual?",
        options: [
            "journalctl -b -u NetworkManager",
            "journalctl -k NetworkManager",
            "dmesg -u NetworkManager",
            "tail /var/log/NetworkManager.boot"
        ],
        correct: 0,
        justification: "`-b` limita al arranque actual y `-u` filtra por unidad systemd. En sistemas sin journal persistente, los mensajes clásicos están en /var/log/syslog (Debian) o /var/log/messages (Red Hat)."
    },
    {
        objetivo: "205.3",
        text: "¿Qué DOS acciones cambian el nombre del equipo de forma persistente en un sistema con systemd? (Elige DOS)",
        options: [
            "hostnamectl set-hostname srv01",
            "Escribir `srv01` en /etc/hostname",
            "hostname srv01",
            "sysctl -w kernel.hostname=srv01",
            "ip link set dev eth0 name srv01"
        ],
        correct: [0, 1],
        justification: "`hostnamectl set-hostname` actualiza el nombre en caliente y en `/etc/hostname`. `hostname` y `sysctl kernel.hostname` solo lo cambian hasta el siguiente reinicio."
    },
    {
        objetivo: "205.3",
        tipo: "texto",
        text: "Escribe la ruta del directorio donde los sistemas Red Hat/CentOS clásicos guardan los ficheros `ifcfg-*` de configuración de interfaces.",
        answers: ["/etc/sysconfig/network-scripts", "/etc/sysconfig/network-scripts/"],
        justification: "Los scripts de red clásicos de Red Hat leen `/etc/sysconfig/network-scripts/ifcfg-<interfaz>`. En RHEL 9 NetworkManager usa por defecto ficheros keyfile en `/etc/NetworkManager/system-connections/`."
    },
    {
        objetivo: "205.3",
        text: "`ping -6 fe80::1` falla porque no se sabe por qué interfaz enviar. ¿Cómo se hace ping correctamente a esa dirección de enlace local a través de `eth0`?",
        options: [
            "ping -6 fe80::1%eth0",
            "ping -6 fe80::1/64",
            "ping -6 [fe80::1]:eth0",
            "ping -6 -r fe80::1"
        ],
        correct: 0,
        justification: "Las direcciones link-local (fe80::/10) existen en todas las interfaces, por lo que hay que indicar la zona con `%interfaz` (o con `-I eth0`)."
    }
]);
