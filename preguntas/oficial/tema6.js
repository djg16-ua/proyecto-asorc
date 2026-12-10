registrarPreguntas("oficial", 6, [
    // --- 205.1 Configuración básica de red ---
    {
        objetivo: "205.1",
        text: "Debes asignar la dirección 192.168.10.5 con máscara 255.255.255.0 a la interfaz `eth0` usando la suite iproute2. ¿Qué comando es el correcto?",
        options: [
            "ip addr add 192.168.10.5/24 dev eth0",
            "ip link add 192.168.10.5/24 dev eth0",
            "ip addr set eth0 192.168.10.5 netmask 255.255.255.0",
            "ip route add 192.168.10.5/24 dev eth0"
        ],
        correct: 0,
        justification: "Las direcciones se gestionan con el objeto `addr` de `ip`: `ip addr add DIRECCIÓN/PREFIJO dev INTERFAZ`. `ip link` gestiona el enlace (estado, MTU, MAC) y `ip route` las rutas."
    },
    {
        objetivo: "205.1",
        text: "¿Qué comando añade una puerta de enlace predeterminada 10.0.0.1 con la herramienta `ip`?",
        options: [
            "ip route add default gw 10.0.0.1",
            "ip route add default via 10.0.0.1",
            "ip addr add default via 10.0.0.1",
            "ip route set gateway 10.0.0.1"
        ],
        correct: 1,
        justification: "La sintaxis de iproute2 es `ip route add default via PASARELA`. La palabra `gw` pertenece al comando heredado `route`."
    },
    {
        objetivo: "205.1",
        text: "En un sistema antiguo que solo tiene net-tools (herramientas heredadas), ¿qué comando establece la ruta por defecto a través de 10.0.0.1?",
        options: [
            "route add default via 10.0.0.1",
            "route add -net default 10.0.0.1",
            "route add default gw 10.0.0.1",
            "ifconfig eth0 gateway 10.0.0.1"
        ],
        correct: 2,
        justification: "Con el comando heredado `route` la pasarela se indica con `gw`: `route add default gw 10.0.0.1`. Hoy se prefiere `ip route add default via 10.0.0.1`."
    },
    {
        objetivo: "205.1",
        text: "Con las herramientas inalámbricas heredadas (wireless-tools), ¿qué comando muestra las redes Wi-Fi (puntos de acceso) visibles desde `wlan0`?",
        options: [
            "iwconfig wlan0 scan",
            "iwlist wlan0 scan",
            "iwlist wlan0 essid",
            "ifconfig wlan0 scan"
        ],
        correct: 1,
        justification: "`iwlist wlan0 scan` (o `scanning`) lista los puntos de acceso cercanos con ESSID, canal, cifrado y calidad de señal. `iwconfig` configura parámetros pero no escanea."
    },
    {
        objetivo: "205.1",
        tipo: "texto",
        text: "Escribe el comando (solo el nombre) basado en nl80211 que sustituye a `iwconfig` e `iwlist` para configurar y consultar dispositivos inalámbricos (por ejemplo `... dev wlan0 scan`).",
        answers: ["iw"],
        justification: "`iw` es la utilidad moderna para dispositivos inalámbricos basada en la interfaz nl80211 del kernel; wireless-tools (`iwconfig`, `iwlist`) usan la antigua interfaz WEXT y se consideran obsoletas."
    },
    {
        objetivo: "205.1",
        text: "¿Qué comando asocia la interfaz `wlan0` a la red abierta (sin cifrado) cuyo ESSID es `OficinaWiFi` usando wireless-tools?",
        options: [
            "iwconfig wlan0 essid OficinaWiFi",
            "iwlist wlan0 essid OficinaWiFi",
            "ifconfig wlan0 essid OficinaWiFi",
            "iwconfig wlan0 ssid=OficinaWiFi"
        ],
        correct: 0,
        justification: "`iwconfig INTERFAZ essid NOMBRE` fija el ESSID de la red a la que asociarse. Para redes WPA/WPA2 sería necesario además `wpa_supplicant`."
    },
    {
        objetivo: "205.1",
        text: "¿Qué DOS comandos muestran la caché ARP / tabla de vecinos del sistema? (Elige DOS)",
        options: [
            "arp -n",
            "ip neigh show",
            "ip route show",
            "route -n",
            "netstat -i"
        ],
        correct: [0, 1],
        justification: "`arp -n` (heredado) e `ip neigh show` (iproute2) muestran la correspondencia IP-MAC. `ip route show` y `route -n` muestran rutas y `netstat -i` estadísticas de interfaces."
    },

    // --- 205.2 Configuración avanzada de red ---
    {
        objetivo: "205.2",
        text: "¿Qué comando lista únicamente los sockets TCP en escucha, sin resolver nombres y mostrando el proceso propietario?",
        options: [
            "ss -tanp",
            "ss -tlnp",
            "ss -ulnp",
            "ss -tlrp"
        ],
        correct: 1,
        justification: "`-t` TCP, `-l` solo en escucha, `-n` numérico y `-p` proceso. `-a` muestra todos los estados, `-u` es UDP y `-r` intenta resolver nombres."
    },
    {
        objetivo: "205.2",
        text: "Quieres capturar el tráfico DNS de `eth0` y guardarlo en un fichero para analizarlo después con Wireshark. ¿Qué comando usarías?",
        options: [
            "tcpdump -i eth0 -r dns.pcap port 53",
            "tcpdump -i eth0 -w dns.pcap port 53",
            "tcpdump -i eth0 -o dns.pcap port 53",
            "tcpdump -i eth0 -A dns.pcap udp 53"
        ],
        correct: 1,
        justification: "`-w FICHERO` escribe los paquetes en bruto (formato pcap). `-r` lee de un fichero ya capturado y `-A` imprime el contenido en ASCII."
    },
    {
        objetivo: "205.2",
        text: "¿Qué opción de `nmap` realiza un escaneo TCP SYN (\"semiabierto\"), que es el predeterminado cuando se ejecuta como root?",
        options: [
            "-sT",
            "-sU",
            "-sS",
            "-sn"
        ],
        correct: 2,
        justification: "`-sS` envía SYN y no completa el saludo de tres vías. `-sT` completa la conexión (connect), `-sU` escanea UDP y `-sn` solo descubre hosts sin escanear puertos."
    },
    {
        objetivo: "205.2",
        text: "Para comprobar si un cortafuegos deja pasar el puerto TCP 4444 hacia un servidor, quieres dejar un proceso escuchando en ese puerto con netcat (versión OpenBSD). ¿Qué comando ejecutas en el servidor?",
        options: [
            "nc -z 4444",
            "nc -l 4444",
            "nc -u 4444",
            "nc -v -w 4444"
        ],
        correct: 1,
        justification: "`nc -l PUERTO` deja netcat escuchando (la versión tradicional usa `nc -l -p PUERTO`). `-z` solo comprueba puertos sin enviar datos y `-u` cambia a UDP."
    },
    {
        objetivo: "205.2",
        text: "¿Qué comando muestra qué proceso tiene abierto el puerto 25?",
        options: [
            "lsof -i :25",
            "lsof -p 25",
            "lsof -u 25",
            "lsof +D 25"
        ],
        correct: 0,
        justification: "`lsof -i :PUERTO` lista los ficheros de red asociados a ese puerto. `-p` filtra por PID, `-u` por usuario y `+D` por directorio."
    },
    {
        objetivo: "205.2",
        text: "¿Qué comando crea la interfaz VLAN con identificador 100 sobre `eth0`?",
        options: [
            "ip link add link eth0 name eth0.100 type vlan id 100",
            "ip link add eth0.100 type bond id 100",
            "ip addr add vlan 100 dev eth0",
            "ip link set eth0 vlan 100"
        ],
        correct: 0,
        justification: "Las VLAN 802.1Q se crean como interfaz nueva con `ip link add link PADRE name NOMBRE type vlan id N` (requiere el módulo `8021q`). El antiguo `vconfig` está obsoleto."
    },
    {
        objetivo: "205.2",
        text: "En un bonding de Linux, ¿qué modo mantiene un solo esclavo activo y pasa al otro únicamente si el primero falla, sin requerir configuración en el switch?",
        options: [
            "mode=0 (balance-rr)",
            "mode=1 (active-backup)",
            "mode=4 (802.3ad)",
            "mode=6 (balance-alb)"
        ],
        correct: 1,
        justification: "`active-backup` (modo 1) ofrece tolerancia a fallos con un único enlace activo. 802.3ad (modo 4) necesita LACP en el switch y balance-rr reparte paquetes en rotación."
    },
    {
        objetivo: "205.2",
        text: "¿Qué DOS comandos muestran la tabla de enrutamiento del kernel? (Elige DOS)",
        options: [
            "ip route show",
            "netstat -rn",
            "ip neigh show",
            "ss -r",
            "arp -a"
        ],
        correct: [0, 1],
        justification: "`ip route show` y `netstat -rn` (igual que `route -n`) muestran la tabla de rutas. En `ss`, `-r` significa resolver nombres; `ip neigh` y `arp -a` muestran la caché ARP."
    },
    {
        objetivo: "205.2",
        tipo: "texto",
        text: "Escribe la ruta completa del fichero del sistema de ficheros /proc que muestra el estado (modo, esclavo activo, estado MII) de la interfaz de bonding `bond0`.",
        answers: ["/proc/net/bonding/bond0"],
        justification: "El driver de bonding publica su estado en `/proc/net/bonding/<interfaz>`, por ejemplo `cat /proc/net/bonding/bond0`."
    },

    // --- 205.3 Resolución de problemas de red ---
    {
        objetivo: "205.3",
        text: "Un `traceroute` normal no pasa de cierto salto porque un cortafuegos descarta los datagramas UDP de sondeo. ¿Qué opción hace que `traceroute` use paquetes ICMP Echo en su lugar?",
        options: [
            "-I",
            "-U",
            "-n",
            "-6"
        ],
        correct: 0,
        justification: "Por defecto `traceroute` en Linux envía UDP a puertos altos; `-I` usa ICMP Echo y `-T` usa TCP SYN. `-n` evita la resolución de nombres."
    },
    {
        objetivo: "205.3",
        text: "¿Qué herramienta combina en una pantalla que se actualiza continuamente la funcionalidad de `ping` y `traceroute`, mostrando pérdida y latencia por cada salto?",
        options: [
            "tracepath",
            "mtr",
            "arping",
            "nmap"
        ],
        correct: 1,
        justification: "`mtr` (My TraceRoute) envía sondas continuas y muestra estadísticas por salto. `tracepath` descubre la ruta y la MTU pero no ofrece estadísticas continuas."
    },
    {
        objetivo: "205.3",
        text: "Un servicio enlazado con libwrap (TCP Wrappers) rechaza una conexión. ¿Cómo se evalúan `/etc/hosts.allow` y `/etc/hosts.deny`?",
        options: [
            "Primero hosts.deny; si hay coincidencia se deniega, si no se consulta hosts.allow",
            "Primero hosts.allow; si hay coincidencia se permite, si no se consulta hosts.deny; si no coincide ninguno se permite",
            "Solo se consulta hosts.allow; todo lo que no aparece se deniega",
            "Se leen ambos y prevalece la última regla que coincida"
        ],
        correct: 1,
        justification: "TCP Wrappers consulta `hosts.allow` primero (la primera coincidencia permite), luego `hosts.deny` (la coincidencia deniega) y, si no hay ninguna, permite el acceso."
    },
    {
        objetivo: "205.3",
        text: "En un servidor Red Hat/CentOS con NetworkManager activo, quieres que NetworkManager no gestione la interfaz definida en `/etc/sysconfig/network-scripts/ifcfg-eth1`. ¿Qué línea añades a ese fichero?",
        options: [
            "ONBOOT=no",
            "NM_CONTROLLED=no",
            "BOOTPROTO=none",
            "USERCTL=no"
        ],
        correct: 1,
        justification: "`NM_CONTROLLED=no` indica a NetworkManager que deje esa interfaz en manos de los scripts clásicos. `ONBOOT` controla si se activa al arrancar y `BOOTPROTO` el método de direccionamiento."
    },
    {
        objetivo: "205.3",
        text: "En Debian, tras editar `/etc/network/interfaces` y definir la interfaz como estática, ¿qué palabra clave dentro de la estrofa `iface eth0 inet static` indica la puerta de enlace?",
        options: [
            "gw",
            "gateway",
            "router",
            "default"
        ],
        correct: 1,
        justification: "En `/etc/network/interfaces` se usan `address`, `netmask` y `gateway` dentro de `iface ... inet static`; la configuración se aplica con `ifdown`/`ifup`."
    },
    {
        objetivo: "205.3",
        text: "Sospechas que el driver de la tarjeta de red ha registrado errores de enlace durante el arranque. ¿Qué DOS comandos muestran los mensajes del kernel? (Elige DOS)",
        options: [
            "dmesg",
            "journalctl -k",
            "last -x",
            "cat /etc/hostname",
            "nmcli general hostname"
        ],
        correct: [0, 1],
        justification: "`dmesg` lee el búfer de anillo del kernel y `journalctl -k` muestra los mensajes del kernel guardados en el diario de systemd. Los demás no muestran mensajes del kernel."
    },
    {
        objetivo: "205.3",
        tipo: "texto",
        text: "Escribe el comando (solo el nombre) que, sin argumentos, muestra el nombre del equipo y que con la opción `-f` muestra su nombre de dominio completo (FQDN).",
        answers: ["hostname"],
        justification: "`hostname` muestra o fija (temporalmente) el nombre del host; `hostname -f` muestra el FQDN. Para hacerlo persistente en systemd se usa `hostnamectl set-hostname`."
    },
    {
        objetivo: "205.3",
        tipo: "texto",
        text: "Escribe el comando (solo el nombre) tradicional para enviar paquetes ICMPv6 Echo Request a un host IPv6 (en versiones recientes de iputils equivale a `ping -6`).",
        answers: ["ping6", "ping -6"],
        justification: "`ping6` envía ICMPv6 Echo Request. En iputils modernos `ping` detecta IPv6 automáticamente o se fuerza con `ping -6`."
    },
    {
        objetivo: "205.3",
        text: "Un equipo Linux con dos interfaces debe encaminar tráfico entre dos subredes, pero los paquetes no se reenvían. ¿Qué DOS comandos activan el reenvío IPv4 en caliente? (Elige DOS)",
        options: [
            "sysctl -w net.ipv4.ip_forward=1",
            "echo 1 > /proc/sys/net/ipv4/ip_forward",
            "ip link set eth0 forward on",
            "sysctl -w net.ipv4.conf.all.rp_filter=1",
            "echo 1 > /proc/sys/net/ipv4/icmp_echo_ignore_all"
        ],
        correct: [0, 1],
        justification: "Ambos ponen a 1 el parámetro `net.ipv4.ip_forward`. Para hacerlo persistente se añade a `/etc/sysctl.conf` o a un fichero en `/etc/sysctl.d/`."
    }
]);
