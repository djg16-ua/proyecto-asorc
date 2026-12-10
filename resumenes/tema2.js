registrarResumen(2, {
    intro: "Este tema reúne las tareas de mantenimiento del día a día: medir el uso de CPU, memoria, disco y red y localizar cuellos de botella, predecir necesidades futuras con herramientas de monitorización, compilar e instalar programas desde el código fuente, hacer y verificar copias de seguridad y avisar a los usuarios. Pertenece al examen 201 (objetivos 200.1, 200.2, 206.1, 206.2 y 206.3, peso total 14), así que cuenta con unas 14 preguntas de las 60. El objetivo 200.1 (peso 6) es uno de los que más pesan en todo el examen.",
    secciones: [
        {
            titulo: "Medir recursos: qué mirar y con qué",
            objetivo: "200.1",
            bloques: [
                "Hay que distinguir medir (recoger datos ahora), resolver un problema (correlacionar síntomas con causas) y planificar capacidad (analizar tendencias). Un valor instantáneo no representa el uso real: toma varias muestras.",
                { tabla: { cabecera: ["Recurso", "Indicadores", "Herramientas"], filas: [
                    ["CPU", "% usuario/sistema/iowait/idle, load average, cola de ejecución", "uptime, top, htop, mpstat, vmstat, sar -u, ps"],
                    ["Memoria", "available, caché, uso de swap, actividad de swap (si/so)", "free, vmstat, top, sar -r, /proc/meminfo"],
                    ["Disco", "IOPS, kB/s, await (latencia), %util, procesos en espera de E/S", "iostat, iotop, vmstat, sar -d, lsof"],
                    ["Red", "Tráfico por interfaz, errores, conexiones, ancho de banda por cliente", "netstat, ss, iptraf, iftop, ip -s link, sar -n DEV, ntop"],
                    ["Procesos", "Quién consume, jerarquía, ficheros abiertos", "ps, pstree, top, lsof, w"]
                ] } },
                { codigo: "uptime                 # hora, tiempo activo, usuarios, load average 1/5/15 min\nw                      # lo mismo + qué hace cada usuario (JCPU, PCPU)\nnproc                  # número de CPUs, para interpretar la carga\ncat /proc/loadavg\ncat /proc/meminfo" },
                { clave: "El load average NO es un porcentaje: es la media de procesos en ejecución o esperando (incluidos los bloqueados en E/S, estado D). Compáralo con el número de CPUs: carga 4 en 4 CPUs = saturación justa." }
            ]
        },
        {
            titulo: "CPU y memoria: top, ps, pstree, free, vmstat",
            objetivo: "200.1",
            bloques: [
                { codigo: "top                     # en vivo; P ordena por CPU, M por memoria, 1 muestra cada CPU, k mata\ntop -b -n 1 | head -20  # modo batch para scripts\nps aux --sort=-%cpu | head      # procesos que más CPU consumen\nps aux --sort=-%mem | head      # los que más memoria\nps -ef --forest                 # árbol con PPID\npstree -p                       # jerarquía de procesos con PID\nfree -h                         # memoria y swap legibles\nvmstat 2 5                      # 5 muestras cada 2 s (la 1.a es media desde el arranque)\nmpstat -P ALL 2 3               # por CPU (paquete sysstat)" },
                "Cabecera de top: `us` usuario, `sy` sistema, `ni` nice, `id` ocioso, `wa` espera de E/S, `hi/si` interrupciones, `st` robado por el hipervisor. Un `wa` alto apunta al disco, no a la CPU.",
                { tabla: { cabecera: ["Columna vmstat", "Significado"], filas: [
                    ["r", "Procesos listos esperando CPU (si supera el número de CPUs, falta CPU)"],
                    ["b", "Procesos bloqueados (normalmente en E/S)"],
                    ["swpd, free, buff, cache", "Memoria en swap, libre, buffers y caché (KiB)"],
                    ["si / so", "Memoria leída desde swap / escrita a swap por segundo: si no son 0 de forma sostenida, falta RAM"],
                    ["bi / bo", "Bloques leídos / escritos en disco"],
                    ["in / cs", "Interrupciones y cambios de contexto por segundo"],
                    ["us sy id wa st", "Reparto del tiempo de CPU"]
                ] } },
                "En `free`, la columna importante es `available`: Linux usa la RAM libre como caché de disco y la libera cuando hace falta, así que poca memoria `free` no es un problema. Lo preocupante es el swapping continuo (si/so).",
                { aviso: "`ps aux` (estilo BSD, sin guion) y `ps -ef` (estilo Unix) muestran casi lo mismo con distintas columnas. La columna STAT `D` indica sueño ininterrumpible (esperando E/S), `Z` zombi, `R` en ejecución." }
            ]
        },
        {
            titulo: "Disco: iostat, iotop, lsof",
            objetivo: "200.1",
            bloques: [
                { codigo: "iostat                  # informe de CPU y dispositivos desde el arranque (sysstat)\niostat -xz 2 3          # extendido, omite dispositivos inactivos, 3 muestras cada 2 s\niostat -d -p sda        # solo disco sda y sus particiones\niotop -o                # procesos que hacen E/S ahora (requiere root)\nlsof /var/log/syslog    # quién tiene abierto el fichero\nlsof +D /mnt/datos      # ficheros abiertos bajo un directorio (por qué no se desmonta)\nlsof -u ana             # ficheros abiertos por un usuario\nlsof -p 1234            # ficheros abiertos por un proceso\nlsof -i :80             # proceso que usa el puerto 80" },
                "En `iostat -x`: `r/s` y `w/s` operaciones por segundo, `rkB/s` y `wkB/s` caudal, `await` tiempo medio de servicio en ms (latencia), `%util` porcentaje de tiempo ocupado. Un `%util` cercano a 100 con `await` alto indica disco saturado.",
                "El primer informe de `iostat` y `vmstat` es la media desde el arranque; las muestras siguientes reflejan el intervalo. Para diagnosticar fíjate en las siguientes.",
                { clave: "`iostat` mide por DISPOSITIVO; `iotop` mide por PROCESO. `lsof` sirve tanto para ficheros como para sockets de red (`lsof -i`)." }
            ]
        },
        {
            titulo: "Red: netstat, ss, iptraf y ancho de banda",
            objetivo: "200.1",
            bloques: [
                { codigo: "ss -tulpn               # sockets TCP/UDP en escucha, numéricos, con proceso\nss -s                   # resumen de sockets\nss -tan state established\nnetstat -tulpn          # equivalente antiguo (paquete net-tools)\nnetstat -i              # estadísticas por interfaz\nnetstat -s              # estadísticas por protocolo\nnetstat -rn             # tabla de rutas (hoy: ip route)\nip -s link              # paquetes, errores y descartes por interfaz\nsar -n DEV 1 3          # tráfico por interfaz cada segundo\niptraf-ng               # monitor interactivo de tráfico (por IP, puerto, interfaz)\niftop -i eth0           # ancho de banda por conexión en tiempo real" },
                "Mapear ancho de banda por cliente: `iptraf`/`iptraf-ng` (estadísticas por host y puerto), `iftop` (por pareja de hosts), `ntop`/`ntopng` (web) o los contadores de reglas de iptables (`iptables -L -v -n` muestra paquetes y bytes por regla, útil para medir el rendimiento del cortafuegos/router).",
                { aviso: "`netstat` (net-tools) está obsoleto pero sigue apareciendo en el examen; `ss` (iproute2) es su sustituto. Las opciones `-t -u -l -p -n` significan lo mismo en ambos." }
            ]
        },
        {
            titulo: "Correlacionar síntomas y encontrar el cuello de botella",
            objetivo: "200.1",
            bloques: [
                "Un sistema lento puede tener síntomas parecidos por causas distintas. Correlaciona varios indicadores antes de concluir:",
                { tabla: { cabecera: ["Síntoma", "Causa probable", "Comprobar con"], filas: [
                    ["Carga alta, %us/%sy alto, r > nº CPUs", "CPU saturada", "top, mpstat, ps --sort=-%cpu"],
                    ["Carga alta pero CPU ociosa y %wa alto, procesos en D", "Disco lento o saturado", "iostat -x, iotop, vmstat (b, wa)"],
                    ["si/so distintos de 0 y disco muy activo", "Falta de RAM (thrashing)", "free, vmstat, ps --sort=-%mem"],
                    ["OOM killer en dmesg", "Memoria agotada", "dmesg, journalctl -k"],
                    ["Respuestas lentas a clientes remotos con servidor ocioso", "Red, DNS o el propio servicio", "ss, ip -s link, sar -n DEV, iptraf"],
                    ["No se puede desmontar un FS", "Ficheros abiertos", "lsof +D, fuser -m"],
                    ["Una CPU al 100% con interrupciones", "IRQ mal repartidas", "/proc/interrupts, irqbalance"]
                ] } },
                { clave: "Mucho `wa` (iowait) + procesos en estado D = problema de disco, aunque la carga sea alta. Mucho `si/so` = falta RAM. `r` mayor que el número de CPUs = falta CPU." }
            ]
        },
        {
            titulo: "sar y el paquete sysstat",
            objetivo: "200.2",
            bloques: [
                "`sysstat` incluye `iostat`, `mpstat`, `pidstat`, `sar` y el recolector `sadc`. Una tarea programada (cron `/etc/cron.d/sysstat` o un timer de systemd) ejecuta `sa1` cada 10 minutos y `sa2` a diario; los datos binarios se guardan en `/var/log/sa/saDD` (Red Hat) o `/var/log/sysstat/` (Debian). Así `sar` puede mostrar históricos, que es lo que se necesita para predecir tendencias.",
                { codigo: "sar -u 1 4              # CPU: 4 muestras cada segundo\nsar -r                  # memoria (histórico del día)\nsar -b                  # E/S global\nsar -d                  # E/S por dispositivo\nsar -n DEV              # red por interfaz\nsar -q                  # cola de ejecución y load average\nsar -f /var/log/sa/sa15 -s 09:00:00 -e 12:00:00   # día 15, franja horaria\nwatch -n 5 iostat       # repetir una orden cada 5 s" },
                { aviso: "En Debian hay que activar la recogida en `/etc/default/sysstat` (ENABLED=\"true\"); si no, `sar` no tiene histórico." }
            ]
        },
        {
            titulo: "Planificación de capacidad y herramientas de monitorización",
            objetivo: "200.2",
            bloques: [
                "Predecir necesidades: tomar muestras periódicas, guardar el histórico, graficar la tendencia, calcular la tasa de crecimiento y estimar cuándo se alcanza el límite (punto de ruptura o agotamiento del recurso). Hay que tener en cuenta ciclos y picos: una extrapolación lineal falla si hay estacionalidad o cambios bruscos.",
                { tabla: { cabecera: ["Herramienta", "Función principal"], filas: [
                    ["collectd", "Demonio que recoge métricas mediante plugins y las guarda (p. ej. en RRD) o las envía a otro sistema"],
                    ["MRTG", "Multi Router Traffic Grapher: gráficos de tráfico de red (SNMP) en páginas web"],
                    ["Cacti", "Interfaz web para graficar métricas (SNMP) usando RRDtool"],
                    ["RRDtool", "Base de datos de series temporales de tamaño fijo (round-robin) y generador de gráficos"],
                    ["Nagios", "Comprueba servicios y hosts con plugins y lanza alertas (OK/WARNING/CRITICAL/UNKNOWN)"],
                    ["Icinga2", "Bifurcación de Nagios, compatible con sus plugins, con configuración y API propias"]
                ] } },
                { clave: "Diferéncialos: Nagios/Icinga2 vigilan y alertan; MRTG/Cacti grafican; collectd recoge; RRDtool almacena series temporales. Términos del objetivo: diagnosticar, predecir crecimiento, agotamiento de recursos." }
            ]
        },
        {
            titulo: "Compilar desde el código fuente: desempaquetar",
            objetivo: "206.1",
            bloques: [
                "El código fuente se distribuye como tarball comprimido. La ubicación tradicional para fuentes es `/usr/src/` (allí suelen estar las del kernel, `/usr/src/linux`); los programas compilados localmente se instalan por defecto bajo `/usr/local/`.",
                { tabla: { cabecera: ["Extensión", "Compresor", "Descomprimir", "Opción de tar"], filas: [
                    [".gz / .tgz", "gzip", "gunzip / gzip -d", "z"],
                    [".bz2 / .tbz", "bzip2", "bunzip2 / bzip2 -d", "j"],
                    [".xz / .txz", "xz", "unxz / xz -d", "J"]
                ] } },
                { codigo: "tar -xzvf programa-1.2.tar.gz     # x extrae, z gzip, v detalle, f fichero\ntar -xjf programa-1.2.tar.bz2\ntar -xJf programa-1.2.tar.xz\ntar -xf programa-1.2.tar.xz       # GNU tar detecta la compresión al extraer\ngunzip fichero.gz                 # descomprime y borra el .gz\ngzip -k fichero                   # comprime conservando el original\nbzip2 -d fichero.bz2; xz -d fichero.xz\ncd programa-1.2 && less README INSTALL" },
                { aviso: "`gzip`, `bzip2` y `xz` comprimen UN fichero (y sustituyen el original); para agrupar varios ficheros hace falta `tar`. tar por sí solo no comprime." }
            ]
        },
        {
            titulo: "configure, make, make install y patch",
            objetivo: "206.1",
            bloques: [
                "Esquema clásico (Autotools): `./configure` comprueba compilador, bibliotecas y cabeceras y genera el `Makefile` a partir de `Makefile.in`; `make` lee el Makefile y compila solo lo necesario (compara fechas de objetivos y dependencias); `make install` copia binarios, bibliotecas y páginas man al destino (normalmente como root).",
                { codigo: "./configure --help                 # ver opciones disponibles\n./configure --prefix=/opt/prog     # destino (por defecto /usr/local)\n./configure --enable-ssl --without-x\nmake                               # compila (objetivo por defecto 'all')\nmake -j4                           # 4 trabajos en paralelo\nmake check                         # pruebas, si existen\nsudo make install                  # instala\nmake clean                         # borra objetos compilados\nmake uninstall                     # solo si el Makefile lo define\n./configure 2>&1 | tee configure.log   # guardar y ver la salida" },
                "`install` es la orden que suelen usar los Makefiles para copiar ficheros fijando permisos y propietario de una vez: `install -m 755 -o root -g root prog /usr/local/bin/`, `install -d /usr/local/share/prog` crea directorios.",
                "`patch` aplica un fichero de diferencias (generado con `diff -u`) al código: `patch -p1 < arreglo.patch`. `-pN` elimina N componentes de la ruta de los nombres del parche; `-R` revierte un parche ya aplicado; `--dry-run` prueba sin modificar.",
                "`uname` informa del sistema para el que se compila: `uname -r` versión del kernel, `uname -m` arquitectura (x86_64), `uname -a` todo. Útil, por ejemplo, para compilar módulos (`/lib/modules/$(uname -r)/build`).",
                "Errores típicos: falta el compilador (`gcc`, `make`), falta el paquete de desarrollo de una biblioteca (`libssl-dev` / `openssl-devel`: la biblioteca y sus cabeceras son paquetes distintos), versión incompatible o falta de permisos al instalar.",
                { clave: "Orden: descargar → desempaquetar → leer README/INSTALL → ./configure → make → make install. `configure` prepara, `make` compila, `make install` instala. `--prefix` fija el directorio de instalación." }
            ]
        },
        {
            titulo: "Estrategia de copias de seguridad",
            objetivo: "206.2",
            bloques: [
                "Antes de elegir herramienta hay que decidir qué copiar, con qué frecuencia, cuánto tiempo conservar, dónde guardar las copias y cómo comprobar que se pueden restaurar.",
                { lista: [
                    "Copiar: `/etc` (configuración), `/home` y `/root` (datos de usuarios), `/var` (bases de datos, correo, spool, webs en `/var/www`, `/var/lib`), `/srv`, `/opt`, `/usr/local`, crontabs, y la lista de paquetes instalados.",
                    "No copiar: `/proc`, `/sys`, `/dev`, `/run` (virtuales o generados al arrancar), `/tmp`, `/mnt` y `/media` (montajes), cachés.",
                    "`/usr`, `/bin`, `/lib` se pueden reinstalar desde paquetes; solo hacen falta para una recuperación completa (bare metal).",
                    "Bases de datos: copiar en caliente sus ficheros da copias inconsistentes; usar sus volcados (`mysqldump`, `pg_dump`) o un snapshot."
                ] },
                { tabla: { cabecera: ["Tipo", "Qué guarda", "Para restaurar necesitas"], filas: [
                    ["Completa (full)", "Todo lo seleccionado", "Solo esa copia"],
                    ["Incremental", "Cambios desde la última copia de cualquier tipo", "La última completa + TODAS las incrementales posteriores"],
                    ["Diferencial", "Cambios desde la última completa", "La última completa + la última diferencial"],
                    ["Snapshot", "Estado del volumen en un instante (LVM, Btrfs, ZFS)", "Depende; si está en el mismo disco no protege de su pérdida"]
                ] } },
                "Ejemplo: completa el domingo e incrementales de lunes a miércoles: para restaurar el miércoles necesitas domingo + lunes + martes + miércoles. Con diferenciales: domingo + diferencial del miércoles. Las incrementales ocupan menos; las diferenciales restauran más fácil.",
                { clave: "RAID y una réplica con rsync no son backup: replican también borrados y corrupción. Una copia nunca probada restaurando no garantiza nada. Regla 3-2-1: 3 copias, 2 soportes distintos, 1 fuera de las instalaciones." }
            ]
        },
        {
            titulo: "Soportes y soluciones de respaldo en red",
            objetivo: "206.2",
            bloques: [
                { tabla: { cabecera: ["Soporte", "Ventajas", "Inconvenientes"], filas: [
                    ["Cinta", "Gran capacidad, barata por GB, duradera, se guarda desconectada", "Acceso secuencial, lenta para restaurar ficheros sueltos, unidad cara"],
                    ["Disco duro externo/NAS", "Rápido, acceso aleatorio, fácil de probar", "Más caro por GB a largo plazo, frágil, expuesto a borrados/ransomware si está conectado"],
                    ["Óptico (CD-R, DVD, Blu-ray)", "Barato, de solo lectura (no se altera), portátil", "Poca capacidad, lento, degradación con los años"],
                    ["Red / nube", "Copia fuera de las instalaciones automática", "Depende del ancho de banda, requiere cifrado y control de credenciales"]
                ] } },
                { tabla: { cabecera: ["Solución", "Características"], filas: [
                    ["Amanda", "Advanced Maryland Automatic Network Disk Archiver: servidor central que usa tar/dump en los clientes; cintas y disco"],
                    ["Bacula", "Cliente-servidor modular: Director, Storage Daemon, File Daemon y Catalog (base de datos)"],
                    ["Bareos", "Bifurcación de Bacula (Backup Archiving Recovery Open Sourced), misma arquitectura"],
                    ["BackupPC", "Copias a disco con interfaz web, deduplicación por pool; no necesita agente (usa rsync, tar, SMB)"]
                ] } }
            ]
        },
        {
            titulo: "tar, cintas (/dev/st*, /dev/nst*) y mt",
            objetivo: "206.2",
            bloques: [
                { codigo: "tar -cvf copia.tar /etc /home          # c crear, v detalle, f fichero\ntar -czvf copia.tar.gz /etc            # con gzip (j bzip2, J xz)\ntar -tvf copia.tar                     # t listar contenido (verificar)\ntar -dvf copia.tar                     # d comparar archivo con el disco\ntar -xvf copia.tar -C /tmp/restaurar   # x extraer en otro directorio\ntar -xvf copia.tar etc/hosts           # restauración parcial (sin / inicial)\ntar -cpf copia.tar --exclude=/home/*/.cache /home   # p conserva permisos\n# Incrementales con GNU tar\ntar --listed-incremental=/var/backup/home.snar -cf dom.tar /home   # 1.a vez = completa\ntar --listed-incremental=/var/backup/home.snar -cf lun.tar /home   # solo cambios" },
                "Cintas SCSI: `/dev/st0` rebobina automáticamente al cerrar el dispositivo; `/dev/nst0` (no rewind) no rebobina, lo que permite escribir varios archivos seguidos en la misma cinta separados por marcas de fichero.",
                { codigo: "mt -f /dev/nst0 status          # estado de la unidad\nmt -f /dev/nst0 rewind          # rebobinar\nmt -f /dev/nst0 fsf 2           # avanzar 2 marcas de fichero\nmt -f /dev/nst0 bsf 1           # retroceder 1 marca\nmt -f /dev/nst0 eod             # ir al final de los datos (para añadir)\nmt -f /dev/st0 offline          # rebobinar y expulsar\nmt -f /dev/nst0 erase           # borrar la cinta\ntar -cvf /dev/nst0 /home        # escribir en cinta sin rebobinar\ntar -tvf /dev/st0               # listar el primer archivo" },
                { clave: "st = rebobina al cerrar; nst = no rebobina. La diferencia no tiene nada que ver con el tipo de datos. GNU tar quita la `/` inicial al crear, por eso al extraer se indican rutas relativas (`etc/hosts`)." }
            ]
        },
        {
            titulo: "rsync, dd y verificación de copias",
            objetivo: "206.2",
            bloques: [
                { codigo: "rsync -avn /home/ /backup/home/          # -n simulación (dry-run)\nrsync -av /home/ /backup/home/           # -a archivo (recursivo, permisos, dueños, fechas, enlaces)\nrsync -avz -e ssh /home/ user@srv:/copias/home/   # remoto por SSH comprimiendo\nrsync -av --delete /origen/ /destino/    # borra en destino lo que ya no está en origen\nrsync -avH --acls --xattrs /srv/ /backup/srv/     # enlaces duros, ACL y atributos" },
                "La barra final importa: `rsync -a origen/ destino/` copia el contenido de origen; `rsync -a origen destino/` crea `destino/origen/`. rsync solo transfiere las diferencias; también puede funcionar como demonio (`rsync://`, puerto 873, `/etc/rsyncd.conf`).",
                { codigo: "dd if=/dev/sda of=/backup/sda.img bs=4M status=progress   # imagen completa del disco\ndd if=/backup/sda.img of=/dev/sda bs=4M                   # restaurarla\ndd if=/dev/sda of=/backup/mbr.bin bs=512 count=1          # copiar el MBR\ndd if=/dev/zero of=fichero bs=1M count=100                # crear fichero de 100 MiB" },
                "Verificar: listar (`tar -tvf`), comparar (`tar -d`, `rsync -n -c`, `diff -r`), sumas de comprobación (`sha256sum copia.tar > copia.sha256` y luego `sha256sum -c copia.sha256`) y, sobre todo, restauraciones de prueba en un entorno aislado. Restaurar total (todo el sistema) o parcial (ficheros sueltos, conservando permisos, dueños y ACL).",
                "Automatizar: un script en `/bin/sh` (shell POSIX, portable) lanzado por cron, que registre el resultado y devuelva un código de salida distinto de 0 si falla.",
                { codigo: "#!/bin/sh\n# /usr/local/sbin/backup.sh\nFECHA=$(date +%F)\ntar -czf /backup/etc-$FECHA.tar.gz /etc || exit 1\nsha256sum /backup/etc-$FECHA.tar.gz > /backup/etc-$FECHA.sha256\n\n# crontab de root: todos los días a las 02:00\n0 2 * * * /usr/local/sbin/backup.sh >> /var/log/backup.log 2>&1" },
                { aviso: "dd: `if` = entrada, `of` = salida; invertirlos destruye el disco de origen. dd copia bloques, no entiende de ficheros y no sirve para incrementales; copiar un FS montado y activo da una imagen inconsistente. `rsync --delete` propaga los borrados: sin versiones no es una copia de seguridad." }
            ]
        },
        {
            titulo: "Notificar a los usuarios",
            objetivo: "206.3",
            bloques: [
                { tabla: { cabecera: ["Fichero", "Cuándo se muestra"], filas: [
                    ["/etc/issue", "Antes del login en consolas locales (getty). Admite secuencias: \\n nombre de host, \\r versión del kernel, \\l terminal, \\d fecha"],
                    ["/etc/issue.net", "Antes del login en conexiones remotas (telnet; en SSH solo si sshd_config tiene Banner /etc/issue.net)"],
                    ["/etc/motd", "Después de autenticarse (mensaje del día); en Debian/Ubuntu puede generarse con /etc/update-motd.d/"]
                ] } },
                { codigo: "who; who -T                        # usuarios conectados; -T: + acepta mensajes, - no\nw                                  # usuarios y qué hacen\nwall \"Reinicio a las 18:00\"         # mensaje a todos los terminales\necho \"Guardad el trabajo\" | wall\nwrite ana pts/2                    # mensaje a un usuario; Ctrl+D termina\nmesg n / mesg y                    # rechazar / aceptar mensajes en mi terminal\nnotify-send \"Aviso\" \"Mantenimiento\"  # notificación de escritorio gráfico\nshutdown -r +15 \"Reinicio en 15 minutos\"   # avisa y reinicia en 15 min\nshutdown -h 22:30 \"Parada programada\"      # apagar a una hora\nshutdown -k +5 \"Solo aviso\"                # -k: envía el aviso sin apagar\nshutdown -c                                # cancelar\nsystemctl reboot / poweroff        # reiniciar o apagar con systemd (avisa con wall)" },
                "`shutdown` envía mensajes a los usuarios conectados a medida que se acerca la hora y, en los últimos 5 minutos, crea `/run/nologin` (antes `/etc/nologin`) para impedir nuevos inicios de sesión. `systemctl` también avisa con wall al apagar o reiniciar.",
                { clave: "issue = antes del login (local); issue.net = antes del login remoto; motd = después del login. `wall` difunde a todos los terminales; `write` a uno; `mesg n` bloquea ambos para usuarios normales (root puede igualmente)." }
            ]
        }
    ],
    comandos: [
        ["uptime", "Tiempo activo, usuarios y load average de 1, 5 y 15 min"],
        ["w", "Usuarios conectados, qué ejecutan y la carga"],
        ["top / htop", "Procesos en vivo ordenables por CPU (P) o memoria (M)"],
        ["ps aux --sort=-%cpu", "Procesos ordenados por consumo de CPU"],
        ["pstree -p", "Árbol de procesos con PID"],
        ["free -h", "Memoria y swap (fíjate en available)"],
        ["vmstat 2 5", "Procesos (r, b), memoria, swap (si/so), E/S (bi/bo) y CPU"],
        ["mpstat -P ALL 2", "Uso por cada CPU (sysstat)"],
        ["iostat -xz 2 3", "E/S extendida por dispositivo: await, %util"],
        ["iotop -o", "Procesos que están haciendo E/S de disco"],
        ["sar -u / -r / -d / -n DEV / -q", "CPU / memoria / disco / red / carga, en vivo o histórico (sysstat)"],
        ["lsof -i :80 / lsof +D dir", "Ficheros y sockets abiertos por proceso"],
        ["netstat -tulpn", "Sockets en escucha con proceso (net-tools, obsoleto)"],
        ["ss -tulpn / ss -s", "Sustituto moderno de netstat / resumen de sockets"],
        ["iptraf-ng", "Monitor interactivo de tráfico por interfaz, host y puerto"],
        ["iftop", "Ancho de banda en tiempo real por conexión"],
        ["ip -s link", "Contadores de paquetes, errores y descartes por interfaz"],
        ["watch -n 5 orden", "Repetir una orden cada 5 segundos"],
        ["tar -czvf / -xzvf / -tvf", "Crear / extraer / listar un archivo (z gzip, j bzip2, J xz)"],
        ["tar --listed-incremental=f.snar", "Copias incrementales con GNU tar"],
        ["gzip / gunzip, bzip2, xz", "Comprimir y descomprimir un fichero"],
        ["./configure --prefix=DIR", "Preparar la compilación y generar el Makefile"],
        ["make / make -j4 / make install", "Compilar / en paralelo / instalar"],
        ["patch -p1 < f.patch", "Aplicar un parche (-R revierte, --dry-run prueba)"],
        ["install -m 755 prog /usr/local/bin", "Copiar fijando permisos y propietario"],
        ["uname -r / -m / -a", "Versión del kernel / arquitectura / todo"],
        ["mt -f /dev/nst0 rewind|fsf N|status|eod", "Controlar la unidad de cinta"],
        ["rsync -av [--delete] origen/ destino/", "Sincronizar árboles (-n simula, -z comprime, -e ssh)"],
        ["dd if=ORIGEN of=DESTINO bs=4M", "Copiar bloques: imágenes de disco, MBR"],
        ["sha256sum -c fichero.sha256", "Verificar la integridad de una copia"],
        ["who -T / mesg y|n", "Ver quién acepta mensajes / permitir o bloquear"],
        ["wall \"mensaje\"", "Mensaje a todos los terminales"],
        ["write usuario [tty]", "Mensaje a un usuario concreto"],
        ["notify-send", "Notificación en el escritorio gráfico"],
        ["shutdown -r +15 \"msg\" / -k / -c", "Reinicio programado con aviso / solo aviso / cancelar"]
    ],
    ficheros: [
        ["/proc/loadavg, /proc/meminfo, /proc/interrupts", "Carga, memoria e interrupciones según el kernel"],
        ["/var/log/sa/ (/var/log/sysstat/)", "Histórico binario de sysstat que lee sar"],
        ["/etc/cron.d/sysstat, /etc/default/sysstat", "Programación de sa1/sa2 y activación en Debian"],
        ["/usr/src/", "Ubicación tradicional del código fuente (kernel en /usr/src/linux)"],
        ["/usr/local/", "Destino por defecto de lo compilado (--prefix)"],
        ["configure, Makefile.in, Makefile", "Script de configuración, plantilla y fichero de reglas generado"],
        ["README, INSTALL", "Documentación a leer antes de compilar"],
        ["/dev/st0", "Unidad de cinta SCSI que rebobina al cerrar"],
        ["/dev/nst0", "Unidad de cinta SCSI sin rebobinado automático"],
        ["/bin/sh", "Shell POSIX usada para scripts de copia portables"],
        ["/etc/rsyncd.conf", "Configuración de rsync en modo demonio"],
        ["/etc/issue", "Mensaje antes del login local"],
        ["/etc/issue.net", "Mensaje antes del login remoto (Banner de sshd)"],
        ["/etc/motd, /etc/update-motd.d/", "Mensaje del día tras el login / scripts que lo generan (Debian)"],
        ["/run/nologin (/etc/nologin)", "Si existe, solo root puede iniciar sesión (lo crea shutdown)"]
    ],
    trampas: [
        "Load average no es un % de CPU: es una media de procesos ejecutables o en espera de E/S; compárala con el número de CPUs.",
        "Poca memoria `free` no es un problema: Linux usa la RAM como caché. Lo grave es el swapping continuo (si/so).",
        "La primera línea de `vmstat` e `iostat` es la media desde el arranque, no el estado actual.",
        "`iostat` mide por dispositivo; `iotop` por proceso.",
        "`%wa` alto = espera de disco, no CPU saturada.",
        "Incremental = cambios desde la última copia de CUALQUIER tipo; diferencial = desde la última COMPLETA.",
        "Para restaurar con incrementales necesitas la completa y todas las incrementales posteriores, en orden.",
        "`/dev/st0` rebobina al cerrar; `/dev/nst0` no. Para varios archivos en una cinta usa nst.",
        "`tar` sin z/j/J no comprime; `gzip` no agrupa ficheros. z = gzip, j = bzip2, J = xz.",
        "`rsync origen/ destino` copia el contenido; sin barra copia el directorio entero dentro del destino.",
        "RAID, snapshots en el mismo disco y rsync --delete no son copias de seguridad versionadas.",
        "`./configure` no compila; `make` no instala. `make uninstall` no siempre existe.",
        "/etc/issue se ve ANTES del login, /etc/motd DESPUÉS. issue.net es para accesos remotos.",
        "`wall` a todos, `write` a uno; `mesg n` no bloquea a root.",
        "`shutdown -k` solo envía el aviso, no apaga; `-c` cancela."
    ],
    repaso: [
        ["¿Qué tres valores da uptime en el load average?", "La carga media de 1, 5 y 15 minutos"],
        ["En vmstat, ¿qué indican si y so?", "Memoria leída de swap y escrita a swap por segundo"],
        ["En vmstat, ¿qué son r y b?", "Procesos listos esperando CPU y procesos bloqueados (E/S)"],
        ["¿Qué orden muestra qué procesos hacen E/S de disco?", "iotop"],
        ["¿Qué opción de iostat da estadísticas extendidas?", "-x (await, %util...)"],
        ["¿Cómo saber qué proceso usa el puerto 80?", "ss -tlpn | grep :80, lsof -i :80 o netstat -tlpn"],
        ["¿Qué herramienta interactiva mide tráfico por host y puerto?", "iptraf (iptraf-ng)"],
        ["¿Qué paquete trae sar, iostat y mpstat?", "sysstat (recoge con sadc, sa1 y sa2)"],
        ["Nagios frente a Cacti", "Nagios comprueba y alerta; Cacti grafica métricas con RRDtool"],
        ["¿Qué hace collectd?", "Recoger métricas del sistema mediante plugins"],
        ["Orden para compilar con Autotools", "./configure, make, make install"],
        ["¿Para qué sirve --prefix?", "Fijar el directorio de instalación (por defecto /usr/local)"],
        ["¿Qué hace patch -p1?", "Aplica el parche quitando el primer componente de las rutas"],
        ["¿Dónde se guarda tradicionalmente el código fuente?", "/usr/src/"],
        ["Opciones de tar para crear, listar y extraer", "c, t, x (con f para el fichero, v para detalle)"],
        ["¿Qué guarda el fichero .snar?", "El estado para las copias incrementales de GNU tar (--listed-incremental)"],
        ["Diferencia entre /dev/st0 y /dev/nst0", "st0 rebobina al cerrar; nst0 no rebobina"],
        ["¿Qué orden de mt avanza una marca de fichero?", "mt -f /dev/nst0 fsf 1"],
        ["¿Qué hace rsync --delete?", "Borra en el destino lo que ya no existe en el origen"],
        ["¿Qué significan if, of y bs en dd?", "Entrada, salida y tamaño de bloque"],
        ["Nombra cuatro soluciones de backup en red", "Amanda, Bacula, Bareos y BackupPC"],
        ["¿Qué directorios no se copian?", "/proc, /sys, /dev, /run, /tmp (virtuales o temporales)"],
        ["¿Qué fichero se muestra tras iniciar sesión?", "/etc/motd"],
        ["¿Cómo avisar y reiniciar en 10 minutos?", "shutdown -r +10 \"mensaje\""],
        ["¿Qué hace mesg n?", "Impide que otros usuarios escriban en tu terminal con write/wall"]
    ]
});
