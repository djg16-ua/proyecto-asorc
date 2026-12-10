registrarResumen(6, {
    intro: "Configuración de red y diagnóstico: configurar interfaces cableadas e inalámbricas con IPv4 e IPv6, manipular rutas y vecinos, configuraciones avanzadas (varias interfaces, VLAN, bonding, reenvío) y resolver problemas con ping, traceroute, mtr, ss, netstat, lsof, nc, tcpdump y nmap. Pertenece al examen 201 con peso total 11 (205.1 = 3, 205.2 = 4, 205.3 = 4), unas 11 preguntas de 60: es uno de los temas que más pesa. El examen pide sobre todo equivalencias entre herramientas clásicas (ifconfig, route, arp, netstat) y la familia `ip`/`ss`, opciones concretas y la ubicación de los ficheros de configuración.",
    secciones: [
        {
            titulo: "Método de diagnóstico por capas",
            objetivo: "205.3",
            bloques: [
                "Ante una avería se prueba de abajo arriba: ¿hay enlace?, ¿la interfaz tiene IP y prefijo?, ¿hay ruta/gateway?, ¿resuelve nombres?, ¿el servidor escucha en el puerto?, ¿los paquetes circulan? Un fallo abajo tumba lo de arriba, pero un fallo de DNS puede convivir con una conectividad IP perfecta.",
                { tabla: { cabecera: ["Capa", "Qué comprobar", "Herramientas"], filas: [
                    ["Enlace / hardware", "Driver cargado, interfaz UP, cable/Wi-Fi asociado", "ip link, dmesg, lspci, lsmod, ethtool, iw"],
                    ["Red (IP)", "Dirección, prefijo, vecinos", "ip addr, ip neigh, ping"],
                    ["Encaminamiento", "Ruta por defecto, saltos", "ip route, ping al gateway, traceroute, mtr"],
                    ["Resolución de nombres", "nsswitch, resolv.conf, servidor DNS", "getent, dig, host"],
                    ["Transporte / aplicación", "Servicio escuchando, firewall, TCP Wrappers", "ss, netstat, lsof, nc, nmap, tcpdump"]
                ] } },
                { codigo: "ping -c 2 127.0.0.1        # 1. pila TCP/IP local\nping -c 2 192.168.20.5     # 2. IP propia\nping -c 2 192.168.20.1     # 3. gateway\nping -c 2 8.8.8.8          # 4. IP externa\nping -c 2 www.ejemplo.com  # 5. resolución de nombres" },
                { clave: "Un ping fallido no demuestra que el equipo esté caído: ICMP puede estar filtrado. Si la IP funciona pero el nombre no, el problema es DNS/resolución, no el gateway." }
            ]
        },
        {
            titulo: "Fundamentos: capas, direcciones y prefijos",
            objetivo: "205.1",
            bloques: [
                "Modelo TCP/IP simplificado: enlace (Ethernet/Wi-Fi, MAC, switches), red (IPv4/IPv6, routers), transporte (TCP orientado a conexión y fiable; UDP sin conexión y ligero) y aplicación (HTTP, DNS, SSH...).",
                { lista: [
                    "IPv4: 32 bits. `192.168.20.5/24` = máscara 255.255.255.0, red 192.168.20.0, broadcast 192.168.20.255, hosts .1 a .254.",
                    "IPv6: 128 bits en hexadecimal; `::` comprime ceros una sola vez. Link-local `fe80::/10` (necesita la interfaz: `fe80::1%eth0`), global unicast `2000::/3`, loopback `::1`.",
                    "Gateway (puerta de enlace): router al que se envía lo que no está en una red conectada.",
                    "Switch reenvía tramas por MAC dentro de una LAN; router encamina paquetes entre redes IP; AP da acceso inalámbrico; SSID es el nombre de la red Wi-Fi."
                ] },
                { clave: "/24 significa 24 bits de red, no 24 hosts. Para comunicar varias subredes hace falta un router (o un Linux con ip_forward activo) y rutas en ambos sentidos." }
            ]
        },
        {
            titulo: "Configurar interfaces: ip frente a ifconfig",
            objetivo: "205.1",
            bloques: [
                "`ip` (paquete iproute2) es la herramienta actual para enlaces, direcciones, rutas y vecinos. `ifconfig`, `route` y `arp` (paquete net-tools) son las clásicas, obsoletas pero todavía en el temario. Los cambios hechos con ambas son en caliente: se pierden al reiniciar.",
                { codigo: "ip link show                          # interfaces y estado (ip l)\nip -br addr                           # resumen breve de direcciones\nsudo ip link set dev eth0 up          # levantar la interfaz\nsudo ip addr add 192.168.20.5/24 dev eth0\nsudo ip addr del 192.168.20.5/24 dev eth0\nsudo ip -6 addr add 2001:db8::5/64 dev eth0\nsudo ip link set eth0 mtu 9000\nsudo ip link set eth0 address 02:11:22:33:44:55   # cambiar MAC\n\n# Equivalentes clásicos\nifconfig -a                           # todas, incluso las caídas\nsudo ifconfig eth0 192.168.20.5 netmask 255.255.255.0 up\nsudo ifconfig eth0 down\nsudo ifconfig eth0:0 192.168.20.6     # alias: segunda IP (estilo antiguo)\nsudo ifup eth0; sudo ifdown eth0      # usan los ficheros de la distribución" },
                { tabla: { cabecera: ["Tarea", "Clásico (net-tools)", "Actual (iproute2)"], filas: [
                    ["Ver interfaces/IP", "ifconfig -a", "ip addr / ip link"],
                    ["Asignar IP", "ifconfig eth0 IP netmask M", "ip addr add IP/prefijo dev eth0"],
                    ["Ver rutas", "route -n / netstat -r", "ip route"],
                    ["Ruta por defecto", "route add default gw IP", "ip route add default via IP"],
                    ["Tabla ARP", "arp -n", "ip neigh"],
                    ["Sockets", "netstat -tulpn", "ss -tulpn"],
                    ["Estadísticas interfaz", "netstat -i / ifconfig", "ip -s link"]
                ] } },
                { aviso: "Si quitas la IP o la ruta de la interfaz por la que estás conectado por SSH, pierdes la sesión. Para persistencia se usan los ficheros de la distribución o NetworkManager." }
            ]
        },
        {
            titulo: "Redes inalámbricas: iw, iwconfig e iwlist",
            objetivo: "205.1",
            bloques: [
                "Las wireless-tools clásicas son `iwconfig` (ver/configurar parámetros inalámbricos: ESSID, modo, canal, clave WEP) e `iwlist` (listar información, sobre todo escanear redes). `iw` es su sustituto moderno basado en nl80211. Ninguna de ellas asigna IP ni gestiona WPA/WPA2: la autenticación WPA la hace `wpa_supplicant` y la IP se configura con `ip`/DHCP.",
                { codigo: "iwconfig                                  # interfaces inalámbricas y su estado\niwlist wlan0 scan                         # redes (puntos de acceso) visibles\nsudo iwconfig wlan0 essid \"MiRed\" key s:clave   # SSID y clave WEP (heredado)\nsudo iwconfig wlan0 mode Managed channel 6\n\niw dev                                    # interfaces inalámbricas\niw dev wlan0 link                         # asociación actual, señal, bitrate\nsudo iw dev wlan0 scan | grep SSID        # escanear\nsudo iw dev wlan0 connect MiRed           # conectar a una red abierta\niw list                                   # capacidades del hardware (bandas)\n\n# WPA/WPA2: wpa_supplicant + DHCP\nwpa_passphrase MiRed 'secreto' | sudo tee /etc/wpa_supplicant.conf\nsudo wpa_supplicant -B -i wlan0 -c /etc/wpa_supplicant.conf\nsudo dhclient wlan0\n\nnmcli device wifi list\nnmcli device wifi connect MiRed password 'secreto'" },
                { clave: "Para buscar redes: `iwlist wlan0 scan` (o `iw dev wlan0 scan`). Para fijar el SSID: `iwconfig wlan0 essid NOMBRE`. iwconfig no configura IP ni el router por defecto." },
                { aviso: "WEP está roto y obsoleto; WPA2/WPA3 son los actuales. Las wireless-tools (iwconfig/iwlist) están desaconsejadas en favor de iw y NetworkManager." }
            ]
        },
        {
            titulo: "Persistencia: ficheros de distribución y NetworkManager",
            objetivo: "205.3",
            bloques: [
                "La configuración persistente depende de la distribución y de qué servicio gestione la red. Solo uno debería mandar sobre cada interfaz: si NetworkManager la gestiona, editar otro fichero puede no tener efecto o ser sobrescrito.",
                { codigo: "# Debian/Ubuntu clásico: /etc/network/interfaces (ifupdown)\nauto eth0\niface eth0 inet static\n    address 192.168.20.5/24\n    gateway 192.168.20.1\n    dns-nameservers 192.168.20.53\n# iface eth0 inet dhcp      <- alternativa por DHCP\n\n# Red Hat clásico: /etc/sysconfig/network-scripts/ifcfg-eth0\nDEVICE=eth0\nBOOTPROTO=static            # o dhcp\nONBOOT=yes\nIPADDR=192.168.20.5\nPREFIX=24\nGATEWAY=192.168.20.1\nDNS1=192.168.20.53\n# /etc/sysconfig/network: NETWORKING=yes, HOSTNAME, GATEWAY global" },
                { lista: [
                    "SysV init: el script `/etc/init.d/networking` (Debian) o `/etc/init.d/network` (Red Hat) levanta las interfaces al arrancar; `service network restart`.",
                    "systemd: unidades `networking.service`, `NetworkManager.service` o `systemd-networkd.service`; `network-online.target` para servicios que necesitan red. Ficheros de systemd-networkd en `/etc/systemd/network/*.network`.",
                    "NetworkManager: guarda perfiles en `/etc/NetworkManager/system-connections/` (y en RHEL antiguo usa ifcfg); se maneja con `nmcli`, `nmtui` o el applet gráfico. Gestiona DHCP, Wi-Fi, VPN y reescribe `/etc/resolv.conf`.",
                    "Netplan (Ubuntu moderno): YAML en `/etc/netplan/*.yaml`, `netplan apply`; genera config para networkd o NetworkManager.",
                    "Clientes DHCP: `dhclient`, `dhcpcd` (y el antiguo `pump`)."
                ] },
                { codigo: "nmcli general status\nnmcli device status\nnmcli connection show\nsudo nmcli con mod eth0 ipv4.method manual ipv4.addresses 192.168.20.5/24 \\\n     ipv4.gateway 192.168.20.1 ipv4.dns 192.168.20.53\nsudo nmcli con up eth0\nsystemctl status NetworkManager\n# en ifcfg: NM_CONTROLLED=no para que NM no toque la interfaz" },
                { clave: "Ubicaciones a memorizar: Debian `/etc/network/interfaces`; Red Hat `/etc/sysconfig/network-scripts/ifcfg-*`. NetworkManager puede sobrescribir `/etc/resolv.conf` y la configuración manual." },
                { aviso: "Desde RHEL 9 los ifcfg están obsoletos (NetworkManager usa keyfiles) y muchas distribuciones ya no instalan net-tools ni ifupdown. El examen v4.5 sigue preguntando por ambos." }
            ]
        },
        {
            titulo: "Nombre del equipo y resolución",
            objetivo: "205.3",
            bloques: [
                "Una aplicación pide un nombre → la librería C consulta `/etc/nsswitch.conf` (línea `hosts: files dns`) → primero `/etc/hosts`, después los servidores de `/etc/resolv.conf`.",
                { codigo: "hostname                      # nombre actual (hostname -f: FQDN, -I: IPs)\nsudo hostname nuevo           # cambio temporal\nhostnamectl                   # systemd: estado\nsudo hostnamectl set-hostname srv1.ejemplo.test   # persistente (/etc/hostname)\ngetent hosts srv1.ejemplo.test   # resuelve como las aplicaciones (NSS)\n\n# /etc/hosts\n127.0.0.1     localhost\n192.168.20.5  srv1.ejemplo.test srv1\n\n# /etc/resolv.conf\nnameserver 192.168.20.53\nsearch ejemplo.test\n\n# /etc/nsswitch.conf\nhosts: files dns" },
                { clave: "El nombre persistente va en `/etc/hostname` (Debian, systemd) o `/etc/HOSTNAME` (SUSE); en Red Hat antiguo en `/etc/sysconfig/network`. DHCP configura el cliente; DNS responde consultas: no son lo mismo." },
                { aviso: "Si `getent hosts` resuelve pero `dig` no, la respuesta viene de `/etc/hosts` u otra fuente NSS: `dig` y `host` consultan el DNS directamente y no leen `/etc/hosts`." }
            ]
        },
        {
            titulo: "Rutas, gateway y equipos multihomed",
            objetivo: "205.2",
            bloques: [
                "Cada ruta tiene destino/prefijo, siguiente salto (via), interfaz y métrica. Gana la ruta más específica; la `default` (0.0.0.0/0) se usa si no encaja ninguna otra. Un destino de la misma red no pasa por el gateway.",
                { codigo: "ip route                               # tabla de rutas\nip route get 203.0.113.15              # qué ruta y origen usaría\nsudo ip route add default via 192.168.20.1\nsudo ip route add 10.10.0.0/16 via 192.168.20.254 dev eth0\nsudo ip route del 10.10.0.0/16\nip -6 route\n\nroute -n                               # clásico, numérico\nnetstat -rn                            # igual que route -n\nsudo route add default gw 192.168.20.1\nsudo route add -net 10.10.0.0 netmask 255.255.0.0 gw 192.168.20.254\nsudo route del -net 10.10.0.0 netmask 255.255.0.0" },
                "Un equipo multihomed tiene varias interfaces en redes distintas. Para que actúe como router entre ellas hay que activar el reenvío de paquetes en el kernel (y tener rutas de vuelta en los demás equipos).",
                { codigo: "cat /proc/sys/net/ipv4/ip_forward        # 0 = desactivado\nsudo sysctl -w net.ipv4.ip_forward=1     # en caliente\nsudo sysctl -w net.ipv6.conf.all.forwarding=1\necho 'net.ipv4.ip_forward = 1' | sudo tee /etc/sysctl.d/90-router.conf\nsudo sysctl --system" },
                { clave: "En la salida de `route -n` la columna Flags `UG` indica ruta por un gateway; la ruta por defecto es Destination 0.0.0.0. Sintaxis: `route add default gw IP` frente a `ip route add default via IP`." }
            ]
        },
        {
            titulo: "ARP y vecinos (NDP)",
            objetivo: "205.2",
            bloques: [
                "ARP traduce una IPv4 de la red local a su MAC; en IPv6 lo hace NDP (Neighbor Discovery). El sistema guarda los resultados en una caché. Para un destino remoto, la MAC de destino de la trama es la del gateway.",
                { codigo: "ip neigh show                       # caché de vecinos (IPv4 e IPv6)\nip -6 neigh\nsudo ip neigh flush dev eth0        # vaciar la caché de una interfaz\nsudo ip neigh add 192.168.20.9 lladdr 02:aa:bb:cc:dd:ee dev eth0\n\narp -n                              # tabla ARP clásica sin resolver nombres\nsudo arp -d 192.168.20.9            # borrar una entrada\nsudo arp -s 192.168.20.9 02:aa:bb:cc:dd:ee   # entrada estática" },
                { aviso: "ARP no resuelve nombres de dominio (eso es DNS). Una entrada `INCOMPLETE`/`FAILED` indica que el vecino no contesta en la capa de enlace: cable, VLAN, IP mal puesta o equipo apagado." }
            ]
        },
        {
            titulo: "VLAN y bonding",
            objetivo: "205.2",
            bloques: [
                "Una VLAN (802.1Q) separa redes lógicas sobre el mismo cable añadiendo una etiqueta (tag) a la trama; en Linux se crea una subinterfaz por VLAN (módulo `8021q`). Bonding (o teaming) agrega varias NIC en una interfaz lógica para redundancia o más ancho de banda (módulo `bonding`).",
                { codigo: "# VLAN 100 sobre eth0\nsudo modprobe 8021q\nsudo ip link add link eth0 name eth0.100 type vlan id 100\nsudo ip addr add 10.100.0.5/24 dev eth0.100\nsudo ip link set eth0.100 up\n# heredado: vconfig add eth0 100\n\n# Bond activo-pasivo con dos NIC\nsudo ip link add bond0 type bond mode active-backup miimon 100\nsudo ip link set eth1 down; sudo ip link set eth1 master bond0\nsudo ip link set eth2 down; sudo ip link set eth2 master bond0\nsudo ip link set bond0 up\ncat /proc/net/bonding/bond0         # estado del bond y esclavos\n# heredado: ifenslave bond0 eth1 eth2\n\n# Puente (bridge) para máquinas virtuales\nsudo ip link add br0 type bridge && sudo ip link set eth3 master br0" },
                { tabla: { cabecera: ["Modo bonding", "Nombre", "Uso"], filas: [
                    ["0", "balance-rr", "Reparto round-robin; reparto de carga y tolerancia"],
                    ["1", "active-backup", "Una activa, otra en reserva; no requiere switch especial"],
                    ["2", "balance-xor", "Reparto por hash de direcciones"],
                    ["3", "broadcast", "Transmite por todas"],
                    ["4", "802.3ad", "LACP; requiere soporte en el switch"],
                    ["5 / 6", "balance-tlb / balance-alb", "Balanceo adaptativo sin configurar el switch"]
                ] } },
                { aviso: "Estos contenidos no aparecen en el capítulo del libro pero sí en el nombre del objetivo de este tema: basta con reconocer los tipos de enlace (`type vlan`, `type bond`, `type bridge`) y el modo active-backup / 802.3ad." }
            ]
        },
        {
            titulo: "ping, traceroute y mtr",
            objetivo: "205.3",
            bloques: [
                "ping envía ICMP Echo Request y mide latencia y pérdida. traceroute descubre los saltos incrementando el TTL (hop limit en IPv6). mtr combina ambos de forma continua con estadísticas por salto.",
                { codigo: "ping -c 4 192.168.20.1          # -c número de paquetes\nping -i 0.5 -s 1400 host       # -i intervalo, -s tamaño\nping -M do -s 1472 host        # probar MTU sin fragmentar\nping6 -c 4 ::1                 # IPv6 (o ping -6)\nping6 -c 4 fe80::1%eth0        # link-local: hay que indicar la interfaz\n\ntraceroute 8.8.8.8             # por defecto UDP; -I usa ICMP, -T usa TCP\ntraceroute6 2001:db8::1        # o traceroute -6\ntracepath 8.8.8.8              # sin root, descubre la MTU del camino\nmtr -r -c 10 ejemplo.com       # informe tras 10 ciclos" },
                { lista: [
                    "`* * *` en un salto no significa caída: ese router puede no responder ICMP.",
                    "Pérdida en un salto intermedio que no se mantiene en los siguientes suele ser limitación de ICMP del router, no pérdida real.",
                    "Para link-local IPv6 se indica la interfaz con `%eth0` o con `ping6 -I eth0`."
                ] },
                { clave: "ping/ping6 prueban alcance ICMP; traceroute/traceroute6 muestran el camino; mtr es traceroute continuo con estadísticas." }
            ]
        },
        {
            titulo: "Sockets y puertos: ss, netstat y lsof",
            objetivo: "205.2",
            bloques: [
                "Para saber qué escucha y qué conexiones hay en el propio equipo. `ss` es la herramienta actual (iproute2); `netstat` la clásica (net-tools); `lsof` relaciona sockets y ficheros con procesos.",
                { codigo: "ss -tuln            # TCP y UDP en escucha, numérico\nsudo ss -tulpn      # + proceso que tiene el socket\nss -tan state established\nss -s               # resumen de sockets\n\nnetstat -tulpn      # equivalente clásico\nnetstat -an         # todas las conexiones, numérico\nnetstat -rn         # tabla de rutas\nnetstat -i          # estadísticas por interfaz\nnetstat -s          # estadísticas por protocolo\n\nsudo lsof -i                 # todos los sockets de red\nsudo lsof -i :22             # quién usa el puerto 22\nsudo lsof -i TCP -n -P       # sin resolver nombres ni puertos\nsudo lsof -i @192.168.20.9   # conexiones con un host" },
                { tabla: { cabecera: ["Opción ss/netstat", "Significado"], filas: [
                    ["-t / -u", "TCP / UDP"],
                    ["-l", "Solo sockets en escucha (LISTEN)"],
                    ["-a", "Todos (escucha y conectados)"],
                    ["-n", "Numérico: no resolver nombres ni servicios"],
                    ["-p", "Mostrar PID/programa (requiere root para ver los de otros)"],
                    ["-r (netstat)", "Tabla de rutas"],
                    ["-i (netstat)", "Interfaces y contadores"],
                    ["-s", "Estadísticas por protocolo / resumen"]
                ] } },
                { clave: "Si un servicio escucha en `127.0.0.1:80` solo acepta conexiones locales; desde fuera fallará aunque el proceso esté funcionando. Debe escuchar en `0.0.0.0` o en la IP de la interfaz." }
            ]
        },
        {
            titulo: "Probar puertos y servicios: nc y nmap",
            objetivo: "205.2",
            bloques: [
                "nc (netcat) abre conexiones TCP/UDP o escucha en un puerto: sirve para comprobar si un puerto concreto responde y para simular cliente o servidor. nmap escanea puertos y servicios de equipos propios o autorizados.",
                { codigo: "nc -l 12345                 # servidor de prueba (algunas variantes: nc -l -p 12345)\nnc 192.168.20.5 12345       # cliente: lo escrito aparece en el otro lado\nnc -zv 192.168.20.5 22      # -z solo comprobar, -v detallado\nnc -zv -w 2 host 20-25      # rango de puertos con timeout\nnc -u host 53               # UDP\n\nnmap 192.168.20.5           # 1000 puertos TCP más comunes\nnmap -sT -p 22,80,443 host  # connect scan (sin root)\nsudo nmap -sS host          # SYN scan (por defecto con root)\nsudo nmap -sU -p 53,123 host  # UDP\nnmap -sV -p 22 host         # versión del servicio\nnmap -sn 192.168.20.0/24    # solo descubrir hosts (ping scan)\nsudo nmap -O host           # detección de sistema operativo" },
                { tabla: { cabecera: ["Estado nmap", "Significado"], filas: [
                    ["open", "Hay un servicio aceptando conexiones"],
                    ["closed", "El host responde pero nada escucha (RST)"],
                    ["filtered", "Sin respuesta o ICMP de rechazo: probablemente un firewall"]
                ] } },
                { clave: "ping prueba ICMP; nc prueba un puerto concreto y puede intercambiar datos; ss muestra sockets locales; nmap explora puertos remotos. `filtered` no significa que el host no exista." },
                { aviso: "Escanear o capturar tráfico de redes ajenas sin autorización puede ser ilegal. telnet también sirve para probar un puerto TCP, pero no cifra nada." }
            ]
        },
        {
            titulo: "Captura de tráfico con tcpdump",
            objetivo: "205.2",
            bloques: [
                "tcpdump captura paquetes en una interfaz y permite ver si una petición sale, llega y obtiene respuesta. Usa filtros BPF (host, net, port, tcp, udp, icmp, src, dst, and/or/not). Wireshark (o tshark) abre los .pcap que genera.",
                { codigo: "sudo tcpdump -D                         # interfaces disponibles\nsudo tcpdump -i eth0 -n                 # -n: sin resolver nombres\nsudo tcpdump -i eth0 -n port 53         # tráfico DNS\nsudo tcpdump -i eth0 -n host 192.0.2.10 and tcp port 80\nsudo tcpdump -i any -n icmp\nsudo tcpdump -i eth0 -n -c 20 'tcp[tcpflags] & tcp-syn != 0'\nsudo tcpdump -i eth0 -w captura.pcap    # guardar en fichero\ntcpdump -r captura.pcap -nn             # leer fichero\nsudo tcpdump -i eth0 -A port 80         # mostrar contenido en ASCII (-X hex+ASCII)" },
                { lista: [
                    "`-i` interfaz (`any` = todas), `-n` sin DNS (`-nn` tampoco nombres de puerto), `-c` número de paquetes.",
                    "`-w` escribe pcap, `-r` lee pcap, `-v/-vv` más detalle, `-s 0` captura el paquete completo.",
                    "Caso típico: si ves salir el SYN pero no vuelve SYN-ACK, el problema está en el camino o en un firewall remoto."
                ] },
                { clave: "Diferencia clave: `ss`/`netstat` muestran el estado de los sockets locales; `tcpdump` muestra los paquetes que pasan por la interfaz." }
            ]
        },
        {
            titulo: "Hardware, módulos y registros",
            objetivo: "205.3",
            bloques: [
                "Si la interfaz no aparece, el problema suele ser el driver: hay que comprobar que el kernel detecta la tarjeta y carga su módulo. Los mensajes van al buffer del kernel y a los registros del sistema.",
                { codigo: "lspci | grep -i -E 'ethernet|network'    # tarjetas PCI\nlspci -k                                 # driver en uso por dispositivo\nlsusb                                    # adaptadores USB (Wi-Fi)\nlsmod | grep -E 'e1000|iwlwifi'\nsudo modprobe e1000e                     # cargar el driver\nip link                                  # ¿aparece la interfaz?\nsudo ethtool eth0                        # velocidad, dúplex, Link detected\nsudo ethtool -i eth0                     # driver y firmware\ndmesg | grep -i -E 'eth|enp|wlan|link'\njournalctl -k -b                         # mensajes del kernel de este arranque\njournalctl -u NetworkManager --since today\ngrep -i dhcp /var/log/syslog             # Debian/Ubuntu\ngrep -i dhcp /var/log/messages           # Red Hat/SUSE" },
                { clave: "Registros a conocer: `dmesg` (buffer del kernel), `/var/log/syslog` (Debian), `/var/log/messages` (Red Hat) y el diario de systemd (`journalctl`)." },
                { aviso: "Los nombres de interfaz actuales son predecibles (`enp0s3`, `ens33`, `wlp2s0`); `eth0`/`wlan0` es el esquema antiguo. Si un script o ifcfg usa el nombre equivocado, la interfaz no se configura." }
            ]
        },
        {
            titulo: "Control de acceso: TCP Wrappers (hosts.allow / hosts.deny)",
            objetivo: "205.3",
            bloques: [
                "TCP Wrappers (libwrap, tcpd) filtra el acceso a servicios compilados con libwrap o lanzados por inetd/xinetd mediante dos ficheros. Formato de línea: `servicio: cliente [: opciones]`.",
                { codigo: "# /etc/hosts.allow   (lista blanca)\nsshd: 192.168.20.  LOCAL\nvsftpd: .ejemplo.test\nALL: 127.0.0.1\n\n# /etc/hosts.deny    (lista negra)\nALL: ALL" },
                { lista: [
                    "1. Si la petición coincide con una regla de `/etc/hosts.allow`, se permite (y no se mira más).",
                    "2. Si no, si coincide con `/etc/hosts.deny`, se deniega.",
                    "3. Si no coincide con ninguno, se permite.",
                    "Comodines: `ALL`, `LOCAL`, `EXCEPT`; un punto inicial (`.dominio`) o final (`192.168.20.`) indica dominio o red."
                ] },
                { clave: "Orden: primero hosts.allow, luego hosts.deny, y por defecto se permite. Política segura: `ALL: ALL` en hosts.deny y abrir lo necesario en hosts.allow. Los cambios se aplican al momento, sin reiniciar servicios." },
                { aviso: "Tecnología histórica: OpenSSH quitó el soporte de libwrap y muchas distribuciones (RHEL 8+) ya no lo incluyen. Para filtrar de verdad se usa el firewall (iptables/nftables, tema 12). Comprueba con `ldd $(which sshd) | grep wrap`." }
            ]
        },
        {
            titulo: "Casos de examen y estadísticas",
            objetivo: "205.3",
            bloques: [
                { tabla: { cabecera: ["Síntoma", "Pista y comprobación"], filas: [
                    ["Sin salida fuera de la LAN", "ip addr, ping al gateway, ip route (falta default), ip_forward en el router"],
                    ["Funciona por IP pero no por nombre", "/etc/resolv.conf, nsswitch.conf, getent, dig @servidor"],
                    ["Ping OK pero el puerto no responde", "ss -tulpn en el servidor (¿escucha? ¿en 127.0.0.1?), firewall, hosts.deny, nc -zv, tcpdump"],
                    ["Interfaz no aparece", "lspci -k, lsmod, modprobe, dmesg"],
                    ["Interfaz UP pero sin tráfico", "ethtool (Link detected), cable, VLAN, ip neigh INCOMPLETE"],
                    ["Rendimiento bajo", "ip -s link (errors/dropped), netstat -s (retransmisiones), ethtool (dúplex), mtr, sar -n DEV"],
                    ["La config manual desaparece", "NetworkManager/DHCP la sobrescribe; usar nmcli o NM_CONTROLLED=no"]
                ] } },
                { codigo: "ip -s link show dev eth0     # RX/TX, errors, dropped, overruns\nnetstat -s | grep -i retrans\nss -s\ncat /proc/net/dev\nsar -n DEV 1 3               # sysstat: tráfico por interfaz\nsar -n EDEV 1 3              # errores por interfaz" }
            ]
        }
    ],
    comandos: [
        ["ip addr show / ip -br a", "Ver direcciones de las interfaces"],
        ["ip addr add 10.0.0.5/24 dev eth0", "Añadir una IP a una interfaz"],
        ["ip link set eth0 up|down", "Levantar o bajar una interfaz"],
        ["ip route add default via 10.0.0.1", "Añadir la ruta por defecto"],
        ["ip route get 8.8.8.8", "Ver qué ruta se usaría para un destino"],
        ["ip neigh show", "Caché ARP/NDP"],
        ["ip -s link", "Contadores y errores por interfaz"],
        ["ip link add link eth0 name eth0.10 type vlan id 10", "Crear una interfaz VLAN"],
        ["ip link add bond0 type bond mode active-backup", "Crear un bond"],
        ["ifconfig -a", "Ver todas las interfaces (clásico)"],
        ["ifconfig eth0 IP netmask M up", "Configurar IP y levantar (clásico)"],
        ["ifup eth0 / ifdown eth0", "Levantar/bajar según ficheros de la distribución"],
        ["route -n", "Tabla de rutas numérica (clásico)"],
        ["route add default gw 10.0.0.1", "Ruta por defecto (clásico)"],
        ["arp -n / arp -d IP", "Ver o borrar entradas ARP"],
        ["iwconfig wlan0 essid RED", "Fijar el SSID de una interfaz inalámbrica"],
        ["iwlist wlan0 scan", "Escanear redes inalámbricas"],
        ["iw dev wlan0 scan / iw dev wlan0 link", "Escanear / ver asociación (moderno)"],
        ["nmcli device status / nmcli con up X", "Gestionar NetworkManager por consola"],
        ["hostnamectl set-hostname X", "Cambiar el nombre del equipo de forma persistente"],
        ["getent hosts nombre", "Resolver como lo hace el sistema (NSS)"],
        ["dig @servidor nombre A / host nombre", "Consultar el DNS directamente"],
        ["sysctl -w net.ipv4.ip_forward=1", "Activar el reenvío IPv4 (router)"],
        ["ping -c 4 host / ping6 host", "Prueba ICMP IPv4 / IPv6"],
        ["traceroute host / traceroute6 host", "Saltos hasta el destino"],
        ["tracepath host", "Camino y MTU sin root"],
        ["mtr host", "Traceroute continuo con estadísticas"],
        ["ss -tulpn", "Sockets TCP/UDP en escucha con proceso"],
        ["netstat -tulpn / -rn / -i / -s", "Sockets, rutas, interfaces y estadísticas (clásico)"],
        ["lsof -i :80", "Proceso que usa un puerto"],
        ["nc -zv host 22", "Comprobar si un puerto TCP responde"],
        ["nc -l 12345", "Escuchar en un puerto (servidor de prueba)"],
        ["nmap -sT -p 1-1024 host", "Escaneo de puertos TCP"],
        ["nmap -sn 10.0.0.0/24", "Descubrir hosts activos"],
        ["tcpdump -i eth0 -n port 53", "Capturar tráfico DNS"],
        ["tcpdump -w f.pcap / -r f.pcap", "Guardar / leer captura"],
        ["ethtool eth0", "Estado del enlace, velocidad y dúplex"],
        ["dmesg / journalctl -k", "Mensajes del kernel (drivers de red)"],
        ["lspci -k / lsmod / modprobe", "Hardware de red y su módulo"]
    ],
    ficheros: [
        ["/etc/network/interfaces", "Configuración de interfaces en Debian/Ubuntu (ifupdown)"],
        ["/etc/network/", "Directorio de configuración de red en Debian (if-up.d, interfaces.d...)"],
        ["/etc/sysconfig/network-scripts/ifcfg-eth0", "Configuración de una interfaz en Red Hat clásico"],
        ["/etc/sysconfig/network", "Ajustes globales de red en Red Hat (NETWORKING, GATEWAY)"],
        ["/etc/NetworkManager/", "Configuración y perfiles (system-connections/) de NetworkManager"],
        ["/etc/systemd/network/", "Ficheros .network/.netdev de systemd-networkd"],
        ["/etc/netplan/*.yaml", "Configuración de red con Netplan (Ubuntu)"],
        ["/etc/init.d/networking, /etc/init.d/network", "Scripts SysV que levantan la red"],
        ["/etc/hostname", "Nombre del equipo (Debian, systemd)"],
        ["/etc/HOSTNAME", "Nombre del equipo (SUSE y algunas distribuciones)"],
        ["/etc/hosts", "Resolución local nombre-IP"],
        ["/etc/resolv.conf", "Servidores DNS (nameserver) y dominios de búsqueda"],
        ["/etc/nsswitch.conf", "Orden de las fuentes de resolución (hosts: files dns)"],
        ["/etc/hosts.allow", "TCP Wrappers: clientes permitidos (se lee primero)"],
        ["/etc/hosts.deny", "TCP Wrappers: clientes denegados"],
        ["/etc/wpa_supplicant.conf", "Redes y claves WPA para wpa_supplicant"],
        ["/proc/sys/net/ipv4/ip_forward", "Reenvío de paquetes IPv4 (1 = router)"],
        ["/etc/sysctl.conf, /etc/sysctl.d/", "Parámetros de red persistentes del kernel"],
        ["/proc/net/dev", "Contadores de tráfico por interfaz"],
        ["/proc/net/bonding/bond0", "Estado de un bond"],
        ["/var/log/syslog", "Registro del sistema (Debian/Ubuntu)"],
        ["/var/log/messages", "Registro del sistema (Red Hat/SUSE)"],
        ["/etc/services", "Nombres de servicios y sus puertos"]
    ],
    trampas: [
        "ifconfig, route, arp y netstat son de net-tools (obsoletos); ip y ss son de iproute2. El examen pide equivalencias.",
        "`route add default gw IP` (clásico) frente a `ip route add default via IP`: no mezclar gw y via.",
        "Los cambios con ip/ifconfig/route no son persistentes: se pierden al reiniciar.",
        "iwconfig fija SSID, modo y clave WEP; no configura IP ni el router por defecto. Para listar redes se usa iwlist scan.",
        "hosts.allow se consulta antes que hosts.deny; si no hay coincidencia en ninguno, el acceso se permite.",
        "dig y host no leen /etc/hosts; getent sí (sigue nsswitch.conf).",
        "Un ping fallido no prueba que el host esté apagado (ICMP filtrado) ni un ping correcto que el servicio funcione.",
        "`* * *` en traceroute no significa que el router esté caído.",
        "Un servicio que escucha en 127.0.0.1 no es accesible desde otras máquinas aunque aparezca en ss.",
        "ss/netstat muestran sockets locales; tcpdump muestra paquetes; nmap escanea equipos remotos.",
        "Un Linux con dos interfaces no enruta entre ellas sin net.ipv4.ip_forward=1.",
        "Las direcciones link-local IPv6 (fe80::) necesitan indicar la interfaz (%eth0 o -I).",
        "NetworkManager puede sobrescribir /etc/resolv.conf y la configuración manual de las interfaces.",
        "Nombre persistente: /etc/hostname (Debian/systemd) frente a /etc/HOSTNAME (SUSE).",
        "La opción -n (numérico) en netstat, ss, route, arp y tcpdump evita resolver nombres: más rápido y útil si el DNS falla."
    ],
    repaso: [
        ["Comando moderno equivalente a `route -n`", "ip route"],
        ["Comando moderno equivalente a `arp -n`", "ip neigh"],
        ["Comando moderno equivalente a `netstat -tulpn`", "ss -tulpn"],
        ["Comando para escanear redes Wi-Fi con wireless-tools", "iwlist wlan0 scan"],
        ["Opción de iwconfig para fijar el nombre de la red", "essid"],
        ["Herramienta que sustituye a iwconfig/iwlist", "iw"],
        ["Fichero de interfaces en Debian clásico", "/etc/network/interfaces"],
        ["Directorio de ficheros ifcfg en Red Hat", "/etc/sysconfig/network-scripts/"],
        ["Herramienta de consola de NetworkManager", "nmcli (o nmtui)"],
        ["Parámetro sysctl para que Linux enrute IPv4", "net.ipv4.ip_forward = 1"],
        ["Qué fichero de TCP Wrappers se consulta primero", "/etc/hosts.allow"],
        ["Regla de hosts.deny para denegar todo", "ALL: ALL"],
        ["Fichero que define el orden files/dns", "/etc/nsswitch.conf"],
        ["Comando para hacer ping IPv6", "ping6 (o ping -6)"],
        ["Herramienta que combina ping y traceroute de forma continua", "mtr"],
        ["Opción de tcpdump para guardar en un fichero", "-w"],
        ["Opción de tcpdump para no resolver nombres", "-n"],
        ["nc: comprobar si el puerto 22 está abierto sin enviar datos", "nc -zv host 22"],
        ["Estado nmap cuando un firewall descarta los paquetes", "filtered"],
        ["Comando para ver qué proceso usa el puerto 80", "lsof -i :80 (o ss -tlpn)"],
        ["Dónde ver mensajes del kernel sobre el driver de red", "dmesg o journalctl -k"],
        ["Log del sistema en Red Hat y en Debian", "/var/log/messages y /var/log/syslog"],
        ["Módulo del kernel para VLAN 802.1Q", "8021q"],
        ["Modo de bonding que no requiere configurar el switch y da redundancia", "active-backup (modo 1)"],
        ["Comando para cambiar el hostname de forma persistente con systemd", "hostnamectl set-hostname"]
    ]
});
