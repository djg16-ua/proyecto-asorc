registrarPreguntas("extendido", 12, [
    // --- 212.1 CONFIGURACIÓN DEL ENRUTADOR (iptables, NAT) ---
    {
        objetivo: "212.1",
        text: "Dada la salida de `iptables -L INPUT -n --line-numbers`:\n```bash\nChain INPUT (policy DROP)\nnum  target  prot opt source          destination\n1    ACCEPT  all  --  0.0.0.0/0       0.0.0.0/0     state RELATED,ESTABLISHED\n2    ACCEPT  tcp  --  192.168.1.0/24  0.0.0.0/0     tcp dpt:22\n3    DROP    tcp  --  0.0.0.0/0       0.0.0.0/0     tcp dpt:22\n4    ACCEPT  tcp  --  0.0.0.0/0       0.0.0.0/0     tcp dpt:80\n```\n¿Qué ocurre con una conexión SSH nueva desde 10.0.0.5?",
        options: [
            "Se acepta por la regla 1, porque el host la ha solicitado",
            "Se acepta por la regla 2, porque el puerto de destino es el 22",
            "Se descarta por la regla 3",
            "Se acepta por la regla 4 y luego se descarta por la política"
        ],
        correct: 2,
        justification: "Una conexión nueva no es ESTABLISHED/RELATED, y 10.0.0.5 no pertenece a 192.168.1.0/24; la primera regla que coincide es la 3 (DROP al puerto 22)."
    },
    {
        objetivo: "212.1",
        text: "INPUT ya tiene una regla que acepta todo el tráfico TCP al puerto 80. Se quiere bloquear inmediatamente la IP 203.0.113.7, que está atacando el servidor web. ¿Qué comando es efectivo?",
        options: [
            "`iptables -A INPUT -s 203.0.113.7 -j DROP`",
            "`iptables -I INPUT 1 -s 203.0.113.7 -j DROP`",
            "`iptables -P INPUT -s 203.0.113.7 DROP`",
            "`iptables -A INPUT -d 203.0.113.7 -j DROP`"
        ],
        correct: 1,
        justification: "Las reglas se evalúan en orden y gana la primera que coincide. -A añade al final, después del ACCEPT del puerto 80; -I INPUT 1 inserta la regla en la primera posición."
    },
    {
        objetivo: "212.1",
        text: "¿Qué hace `iptables -D INPUT 3`?",
        options: [
            "Pone a cero los contadores de la regla 3 de INPUT",
            "Borra la regla número 3 de la cadena INPUT de la tabla filter",
            "Inserta una regla DROP en la posición 3 de INPUT",
            "Borra las tres primeras reglas de la cadena INPUT"
        ],
        correct: 1,
        justification: "-D borra una regla indicándola por su número (visible con --line-numbers) o repitiendo la especificación exacta de la regla."
    },
    {
        objetivo: "212.1",
        text: "Un administrador conectado por SSH a un servidor con la política de INPUT en DROP ejecuta `iptables -F`. ¿Qué sucede?",
        options: [
            "Se borran todas las reglas y la política vuelve a ACCEPT, así que la sesión sigue funcionando",
            "Solo se borran las cadenas definidas por el usuario y la sesión sigue funcionando",
            "Se borran las reglas de la tabla filter pero la política sigue en DROP, de modo que el administrador pierde la conexión",
            "No ocurre nada hasta ejecutar `iptables-save`"
        ],
        correct: 2,
        justification: "-F (flush) vacía las reglas pero no cambia la política por defecto. Sin la regla que aceptaba SSH o el tráfico establecido, la política DROP corta la sesión."
    },
    {
        objetivo: "212.1",
        text: "¿Qué tabla de iptables se usa para modificar campos de la cabecera como TTL o TOS, o para marcar paquetes (MARK)?",
        options: [
            "filter",
            "nat",
            "mangle",
            "raw"
        ],
        correct: 2,
        justification: "La tabla mangle sirve para alterar paquetes (TOS, TTL, MARK). filter decide si se aceptan, nat traduce direcciones y raw se usa para excluir paquetes del seguimiento de conexiones (NOTRACK)."
    },
    {
        objetivo: "212.1",
        text: "Un router Linux separa la LAN de Internet. ¿En qué tabla y cadena se filtran los paquetes que lo atraviesan entre ambas redes, sin ir dirigidos al propio router?",
        options: [
            "filter / INPUT",
            "filter / FORWARD",
            "nat / OUTPUT",
            "mangle / INPUT"
        ],
        correct: 1,
        justification: "INPUT procesa lo dirigido al propio host, OUTPUT lo que genera el host y FORWARD lo que se enruta a través de él. El filtrado se hace en la tabla filter."
    },
    {
        objetivo: "212.1",
        text: "El router tiene una IP pública fija (198.51.100.20) en `eth0`. ¿Cuál es la opción de NAT de salida más adecuada y por qué?",
        options: [
            "`-j MASQUERADE`, porque es la única que funciona con IPs fijas",
            "`-j DNAT --to-destination 198.51.100.20`, porque cambia la dirección de origen",
            "`-j SNAT --to-source 198.51.100.20` en POSTROUTING, porque con IP fija evita consultar la IP de la interfaz en cada conexión",
            "`-j REDIRECT --to-ports 198.51.100.20` en PREROUTING"
        ],
        correct: 2,
        justification: "SNAT fija una dirección de origen concreta y es más eficiente con IP estática. MASQUERADE toma la IP de la interfaz en cada conexión y olvida las conexiones si la interfaz cae, lo que conviene con IP dinámica."
    },
    {
        objetivo: "212.1",
        text: "Respecto al direccionamiento IPv6, ¿qué dos afirmaciones son correctas? (Elige DOS)",
        options: [
            "fe80::/10 corresponde a las direcciones de enlace local",
            "fc00::/7 corresponde a las direcciones locales únicas (ULA)",
            "2001:db8::/32 corresponde a las direcciones locales únicas (ULA)",
            "::1/128 es una dirección de enlace local",
            "ff00::/8 corresponde a las direcciones privadas de sitio"
        ],
        correct: [0, 1],
        justification: "fe80::/10 es enlace local (no se enruta) y fc00::/7 (en la práctica fd00::/8) son las ULA, equivalentes a las privadas de IPv4. 2001:db8::/32 es de documentación, ::1 es loopback y ff00::/8 es multicast."
    },
    {
        objetivo: "212.1",
        tipo: "texto",
        text: "Escribe el nombre del parámetro del kernel que se añade a /etc/sysctl.conf (con valor 1) para activar el reenvío IPv4 de forma persistente.",
        answers: ["net.ipv4.ip_forward", "net.ipv4.ip_forward=1", "net.ipv4.ip_forward = 1"],
        justification: "`net.ipv4.ip_forward = 1` en /etc/sysctl.conf (o en /etc/sysctl.d/) se aplica al arrancar o con `sysctl -p`. Equivale a /proc/sys/net/ipv4/ip_forward."
    },
    {
        objetivo: "212.1",
        text: "Las reglas se guardaron con `iptables-save > /etc/iptables/rules.v4`. ¿Cómo se vuelven a cargar?",
        options: [
            "`iptables-save < /etc/iptables/rules.v4`",
            "`iptables-restore < /etc/iptables/rules.v4`",
            "`iptables-restore > /etc/iptables/rules.v4`",
            "`iptables -R /etc/iptables/rules.v4`"
        ],
        correct: 1,
        justification: "iptables-restore lee por la entrada estándar el formato que genera iptables-save. Por defecto sustituye las reglas de cada tabla incluida en el archivo (con -n las conserva)."
    },
    {
        objetivo: "212.1",
        tipo: "texto",
        text: "Escribe la ruta completa del archivo que asocia los nombres de servicio (como `ssh` o `smtp`) con su número de puerto y protocolo, y que permite escribir `--dport ssh` en una regla.",
        answers: ["/etc/services"],
        justification: "/etc/services traduce nombres de servicio a puertos (ssh 22/tcp, smtp 25/tcp...). iptables lo consulta al resolver nombres en --dport o --sport."
    },
    {
        objetivo: "212.1",
        text: "¿Qué hace la siguiente regla en un router cuya LAN está en `eth1` e Internet en `eth0`?\n```bash\niptables -A FORWARD -i eth1 -o eth0 -s 192.168.10.0/24 -p tcp --dport 25 -j REJECT --reject-with tcp-reset\n```",
        options: [
            "Impide que el router reciba correo desde Internet en el puerto 25",
            "Impide que los equipos de la LAN envíen SMTP directamente a Internet y les responde con un TCP RST",
            "Redirige el correo saliente de la LAN al servidor SMTP local",
            "Descarta en silencio todo el tráfico de la LAN hacia Internet excepto el SMTP"
        ],
        correct: 1,
        justification: "La regla afecta al tráfico reenviado de eth1 a eth0, con origen en la LAN y destino al puerto TCP 25. REJECT con tcp-reset cierra la conexión de inmediato en lugar de dejarla esperando."
    },
    {
        objetivo: "212.1",
        text: "¿Qué regla acepta en una sola línea el tráfico TCP entrante a los puertos 80 y 443?",
        options: [
            "`iptables -A INPUT -p tcp --dport 80,443 -j ACCEPT`",
            "`iptables -A INPUT -p tcp -m multiport --dports 80,443 -j ACCEPT`",
            "`iptables -A INPUT -p tcp --dport 80 --dport 443 -j ACCEPT`",
            "`iptables -A INPUT -p tcp -m state --dports 80,443 -j ACCEPT`"
        ],
        correct: 1,
        justification: "--dport solo admite un puerto o un rango (80:90). Para una lista de puertos separados por comas hace falta el módulo multiport con --dports."
    },
    {
        objetivo: "212.1",
        text: "Dadas estas dos reglas consecutivas:\n```bash\niptables -A INPUT -p tcp --dport 23 -j LOG --log-prefix \"TELNET: \"\niptables -A INPUT -p tcp --dport 23 -j DROP\n```\n¿Qué ocurre con un paquete dirigido al puerto 23?",
        options: [
            "Se registra en el log del kernel y la evaluación termina aceptándolo, porque LOG es un objetivo final",
            "Se descarta sin registrarse, porque DROP tiene prioridad sobre LOG",
            "Se registra en el log del kernel y sigue evaluándose, de modo que la regla siguiente lo descarta",
            "Se rechaza con un error de sintaxis, porque no se pueden encadenar dos reglas con el mismo puerto"
        ],
        correct: 2,
        justification: "LOG no es un objetivo final: escribe una entrada en el log del kernel (syslog/journal) y el paquete continúa por la cadena. Por eso se suele poner LOG justo antes de DROP."
    },
    {
        objetivo: "212.1",
        text: "¿Qué comando añade una ruta por defecto a través de la pasarela 192.168.1.1?",
        options: [
            "`ip route add default via 192.168.1.1`",
            "`ip addr add default via 192.168.1.1`",
            "`ip route add 0.0.0.0 gw 192.168.1.1`",
            "`ip link set default via 192.168.1.1`"
        ],
        correct: 0,
        justification: "Con iproute2 la sintaxis es `ip route add default via <pasarela>`. Con las net-tools antiguas sería `route add default gw 192.168.1.1`."
    },

    // --- 212.3 SECURE SHELL (SSH) ---
    {
        objetivo: "212.3",
        text: "Un usuario ejecuta `ssh-keygen -t ed25519` con las opciones por defecto. ¿Qué archivo debe acabar en el servidor remoto para iniciar sesión con la clave?",
        options: [
            "~/.ssh/id_ed25519",
            "~/.ssh/id_ed25519.pub",
            "/etc/ssh/ssh_host_ed25519_key",
            "~/.ssh/known_hosts"
        ],
        correct: 1,
        justification: "ssh-keygen crea la clave privada (id_ed25519), que nunca sale del cliente, y la pública (id_ed25519.pub), cuyo contenido se añade a ~/.ssh/authorized_keys en el servidor."
    },
    {
        objetivo: "212.3",
        text: "La autenticación por clave falla y el log de sshd muestra `Authentication refused: bad ownership or modes for directory /home/ana/.ssh`. ¿Cuál es la solución más probable?",
        options: [
            "`chmod 777 ~/.ssh` para que sshd pueda leer el directorio",
            "Poner `PermitRootLogin yes` en sshd_config",
            "`chmod 700 ~/.ssh` y `chmod 600 ~/.ssh/authorized_keys`, siendo ana la propietaria",
            "Volver a generar las claves de host con ssh-keygen"
        ],
        correct: 2,
        justification: "Con StrictModes yes (por defecto), sshd rechaza las claves si ~/.ssh, authorized_keys o el directorio personal tienen permisos de escritura para el grupo u otros usuarios o un propietario incorrecto."
    },
    {
        objetivo: "212.3",
        text: "Desde un equipo detrás de NAT se ejecuta:\n```bash\nssh -N -R 2222:localhost:22 usuario@servidor.publico\n```\n¿Qué permite?",
        options: [
            "Que en servidor.publico las conexiones a su puerto 2222 lleguen al puerto 22 del equipo detrás de NAT",
            "Que el equipo detrás de NAT acceda al puerto 2222 de servidor.publico a través de su puerto local 22",
            "Que servidor.publico funcione como proxy SOCKS en el puerto 2222",
            "Que sshd de servidor.publico pase a escuchar en el puerto 2222 en lugar del 22"
        ],
        correct: 0,
        justification: "-R crea un reenvío remoto: el servidor escucha en 2222 (por defecto solo en loopback, salvo GatewayPorts) y reenvía al localhost:22 del cliente. -N indica que no se ejecute ningún comando remoto."
    },
    {
        objetivo: "212.3",
        text: "¿Qué hace `ssh -D 1080 usuario@servidor`?",
        options: [
            "Ejecuta sshd en modo depuración en el puerto 1080",
            "Crea en el cliente un proxy SOCKS en el puerto 1080 cuyo tráfico sale a través de servidor",
            "Reenvía el puerto 1080 del servidor al mismo puerto del cliente",
            "Desactiva la compresión y limita el ancho de banda a 1080 kbit/s"
        ],
        correct: 1,
        justification: "-D activa el reenvío dinámico de puertos: el cliente escucha como proxy SOCKS y cada conexión se envía por el túnel hasta el servidor, que conecta con el destino solicitado."
    },
    {
        objetivo: "212.3",
        text: "Se quiere ejecutar aplicaciones gráficas de un servidor remoto mostrándolas en el escritorio local a través de SSH. ¿Qué dos elementos son necesarios? (Elige DOS)",
        options: [
            "`X11Forwarding yes` en /etc/ssh/sshd_config del servidor",
            "Conectar con `ssh -X` (o `-Y`) desde el cliente",
            "`PermitTunnel yes` en sshd_config del servidor",
            "Conectar con `ssh -L 6000:localhost:6000`",
            "`GatewayPorts yes` en sshd_config del servidor"
        ],
        correct: [0, 1],
        justification: "El servidor debe permitir el reenvío X11 (X11Forwarding yes) y el cliente debe solicitarlo con -X (o -Y, de confianza). ssh fija entonces DISPLAY en la sesión remota."
    },
    {
        objetivo: "212.3",
        text: "¿Qué diferencia hay entre /etc/ssh/ssh_config y /etc/ssh/sshd_config?",
        options: [
            "ssh_config es la configuración global del cliente ssh; sshd_config es la del demonio servidor sshd",
            "ssh_config es la configuración del servidor; sshd_config es la del cliente",
            "ssh_config contiene las claves de host y sshd_config las opciones",
            "Son el mismo archivo; sshd_config es un enlace simbólico por compatibilidad"
        ],
        correct: 0,
        justification: "La «d» de sshd_config es de daemon. Las opciones del cliente se leen de la línea de comandos, de ~/.ssh/config y de /etc/ssh/ssh_config, en ese orden de prioridad."
    },
    {
        objetivo: "212.3",
        text: "El archivo ~/.ssh/config de un usuario contiene:\n```bash\nHost web\n    HostName 203.0.113.10\n    User deploy\n    Port 2222\n    IdentityFile ~/.ssh/deploy_key\n```\n¿Qué hace `ssh web`?",
        options: [
            "Conecta al host llamado «web» resuelto por DNS, como el usuario actual y al puerto 22",
            "Conecta a 203.0.113.10, puerto 2222, como el usuario deploy y con la clave ~/.ssh/deploy_key",
            "Falla, porque Host solo admite direcciones IP",
            "Conecta a 203.0.113.10 como deploy, pero al puerto 22, porque Port solo se aplica a scp"
        ],
        correct: 1,
        justification: "Host define un alias y las opciones del bloque se aplican al conectar con ese nombre: HostName es el destino real, User el usuario remoto, Port el puerto e IdentityFile la clave privada."
    },
    {
        objetivo: "212.3",
        text: "¿Qué efecto tiene `PermitRootLogin prohibit-password` en sshd_config?",
        options: [
            "root no puede iniciar sesión de ninguna forma",
            "root puede iniciar sesión con contraseña pero no con clave",
            "root puede iniciar sesión con clave pública pero no con contraseña",
            "root puede iniciar sesión sin contraseña si la cuenta tiene una vacía"
        ],
        correct: 2,
        justification: "prohibit-password (antes without-password) desactiva para root la autenticación por contraseña y por teclado interactivo, pero permite las claves públicas."
    },
    {
        objetivo: "212.3",
        text: "sshd_config contiene `AllowGroups sshusers` y no hay ninguna directiva AllowUsers. ¿Quién puede iniciar sesión?",
        options: [
            "Todos los usuarios, pero los del grupo sshusers sin contraseña",
            "Solo los usuarios cuyo grupo principal o secundario sea sshusers",
            "Todos excepto los miembros del grupo sshusers",
            "Solo root y los miembros del grupo sshusers"
        ],
        correct: 1,
        justification: "AllowGroups admite solo a los usuarios que pertenecen (como grupo principal o suplementario) a alguno de los grupos indicados. Las directivas se procesan en el orden DenyUsers, AllowUsers, DenyGroups, AllowGroups."
    },
    {
        objetivo: "212.3",
        text: "sshd escucha en el puerto 2222. ¿Qué comando copia `informe.txt` a /tmp en ese servidor?",
        options: [
            "`scp -p 2222 informe.txt user@servidor:/tmp/`",
            "`scp -P 2222 informe.txt user@servidor:/tmp/`",
            "`scp --port=2222 informe.txt user@servidor:/tmp/`",
            "`scp informe.txt user@servidor:2222:/tmp/`"
        ],
        correct: 1,
        justification: "scp usa -P (mayúscula) para el puerto, ya que -p conserva fechas y permisos. En ssh, en cambio, el puerto se indica con -p minúscula."
    },
    {
        objetivo: "212.3",
        tipo: "texto",
        text: "Escribe el comando completo (con su opción) que genera todas las claves de host de sshd que falten en /etc/ssh, usando las rutas y parámetros por defecto.",
        answers: ["ssh-keygen -A", "/usr/bin/ssh-keygen -A"],
        justification: "`ssh-keygen -A` crea las claves de host (rsa, ecdsa, ed25519) que falten. Es útil tras clonar una máquina y borrar /etc/ssh/ssh_host_*."
    },
    {
        objetivo: "212.3",
        text: "Tras ejecutar `eval $(ssh-agent)`, ¿qué variable de entorno usan ssh y ssh-add para localizar el agente?",
        options: [
            "SSH_CLIENT",
            "SSH_AUTH_SOCK",
            "SSH_CONNECTION",
            "SSH_TTY"
        ],
        correct: 1,
        justification: "ssh-agent exporta SSH_AUTH_SOCK (ruta del socket UNIX) y SSH_AGENT_PID. SSH_CLIENT, SSH_CONNECTION y SSH_TTY los fija sshd en las sesiones remotas."
    },
    {
        objetivo: "212.3",
        text: "¿Qué comando muestra las huellas (fingerprints) de las claves cargadas actualmente en ssh-agent?",
        options: [
            "`ssh-add -l`",
            "`ssh-add -D`",
            "`ssh-agent -k`",
            "`ssh-keygen -l -f ~/.ssh/known_hosts`"
        ],
        correct: 0,
        justification: "`ssh-add -l` lista las identidades del agente (-L muestra las claves públicas completas). -D las borra todas y `ssh-agent -k` mata el agente."
    },
    {
        objetivo: "212.3",
        text: "La clave de host de srv1.example.com ha cambiado legítimamente. ¿Qué comando elimina la entrada antigua de ~/.ssh/known_hosts?",
        options: [
            "`ssh-keygen -R srv1.example.com`",
            "`ssh-add -d srv1.example.com`",
            "`ssh-keyscan -d srv1.example.com`",
            "`ssh -o RemoveHost=srv1.example.com`"
        ],
        correct: 0,
        justification: "`ssh-keygen -R host` borra del known_hosts las claves de ese host (también si los nombres están cifrados con HashKnownHosts). ssh-keyscan sirve para obtener las claves públicas de un servidor."
    },
    {
        objetivo: "212.3",
        text: "¿Qué comando cambia la frase de paso de una clave privada existente sin regenerar la clave?",
        options: [
            "`ssh-keygen -p -f ~/.ssh/id_rsa`",
            "`ssh-keygen -y -f ~/.ssh/id_rsa`",
            "`ssh-add -p ~/.ssh/id_rsa`",
            "`passwd --ssh ~/.ssh/id_rsa`"
        ],
        correct: 0,
        justification: "-p cambia la frase de paso de la clave privada. -y muestra la clave pública derivada de la privada."
    },
    {
        objetivo: "212.3",
        text: "En /etc/ssh/ssh_config se establece `StrictHostKeyChecking yes`. ¿Qué ocurre al conectar por primera vez a un servidor que no está en known_hosts?",
        options: [
            "La clave se añade automáticamente sin preguntar",
            "Se pregunta al usuario si quiere aceptar la clave",
            "La conexión se rechaza; la clave debe añadirse a known_hosts por otros medios",
            "Se conecta sin comprobar la clave y no la guarda"
        ],
        correct: 2,
        justification: "Con yes, ssh nunca añade claves automáticamente y rechaza los hosts desconocidos o con la clave cambiada. Con ask (por defecto) pregunta y con accept-new añade solo las claves nuevas."
    },
    {
        objetivo: "212.3",
        tipo: "texto",
        text: "Escribe el comando completo (con su opción) que comprueba la sintaxis de /etc/ssh/sshd_config y la validez de las claves sin reiniciar el servicio.",
        answers: ["sshd -t", "/usr/sbin/sshd -t", "sudo sshd -t"],
        justification: "`sshd -t` (test mode) valida la configuración y termina; `sshd -T` además muestra la configuración efectiva. Conviene usarlo antes de recargar sshd en remoto."
    },
    {
        objetivo: "212.3",
        text: "Al final de sshd_config se añade lo siguiente (la configuración global tiene `PasswordAuthentication no`):\n```bash\nMatch Address 192.168.1.0/24\n    PasswordAuthentication yes\n```\n¿Cuál es el resultado?",
        options: [
            "Nadie puede usar contraseña, porque la directiva global tiene prioridad",
            "Los clientes de 192.168.1.0/24 pueden autenticarse con contraseña; el resto no",
            "Solo los clientes de 192.168.1.0/24 pueden conectarse por SSH",
            "Los clientes de 192.168.1.0/24 solo pueden usar contraseña y no clave pública"
        ],
        correct: 1,
        justification: "Un bloque Match sustituye las directivas globales para las conexiones que cumplen la condición (User, Group, Address, Host...) hasta el siguiente Match o el final del archivo."
    },
    {
        objetivo: "212.3",
        text: "En el authorized_keys de un servidor aparece esta línea:\n```bash\nfrom=\"10.0.0.5\" ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAA... backup@nas\n```\n¿Qué significa?",
        options: [
            "Que la clave solo se acepta si la conexión procede de 10.0.0.5",
            "Que el servidor solo puede conectar con 10.0.0.5 usando esa clave",
            "Que la clave se reenvía automáticamente al host 10.0.0.5",
            "Que la clave caduca si no se usa desde 10.0.0.5 en 24 horas"
        ],
        correct: 0,
        justification: "Las opciones al inicio de una línea de authorized_keys limitan el uso de la clave: from= restringe el origen, command= fuerza un comando y no-port-forwarding prohíbe los túneles, entre otras."
    },
    {
        objetivo: "212.3",
        text: "¿Qué dos afirmaciones sobre los archivos de claves de OpenSSH son correctas? (Elige DOS)",
        options: [
            "La clave privada del usuario (por ejemplo, ~/.ssh/id_rsa) debe tener permisos 600 o más restrictivos",
            "~/.ssh/known_hosts contiene las claves públicas de host de los servidores a los que se ha conectado el usuario",
            "~/.ssh/authorized_keys contiene las claves privadas de los clientes autorizados",
            "/etc/ssh/ssh_host_rsa_key.pub debe mantenerse secreta y legible solo por root",
            "ssh-copy-id envía la clave privada del usuario al servidor remoto"
        ],
        correct: [0, 1],
        justification: "ssh se niega a usar una clave privada legible por otros usuarios, y known_hosts guarda las claves públicas de los servidores. authorized_keys y los .pub contienen solo claves públicas; ssh-copy-id copia la pública."
    },

    // --- 212.4 TAREAS DE SEGURIDAD ---
    {
        objetivo: "212.4",
        text: "¿Qué opción de nmap escanea puertos UDP?",
        options: [
            "`-sU`",
            "`-sT`",
            "`-sV`",
            "`-sA`"
        ],
        correct: 0,
        justification: "-sU escanea UDP (lento y necesita root). -sT hace un escaneo connect TCP, -sV detecta versiones de servicios y -sA es el escaneo ACK para descubrir reglas de cortafuegos."
    },
    {
        objetivo: "212.4",
        text: "¿Qué opción de nmap intenta identificar el sistema operativo del equipo analizado?",
        options: [
            "`-sV`",
            "`-O`",
            "`-Pn`",
            "`-F`"
        ],
        correct: 1,
        justification: "-O hace la detección de sistema operativo por huella TCP/IP. -sV detecta versiones de servicios, -Pn omite el descubrimiento por ping y -F escanea solo los puertos más comunes."
    },
    {
        objetivo: "212.4",
        text: "¿Qué escanea `nmap -p- 192.168.1.20`?",
        options: [
            "Solo los 1000 puertos TCP más comunes",
            "Todos los puertos TCP, del 1 al 65535",
            "Ningún puerto; solo comprueba si el host responde",
            "Todos los puertos TCP y UDP"
        ],
        correct: 1,
        justification: "-p- equivale a -p 1-65535. Sin -p, nmap analiza los 1000 puertos más comunes del protocolo elegido (TCP por defecto)."
    },
    {
        objetivo: "212.4",
        text: "En la salida de nmap, un puerto aparece como `filtered`. ¿Qué significa?",
        options: [
            "Que hay un servicio escuchando que acepta conexiones",
            "Que el host respondió con RST: no hay servicio, pero el puerto es accesible",
            "Que nmap no puede determinar si está abierto porque un filtro (cortafuegos) impide que lleguen las sondas o las respuestas",
            "Que el servicio está escuchando solo en la interfaz loopback"
        ],
        correct: 2,
        justification: "open indica un servicio que acepta conexiones, closed que el puerto es accesible pero no hay servicio (RST), y filtered que no hay respuesta o llega un error ICMP, normalmente por un cortafuegos."
    },
    {
        objetivo: "212.4",
        text: "¿Qué comando muestra en el host local los sockets TCP en escucha, con puertos numéricos y el proceso que los usa?",
        options: [
            "`ss -tlnp`",
            "`ss -ulnp`",
            "`netstat -rn`",
            "`ss -s`"
        ],
        correct: 0,
        justification: "-t TCP, -l en escucha, -n sin resolver nombres y -p muestra el proceso (requiere root para ver procesos ajenos). Equivale a `netstat -tlnp`. -u es UDP, `netstat -rn` muestra rutas y `ss -s` un resumen."
    },
    {
        objetivo: "212.4",
        text: "¿Qué comando muestra los procesos que tienen abierto el puerto 22?",
        options: [
            "`lsof -i :22`",
            "`lsof -p 22`",
            "`lsof -u 22`",
            "`lsof +D 22`"
        ],
        correct: 0,
        justification: "`lsof -i :puerto` lista los archivos de red asociados a ese puerto. -p filtra por PID, -u por usuario y +D por directorio."
    },
    {
        objetivo: "212.4",
        text: "Dado este fragmento de /etc/fail2ban/jail.local:\n```bash\n[sshd]\nenabled  = true\nmaxretry = 5\nfindtime = 600\nbantime  = 3600\n```\n¿Cuál es el comportamiento?",
        options: [
            "Una IP con 5 fallos de autenticación SSH en 10 minutos queda bloqueada durante 1 hora",
            "Una IP con 600 fallos en 5 minutos queda bloqueada para siempre",
            "Cada IP se bloquea 10 minutos tras 5 conexiones, aunque sean correctas",
            "Una IP con 5 fallos en 1 hora queda bloqueada durante 10 minutos"
        ],
        correct: 0,
        justification: "maxretry es el número de fallos permitido, findtime la ventana de tiempo en segundos (600 = 10 min) y bantime la duración del bloqueo en segundos (3600 = 1 h)."
    },
    {
        objetivo: "212.4",
        tipo: "texto",
        text: "Escribe el comando (solo el nombre) que permite consultar el estado de las jaulas de fail2ban y ver las IP bloqueadas, por ejemplo con `status sshd`.",
        answers: ["fail2ban-client"],
        justification: "`fail2ban-client status sshd` muestra los fallos y las IP bloqueadas de la jaula; `fail2ban-client set sshd unbanip <ip>` desbloquea una IP."
    },
    {
        objetivo: "212.4",
        text: "¿Dónde conviene poner los cambios locales de configuración de fail2ban para que una actualización del paquete no los sobrescriba?",
        options: [
            "Editar directamente /etc/fail2ban/jail.conf",
            "En /etc/fail2ban/jail.local (o en archivos de /etc/fail2ban/jail.d/)",
            "En /var/lib/fail2ban/fail2ban.sqlite3",
            "En /etc/sysconfig/iptables"
        ],
        correct: 1,
        justification: "jail.conf contiene los valores por defecto del paquete; fail2ban lee después los .local y jail.d/, que sobrescriben esos valores y no se tocan al actualizar."
    },
    {
        objetivo: "212.4",
        text: "¿Qué hace esta regla de Snort?\n```bash\nalert tcp any any -> 192.168.1.0/24 23 (msg:\"Telnet entrante\"; sid:1000001;)\n```",
        options: [
            "Bloquea las conexiones Telnet hacia la red 192.168.1.0/24",
            "Genera una alerta con el mensaje «Telnet entrante» ante tráfico TCP desde cualquier origen hacia el puerto 23 de hosts de 192.168.1.0/24",
            "Registra todo el tráfico Telnet que sale de la red 192.168.1.0/24",
            "Genera una alerta cuando un host de 192.168.1.0/24 abre el puerto 23 en escucha"
        ],
        correct: 1,
        justification: "El formato es acción, protocolo, origen y puerto, dirección (->), destino y puerto, y opciones entre paréntesis. alert genera un aviso; Snort en modo NIDS detecta, pero no bloquea."
    },
    {
        objetivo: "212.4",
        text: "Un sensor Snort se conecta a un puerto normal de un switch y apenas detecta nada. ¿Cuál es la causa más probable?",
        options: [
            "Snort solo analiza tráfico UDP",
            "El switch solo le entrega el tráfico dirigido a él; debería conectarse a un puerto espejo (SPAN/mirror) o a un TAP",
            "Snort necesita que la interfaz tenga una IP pública",
            "Las reglas de Snort solo se cargan tras reiniciar el switch"
        ],
        correct: 1,
        justification: "Un NIDS solo analiza los paquetes que ve. En una red conmutada hay que situarlo en un punto que reciba todo el tráfico (puerto espejo, TAP o entre el router y la red)."
    },
    {
        objetivo: "212.4",
        text: "¿De qué proyecto se separó OpenVAS cuando ese proyecto dejó de ser código abierto?",
        options: [
            "Snort",
            "Nessus",
            "Nagios",
            "Wireshark"
        ],
        correct: 1,
        justification: "OpenVAS nació en 2005 como fork de Nessus cuando Tenable lo hizo propietario. Hoy lo desarrolla Greenbone y se maneja desde la interfaz web Greenbone Security Assistant."
    },
    {
        objetivo: "212.4",
        text: "¿Qué es un identificador como `CVE-2014-0160`?",
        options: [
            "Un número de regla de Snort",
            "El identificador público y normalizado de una vulnerabilidad, en el catálogo CVE mantenido por MITRE",
            "Un número de versión de un parche de seguridad del kernel",
            "Un código de error de OpenVAS"
        ],
        correct: 1,
        justification: "CVE (Common Vulnerabilities and Exposures) asigna a cada vulnerabilidad un identificador CVE-año-número. CVE-2014-0160 es Heartbleed, de OpenSSL."
    },
    {
        objetivo: "212.4",
        text: "Durante una auditoría se quieren localizar los ejecutables con el bit SUID activado. ¿Qué comando es correcto?",
        options: [
            "`find / -perm -4000 -type f`",
            "`find / -perm -2000 -type f`",
            "`find / -perm -1000 -type d`",
            "`find / -perm 0777 -type f`"
        ],
        correct: 0,
        justification: "El bit SUID vale 4000 en octal; -perm -4000 busca archivos que lo tengan activado, sean cuales sean los demás bits. 2000 es SGID y 1000 es el bit sticky."
    },
    {
        objetivo: "212.4",
        text: "¿Qué dos herramientas sirven para comprobar desde otro equipo qué puertos TCP tiene abiertos un servidor? (Elige DOS)",
        options: [
            "nmap",
            "nc (por ejemplo, `nc -zv servidor 20-25`)",
            "ss",
            "lsof",
            "fail2ban-client"
        ],
        correct: [0, 1],
        justification: "nmap y nc -z sondean puertos de un host remoto por la red. ss y lsof solo muestran los sockets del sistema local, y fail2ban-client gestiona las jaulas de fail2ban."
    },

    // --- 212.5 OpenVPN ---
    {
        objetivo: "212.5",
        text: "¿Qué hace la directiva `server 10.8.0.0 255.255.255.0` en la configuración de un servidor OpenVPN?",
        options: [
            "Indica a qué servidor remoto debe conectarse el proceso",
            "Define la subred de la VPN: el servidor toma 10.8.0.1 y asigna a los clientes direcciones de esa subred",
            "Publica en los clientes una ruta hacia la LAN 10.8.0.0/24 que hay detrás del servidor",
            "Limita las conexiones a los clientes cuya IP pública esté en 10.8.0.0/24"
        ],
        correct: 1,
        justification: "`server` es una macro que activa el modo servidor multicliente con TLS, asigna 10.8.0.1 al servidor y crea el pool de direcciones para los clientes."
    },
    {
        objetivo: "212.5",
        text: "La LAN interna detrás del servidor OpenVPN es 192.168.10.0/24. ¿Qué línea del server.conf hace que los clientes conectados sepan llegar a ella?",
        options: [
            "`route 192.168.10.0 255.255.255.0`",
            "`push \"route 192.168.10.0 255.255.255.0\"`",
            "`ifconfig 192.168.10.0 255.255.255.0`",
            "`client-to-client 192.168.10.0`"
        ],
        correct: 1,
        justification: "push envía opciones a los clientes al conectarse; con `push \"route ...\"` cada cliente añade esa ruta por el túnel. `route` a secas solo añade la ruta en el propio servidor."
    },
    {
        objetivo: "212.5",
        text: "¿Para qué sirve la directiva `tls-auth ta.key` en OpenVPN?",
        options: [
            "Sustituye a los certificados X.509 para autenticar a los clientes",
            "Añade una firma HMAC con una clave compartida a los paquetes del canal de control TLS, de modo que se descartan sin procesarlos los que no la llevan (protege frente a DoS y escaneos)",
            "Cifra el canal de datos con una clave estática en lugar de usar TLS",
            "Obliga a usar TLS 1.3 como versión mínima"
        ],
        correct: 1,
        justification: "tls-auth es una capa extra: los paquetes sin una HMAC válida se descartan antes de iniciar la negociación TLS. La clave se genera con `openvpn --genkey --secret ta.key`."
    },
    {
        objetivo: "212.5",
        text: "El servidor tiene `tls-auth ta.key 0`. ¿Qué línea debe ir en la configuración del cliente?",
        options: [
            "`tls-auth ta.key 0`",
            "`tls-auth ta.key 1`",
            "`tls-auth ta.key 2`",
            "`tls-auth ta.key server`"
        ],
        correct: 1,
        justification: "El parámetro key-direction debe ser complementario: 0 en el servidor y 1 en los clientes, para que cada extremo use mitades distintas de la clave para firmar y verificar."
    },
    {
        objetivo: "212.5",
        text: "Con easy-rsa 3, ¿qué comando genera los parámetros Diffie-Hellman que usa la directiva `dh` del servidor OpenVPN?",
        options: [
            "`./easyrsa build-ca`",
            "`./easyrsa gen-dh`",
            "`./easyrsa gen-req servidor nopass`",
            "`./easyrsa sign-req server servidor`"
        ],
        correct: 1,
        justification: "gen-dh crea pki/dh.pem (en easy-rsa 2 era build-dh). build-ca crea la CA, gen-req genera una clave y su solicitud, y sign-req la firma con la CA."
    },
    {
        objetivo: "212.5",
        text: "En un túnel OpenVPN punto a punto con clave estática, el servidor tiene esta configuración:\n```bash\ndev tun\nifconfig 10.8.0.1 10.8.0.2\nsecret static.key\n```\n¿Qué indica la línea `ifconfig`?",
        options: [
            "La IP local del túnel (10.8.0.1) y la del extremo remoto (10.8.0.2)",
            "La IP pública del servidor y la de su pasarela",
            "El rango de direcciones que se repartirá a los clientes",
            "La red y la máscara que se publicarán a los clientes"
        ],
        correct: 0,
        justification: "En un dispositivo tun punto a punto, `ifconfig local remota` fija las dos direcciones del túnel. En el cliente se escriben al revés: `ifconfig 10.8.0.2 10.8.0.1`."
    },
    {
        objetivo: "212.5",
        text: "¿Qué indica la directiva `nobind` en un archivo de configuración de cliente OpenVPN?",
        options: [
            "Que el cliente no se vincula a un puerto local fijo y usa uno dinámico",
            "Que el cliente no se asocia a ninguna interfaz tun/tap",
            "Que no se verifica el certificado del servidor",
            "Que el cliente no acepta las rutas enviadas con push"
        ],
        correct: 0,
        justification: "Por defecto OpenVPN se vincula al puerto local 1194. Un cliente no lo necesita, y nobind evita conflictos si hay varias instancias o el puerto está ocupado."
    },
    {
        objetivo: "212.5",
        text: "¿Para qué sirven `persist-key` y `persist-tun` en OpenVPN?",
        options: [
            "Para guardar en disco las claves de sesión y el estado del túnel",
            "Para no volver a leer las claves ni recrear el dispositivo tun/tap al reiniciarse internamente (por ejemplo, tras ping-restart), algo útil cuando el proceso ha perdido privilegios con user/group nobody",
            "Para que la VPN arranque automáticamente al iniciar el sistema",
            "Para mantener abierta la conexión aunque no haya tráfico, enviando pings periódicos"
        ],
        correct: 1,
        justification: "Tras bajar a un usuario sin privilegios, OpenVPN ya no puede leer las claves ni crear el dispositivo; estas opciones los conservan en los reinicios. Los pings periódicos los controla keepalive."
    },
    {
        objetivo: "212.5",
        text: "En un servidor OpenVPN con PKI y tls-auth, ¿qué dos archivos deben mantenerse en secreto? (Elige DOS)",
        options: [
            "server.key",
            "ta.key",
            "ca.crt",
            "server.crt",
            "dh.pem"
        ],
        correct: [0, 1],
        justification: "La clave privada del servidor y la clave compartida de tls-auth son secretas. ca.crt y server.crt son certificados públicos, y los parámetros DH no son confidenciales."
    },
    {
        objetivo: "212.5",
        tipo: "texto",
        text: "Escribe el nombre de la primera interfaz de red virtual que crea OpenVPN en Linux cuando su configuración contiene `dev tun`.",
        answers: ["tun0"],
        justification: "Con `dev tun` se crea el primer dispositivo tun libre, normalmente tun0, que puede verse con `ip addr show tun0`. Con `dev tap` sería tap0."
    }
]);
