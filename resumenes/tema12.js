registrarResumen(12, {
    intro: "Tema 12 del examen 202: seguridad del sistema. Cubre el equipo Linux como router y cortafuegos (reenvío IP, NAT e iptables/ip6tables), OpenSSH (configuración segura, claves y túneles), las tareas de seguridad (escaneo con telnet/nc/nmap, OpenVAS, IDS con Snort y fail2ban, fuentes de alertas) y OpenVPN. Pesa 12 (212.1 = 3, 212.3 = 4, 212.4 = 3, 212.5 = 2), unas 12 preguntas de las 60 del 202.",
    secciones: [
        {
            titulo: "Defensa por capas, puertos y /etc/services",
            objetivo: "212.4",
            bloques: [
                "La seguridad no depende de una sola herramienta: inventariar servicios, reducir la exposición, filtrar tráfico, cifrar el acceso remoto, vigilar eventos y aplicar parches. Cada proceso que escucha en un puerto TCP o UDP es una posible vía de entrada (superficie de ataque).",
                { codigo: "sudo ss -tulpen                    # sockets TCP/UDP en escucha y su proceso\nsudo netstat -tulnp                # alternativa clásica (net-tools)\nsudo lsof -nP -iTCP -sTCP:LISTEN\ngrep -wE 'ssh|https' /etc/services # nombre <-> número de puerto" },
                "`/etc/services` solo asocia nombres convencionales a números de puerto (ssh 22/tcp, https 443/tcp); no abre ni cierra nada.",
                { aviso: "Un puerto en LISTEN localmente no implica que sea accesible desde fuera (dirección de escucha 127.0.0.1, firewall, rutas), ni un puerto abierto implica una vulnerabilidad." },
                { clave: "Un IDS detecta y alerta; un firewall decide qué paquetes pasan; un IPS está en línea y puede bloquear." }
            ]
        },
        {
            titulo: "Probar puertos: telnet, nc y nmap",
            objetivo: "212.4",
            bloques: [
                "`telnet host puerto` es la prueba histórica de un puerto TCP (nunca para administrar: va en claro). `nc` (netcat) conecta, envía datos, escucha (`-l`) y puede comprobar rangos con `-z`. `nmap` está especializado en descubrir hosts, puertos, servicios y sistema operativo.",
                { codigo: "telnet 192.0.2.10 25             # ¿responde el SMTP?\nnc -vz 192.0.2.10 22             # prueba TCP sin enviar datos\nnc -vz 192.0.2.10 20-30          # rango de puertos\nnc -vzu 192.0.2.10 53            # UDP\nnc -l 4444                       # escuchar (servidor de prueba)\nnmap 192.0.2.10                  # 1000 puertos TCP más comunes\nnmap -sn 192.0.2.0/24            # solo descubrir hosts (ping scan)\nsudo nmap -sS -p 1-1024 192.0.2.10\nsudo nmap -sU -p 53,123 192.0.2.10\nnmap -sV -O 192.0.2.10           # versiones y SO\nnmap -A 192.0.2.10               # -O -sV -sC y traceroute" },
                { tabla: { cabecera: ["Opción nmap", "Significado"], filas: [
                    ["-sT", "TCP connect (completa el saludo; no requiere root)"],
                    ["-sS", "SYN o medio abierto (por defecto como root, más sigiloso)"],
                    ["-sU", "Escaneo UDP"],
                    ["-sn", "Descubrimiento de hosts sin escanear puertos"],
                    ["-p", "Puertos o rangos (-p 22,80 / -p 1-65535 / -p-)"],
                    ["-sV / -O / -A", "Versión de servicio / sistema operativo / detección agresiva"],
                    ["-Pn", "No hacer ping previo; tratar el host como activo"]
                ] } },
                "Estados de nmap: open (un servicio responde), closed (el host responde pero nada escucha), filtered (un filtro impide saberlo); en UDP es habitual open|filtered.",
                { aviso: "Escanea solo equipos propios o con autorización: -A y los escaneos amplios son ruidosos y disparan IDS." }
            ]
        },
        {
            titulo: "OpenVAS, Snort y fail2ban",
            objetivo: "212.4",
            bloques: [
                { tabla: { cabecera: ["Herramienta", "Tipo", "Qué hace"], filas: [
                    ["nmap", "Escáner de puertos", "Descubre puertos y servicios"],
                    ["OpenVAS (GVM)", "Escáner de vulnerabilidades", "Contrasta servicios con una base de pruebas (NVT) y genera informes con gravedad"],
                    ["Snort", "NIDS/IPS de red", "Inspecciona paquetes con reglas y firmas, genera alertas"],
                    ["fail2ban", "HIDS basado en logs", "Detecta patrones (fallos de login) y banea IPs con reglas de firewall"]
                ] } },
                "OpenVAS: el libro usa `openvas-setup` y la interfaz web; hoy se distribuye como Greenbone/GVM. Los resultados pueden tener falsos positivos: se verifican antes de corregir.",
                "Snort: se elige la interfaz que escucha (`snort -i eth0`), las reglas están en `/etc/snort/rules/` y la configuración en `/etc/snort/snort.conf`; la posición del sensor determina qué tráfico ve. Modos: sniffer (`-v`), registro de paquetes (`-l dir`) y NIDS (`-c snort.conf`).",
                { codigo: "snort -v -i eth0                          # modo sniffer\nsudo snort -A console -c /etc/snort/snort.conf -i eth0   # modo NIDS\n\n# /etc/fail2ban/jail.local (no editar jail.conf)\n[sshd]\nenabled  = true\nmaxretry = 5          # intentos fallidos\nfindtime = 10m        # ventana de observación\nbantime  = 1h         # duración del bloqueo\n\nsudo fail2ban-client status sshd\nsudo fail2ban-client set sshd unbanip 198.51.100.7" },
                { clave: "Snort = tráfico de red. fail2ban = logs + bloqueo vía iptables. OpenVAS = vulnerabilidades. nmap = puertos. Un jail combina log, filtro (filter.d), maxretry, findtime, bantime y acción." }
            ]
        },
        {
            titulo: "Alertas de seguridad y parcheo",
            objetivo: "212.4",
            bloques: [
                "El objetivo pide conocer de dónde llegan los avisos y aplicar correcciones. Fuentes del libro:",
                { lista: [
                    "CERT / US-CERT (hoy integrado en CISA): boletines y alertas de vulnerabilidades.",
                    "SANS Institute: formación, Internet Storm Center y newsletters.",
                    "Bugtraq (SecurityFocus): lista de correo histórica de divulgación de fallos (ya cerrada).",
                    "Avisos de la propia distribución (DSA de Debian, USN de Ubuntu, RHSA de Red Hat) y la base CVE."
                ] },
                { codigo: "sudo apt update && sudo apt upgrade        # Debian/Ubuntu\nsudo dnf updateinfo list security          # RHEL/Fedora: avisos pendientes\nsudo dnf upgrade --security" },
                "Procedimiento: recibir el aviso, identificar versiones afectadas, evaluar la exposición real, parchear o mitigar, reiniciar el servicio afectado y verificar.",
                { aviso: "Un IDS no sustituye al parcheo ni a las copias de seguridad. Tras actualizar una biblioteca hay que reiniciar los servicios que la usan." }
            ]
        },
        {
            titulo: "Direcciones privadas IPv4 e IPv6",
            objetivo: "212.1",
            bloques: [
                { tabla: { cabecera: ["Rango", "Tipo"], filas: [
                    ["10.0.0.0/8", "IPv4 privada (RFC 1918)"],
                    ["172.16.0.0/12", "IPv4 privada (172.16.0.0 a 172.31.255.255)"],
                    ["192.168.0.0/16", "IPv4 privada"],
                    ["127.0.0.0/8, 169.254.0.0/16", "Loopback / link-local IPv4 (APIPA)"],
                    ["fe80::/10", "IPv6 link-local: solo dentro del enlace, siempre presente"],
                    ["fc00::/7 (en la práctica fd00::/8)", "IPv6 ULA (Unique Local Address): privadas de la organización"],
                    ["2000::/3", "IPv6 global unicast"]
                ] } },
                "Las privadas no se enrutan en Internet: para salir necesitan NAT. Pero NAT no es un firewall: el filtrado sigue siendo necesario.",
                { clave: "Saber los tres rangos RFC 1918 con su máscara exacta (ojo al /12 de 172.16) y distinguir link-local (fe80::/10) de ULA (fc00::/7)." }
            ]
        },
        {
            titulo: "Linux como router: reenvío IP y tablas de rutas",
            objetivo: "212.1",
            bloques: [
                "Para que Linux reenvíe paquetes entre interfaces hay que activar el forwarding en el kernel; si no, descarta lo que no va dirigido a él. Los parámetros están en `/proc/sys/net/ipv4/` y `/proc/sys/net/ipv6/` y se manejan con `sysctl`.",
                { codigo: "cat /proc/sys/net/ipv4/ip_forward            # 0 = desactivado\nsudo sysctl -w net.ipv4.ip_forward=1          # activar (no persiste)\necho 1 | sudo tee /proc/sys/net/ipv4/ip_forward   # equivalente\nsudo sysctl -w net.ipv6.conf.all.forwarding=1\n# persistente: /etc/sysctl.conf o /etc/sysctl.d/99-router.conf\nnet.ipv4.ip_forward = 1\nsudo sysctl -p /etc/sysctl.d/99-router.conf" },
                { codigo: "ip route show                                  # tabla de rutas\nip route add 10.20.0.0/16 via 192.0.2.254 dev eth1\nip route add default via 192.0.2.1\nip route del 10.20.0.0/16\nip -6 route show\nroute -n                                       # herramienta clásica (net-tools)\nnetstat -rn" },
                { lista: [
                    "Otros parámetros útiles: `net.ipv4.conf.all.rp_filter=1` (anti-spoofing por ruta inversa), `net.ipv4.tcp_syncookies=1` (SYN flood), `net.ipv4.icmp_echo_ignore_broadcasts=1` (smurf), `accept_redirects=0`, `accept_source_route=0`.",
                    "Para que un router funcione hacen falta forwarding, rutas de ida y de vuelta y reglas FORWARD que lo permitan."
                ] },
                { clave: "net.ipv4.ip_forward (o /proc/sys/net/ipv4/ip_forward) = 1 convierte el equipo en router. Persistencia en /etc/sysctl.conf o /etc/sysctl.d/." }
            ]
        },
        {
            titulo: "Netfilter: tablas y cadenas de iptables",
            objetivo: "212.1",
            bloques: [
                "Netfilter es el subsistema del kernel; `iptables` gestiona las reglas IPv4 e `ip6tables` las IPv6 (conjuntos de reglas independientes). Las reglas se agrupan en tablas, y cada tabla tiene cadenas que corresponden a puntos del recorrido del paquete.",
                { tabla: { cabecera: ["Tabla", "Uso", "Cadenas"], filas: [
                    ["filter (por defecto)", "Aceptar o descartar", "INPUT, FORWARD, OUTPUT"],
                    ["nat", "Reescribir direcciones/puertos", "PREROUTING, INPUT, OUTPUT, POSTROUTING"],
                    ["mangle", "Modificar campos (TOS, TTL, marcas)", "Las cinco"],
                    ["raw", "Excepciones al seguimiento de conexiones (NOTRACK)", "PREROUTING, OUTPUT"]
                ] } },
                { tabla: { cabecera: ["Cadena", "Cuándo actúa"], filas: [
                    ["PREROUTING", "Al entrar, antes de decidir la ruta (DNAT)"],
                    ["INPUT", "Paquetes destinados al propio equipo"],
                    ["FORWARD", "Paquetes que atraviesan el equipo (router)"],
                    ["OUTPUT", "Paquetes generados localmente"],
                    ["POSTROUTING", "Justo antes de salir (SNAT, MASQUERADE)"]
                ] } },
                "Recorridos: entrante local = PREROUTING -> INPUT; en tránsito = PREROUTING -> FORWARD -> POSTROUTING; generado local = OUTPUT -> POSTROUTING. Las reglas se evalúan en orden; la primera que coincide con un objetivo terminal decide, y si ninguna coincide se aplica la política (policy) de la cadena.",
                { clave: "INPUT = destino local; FORWARD = tránsito; OUTPUT = origen local. DNAT en PREROUTING, SNAT/MASQUERADE en POSTROUTING." }
            ]
        },
        {
            titulo: "Escribir reglas de filtrado",
            objetivo: "212.1",
            bloques: [
                { tabla: { cabecera: ["Opción", "Significado"], filas: [
                    ["-A / -I / -D / -R", "Añadir al final / insertar (por defecto en posición 1) / borrar / reemplazar"],
                    ["-L / -S / -F / -Z", "Listar / listar como comandos / vaciar cadena / poner contadores a cero"],
                    ["-P", "Política por defecto de la cadena (ACCEPT o DROP)"],
                    ["-N / -X", "Crear / borrar cadena de usuario"],
                    ["-t", "Tabla (filter si se omite)"],
                    ["-p, -s, -d", "Protocolo, origen, destino (! niega)"],
                    ["--sport / --dport", "Puerto origen / destino (requiere -p tcp|udp)"],
                    ["-i / -o", "Interfaz de entrada / salida"],
                    ["-m", "Módulo de coincidencia: conntrack/state, multiport, limit..."],
                    ["-j", "Objetivo: ACCEPT, DROP, REJECT, LOG, cadena de usuario, SNAT, DNAT, MASQUERADE"]
                ] } },
                { codigo: "sudo iptables -L -n -v --line-numbers          # listar con contadores y números\nsudo iptables -A INPUT -i lo -j ACCEPT\nsudo iptables -A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT\nsudo iptables -A INPUT -p tcp --dport 22 -s 192.0.2.0/24 -j ACCEPT\nsudo iptables -A INPUT -p tcp -m multiport --dports 80,443 -j ACCEPT\nsudo iptables -A INPUT -p icmp --icmp-type echo-request -m limit --limit 1/s -j ACCEPT\nsudo iptables -A INPUT -j LOG --log-prefix \"FW-DROP: \"\nsudo iptables -P INPUT DROP                     # política al final\nsudo iptables -D INPUT 3                        # borrar regla número 3\nsudo iptables -I INPUT 1 -s 203.0.113.9 -j DROP # bloquear una IP la primera" },
                { lista: [
                    "DROP descarta en silencio (el cliente espera un timeout); REJECT responde con un ICMP de error o TCP RST.",
                    "LOG no es terminal: registra (en el log del kernel) y la evaluación continúa.",
                    "`-F` vacía las reglas pero NO cambia la política: con política DROP y reglas vaciadas se corta todo."
                ] },
                { aviso: "No pongas `iptables -P INPUT DROP` por SSH sin una regla que permita tu conexión y un acceso de consola: te bloqueas a ti mismo." }
            ]
        },
        {
            titulo: "NAT: SNAT, MASQUERADE y redirección de puertos (DNAT)",
            objetivo: "212.1",
            bloques: [
                "SNAT cambia la dirección de origen (salida a Internet de una red privada); MASQUERADE es un SNAT que toma automáticamente la IP de la interfaz, ideal si es dinámica. DNAT cambia el destino: publica un servicio interno (port forwarding).",
                { codigo: "# Salida a Internet de la LAN 10.0.0.0/24 por eth0\nsudo iptables -t nat -A POSTROUTING -s 10.0.0.0/24 -o eth0 -j MASQUERADE\nsudo iptables -t nat -A POSTROUTING -o eth0 -j SNAT --to-source 203.0.113.5   # IP fija\n\n# Redirección de puertos: 203.0.113.5:8080 -> servidor interno 10.0.0.20:80\nsudo iptables -t nat -A PREROUTING -i eth0 -p tcp --dport 8080 -j DNAT --to-destination 10.0.0.20:80\nsudo iptables -A FORWARD -p tcp -d 10.0.0.20 --dport 80 -j ACCEPT\nsudo iptables -A FORWARD -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT\n\n# Redirigir un puerto en el propio equipo\nsudo iptables -t nat -A PREROUTING -p tcp --dport 80 -j REDIRECT --to-ports 3128\n\nsudo iptables -t nat -L -n -v" },
                { clave: "Para un router NAT hacen falta tres cosas: ip_forward=1, regla nat (MASQUERADE/SNAT/DNAT) y reglas FORWARD que permitan el tráfico. DNAT nunca autoriza el paso por sí solo." }
            ]
        },
        {
            titulo: "Guardar y recargar reglas; ip6tables",
            objetivo: "212.1",
            bloques: [
                "Las reglas de iptables viven en memoria del kernel y se pierden al reiniciar. Se vuelcan a fichero con `iptables-save` y se cargan con `iptables-restore` (lo mismo para IPv6 con `ip6tables-save` / `ip6tables-restore`).",
                { codigo: "sudo iptables-save  > /etc/iptables/rules.v4     # Debian (iptables-persistent)\nsudo ip6tables-save > /etc/iptables/rules.v6\nsudo iptables-restore < /etc/iptables/rules.v4\nsudo netfilter-persistent save                    # Debian: guarda ambas\nsudo service iptables save                        # RHEL clásico: /etc/sysconfig/iptables\n\n# ip6tables: mismas opciones, reglas separadas\nsudo ip6tables -A INPUT -p ipv6-icmp -j ACCEPT    # no bloquear ICMPv6 (ND, RA)\nsudo ip6tables -A INPUT -p tcp --dport 22 -j ACCEPT\nsudo ip6tables -P INPUT DROP" },
                { tabla: { cabecera: ["Distribución", "Fichero de reglas guardadas"], filas: [
                    ["Debian/Ubuntu (iptables-persistent)", "/etc/iptables/rules.v4 y rules.v6"],
                    ["RHEL/CentOS clásico (iptables-services)", "/etc/sysconfig/iptables e ip6tables"]
                ] } },
                { aviso: "Filtrar solo con iptables deja IPv6 abierto: ip6tables tiene sus propias reglas. Bloquear todo ICMPv6 rompe IPv6 (descubrimiento de vecinos, RA). Hoy nftables (nft) y frontends como firewalld o ufw sustituyen a iptables, pero el examen pregunta por iptables." }
            ]
        },
        {
            titulo: "OpenSSH: servidor, cliente y directivas de seguridad",
            objetivo: "212.3",
            bloques: [
                "`sshd` es el servidor (TCP 22) y `ssh` el cliente. Todo vive en `/etc/ssh/`: `sshd_config` (servidor), `ssh_config` (cliente global) y las claves de host `ssh_host_*_key`. Cada usuario puede tener `~/.ssh/config`.",
                { codigo: "# /etc/ssh/sshd_config\nPort 22\nListenAddress 192.0.2.10\nProtocol 2                   # solo SSHv2 (SSHv1 es inseguro; directiva obsoleta hoy)\nPermitRootLogin no           # o prohibit-password: root solo con clave\nPubkeyAuthentication yes\nPasswordAuthentication no    # solo claves\nPermitEmptyPasswords no\nAllowUsers ana juan@192.0.2.*  # lista blanca (también DenyUsers, AllowGroups, DenyGroups)\nMaxAuthTries 3\nX11Forwarding no\nAllowTcpForwarding yes\nLoginGraceTime 30" },
                { codigo: "sudo sshd -t                  # comprobar sintaxis antes de recargar\nsudo systemctl reload ssh     # Debian (sshd en RHEL)\nssh -v usuario@servidor       # depuración del cliente\nsudo journalctl -u ssh        # o /var/log/auth.log, /var/log/secure" },
                { lista: [
                    "Restricciones a root: PermitRootLogin (yes, no, prohibit-password/without-password, forced-commands-only).",
                    "Restricciones a usuarios: AllowUsers, DenyUsers, AllowGroups, DenyGroups; también DenyUsers vía PAM o /etc/nologin.",
                    "Antes de recargar sshd tras un cambio, mantén abierta otra sesión (o varias desde distintos hosts) y prueba una conexión nueva: las sesiones ya abiertas no se cortan al recargar."
                ] },
                { clave: "Directivas del objetivo: PermitRootLogin, PubkeyAuthentication, AllowUsers, PasswordAuthentication y Protocol. sshd_config es del servidor; ssh_config del cliente (ojo a la d)." }
            ]
        },
        {
            titulo: "Claves SSH: host, usuario, agente y permisos",
            objetivo: "212.3",
            bloques: [
                "Hay dos tipos de claves. Las de host (`/etc/ssh/ssh_host_ed25519_key`, `_rsa_key`, `_ecdsa_key` y sus `.pub`) identifican al servidor; el cliente guarda sus huellas en `~/.ssh/known_hosts` (global: `/etc/ssh/ssh_known_hosts`). Las de usuario (`~/.ssh/id_ed25519`, `id_rsa` y `.pub`) permiten entrar sin contraseña: la pública se añade a `~/.ssh/authorized_keys` del servidor.",
                { codigo: "ssh-keygen -t ed25519 -C \"portatil-ana\"    # par de claves (pide passphrase)\nssh-keygen -t rsa -b 4096\nssh-copy-id ana@servidor                     # añade la .pub a authorized_keys\nssh -i ~/.ssh/id_ed25519 ana@servidor\nssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub   # huella de la clave de host\nssh-keygen -R servidor                       # borrar entrada vieja de known_hosts\neval $(ssh-agent)                            # agente que guarda claves descifradas\nssh-add ~/.ssh/id_ed25519                    # la passphrase se pide una sola vez\nssh-add -l\nchmod 700 ~/.ssh; chmod 600 ~/.ssh/authorized_keys ~/.ssh/id_ed25519" },
                { lista: [
                    "Sin passphrase la clave permite login sin contraseña; con passphrase, ssh-agent evita teclearla cada vez.",
                    "Si `~/.ssh` o `authorized_keys` son escribibles por otros, sshd ignora las claves (StrictModes yes).",
                    "Si la huella del servidor cambia, ssh avisa (posible MITM o reinstalación): verificar antes de aceptar.",
                    "En authorized_keys se pueden poner opciones por clave: `from=\"192.0.2.*\"`, `command=\"...\"`, `no-port-forwarding`."
                ] },
                { clave: "Pública en authorized_keys del servidor; privada solo en el cliente. known_hosts guarda las claves de los servidores, no las de los usuarios." }
            ]
        },
        {
            titulo: "Túneles SSH, scp y sftp",
            objetivo: "212.3",
            bloques: [
                "SSH puede transportar otros protocolos (port forwarding). La sintaxis es `puerto_local:destino:puerto_destino`, donde el destino se resuelve desde el otro extremo.",
                { codigo: "ssh -L 8080:127.0.0.1:80 ana@servidor     # local: localhost:8080 -> servidor:80\nssh -L 3307:db.interna:3306 ana@bastion   # acceder a una BD interna a través de un bastión\nssh -R 2222:localhost:22 ana@publico      # remoto: publico:2222 -> mi puerto 22\nssh -N -D 1080 ana@servidor               # proxy SOCKS dinámico, sin shell (-N)\nssh -f -N -L 8080:127.0.0.1:80 ana@servidor   # en segundo plano\nssh -X ana@servidor xclock                # reenvío X11\nscp informe.txt ana@servidor:/home/ana/\nscp -P 2222 -r dir/ ana@servidor:/tmp/    # ojo: -P mayúscula en scp, -p en ssh\nsftp ana@servidor" },
                { tabla: { cabecera: ["Opción", "Qué hace"], filas: [
                    ["-L", "Reenvío local: un puerto del cliente se lleva al lado del servidor"],
                    ["-R", "Reenvío remoto: un puerto del servidor se trae al lado del cliente"],
                    ["-D", "Proxy SOCKS dinámico"],
                    ["-X / -Y", "Reenvío X11 (no confiable / confiable)"],
                    ["-N / -f", "No ejecutar comando / pasar a segundo plano"]
                ] } },
                { aviso: "SCP, SFTP y FTPS son distintos: scp copia sobre SSH, SFTP es un protocolo de ficheros sobre SSH (subsistema sftp en sshd_config) y FTPS es FTP con TLS, sin relación con SSH." }
            ]
        },
        {
            titulo: "OpenVPN: conceptos, tun/tap y autenticación",
            objetivo: "212.5",
            bloques: [
                "Una VPN crea un canal cifrado sobre una red no confiable. OpenVPN usa TLS/SSL en espacio de usuario, normalmente sobre UDP 1194 (también TCP), y crea una interfaz virtual: `tun` (capa 3, enruta IP; la más habitual) o `tap` (capa 2, puentea tramas Ethernet).",
                { tabla: { cabecera: ["Método", "Cómo funciona", "Uso"], filas: [
                    ["Clave estática (secret)", "Ambos extremos comparten la misma clave (openvpn --genkey)", "Punto a punto sencillo, solo dos equipos"],
                    ["PKI / certificados (TLS)", "Una CA firma certificados de servidor y clientes; parámetros DH", "Acceso remoto de muchos clientes, sitio a sitio"]
                ] } },
                "El libro genera la PKI con los scripts de Easy-RSA: `vars`, `build-ca`, `build-key-server`, `build-key` y `build-dh` (en Easy-RSA 3: `easyrsa init-pki`, `build-ca`, `build-server-full`, `gen-dh`). Las claves privadas de cliente se copian por un medio seguro.",
                { lista: [
                    "Punto a punto / acceso remoto: un equipo cliente se une a la red de la empresa.",
                    "Sitio a sitio: dos routers con OpenVPN unen dos LAN; requiere rutas (`route`, `push \"route ...\"`, `iroute`) e ip_forward.",
                    "Que el túnel esté levantado no garantiza llegar a la subred remota: rutas, forwarding y firewall también cuentan."
                ] },
                { clave: "tun = capa 3 (IP), tap = capa 2 (Ethernet). Puerto por defecto UDP 1194. Configuración en /etc/openvpn/." }
            ]
        },
        {
            titulo: "OpenVPN: ficheros de configuración y arranque",
            objetivo: "212.5",
            bloques: [
                "La configuración está en `/etc/openvpn/` (en sistemas modernos `/etc/openvpn/server/` y `/etc/openvpn/client/`) con extensión `.conf`. Se arranca con `openvpn fichero.conf` o como servicio systemd.",
                { codigo: "# Punto a punto con clave estática\nopenvpn --genkey --secret /etc/openvpn/static.key\n\n# servidor.conf                   # cliente.conf\ndev tun                           # remote vpn.ejemplo.com\nifconfig 10.8.0.1 10.8.0.2        # dev tun\nsecret static.key                 # ifconfig 10.8.0.2 10.8.0.1\nkeepalive 10 60                   # secret static.key\npersist-tun                       # keepalive 10 60\npersist-key" },
                { codigo: "# /etc/openvpn/server.conf con certificados\nport 1194\nproto udp\ndev tun\nca ca.crt\ncert servidor.crt\nkey servidor.key                 # mantener en secreto\ndh dh2048.pem\nserver 10.8.0.0 255.255.255.0    # pool de IPs del túnel\npush \"route 192.168.10.0 255.255.255.0\"   # ruta que se envía al cliente\nkeepalive 10 120\npersist-key\npersist-tun\n\n# client.conf\nclient\ndev tun\nproto udp\nremote vpn.ejemplo.com 1194\nca ca.crt\ncert cliente1.crt\nkey cliente1.key" },
                { codigo: "sudo openvpn /etc/openvpn/server.conf      # en primer plano\nsudo systemctl start openvpn@server        # usa /etc/openvpn/server.conf\nsudo systemctl start openvpn-server@server # rutas modernas server/\nip addr show tun0\njournalctl -u 'openvpn*'" },
                { aviso: "La directiva ifconfig va al revés en cada extremo: IP local primero y remota después. Un certificado (.crt) es público; lo secreto es la .key y la clave estática." }
            ]
        },
        {
            titulo: "Comparaciones y diagnóstico por escenarios",
            objetivo: "212.1",
            bloques: [
                { tabla: { cabecera: ["No confundas", "Diferencia"], filas: [
                    ["IDS / IPS / firewall", "Alerta / bloquea en línea / filtra según política"],
                    ["nmap / OpenVAS", "Puertos y servicios / vulnerabilidades"],
                    ["INPUT / FORWARD / OUTPUT", "Destino local / tránsito / origen local"],
                    ["SNAT / DNAT / MASQUERADE", "Cambia origen / cambia destino / SNAT con IP dinámica"],
                    ["DROP / REJECT", "Silencio (timeout) / respuesta de error"],
                    ["SSH / VPN", "Sesión y túneles de puertos concretos / red virtual completa"],
                    ["scp / sftp / FTPS", "Copia sobre SSH / protocolo de ficheros sobre SSH / FTP con TLS"]
                ] } },
                { tabla: { cabecera: ["Escenario", "Qué comprobar"], filas: [
                    ["Servicio accesible en local pero no desde la LAN", "Dirección de escucha (ss), reglas INPUT, rutas"],
                    ["La LAN no sale a Internet por el router Linux", "Gateway de los clientes, ip_forward, MASQUERADE, reglas FORWARD, ruta de vuelta"],
                    ["SSH rechazado", "AllowUsers/PermitRootLogin, permisos de ~/.ssh, logs; distinguir timeout (firewall) de denegación"],
                    ["OpenVPN conecta pero no llega a la red remota", "tun0, rutas (push route), forwarding y firewall en el servidor"],
                    ["fail2ban no banea", "Ruta del log o backend, filtro, maxretry/findtime y fail2ban-client status"]
                ] } },
                { clave: "Método: observar el síntoma, localizar la capa (red, filtro, servicio, autenticación), verificar la configuración y volver a probar." }
            ]
        }
    ],
    comandos: [
        ["ss -tulpen / netstat -tulnp", "Ver puertos TCP/UDP en escucha y el proceso que los abre"],
        ["lsof -nP -iTCP -sTCP:LISTEN", "Procesos con sockets TCP en escucha"],
        ["telnet host puerto", "Comprobar si un puerto TCP responde (en claro)"],
        ["nc -vz host 20-30", "Comprobar puertos con netcat sin enviar datos"],
        ["nc -l 4444", "Escuchar en un puerto (prueba)"],
        ["nmap -sS / -sT / -sU host", "Escaneo SYN / connect / UDP"],
        ["nmap -sn 192.0.2.0/24", "Descubrir hosts activos sin escanear puertos"],
        ["nmap -sV -O / nmap -A host", "Detectar versiones y SO / detección agresiva"],
        ["snort -i eth0 -c /etc/snort/snort.conf", "Ejecutar Snort como NIDS en una interfaz"],
        ["fail2ban-client status sshd", "Estado del jail sshd e IPs baneadas"],
        ["fail2ban-client set sshd unbanip IP", "Desbanear una IP"],
        ["openvas-setup / gvm-setup", "Preparar OpenVAS (libro) / Greenbone actual"],
        ["sysctl -w net.ipv4.ip_forward=1", "Activar el reenvío IPv4 (router)"],
        ["sysctl -p", "Cargar /etc/sysctl.conf (o el fichero indicado)"],
        ["ip route add red via gw / route -n", "Añadir ruta / ver tabla de rutas (clásico)"],
        ["iptables -L -n -v --line-numbers", "Listar reglas con contadores y números"],
        ["iptables -A INPUT -p tcp --dport 22 -j ACCEPT", "Permitir SSH entrante"],
        ["iptables -P INPUT DROP", "Política por defecto de la cadena"],
        ["iptables -F / -D INPUT 3 / -I INPUT 1", "Vaciar / borrar regla 3 / insertar al principio"],
        ["iptables -t nat -A POSTROUTING -o eth0 -j MASQUERADE", "NAT de salida para la LAN"],
        ["iptables -t nat -A PREROUTING -p tcp --dport 8080 -j DNAT --to-destination IP:80", "Redirección de puertos hacia un host interno"],
        ["iptables-save > fichero / iptables-restore < fichero", "Guardar / recargar reglas"],
        ["ip6tables, ip6tables-save, ip6tables-restore", "Equivalentes para IPv6"],
        ["sshd -t", "Comprobar la sintaxis de sshd_config"],
        ["ssh -p 2222 -i clave usuario@host", "Conectar con otro puerto y otra clave"],
        ["ssh-keygen -t ed25519", "Generar un par de claves de usuario"],
        ["ssh-keygen -lf fichero.pub / ssh-keygen -R host", "Ver huella / borrar host de known_hosts"],
        ["ssh-copy-id usuario@host", "Instalar la clave pública en authorized_keys remoto"],
        ["ssh-agent / ssh-add", "Agente de claves / añadirle una clave"],
        ["ssh -L / -R / -D", "Túnel local / remoto / proxy SOCKS"],
        ["scp -P puerto origen destino / sftp", "Copiar ficheros sobre SSH / sesión SFTP"],
        ["openvpn --genkey --secret static.key", "Generar clave estática compartida"],
        ["openvpn /etc/openvpn/server.conf", "Arrancar OpenVPN con una configuración"],
        ["systemctl start openvpn@server", "Arrancar OpenVPN como servicio (usa server.conf)"]
    ],
    ficheros: [
        ["/etc/services", "Nombres de servicio y su puerto/protocolo"],
        ["/proc/sys/net/ipv4/ip_forward", "Reenvío IPv4 (1 = router)"],
        ["/proc/sys/net/ipv4/", "Parámetros IPv4 del kernel (rp_filter, tcp_syncookies...)"],
        ["/proc/sys/net/ipv6/conf/all/forwarding", "Reenvío IPv6"],
        ["/etc/sysctl.conf, /etc/sysctl.d/", "Parámetros del kernel persistentes"],
        ["/etc/iptables/rules.v4, rules.v6", "Reglas guardadas en Debian (iptables-persistent)"],
        ["/etc/sysconfig/iptables, ip6tables", "Reglas guardadas en RHEL clásico"],
        ["/etc/ssh/", "Directorio de configuración y claves de host de OpenSSH"],
        ["/etc/ssh/sshd_config", "Configuración del servidor SSH"],
        ["/etc/ssh/ssh_config", "Configuración global del cliente SSH"],
        ["/etc/ssh/ssh_host_*_key(.pub)", "Claves privadas/públicas de host del servidor"],
        ["~/.ssh/config", "Configuración personal del cliente SSH"],
        ["~/.ssh/id_ed25519, id_rsa (.pub)", "Claves privada y pública del usuario"],
        ["~/.ssh/authorized_keys", "Claves públicas autorizadas para entrar en esa cuenta"],
        ["~/.ssh/known_hosts, /etc/ssh/ssh_known_hosts", "Claves de host de servidores conocidos"],
        ["/etc/fail2ban/jail.conf, jail.local, filter.d/", "Configuración de fail2ban (editar jail.local)"],
        ["/etc/snort/snort.conf, /etc/snort/rules/", "Configuración y reglas de Snort"],
        ["/etc/openvpn/", "Configuraciones (.conf), certificados y claves de OpenVPN"],
        ["/var/log/auth.log, /var/log/secure", "Registros de autenticación (SSH, sudo)"]
    ],
    trampas: [
        "Confundir sshd_config (servidor) con ssh_config (cliente).",
        "Creer que la clave pública va en known_hosts: va en authorized_keys; known_hosts guarda claves de servidores.",
        "Usar -p para el puerto en scp: en scp es -P mayúscula (en ssh es -p).",
        "Pensar que iptables -F restablece la política: solo vacía reglas, la política DROP se mantiene.",
        "Colocar DNAT en POSTROUTING o SNAT/MASQUERADE en PREROUTING.",
        "Filtrar el tráfico de un router en INPUT en vez de en FORWARD.",
        "Olvidar ip_forward=1 o las reglas FORWARD al montar NAT.",
        "Suponer que las reglas de iptables persisten tras reiniciar o que también filtran IPv6.",
        "Confundir DROP (sin respuesta, timeout) con REJECT (respuesta de error).",
        "Creer que LOG detiene la evaluación: no es terminal.",
        "Confundir Snort (tráfico), fail2ban (logs) y OpenVAS (vulnerabilidades) con nmap (puertos).",
        "Equivocar el rango privado 172.16.0.0/12 o confundir fe80::/10 (link-local) con fc00::/7 (ULA).",
        "Confundir tun (capa 3) con tap (capa 2), o creer que una VPN levantada garantiza acceso a toda la red remota.",
        "Recargar sshd con un cambio sin probar en otra sesión: puedes perder el acceso remoto.",
        "Pensar que el certificado .crt es secreto: lo secreto es la clave privada .key."
    ],
    repaso: [
        ["Rangos IPv4 privados", "10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16"],
        ["Prefijos IPv6 link-local y ULA", "fe80::/10 y fc00::/7 (fd00::/8 en la práctica)"],
        ["Cómo activar el reenvío IPv4", "sysctl -w net.ipv4.ip_forward=1 o escribir 1 en /proc/sys/net/ipv4/ip_forward"],
        ["Tablas principales de iptables", "filter, nat, mangle (y raw)"],
        ["Cadena para tráfico que atraviesa el router", "FORWARD"],
        ["Dónde se aplican DNAT y MASQUERADE", "DNAT en PREROUTING, MASQUERADE/SNAT en POSTROUTING"],
        ["MASQUERADE frente a SNAT", "MASQUERADE usa la IP actual de la interfaz (dinámica); SNAT una IP fija con --to-source"],
        ["Cómo guardar y recargar reglas", "iptables-save > fichero e iptables-restore < fichero"],
        ["Diferencia entre -A e -I", "-A añade al final; -I inserta (por defecto al principio)"],
        ["Herramienta para escanear puertos y servicios", "nmap"],
        ["Herramienta que banea IPs leyendo logs", "fail2ban"],
        ["IDS de red basado en reglas", "Snort"],
        ["Escáner de vulnerabilidades del objetivo", "OpenVAS (Greenbone/GVM)"],
        ["Fuentes de alertas citadas", "CERT/US-CERT, SANS, Bugtraq"],
        ["Fichero de configuración del servidor SSH", "/etc/ssh/sshd_config"],
        ["Directiva para prohibir el login de root", "PermitRootLogin no"],
        ["Directiva para permitir solo ciertos usuarios", "AllowUsers"],
        ["Directiva para desactivar contraseñas", "PasswordAuthentication no (con PubkeyAuthentication yes)"],
        ["¿Dónde va la clave pública del usuario?", "En ~/.ssh/authorized_keys de la cuenta en el servidor"],
        ["¿Para qué sirve ssh-agent?", "Guardar claves privadas descifradas para no repetir la passphrase"],
        ["ssh -L 8080:localhost:80 host", "El puerto 8080 local llega al puerto 80 del servidor a través de SSH"],
        ["Protección al tocar sshd_config remotamente", "sshd -t y mantener otra sesión abierta mientras pruebas una nueva"],
        ["Puerto por defecto de OpenVPN", "UDP 1194"],
        ["tun frente a tap", "tun = capa 3 (IP enrutado); tap = capa 2 (Ethernet en puente)"],
        ["Cómo generar una clave estática OpenVPN", "openvpn --genkey --secret static.key"]
    ]
});
