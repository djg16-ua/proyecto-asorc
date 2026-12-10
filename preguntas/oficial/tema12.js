registrarPreguntas("oficial", 12, [
    // --- 212.1 CONFIGURACIÓN DEL ENRUTADOR (iptables, NAT) ---
    {
        objetivo: "212.1",
        text: "Un servidor Linux debe actuar como router entre dos redes. ¿Qué comando activa el reenvío de paquetes IPv4 de forma inmediata (sin reiniciar)?",
        options: [
            "`echo 1 > /proc/sys/net/ipv4/ip_forward`",
            "`echo 1 > /proc/sys/net/ipv4/tcp_syncookies`",
            "`echo 0 > /proc/sys/net/ipv4/ip_forward`",
            "`echo 1 > /proc/sys/net/ipv4/icmp_echo_ignore_all`"
        ],
        correct: 0,
        justification: "El valor 1 en /proc/sys/net/ipv4/ip_forward habilita el reenvío IP en caliente. Para que sea persistente se añade `net.ipv4.ip_forward = 1` a /etc/sysctl.conf."
    },
    {
        objetivo: "212.1",
        text: "La LAN 192.168.1.0/24 sale a Internet por `eth0`, que recibe una IP dinámica del proveedor. ¿Qué regla permite que los equipos de la LAN naveguen compartiendo esa IP?",
        options: [
            "`iptables -t nat -A PREROUTING -i eth0 -j MASQUERADE`",
            "`iptables -t nat -A POSTROUTING -o eth0 -j MASQUERADE`",
            "`iptables -t filter -A FORWARD -o eth0 -j MASQUERADE`",
            "`iptables -t mangle -A POSTROUTING -o eth0 -j MASQUERADE`"
        ],
        correct: 1,
        justification: "MASQUERADE es un tipo de SNAT para IPs dinámicas; solo es válido en la tabla nat y en la cadena POSTROUTING, filtrando por interfaz de salida (-o)."
    },
    {
        objetivo: "212.1",
        text: "Se quiere que las conexiones TCP que llegan al puerto 80 de la interfaz externa `eth0` del router se redirijan al servidor interno 192.168.1.10, puerto 8080. ¿Qué regla lo hace?",
        options: [
            "`iptables -t nat -A POSTROUTING -o eth0 -p tcp --dport 80 -j DNAT --to-destination 192.168.1.10:8080`",
            "`iptables -t nat -A PREROUTING -i eth0 -p tcp --dport 80 -j SNAT --to-source 192.168.1.10:8080`",
            "`iptables -t nat -A PREROUTING -i eth0 -p tcp --dport 80 -j DNAT --to-destination 192.168.1.10:8080`",
            "`iptables -t filter -A FORWARD -i eth0 -p tcp --dport 80 -j DNAT --to-destination 192.168.1.10:8080`"
        ],
        correct: 2,
        justification: "La redirección de puertos se hace cambiando el destino (DNAT) antes de la decisión de enrutamiento, es decir, en nat/PREROUTING. Además, la cadena FORWARD debe permitir ese tráfico y ip_forward debe estar activo."
    },
    {
        objetivo: "212.1",
        text: "¿Cuáles de los siguientes rangos son direcciones IPv4 privadas según la RFC 1918? (Elige DOS)",
        options: [
            "172.16.0.0/12",
            "192.168.0.0/16",
            "169.254.0.0/16",
            "100.64.0.0/10",
            "172.32.0.0/16"
        ],
        correct: [0, 1],
        justification: "Los rangos privados RFC 1918 son 10.0.0.0/8, 172.16.0.0/12 (172.16-172.31) y 192.168.0.0/16. 169.254.0.0/16 es enlace local (APIPA) y 100.64.0.0/10 es el espacio compartido de CGNAT."
    },
    {
        objetivo: "212.1",
        tipo: "texto",
        text: "Escribe el comando (solo el nombre) que vuelca por la salida estándar todas las reglas de iptables activas, en un formato que después se puede volver a cargar.",
        answers: ["iptables-save"],
        justification: "`iptables-save > fichero` guarda las reglas activas; `iptables-restore < fichero` las vuelve a cargar."
    },
    {
        objetivo: "212.1",
        text: "¿Qué comando establece DROP como política por defecto de la cadena INPUT de la tabla filter?",
        options: [
            "`iptables -A INPUT -P DROP`",
            "`iptables -F INPUT DROP`",
            "`iptables -P INPUT DROP`",
            "`iptables -D INPUT DROP`"
        ],
        correct: 2,
        justification: "La opción -P (policy) fija la política por defecto de una cadena integrada. -A añade reglas, -D las borra y -F las vacía."
    },
    {
        objetivo: "212.1",
        text: "Con la política de INPUT en DROP, el servidor no recibe las respuestas a las conexiones que él mismo inicia (por ejemplo, consultas DNS o descargas). ¿Qué regla soluciona el problema sin abrir puertos a conexiones nuevas?",
        options: [
            "`iptables -A INPUT -m state --state NEW,INVALID -j ACCEPT`",
            "`iptables -A INPUT -m state --state ESTABLISHED,RELATED -j ACCEPT`",
            "`iptables -A OUTPUT -m state --state ESTABLISHED,RELATED -j DROP`",
            "`iptables -A INPUT -p tcp --syn -j ACCEPT`"
        ],
        correct: 1,
        justification: "El seguimiento de conexiones (conntrack) marca como ESTABLISHED o RELATED los paquetes de respuesta a conexiones ya existentes; aceptarlos permite el tráfico de vuelta sin aceptar conexiones NEW."
    },
    {
        objetivo: "212.1",
        text: "¿Cuál es la diferencia entre los objetivos DROP y REJECT de iptables?",
        options: [
            "DROP descarta el paquete en silencio; REJECT lo descarta y envía al origen un mensaje de error (ICMP o TCP RST)",
            "DROP descarta el paquete y envía un ICMP al origen; REJECT lo descarta sin responder",
            "DROP solo se puede usar como política por defecto; REJECT solo dentro de reglas en la tabla nat",
            "DROP registra el paquete en el log del kernel; REJECT lo descarta sin dejar ningún registro"
        ],
        correct: 0,
        justification: "REJECT informa al emisor (por defecto icmp-port-unreachable, o tcp-reset con --reject-with). DROP no responde, por lo que el cliente espera hasta agotar el tiempo."
    },

    // --- 212.3 SECURE SHELL (SSH) ---
    {
        objetivo: "212.3",
        text: "¿Qué línea de /etc/ssh/sshd_config impide totalmente que el usuario root inicie sesión por SSH?",
        options: [
            "`PermitRootLogin no`",
            "`AllowRoot no`",
            "`DenyRoot yes`",
            "`RootLogin disabled`"
        ],
        correct: 0,
        justification: "La directiva PermitRootLogin acepta yes, no, prohibit-password (antes without-password) y forced-commands-only. Con `no`, root no puede entrar por ningún método."
    },
    {
        objetivo: "212.3",
        tipo: "texto",
        text: "Escribe la ruta del archivo, en el directorio personal del usuario del servidor, donde se guardan las claves públicas autorizadas para iniciar sesión con ese usuario.",
        answers: ["~/.ssh/authorized_keys", ".ssh/authorized_keys", "$HOME/.ssh/authorized_keys", "authorized_keys"],
        justification: "sshd busca por defecto las claves públicas permitidas en ~/.ssh/authorized_keys (directiva AuthorizedKeysFile), una por línea."
    },
    {
        objetivo: "212.3",
        text: "Un administrador ejecuta en su portátil:\n```bash\nssh -L 8080:intranet.local:80 admin@pasarela.example.com\n```\n¿Qué consigue?",
        options: [
            "Que pasarela.example.com escuche en su puerto 8080 y reenvíe las conexiones al puerto 80 del portátil",
            "Que el portátil actúe como proxy SOCKS en el puerto 8080 para cualquier destino",
            "Que las conexiones a localhost:8080 del portátil lleguen, cifradas a través de la pasarela, al puerto 80 de intranet.local",
            "Que intranet.local abra un túnel inverso hacia el puerto 8080 de pasarela.example.com"
        ],
        correct: 2,
        justification: "-L puerto_local:host:puerto crea un reenvío local: el cliente escucha en el puerto local y el servidor SSH conecta con host:puerto (el nombre se resuelve desde la pasarela)."
    },
    {
        objetivo: "212.3",
        text: "Se quiere que sshd acepte solo autenticación por clave pública y rechace las contraseñas. ¿Qué dos directivas de sshd_config hay que configurar? (Elige DOS)",
        options: [
            "`PasswordAuthentication no`",
            "`PubkeyAuthentication yes`",
            "`PermitEmptyPasswords yes`",
            "`ChallengeResponseAuthentication yes`",
            "`UsePrivilegeSeparation no`"
        ],
        correct: [0, 1],
        justification: "PubkeyAuthentication yes habilita las claves y PasswordAuthentication no deshabilita las contraseñas. Activar ChallengeResponseAuthentication permitiría pedir la contraseña por teclado interactivo."
    },
    {
        objetivo: "212.3",
        tipo: "texto",
        text: "Escribe el comando (solo el nombre) que copia la clave pública del usuario al archivo authorized_keys de un servidor remoto, creando el directorio ~/.ssh con los permisos correctos si no existe.",
        answers: ["ssh-copy-id"],
        justification: "`ssh-copy-id usuario@servidor` añade la clave pública (por defecto ~/.ssh/id_*.pub) al ~/.ssh/authorized_keys remoto."
    },
    {
        objetivo: "212.3",
        text: "sshd_config contiene la línea:\n```bash\nAllowUsers ana luis@192.168.1.*\n```\n¿Qué efecto tiene?",
        options: [
            "Ana y Luis pueden entrar desde cualquier sitio; los demás usuarios solo desde 192.168.1.0/24",
            "Ana puede entrar desde cualquier origen, Luis solo desde 192.168.1.x y ningún otro usuario puede iniciar sesión",
            "Todos los usuarios pueden entrar, pero Ana y Luis solo desde la red 192.168.1.0/24",
            "Ana y Luis quedan bloqueados cuando se conectan desde la red 192.168.1.0/24"
        ],
        correct: 1,
        justification: "Si AllowUsers está presente, solo se admiten los usuarios que coinciden con algún patrón. El formato USUARIO@HOST limita además el origen de la conexión."
    },
    {
        objetivo: "212.3",
        text: "Tras reinstalar un servidor, el cliente muestra al conectarse `WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!`. ¿En qué archivo del cliente está guardada la clave de host antigua que provoca el aviso?",
        options: [
            "~/.ssh/authorized_keys",
            "/etc/ssh/ssh_host_rsa_key.pub",
            "~/.ssh/id_rsa.pub",
            "~/.ssh/known_hosts"
        ],
        correct: 3,
        justification: "El cliente guarda en ~/.ssh/known_hosts (y en /etc/ssh/ssh_known_hosts a nivel global) las claves públicas de los servidores. Si la clave del servidor cambia, ya no coincide y aparece el aviso."
    },
    {
        objetivo: "212.3",
        text: "¿Para qué se usa el comando `ssh-add`?",
        options: [
            "Para añadir la clave pública del usuario al authorized_keys del servidor remoto",
            "Para cargar claves privadas en ssh-agent y no tener que escribir la frase de paso en cada conexión",
            "Para registrar la clave de host de un servidor en el archivo known_hosts",
            "Para añadir un usuario nuevo a la directiva AllowUsers de sshd_config"
        ],
        correct: 1,
        justification: "ssh-agent guarda en memoria las claves privadas descifradas; ssh-add le entrega las claves (pide la frase de paso una sola vez) y ssh las usa a través del agente."
    },
    {
        objetivo: "212.3",
        text: "Un administrador va a cambiar sshd_config en un servidor remoto al que solo puede acceder por SSH. ¿Qué precaución es la más adecuada para no quedarse sin acceso?",
        options: [
            "Cerrar todas las sesiones antes de reiniciar sshd para evitar conflictos de configuración",
            "Desactivar temporalmente el cortafuegos mientras se edita el archivo",
            "Mantener abierta la sesión actual, recargar sshd y comprobar el acceso abriendo una conexión nueva antes de cerrarla",
            "Cambiar el puerto a 22 en ssh_config del cliente antes de reiniciar el servidor"
        ],
        correct: 2,
        justification: "Recargar o reiniciar sshd no corta las sesiones ya establecidas. Si la conexión nueva falla, la sesión que sigue abierta permite corregir el error."
    },
    {
        objetivo: "212.3",
        text: "En versiones de OpenSSH que aún la admiten, ¿qué directiva de sshd_config limita el servidor a la versión 2 del protocolo SSH?",
        options: [
            "`Version 2`",
            "`SSHProtocol v2only`",
            "`Protocol 2`",
            "`ProtocolVersion 2`"
        ],
        correct: 2,
        justification: "`Protocol 2` desactiva el inseguro SSHv1. En OpenSSH moderno ya no se admite SSHv1 y la directiva se ignora, pero aparece en los objetivos del examen."
    },

    // --- 212.4 TAREAS DE SEGURIDAD ---
    {
        objetivo: "212.4",
        text: "¿Qué opción de nmap realiza un escaneo TCP SYN (semiabierto), que no completa el saludo de tres vías?",
        options: [
            "`-sT`",
            "`-sU`",
            "`-sS`",
            "`-sn`"
        ],
        correct: 2,
        justification: "-sS envía SYN y, si recibe SYN/ACK, responde con RST sin completar la conexión; requiere privilegios de root. -sT completa la conexión, -sU escanea UDP y -sn solo descubre hosts."
    },
    {
        objetivo: "212.4",
        text: "¿Qué hace fail2ban?",
        options: [
            "Analiza el tráfico de red en tiempo real comparándolo con firmas de ataques conocidos",
            "Revisa los logs en busca de fallos repetidos desde una misma IP y la bloquea temporalmente, por ejemplo con reglas de iptables",
            "Escanea los equipos de la red en busca de vulnerabilidades publicadas como CVE",
            "Comprueba periódicamente la integridad de los binarios del sistema con sumas de verificación"
        ],
        correct: 1,
        justification: "fail2ban vigila logs (por ejemplo, los intentos fallidos de sshd) y, cuando una IP supera el número de fallos permitido, ejecuta una acción de bloqueo, normalmente una regla del cortafuegos."
    },
    {
        objetivo: "212.4",
        text: "Un administrador quiere estar al día de las alertas y vulnerabilidades de seguridad publicadas. ¿Qué dos fuentes son adecuadas? (Elige DOS)",
        options: [
            "Bugtraq",
            "CERT (por ejemplo, US-CERT)",
            "Netfilter",
            "Postfix",
            "Kerberos"
        ],
        correct: [0, 1],
        justification: "Bugtraq (lista de full disclosure de SecurityFocus) y los CERT publican avisos de seguridad. Netfilter, Postfix y Kerberos son software, no fuentes de alertas."
    },
    {
        objetivo: "212.4",
        text: "¿Qué tipo de herramienta es Snort?",
        options: [
            "Un escáner de vulnerabilidades con interfaz web",
            "Un comprobador de integridad de archivos (HIDS)",
            "Un sistema de detección de intrusos de red (NIDS)",
            "Un gestor de reglas de cortafuegos basado en logs"
        ],
        correct: 2,
        justification: "Snort captura el tráfico de red y lo compara con reglas para generar alertas; además puede funcionar como sniffer o registrador de paquetes."
    },
    {
        objetivo: "212.4",
        text: "¿Cuál es la función principal de OpenVAS?",
        options: [
            "Escanear sistemas en busca de vulnerabilidades conocidas a partir de una base de pruebas que se actualiza",
            "Crear túneles cifrados entre dos redes remotas",
            "Bloquear direcciones IP tras varios intentos de autenticación fallidos",
            "Capturar paquetes para analizarlos después con Wireshark"
        ],
        correct: 0,
        justification: "OpenVAS (Open Vulnerability Assessment System) es un escáner de vulnerabilidades de código abierto mantenido por Greenbone, con pruebas (NVT) que se actualizan."
    },
    {
        objetivo: "212.4",
        tipo: "texto",
        text: "Escribe el comando (solo el nombre) de la utilidad conocida como la navaja suiza de TCP/IP, que puede abrir un puerto en escucha con `-l` o conectarse a un puerto remoto para probarlo.",
        answers: ["nc", "netcat", "ncat"],
        justification: "netcat (nc) lee y escribe datos por conexiones TCP/UDP: `nc -l 1234` escucha y `nc host 25` conecta. También sirve para escanear puertos con -z."
    },
    {
        objetivo: "212.4",
        text: "Un administrador ejecuta `telnet mail.example.com 25` y recibe una línea que empieza por `220`. ¿Qué ha comprobado?",
        options: [
            "Que el servidor admite inicio de sesión remoto por Telnet",
            "Que el puerto 25 está filtrado por un cortafuegos",
            "Que el servidor de correo requiere TLS obligatoriamente",
            "Que el puerto TCP 25 está abierto y el servicio SMTP responde con su banner"
        ],
        correct: 3,
        justification: "telnet sirve como cliente TCP genérico: si la conexión se establece y llega el banner 220, hay un servicio SMTP escuchando en ese puerto."
    },

    // --- 212.5 OpenVPN ---
    {
        objetivo: "212.5",
        text: "¿Qué puerto y protocolo usa OpenVPN por defecto?",
        options: [
            "1194/UDP",
            "1194/TCP",
            "443/TCP",
            "500/UDP"
        ],
        correct: 0,
        justification: "OpenVPN usa por defecto el puerto 1194 con UDP (directivas `port 1194` y `proto udp`). 500/UDP es IKE (IPsec)."
    },
    {
        objetivo: "212.5",
        text: "¿Cuál es la diferencia entre `dev tun` y `dev tap` en OpenVPN?",
        options: [
            "tun cifra con TLS y tap con clave estática",
            "tun crea un túnel de capa 3 (paquetes IP enrutados); tap crea un dispositivo Ethernet de capa 2 que permite hacer puente",
            "tun solo funciona con TCP y tap solo con UDP",
            "tun se usa en el servidor y tap obligatoriamente en los clientes"
        ],
        correct: 1,
        justification: "tun es una interfaz virtual punto a punto que transporta IP (enrutamiento); tap emula una tarjeta Ethernet y transporta tramas (bridging, broadcast, protocolos no IP)."
    },
    {
        objetivo: "212.5",
        tipo: "texto",
        text: "Escribe la ruta del directorio donde se guardan por defecto los archivos de configuración de OpenVPN (por ejemplo, server.conf y client.conf).",
        answers: ["/etc/openvpn", "/etc/openvpn/"],
        justification: "Los archivos de configuración están en /etc/openvpn/ (en algunas distribuciones, en los subdirectorios server/ y client/)."
    },
    {
        objetivo: "212.5",
        text: "En una configuración clásica de servidor OpenVPN con PKI (TLS), además de `cert` y `key`, ¿qué dos directivas apuntan a archivos necesarios? (Elige DOS)",
        options: [
            "`ca`",
            "`dh`",
            "`remote`",
            "`nobind`",
            "`secret`"
        ],
        correct: [0, 1],
        justification: "El servidor necesita el certificado de la CA (ca) para validar a los clientes y los parámetros Diffie-Hellman (dh). `secret` es para el modo de clave estática y `remote`/`nobind` son directivas de cliente."
    },
    {
        objetivo: "212.5",
        text: "¿Qué directiva del archivo de configuración del cliente OpenVPN indica a qué servidor conectarse?",
        options: [
            "`server vpn.example.com 1194`",
            "`connect vpn.example.com 1194`",
            "`peer vpn.example.com 1194`",
            "`remote vpn.example.com 1194`"
        ],
        correct: 3,
        justification: "`remote host [puerto]` indica el servidor; puede haber varias líneas remote para tener servidores alternativos. `server` es la directiva de servidor que define la subred de la VPN."
    }
]);
