registrarPreguntas("oficial", 2, [
    // ===== 200.1 Medir el uso de recursos y resolver problemas =====
    {
        objetivo: "200.1",
        text: "Un servidor responde con lentitud. Obtienes esta salida:\n```bash\n$ vmstat 5 2\nprocs -----------memory---------- ---swap-- -----io---- -system-- ------cpu-----\n r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st\n 1  9      0 812340  10234 3021456    0    0  9820   120  910 1532  3  2 25 70  0\n```\n¿Cuál es el cuello de botella más probable?",
        options: [
            "La E/S de disco: hay procesos bloqueados esperando lecturas",
            "La memoria: el sistema está paginando intensamente a swap",
            "La CPU: los procesos de usuario consumen todo el procesador",
            "La red: hay demasiadas interrupciones de la tarjeta"
        ],
        correct: 0,
        justification: "Hay 9 procesos en la columna b (bloqueados en E/S), un 70% de wa (espera de E/S) y muchos bloques leídos (bi). si/so son 0, así que no hay paginación, y us es solo del 3%."
    },
    {
        objetivo: "200.1",
        text: "Al ejecutar `ps aux` ves varios procesos con el estado `D` en la columna STAT. ¿Qué significa?",
        options: [
            "Están en espera no interrumpible, normalmente bloqueados en una operación de E/S",
            "Son procesos zombi cuyo padre no ha recogido el estado de salida",
            "Están detenidos por una señal SIGSTOP",
            "Son demonios desvinculados de cualquier terminal"
        ],
        correct: 0,
        justification: "D es «uninterruptible sleep», típico de procesos esperando al disco o a NFS; cuentan en el load average aunque no usen CPU. Los zombis aparecen como Z y los detenidos como T."
    },
    {
        objetivo: "200.1",
        text: "Analizas el rendimiento de los discos:\n```bash\n$ iostat -x 5\nDevice   r/s    w/s    rkB/s    wkB/s  r_await w_await aqu-sz  %util\nsda      2.0    5.0     40.0    120.0     0.8     1.2   0.01    1.5\nsdb    310.0  420.0  15200.0  52000.0    45.3    88.7  52.40   99.8\n```\n¿Qué conclusión es correcta?",
        options: [
            "sdb está saturado: tiene una larga cola de peticiones y tiempos de espera altos",
            "sda es el cuello de botella porque su tiempo de espera es el más bajo",
            "Ambos discos están ociosos porque %util se mide sobre 1000",
            "sdb tiene un fallo físico porque escribe más de lo que lee"
        ],
        correct: 0,
        justification: "Un %util cercano al 100%, una cola media (aqu-sz) de 52 y esperas de 45-88 ms indican que sdb no da abasto. sda apenas trabaja."
    },
    {
        objetivo: "200.1",
        tipo: "texto",
        text: "Al intentar desmontar `/mnt/datos` obtienes «target is busy». Escribe el nombre de la utilidad que lista los archivos abiertos y los procesos que los usan, y que puedes ejecutar como `<utilidad> /mnt/datos` para averiguar qué lo bloquea.",
        answers: ["lsof"],
        justification: "`lsof` (list open files) muestra PID, usuario y archivo de cada archivo abierto; con un punto de montaje como argumento lista los procesos que lo usan. `fuser -m` es una alternativa."
    },
    {
        objetivo: "200.1",
        text: "Con el paquete sysstat instalado, ¿qué comando muestra estadísticas de tráfico de red (paquetes y kB por segundo) por cada interfaz?",
        options: [
            "sar -n DEV",
            "sar -d",
            "sar -r",
            "sar -u"
        ],
        correct: 0,
        justification: "`sar -n DEV` informa de rxpck/s, txpck/s, rxkB/s y txkB/s por interfaz. -d informa de dispositivos de bloque, -r de memoria y -u de CPU."
    },
    {
        objetivo: "200.1",
        text: "¿Qué comandos muestran la carga media del sistema (load average) de 1, 5 y 15 minutos en su primera línea de salida? (Elige DOS)",
        options: [
            "uptime",
            "w",
            "iostat",
            "free",
            "lsof"
        ],
        correct: [0, 1],
        justification: "uptime y la cabecera de w muestran la hora, el tiempo en marcha, los usuarios y las tres cargas medias (top también lo hace). iostat muestra uso de CPU y discos, free la memoria."
    },
    {
        objetivo: "200.1",
        text: "Quieres saber qué procesos están escuchando en puertos TCP, mostrando los puertos en formato numérico. ¿Qué comando lo hace?",
        options: [
            "ss -tlnp",
            "ss -s",
            "netstat -rn",
            "lsof -u root"
        ],
        correct: 0,
        justification: "-t limita a TCP, -l a sockets en escucha, -n evita resolver nombres y -p muestra el proceso. `ss -s` da un resumen y `netstat -rn` muestra la tabla de rutas."
    },
    {
        objetivo: "200.1",
        tipo: "texto",
        text: "Escribe el nombre de la utilidad interactiva basada en ncurses, incluida en los objetivos de LPIC-2, que monitoriza el tráfico IP por conexión y las estadísticas de cada interfaz de red.",
        answers: ["iptraf", "iptraf-ng"],
        justification: "iptraf (hoy iptraf-ng) muestra en tiempo real las conexiones TCP/UDP, los bytes por interfaz y estadísticas por puerto, lo que ayuda a ver qué clientes consumen el ancho de banda."
    },
    {
        objetivo: "200.1",
        text: "¿Qué comandos muestran los procesos en forma de árbol, de modo que se vean las relaciones padre-hijo? (Elige DOS)",
        options: [
            "pstree",
            "ps auxf",
            "lsof -p 1",
            "w",
            "iostat -p"
        ],
        correct: [0, 1],
        justification: "pstree dibuja el árbol de procesos y la opción BSD `f` (forest) de ps añade el árbol en ASCII. lsof -p lista los archivos abiertos por un PID."
    },
    {
        objetivo: "200.1",
        text: "¿Qué comando lista cada dispositivo o archivo de swap activo junto con su tamaño, uso y prioridad?",
        options: [
            "swapon --show",
            "swapoff -a",
            "mkswap -L swap",
            "free -s 5"
        ],
        correct: 0,
        justification: "`swapon --show` (o `swapon -s`, equivalente a leer /proc/swaps) muestra cada área de swap con su prioridad. `free` solo da los totales, swapoff desactiva el swap y mkswap lo crea."
    },

    // ===== 200.2 Predecir necesidades futuras de recursos =====
    {
        objetivo: "200.2",
        text: "Necesitas una herramienta clásica que consulte por SNMP los contadores de tráfico de routers y conmutadores y genere páginas HTML con gráficos del tráfico a lo largo del tiempo. ¿Cuál es?",
        options: [
            "MRTG",
            "collectd",
            "Nagios",
            "iotop"
        ],
        correct: 0,
        justification: "MRTG (Multi Router Traffic Grapher) se creó para graficar por SNMP el tráfico de los equipos de red. collectd es un demonio que recoge métricas y Nagios se centra en comprobaciones y alertas."
    },
    {
        objetivo: "200.2",
        text: "¿Qué soluciones están orientadas principalmente a comprobar el estado de hosts y servicios y enviar alertas cuando algo falla? (Elige DOS)",
        options: [
            "Nagios",
            "Icinga2",
            "Cacti",
            "MRTG",
            "collectd"
        ],
        correct: [0, 1],
        justification: "Nagios e Icinga2 (nacido como fork de Nagios) ejecutan comprobaciones y notifican cambios de estado. Cacti y MRTG son sobre todo herramientas de gráficos basadas en RRDtool/SNMP y collectd recopila estadísticas."
    },
    {
        objetivo: "200.2",
        text: "Un volumen de 500 GB está ocupado al 60% y la monitorización muestra un crecimiento lineal de 10 GB al mes. Si la tendencia se mantiene, ¿en cuánto tiempo se llenará?",
        options: [
            "20 meses",
            "30 meses",
            "50 meses",
            "12 meses"
        ],
        correct: 0,
        justification: "Quedan libres 200 GB (40% de 500 GB); a 10 GB al mes se agotan en 20 meses. Así se estima el punto de ruptura a partir de la tasa de crecimiento."
    },

    // ===== 206.1 Compilar e instalar desde el código fuente =====
    {
        objetivo: "206.1",
        text: "Quieres compilar un programa desde las fuentes e instalarlo bajo `/opt/miapp` en lugar de `/usr/local`. ¿Qué comando debes ejecutar antes de `make`?",
        options: [
            "./configure --prefix=/opt/miapp",
            "./configure --destdir=/opt/miapp",
            "make PREFIX=/opt/miapp install",
            "./configure --with-path=/opt/miapp"
        ],
        correct: 0,
        justification: "La opción `--prefix` del script configure define el directorio base de instalación (por defecto /usr/local). DESTDIR se pasa a `make install` para empaquetar y no existe como opción --destdir estándar de configure."
    },
    {
        objetivo: "206.1",
        text: "¿Qué hace el comando `install -m 0755 -o root -g root miapp /usr/local/bin/`?",
        options: [
            "Copia miapp a /usr/local/bin/ y le asigna permisos 0755 y propietario root:root",
            "Instala el paquete miapp desde los repositorios de la distribución",
            "Compila miapp con make y lo instala en /usr/local/bin/",
            "Crea en /usr/local/bin/ un enlace simbólico a miapp"
        ],
        correct: 0,
        justification: "`install` copia archivos y fija en un solo paso permisos (-m), propietario (-o) y grupo (-g); los Makefile lo usan en el objetivo install. No compila ni descarga nada."
    },
    {
        objetivo: "206.1",
        text: "Has descargado `app-2.4.tar.xz`. ¿Qué comando lo descomprime y extrae en un solo paso?",
        options: [
            "tar -xJf app-2.4.tar.xz",
            "tar -xjf app-2.4.tar.xz",
            "tar -xzf app-2.4.tar.xz",
            "tar -cJf app-2.4.tar.xz"
        ],
        correct: 0,
        justification: "En tar, -J usa xz, -j bzip2 y -z gzip; -x extrae y -c crea. GNU tar moderno detecta la compresión al extraer, pero la opción que corresponde a xz es -J."
    },
    {
        objetivo: "206.1",
        tipo: "texto",
        text: "Escribe la ruta del directorio que, según la tradición y el FHS, es la ubicación por defecto del código fuente del sistema (por ejemplo, de las fuentes del kernel).",
        answers: ["/usr/src", "/usr/src/"],
        justification: "Las fuentes se guardan tradicionalmente en /usr/src (por ejemplo /usr/src/linux). El código de programas compilados localmente suele ir en /usr/local/src."
    },

    // ===== 206.2 Operaciones de respaldo =====
    {
        objetivo: "206.2",
        text: "Vas a grabar tres archivos tar consecutivos en la misma cinta SCSI con un script. ¿Qué dispositivo debes usar para que la cinta no se rebobine al terminar cada tar?",
        options: [
            "/dev/nst0",
            "/dev/st0",
            "/dev/sg0",
            "/dev/sr0"
        ],
        correct: 0,
        justification: "/dev/nst0 es el dispositivo de cinta sin rebobinado (non-rewinding); /dev/st0 rebobina al cerrarse, así que el siguiente tar sobrescribiría al anterior. sg0 es SCSI genérico y sr0 una unidad óptica."
    },
    {
        objetivo: "206.2",
        text: "Una cinta contiene varios archivos tar grabados de forma consecutiva. ¿Qué secuencia restaura el contenido del SEGUNDO archivo?",
        options: [
            "mt -f /dev/nst0 rewind ; mt -f /dev/nst0 fsf 1 ; tar -xvf /dev/nst0",
            "mt -f /dev/st0 rewind ; mt -f /dev/st0 fsf 2 ; tar -xvf /dev/st0",
            "mt -f /dev/nst0 eod ; mt -f /dev/nst0 bsf 1 ; tar -cvf /dev/nst0",
            "mt -f /dev/nst0 rewind ; tar -xvf /dev/nst0 --file=2"
        ],
        correct: 0,
        justification: "Tras rebobinar, `fsf 1` avanza una marca de archivo y deja la cinta al inicio del segundo archivo; hay que usar nst0 para que no rebobine entre órdenes. Con /dev/st0, cada mt rebobinaría al cerrar el dispositivo."
    },
    {
        objetivo: "206.2",
        text: "¿Qué solución de respaldo en red no necesita instalar agentes en los clientes (usa rsync, SMB o tar), se gestiona desde una interfaz web y ahorra espacio guardando una sola copia de los archivos idénticos?",
        options: [
            "BackupPC",
            "Bacula",
            "Amanda",
            "Bareos"
        ],
        correct: 0,
        justification: "BackupPC agrupa los archivos repetidos en un pool deduplicado y trabaja sin agente. Bacula y su fork Bareos usan un File Daemon en cada cliente, junto con Director y Storage Daemon; Amanda se basa en herramientas como tar o dump."
    },
    {
        objetivo: "206.2",
        text: "¿Qué comandos permiten verificar la integridad de un respaldo `backup.tar`? (Elige DOS)",
        options: [
            "tar --compare -f backup.tar",
            "sha256sum -c backup.tar.sha256",
            "tar -rf backup.tar",
            "mt -f /dev/st0 status",
            "gzip -9 backup.tar"
        ],
        correct: [0, 1],
        justification: "`tar --compare` (-d) compara el contenido del archivo con el sistema de archivos y `sha256sum -c` verifica la suma calculada al crear el respaldo. `tar -r` añade archivos y `mt status` muestra el estado de la unidad."
    },
    {
        objetivo: "206.2",
        text: "Al planificar un respaldo completo del sistema con tar, ¿qué directorios debes EXCLUIR porque son sistemas de archivos virtuales generados por el kernel? (Elige DOS)",
        options: [
            "/proc",
            "/sys",
            "/etc",
            "/var/lib",
            "/root"
        ],
        correct: [0, 1],
        justification: "/proc y /sys (y también /dev, /run y /tmp) se generan en tiempo de ejecución y no deben respaldarse. /etc, /var/lib (bases de datos, estado de paquetes) y /root contienen datos que sí hay que guardar."
    },
    {
        objetivo: "206.2",
        text: "¿Qué opción de GNU tar crea respaldos incrementales guardando el estado de los archivos en un archivo de instantánea (snapshot)?",
        options: [
            "--listed-incremental=archivo.snar",
            "--append",
            "--update",
            "--verify"
        ],
        correct: 0,
        justification: "`--listed-incremental` (-g) registra en el archivo snar qué se ha respaldado; la siguiente ejecución con el mismo archivo solo guarda los cambios. --append y --update añaden a un tar existente y --verify comprueba lo escrito."
    },

    // ===== 206.3 Notificar a los usuarios =====
    {
        objetivo: "206.3",
        text: "Has programado `shutdown -r 23:00 \"Reinicio por mantenimiento\"`, pero el mantenimiento se aplaza. ¿Qué comando cancela el reinicio programado?",
        options: [
            "shutdown -c",
            "shutdown -k",
            "wall --cancel",
            "shutdown -r now"
        ],
        correct: 0,
        justification: "`shutdown -c` cancela un apagado o reinicio pendiente (y puede llevar un mensaje para los usuarios). `shutdown -k` solo envía el aviso sin apagar."
    },
    {
        objetivo: "206.3",
        tipo: "texto",
        text: "Escribe la ruta del archivo que, si existe, impide iniciar sesión a los usuarios que no son root y les muestra su contenido. `shutdown` lo crea unos minutos antes del apagado.",
        answers: ["/etc/nologin", "/run/nologin", "/var/run/nologin"],
        justification: "pam_nologin comprueba /etc/nologin y /run/nologin (o /var/run/nologin); shutdown crea /run/nologin 5 minutos antes de apagar el sistema."
    }
]);
