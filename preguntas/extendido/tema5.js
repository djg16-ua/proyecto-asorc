registrarPreguntas("extendido", 5, [
    // ===== 204.1 Configuración de RAID =====
    {
        objetivo: "204.1",
        text: "En el comando siguiente, ¿qué indica `-n 3`?\n```bash\nmdadm -C /dev/md0 -l 5 -n 3 /dev/sdb1 /dev/sdc1 /dev/sdd1\n```",
        options: [
            "El número de dispositivos activos del array (--raid-devices)",
            "El número de discos que pueden fallar sin perder datos",
            "El número del dispositivo md que se va a crear",
            "El número de discos de reserva (spare)"
        ],
        correct: 0,
        justification: "`-n` es la forma corta de `--raid-devices`. `-l` es el nivel (`--level`), `-C` es `--create` y los discos de reserva se indican con `-x` (`--spare-devices`)."
    },
    {
        objetivo: "204.1",
        text: "¿Qué comando crea un RAID 5 con tres discos activos y un disco de reserva que entrará automáticamente si falla uno?",
        options: [
            "mdadm -C /dev/md0 -l 5 -n 3 -x 1 /dev/sdb1 /dev/sdc1 /dev/sdd1 /dev/sde1",
            "mdadm -C /dev/md0 -l 5 -n 4 /dev/sdb1 /dev/sdc1 /dev/sdd1 /dev/sde1",
            "mdadm -C /dev/md0 -l 5 -n 3 -s 1 /dev/sdb1 /dev/sdc1 /dev/sdd1 /dev/sde1",
            "mdadm -A /dev/md0 -l 5 -n 3 --spare /dev/sdb1 /dev/sdc1 /dev/sdd1 /dev/sde1"
        ],
        correct: 0,
        justification: "`-x 1` (`--spare-devices=1`) reserva el último dispositivo como spare. Con `-n 4` los cuatro discos serían activos, y `-s` en mdadm significa `--scan`, no spare."
    },
    {
        objetivo: "204.1",
        text: "Según este fragmento de `/proc/mdstat`, ¿qué papel tiene `sde1`?\n```bash\nmd1 : active raid5 sde1[3](S) sdd1[2] sdc1[1] sdb1[0]\n      2093056 blocks super 1.2 level 5, 512k chunk, algorithm 2 [3/3] [UUU]\n```",
        options: [
            "Es un disco de reserva (spare) que no participa activamente en el array",
            "Es un disco que ha fallado y debe retirarse",
            "Contiene toda la paridad del RAID 5",
            "Se está sincronizando para sustituir a sdb1"
        ],
        correct: 0,
        justification: "`(S)` indica spare. `[3/3] [UUU]` muestra que los tres dispositivos activos funcionan; un fallo se marcaría con `(F)` y en RAID 5 la paridad se reparte entre todos los discos."
    },
    {
        objetivo: "204.1",
        text: "¿Qué está ocurriendo según esta salida de `/proc/mdstat`?\n```bash\nmd0 : active raid1 sdd1[2] sdb1[0]\n      1047552 blocks super 1.2 [2/1] [U_]\n      [=====>...............]  recovery = 27.3% (286336/1047552) finish=0.4min speed=28633K/sec\n```",
        options: [
            "Se está reconstruyendo el espejo sobre sdd1, que aún no cuenta como activo",
            "sdd1 ha fallado y el array se está deteniendo",
            "Se está ampliando el array de 1 a 2 discos con --grow",
            "El array está comprobando la paridad de un RAID 5"
        ],
        correct: 0,
        justification: "Tras añadir `sdd1` a un RAID 1 degradado, md copia los datos (`recovery`). Hasta que termine, el estado sigue siendo `[2/1] [U_]`."
    },
    {
        objetivo: "204.1",
        text: "Necesitas detener el array `/dev/md0` (ya desmontado) para liberar sus discos. ¿Qué comando usas?",
        options: ["mdadm --stop /dev/md0", "mdadm --remove /dev/md0", "mdadm --fail /dev/md0", "mdadm --manage /dev/md0 --halt"],
        correct: 0,
        justification: "`mdadm --stop` (`-S`) desactiva el array y libera los componentes. `--remove` y `--fail` actúan sobre componentes concretos, no sobre el array entero."
    },
    {
        objetivo: "204.1",
        text: "¿Qué comando ensambla todos los arrays definidos en `mdadm.conf` o encontrados en los superbloques de los discos?",
        options: ["mdadm --assemble --scan", "mdadm --create --scan", "mdadm --detail --scan", "mdadm --examine --all"],
        correct: 0,
        justification: "`mdadm -A -s` ensambla los arrays a partir de la configuración y los superbloques. `--detail --scan` solo imprime las líneas ARRAY de los arrays activos."
    },
    {
        objetivo: "204.1",
        text: "Vas a reutilizar en otro sistema un disco que formó parte de un RAID. ¿Qué comando borra los metadatos md de `/dev/sdc1` para que no se detecte como miembro de un array?",
        options: ["mdadm --zero-superblock /dev/sdc1", "mdadm --remove /dev/sdc1", "wipefs --md /dev/sdc1", "mdadm --stop /dev/sdc1"],
        correct: 0,
        justification: "`--zero-superblock` sobrescribe el superbloque md del componente. `--remove` requiere indicar el array y solo lo saca del array, sin borrar los metadatos."
    },
    {
        objetivo: "204.1",
        text: "¿Qué directiva de `mdadm.conf` indica la dirección de correo a la que `mdadm --monitor` enviará los avisos de fallos?",
        options: ["MAILADDR", "MAILFROM", "NOTIFY", "ALERT"],
        correct: 0,
        justification: "`MAILADDR root@ejemplo.com` define el destinatario de las alertas del modo monitor (`mdadm --monitor --scan`, normalmente como servicio). `MAILFROM` solo cambia el remitente."
    },
    {
        objetivo: "204.1",
        text: "¿Qué significa la línea siguiente en `mdadm.conf`?\n```bash\nDEVICE partitions\nARRAY /dev/md0 metadata=1.2 UUID=3aa5c1b2:7e8f9d10:2b3c4d5e:6f7a8b9c\n```",
        options: [
            "mdadm buscará superbloques md en todas las particiones listadas en /proc/partitions",
            "El array /dev/md0 solo puede construirse con particiones, nunca con discos completos",
            "mdadm creará automáticamente particiones de tipo fd en los discos nuevos",
            "Las particiones del array se montarán automáticamente al arrancar"
        ],
        correct: 0,
        justification: "`DEVICE partitions` (el valor por defecto) indica que se exploren todos los dispositivos de `/proc/partitions`; la línea `ARRAY` identifica el array por su UUID para ensamblarlo."
    },
    {
        objetivo: "204.1",
        text: "¿Cuáles son las dos ubicaciones habituales del archivo de configuración de mdadm según la distribución? (Elige DOS)",
        options: ["/etc/mdadm.conf", "/etc/mdadm/mdadm.conf", "/etc/raidtab", "/proc/mdadm.conf", "/etc/md/md.conf"],
        correct: [0, 1],
        justification: "Red Hat y derivadas usan `/etc/mdadm.conf` y Debian/Ubuntu `/etc/mdadm/mdadm.conf`. `/etc/raidtab` era el archivo de las antiguas raidtools."
    },
    {
        objetivo: "204.1",
        text: "¿Qué capacidad útil tiene un RAID 5 formado por cuatro discos de 2 TB?",
        options: ["6 TB", "8 TB", "4 TB", "2 TB"],
        correct: 0,
        justification: "En RAID 5 se dedica el equivalente a un disco a la paridad: (4 - 1) × 2 TB = 6 TB."
    },
    {
        objetivo: "204.1",
        text: "Creas un RAID 1 con una partición de 500 GB y otra de 1 TB. ¿Qué tamaño tendrá el array?",
        options: ["Unos 500 GB", "1 TB", "1,5 TB", "750 GB"],
        correct: 0,
        justification: "En un espejo, todos los miembros guardan los mismos datos, así que el tamaño lo limita el componente más pequeño."
    },
    {
        objetivo: "204.1",
        text: "Solo tienes disponible uno de los dos discos de un futuro RAID 1. ¿Cómo creas ya el array, en estado degradado, para añadir el segundo disco más tarde?",
        options: [
            "mdadm --create /dev/md0 --level=1 --raid-devices=2 /dev/sdb1 missing",
            "mdadm --create /dev/md0 --level=1 --raid-devices=1 /dev/sdb1 --degraded",
            "mdadm --create /dev/md0 --level=1 --raid-devices=2 /dev/sdb1 none",
            "mdadm --build /dev/md0 --level=1 --spare-devices=1 /dev/sdb1"
        ],
        correct: 0,
        justification: "La palabra clave `missing` reserva el hueco de un componente ausente; más tarde se añade con `mdadm --add /dev/md0 /dev/sdc1` y se sincroniza el espejo."
    },
    {
        objetivo: "204.1",
        text: "¿Qué describe mejor un RAID 10?",
        options: [
            "Una distribución en bandas (striping) sobre parejas de discos en espejo; requiere al menos 4 discos",
            "Un RAID 1 de diez discos en espejo",
            "Un RAID 0 con paridad distribuida que necesita 3 discos",
            "Un RAID 5 con un disco de reserva caliente"
        ],
        correct: 0,
        justification: "RAID 10 (1+0) combina espejo y striping: buen rendimiento y tolerancia a un fallo por pareja, a costa de la mitad de la capacidad."
    },
    {
        objetivo: "204.1",
        text: "Has añadido `/dev/sde1` como spare a un RAID 5 de tres discos (`/dev/md0`) y quieres que pase a formar parte activa del array, ampliando su capacidad. ¿Qué comando usas?",
        options: [
            "mdadm --grow /dev/md0 --raid-devices=4",
            "mdadm --manage /dev/md0 --activate /dev/sde1",
            "mdadm --create /dev/md0 --level=5 --raid-devices=4 --assume-clean",
            "mdadm --assemble /dev/md0 --raid-devices=4"
        ],
        correct: 0,
        justification: "`--grow` reconfigura (reshape) un array activo; al aumentar `--raid-devices`, md redistribuye datos y paridad. Después hay que ampliar el sistema de archivos. Volver a ejecutar `--create` sobre el array destruiría la estructura."
    },
    {
        objetivo: "204.1",
        text: "Según este extracto de `mdadm --detail /dev/md0`, ¿qué afirmación es correcta?\n```bash\n        Raid Level : raid5\n      Raid Devices : 3\n     Total Devices : 3\n             State : clean, degraded\n    Active Devices : 2\n   Working Devices : 2\n    Failed Devices : 1\n     Spare Devices : 0\n```",
        options: [
            "El array sigue dando servicio, pero el fallo de otro disco provocaría la pérdida de datos",
            "El array está detenido y no se puede acceder a los datos",
            "Un disco de reserva está reconstruyendo el array",
            "El array funciona con plena redundancia porque su estado es clean"
        ],
        correct: 0,
        justification: "`degraded` con 2 de 3 dispositivos activos significa que RAID 5 ya ha consumido su tolerancia a un fallo. `clean` solo indica que no hay escrituras pendientes de sincronizar, y no hay spares (0)."
    },
    {
        objetivo: "204.1",
        text: "¿Qué afirmación sobre el tipo de partición 0xFD (Linux raid autodetect) es correcta?",
        options: [
            "La autodetección en el kernel durante el arranque solo funciona con superbloques de la versión 0.90",
            "Es obligatorio para que mdadm pueda usar una partición como componente",
            "Hace que el kernel cree automáticamente un RAID 5 con todas las particiones fd",
            "Solo existe en tablas GPT, con el código FD00"
        ],
        correct: 0,
        justification: "El autoensamblado del kernel basado en 0xFD solo entiende metadatos 0.90; hoy se suele usar mdadm desde el initramfs/udev, y mdadm puede usar particiones de cualquier tipo o discos completos. En GPT el código equivalente de gdisk es FD00."
    },
    {
        objetivo: "204.1",
        tipo: "texto",
        text: "Escribe la opción larga de `mdadm` (modo manage) que marca un componente de un array como defectuoso, por ejemplo para simular un fallo.",
        answers: ["--fail", "-f", "--set-faulty"],
        justification: "`mdadm /dev/md0 --fail /dev/sdb1` (alias `--set-faulty`) marca el componente como fallido; después se retira con `--remove`."
    },

    // ===== 204.2 Ajustes del acceso a los dispositivos de almacenamiento =====
    {
        objetivo: "204.2",
        text: "¿Qué comando muestra la información de identificación que devuelve la propia unidad SATA (modelo, número de serie, funciones admitidas como NCQ o TRIM)?",
        options: ["hdparm -I /dev/sda", "hdparm -t /dev/sda", "sdparm --command=ready /dev/sda", "fstrim -v /dev/sda"],
        correct: 0,
        justification: "`hdparm -I` consulta directamente al dispositivo (IDENTIFY DEVICE). `-t` mide la velocidad de lectura y `fstrim` se aplica a un sistema de archivos montado."
    },
    {
        objetivo: "204.2",
        text: "Quieres poner el disco `/dev/sdb` en modo standby (detener los platos) de inmediato. ¿Qué comando usas?",
        options: ["hdparm -y /dev/sdb", "hdparm -S 120 /dev/sdb", "hdparm -B 255 /dev/sdb", "hdparm -W 0 /dev/sdb"],
        correct: 0,
        justification: "`-y` envía la orden de standby inmediato. `-S` fija el tiempo de inactividad antes del standby, `-B` la gestión avanzada de energía (APM) y `-W` el caché de escritura."
    },
    {
        objetivo: "204.2",
        text: "¿Qué utilidad permite consultar y modificar las páginas de modo (mode pages) de un dispositivo SCSI, por ejemplo el bit de caché de escritura WCE?",
        options: ["sdparm", "hdparm", "nvme", "blockdev"],
        correct: 0,
        justification: "`sdparm` trabaja con dispositivos SCSI (y SAS/SATA vía traducción SAT): `sdparm --get=WCE /dev/sdb`, `--set`, `--clear` o `--command=stop`. hdparm se orienta a ATA y nvme a NVMe."
    },
    {
        objetivo: "204.2",
        text: "En un kernel moderno que usa el subsistema libata, ¿con qué nombre aparece normalmente un disco PATA (IDE) conectado como maestro en el primer canal?",
        options: ["/dev/sda", "/dev/hda", "/dev/ide0", "/dev/pata0"],
        correct: 0,
        justification: "libata presenta los discos ATA (PATA y SATA) a través de la capa SCSI, así que se nombran `/dev/sd*`. Los nombres `/dev/hd*` correspondían al antiguo driver IDE."
    },
    {
        objetivo: "204.2",
        text: "¿Qué identifica el dispositivo `/dev/nvme0n1p2`?",
        options: [
            "La partición 2 del namespace 1 del controlador NVMe 0",
            "El namespace 2 del controlador NVMe 0, en el puerto 1",
            "La partición 1 del disco NVMe número 2",
            "El segundo controlador NVMe del bus PCIe 0"
        ],
        correct: 0,
        justification: "El esquema es `nvme<controlador>n<namespace>p<partición>`. El dispositivo de caracteres del controlador es `/dev/nvme0` y el de bloque del namespace es `/dev/nvme0n1`."
    },
    {
        objetivo: "204.2",
        text: "¿Qué es AHCI?",
        options: [
            "El estándar de interfaz de las controladoras SATA que permite funciones como NCQ y conexión en caliente",
            "Un protocolo para acceder a SSD a través del bus PCIe con múltiples colas",
            "Un sistema de archivos optimizado para discos de estado sólido",
            "Una herramienta para ajustar el DMA de los discos IDE"
        ],
        correct: 0,
        justification: "AHCI (Advanced Host Controller Interface) es el modo nativo de las controladoras SATA (frente a la emulación IDE) y habilita NCQ y hot-plug. El protocolo PCIe con múltiples colas es NVMe."
    },
    {
        objetivo: "204.2",
        text: "¿Qué archivo consultarías para ver cuántas interrupciones ha atendido cada CPU por cada línea IRQ, por ejemplo la de la controladora de disco?",
        options: ["/proc/interrupts", "/proc/ioports", "/proc/dma", "/proc/iomem"],
        correct: 0,
        justification: "`/proc/interrupts` muestra los contadores por IRQ y CPU con el driver asociado. `/proc/ioports` lista los puertos de E/S, `/proc/dma` los canales DMA ISA y `/proc/iomem` el mapa de memoria."
    },
    {
        objetivo: "204.2",
        text: "¿Cuál de los siguientes es un nombre iSCSI (IQN) con formato válido?",
        options: [
            "iqn.2024-05.com.ejemplo:almacen.disco1",
            "iqn.com.ejemplo.2024-05:almacen.disco1",
            "iqn:ejemplo.com:2024-05:disco1",
            "iqn.2024-05.ejemplo.com/almacen/disco1"
        ],
        correct: 0,
        justification: "Un IQN es `iqn.<año-mes>.<dominio invertido>:<identificador opcional>`, donde la fecha corresponde a cuando se poseía el dominio."
    },
    {
        objetivo: "204.2",
        text: "Ya has descubierto el target `iqn.2024-05.com.ejemplo:almacen` en `192.168.1.50`. ¿Qué comando inicia sesión en él para que aparezca su LUN como disco local?",
        options: [
            "iscsiadm -m node -T iqn.2024-05.com.ejemplo:almacen -p 192.168.1.50 --login",
            "iscsiadm -m discovery -T iqn.2024-05.com.ejemplo:almacen --login",
            "iscsiadm -m session -p 192.168.1.50 --connect",
            "iscsid -T iqn.2024-05.com.ejemplo:almacen -p 192.168.1.50"
        ],
        correct: 0,
        justification: "El inicio de sesión se hace en modo `node` indicando target (`-T`) y portal (`-p`); con `--logout` se cierra. `-m session` sirve para listar las sesiones activas."
    },
    {
        objetivo: "204.2",
        text: "¿Qué dos afirmaciones sobre iSCSI son correctas? (Elige DOS)",
        options: [
            "El iniciador es el cliente que accede a los discos ofrecidos por el target",
            "El puerto TCP por defecto del target es el 3260",
            "El target es el equipo cliente que monta el almacenamiento remoto",
            "Usa UDP para reducir la latencia de las operaciones de bloque",
            "El LUN identifica la tarjeta de red del iniciador"
        ],
        correct: [0, 1],
        justification: "En iSCSI el iniciador (open-iscsi, `iscsid`) se conecta por TCP, normalmente al puerto 3260, al target, que expone uno o varios LUN (unidades lógicas) como discos."
    },
    {
        objetivo: "204.2",
        text: "¿Para qué se utiliza `scsi_id` (por ejemplo `/lib/udev/scsi_id -g -u -d /dev/sdb`)?",
        options: [
            "Para obtener el identificador único (WWID) del dispositivo SCSI, útil para nombres persistentes y multipath",
            "Para asignar un nuevo número LUN a un disco SCSI",
            "Para cambiar el ID SCSI de un dispositivo en el bus",
            "Para listar los targets iSCSI disponibles en la red"
        ],
        correct: 0,
        justification: "`scsi_id` consulta las páginas VPD del dispositivo y devuelve su WWID; udev y multipath lo usan para identificar el mismo LUN aunque cambie su nombre `/dev/sd*`. Los WWN también aparecen en `/dev/disk/by-id/wwn-*`."
    },
    {
        objetivo: "204.2",
        text: "¿Qué diferencia hay entre montar un ext4 en un SSD con la opción `discard` y ejecutar `fstrim` periódicamente?",
        options: [
            "Con discard se envía TRIM continuamente al borrar bloques; fstrim descarta por lotes los bloques libres cuando se ejecuta",
            "discard borra de forma segura los archivos y fstrim desfragmenta el SSD",
            "discard solo funciona con NVMe y fstrim solo con SATA",
            "fstrim requiere desmontar el sistema de archivos y discard no"
        ],
        correct: 0,
        justification: "`discard` hace TRIM en línea en cada liberación de bloques (puede penalizar el rendimiento); muchas distribuciones prefieren `fstrim.timer`. `fstrim` trabaja sobre sistemas montados."
    },
    {
        objetivo: "204.2",
        text: "Quieres que ext4 en `/dev/sdb1` use `discard` como opción de montaje por defecto, almacenada en el superbloque, sin tocar `/etc/fstab`. ¿Qué comando usas?",
        options: ["tune2fs -o discard /dev/sdb1", "tune2fs -O discard /dev/sdb1", "fstrim -o discard /dev/sdb1", "hdparm --trim /dev/sdb1"],
        correct: 0,
        justification: "`tune2fs -o` fija opciones de montaje por defecto (como `discard` o `acl`). `-O` activa características del sistema de archivos (por ejemplo `has_journal`), donde discard no existe."
    },
    {
        objetivo: "204.2",
        text: "Quieres cambiar `vm.dirty_ratio` a 10 en caliente y que el cambio se mantenga tras reiniciar. ¿Qué haces?",
        options: [
            "sysctl -w vm.dirty_ratio=10 y añadir vm.dirty_ratio = 10 a /etc/sysctl.conf o a un archivo de /etc/sysctl.d/",
            "hdparm -w vm.dirty_ratio=10 y añadirlo a /etc/hdparm.conf",
            "sysctl -p vm.dirty_ratio=10, que ya lo guarda de forma persistente",
            "echo 10 > /etc/sysctl.d/vm.dirty_ratio"
        ],
        correct: 0,
        justification: "`sysctl -w` modifica el parámetro en `/proc/sys` al instante, y la persistencia se logra con `/etc/sysctl.conf` o `/etc/sysctl.d/*.conf`. `sysctl -p` carga valores desde un archivo, no los guarda."
    },

    // ===== 204.3 Gestión de volúmenes lógicos =====
    {
        objetivo: "204.3",
        text: "Con `fdisk` en una tabla MBR, ¿qué código de tipo se asigna a una partición que vas a usar como volumen físico de LVM?",
        options: ["8e", "fd", "83", "82"],
        correct: 0,
        justification: "0x8E es Linux LVM (en GPT, el código de gdisk es 8E00). LVM no exige el tipo, pero ayuda a identificar la partición. 0xFD es RAID autodetect."
    },
    {
        objetivo: "204.3",
        text: "Según esta salida de `pvs`, ¿qué afirmación es correcta?\n```bash\n  PV         VG   Fmt  Attr PSize   PFree\n  /dev/sdb1  vg0  lvm2 a--  <20.00g       0\n  /dev/sdc1  vg0  lvm2 a--  <20.00g  <12.00g\n  /dev/sdd1       lvm2 ---   10.00g   10.00g\n```",
        options: [
            "/dev/sdd1 está inicializado como PV, pero no pertenece a ningún VG",
            "/dev/sdb1 está averiado porque no tiene espacio libre",
            "vg0 tiene 22 GiB libres en total",
            "/dev/sdd1 forma parte de vg0 pero está desactivado"
        ],
        correct: 0,
        justification: "La columna VG vacía indica un PV sin asignar, que puede añadirse con `vgextend`. PFree 0 en sdb1 significa simplemente que todas sus extensiones están asignadas; vg0 tiene unos 12 GiB libres."
    },
    {
        objetivo: "204.3",
        text: "Según esta salida de `vgs`, ¿puedes crear en `vg0` un LV nuevo de 15 GiB?\n```bash\n  VG   #PV #LV #SN Attr   VSize   VFree\n  vg0    2   3   1 wz--n- <39.99g <12.00g\n```",
        options: [
            "No: solo quedan unos 12 GiB libres; habría que añadir un PV con vgextend",
            "Sí: el VG tiene casi 40 GiB",
            "Sí, pero solo si antes se elimina la instantánea",
            "No, porque un VG con dos PV no admite más de tres LV"
        ],
        correct: 0,
        justification: "VFree indica el espacio sin asignar (≈12 GiB); VSize es el total. #SN es el número de instantáneas, y eliminar una solo liberaría su propio tamaño, que no se conoce por esta salida."
    },
    {
        objetivo: "204.3",
        text: "¿Qué comando crea el LV `datos` ocupando todo el espacio libre que queda en `vg0`?",
        options: [
            "lvcreate -l 100%FREE -n datos vg0",
            "lvcreate -L 100%FREE -n datos vg0",
            "lvcreate -l all -n datos vg0",
            "lvcreate --size max -n datos vg0"
        ],
        correct: 0,
        justification: "`-l` (`--extents`) admite un número de extensiones o un porcentaje con sufijo (`%FREE`, `%VG`, `%PVS`). `-L` solo acepta tamaños con unidades."
    },
    {
        objetivo: "204.3",
        text: "En `vg0` el tamaño de extensión física es de 4 MiB. ¿Qué tamaño tendrá el LV creado con `lvcreate -l 50 -n prueba vg0`?",
        options: ["200 MiB", "50 MiB", "50 GiB", "4 MiB"],
        correct: 0,
        justification: "`-l 50` pide 50 extensiones lógicas, y cada una corresponde a una PE de 4 MiB: 50 × 4 MiB = 200 MiB."
    },
    {
        objetivo: "204.3",
        text: "El LV `datos` pertenece al VG `vg-app`. ¿Qué nombre tendrá su dispositivo en `/dev/mapper/`?",
        options: ["/dev/mapper/vg--app-datos", "/dev/mapper/vg-app-datos", "/dev/mapper/vg_app-datos", "/dev/mapper/vg-app/datos"],
        correct: 0,
        justification: "device-mapper une VG y LV con un guion, así que los guiones que haya en los nombres se duplican para evitar ambigüedades. También existe el enlace `/dev/vg-app/datos`."
    },
    {
        objetivo: "204.3",
        text: "Quieres reducir a 8 GiB el LV `/dev/vg0/datos`, que contiene un ext4 con 5 GiB usados. ¿Cuál es el procedimiento manual correcto?",
        options: [
            "umount; e2fsck -f /dev/vg0/datos; resize2fs /dev/vg0/datos 8G; lvreduce -L 8G /dev/vg0/datos; mount",
            "lvreduce -L 8G /dev/vg0/datos; resize2fs /dev/vg0/datos 8G; e2fsck -f /dev/vg0/datos",
            "umount; lvreduce -L 8G /dev/vg0/datos; e2fsck -f /dev/vg0/datos; mount",
            "resize2fs /dev/vg0/datos 8G en caliente y después lvreduce -L 8G /dev/vg0/datos"
        ],
        correct: 0,
        justification: "Al reducir, primero se encoge el sistema de archivos (desmontado y comprobado, ya que ext4 no se reduce en caliente) y después el LV; al revés se cortarían datos. `lvreduce -r` automatiza estos pasos."
    },
    {
        objetivo: "204.3",
        text: "Necesitas liberar espacio en un VG reduciendo un LV que contiene un sistema de archivos XFS. ¿Qué afirmación es correcta?",
        options: [
            "XFS no puede reducirse: hay que copiar los datos, recrear un LV más pequeño con un XFS nuevo y restaurar",
            "Basta con ejecutar lvreduce -r, que llama a xfs_growfs con un tamaño menor",
            "Hay que ejecutar xfs_repair -s con el nuevo tamaño y después lvreduce",
            "Se puede reducir en caliente con xfs_admin"
        ],
        correct: 0,
        justification: "XFS solo admite crecer (`xfs_growfs`). Para hacerlo más pequeño hay que usar copia y restauración, por ejemplo con `xfsdump` y `xfsrestore`."
    },
    {
        objetivo: "204.3",
        text: "¿Qué comando cambia el nombre del LV `datos` del VG `vg0` a `archivo`?",
        options: ["lvrename vg0 datos archivo", "vgrename vg0 datos archivo", "lvchange -n archivo /dev/vg0/datos", "mv /dev/vg0/datos /dev/vg0/archivo"],
        correct: 0,
        justification: "`lvrename` admite `VG LV_antiguo LV_nuevo` o las rutas completas. `vgrename` cambia el nombre de un grupo, y mover el enlace de `/dev` no cambia los metadatos de LVM."
    },
    {
        objetivo: "204.3",
        text: "Quieres desmantelar por completo una configuración LVM (un LV en `vg0` sobre `/dev/sdb1`) y dejar el disco limpio. ¿Cuál es el orden correcto tras desmontar el LV?",
        options: [
            "lvremove /dev/vg0/datos; vgremove vg0; pvremove /dev/sdb1",
            "pvremove /dev/sdb1; vgremove vg0; lvremove /dev/vg0/datos",
            "vgremove vg0; pvremove /dev/sdb1; lvremove /dev/vg0/datos",
            "pvremove -ff /dev/sdb1 basta, porque elimina el VG y los LV"
        ],
        correct: 0,
        justification: "Se procede en orden inverso a la creación: LV, VG y por último la etiqueta de PV. (`vgremove` también ofrece eliminar los LV que contenga, pero nunca se empieza por el PV)."
    },
    {
        objetivo: "204.3",
        text: "Hiciste una instantánea `snapdatos` de `/dev/vg0/datos` antes de una actualización que ha salido mal. ¿Qué comando devuelve el LV de origen al estado de la instantánea?",
        options: [
            "lvconvert --merge /dev/vg0/snapdatos",
            "lvrestore /dev/vg0/snapdatos /dev/vg0/datos",
            "vgcfgrestore -s snapdatos vg0",
            "lvextend --origin /dev/vg0/snapdatos"
        ],
        correct: 0,
        justification: "`lvconvert --merge` fusiona la instantánea con su origen; si el origen está en uso, la fusión se realiza en su siguiente activación. Al terminar, la instantánea desaparece. `lvrestore` no existe."
    },
    {
        objetivo: "204.3",
        text: "Tras borrar por error un LV, quieres recuperar los metadatos del VG desde las copias automáticas de LVM. ¿Qué afirmación es correcta?",
        options: [
            "LVM guarda copias en /etc/lvm/backup y /etc/lvm/archive, y se restauran con vgcfgrestore",
            "LVM guarda copias en /var/lib/lvm y se restauran con lvrestore",
            "Las copias están en /proc/lvm y se restauran con vgscan",
            "Los metadatos solo se guardan en el disco, por lo que no se pueden recuperar"
        ],
        correct: 0,
        justification: "Cada cambio de metadatos genera una copia (`backup`) y archiva la versión anterior (`archive`); `vgcfgrestore -l vg0` lista las versiones y `vgcfgrestore -f <archivo> vg0` restaura una. `vgcfgbackup` fuerza una copia manual."
    },
    {
        objetivo: "204.3",
        text: "Vas a trasladar los discos de `vg0` a otro servidor. ¿Qué pareja de comandos prepara el VG en el origen y lo incorpora en el destino?",
        options: [
            "vgexport vg0 (tras vgchange -an vg0) en el origen y vgimport vg0 en el destino",
            "vgsplit vg0 en el origen y vgmerge vg0 en el destino",
            "vgcfgbackup vg0 en el origen y pvcreate en los discos del destino",
            "vgremove vg0 en el origen y vgcreate vg0 en el destino"
        ],
        correct: 0,
        justification: "`vgexport` marca el VG (desactivado) como exportado para que el sistema lo ignore; en el destino `vgimport` lo incorpora y `vgchange -ay` lo activa. `vgremove`/`pvcreate` destruirían los metadatos."
    },
    {
        objetivo: "204.3",
        text: "Has ampliado en la cabina SAN el LUN `/dev/sdc`, usado entero como PV de `vg0`. ¿Qué comando hace que LVM reconozca el nuevo tamaño?",
        options: ["pvresize /dev/sdc", "vgextend vg0 /dev/sdc", "pvcreate --resize /dev/sdc", "lvextend /dev/sdc"],
        correct: 0,
        justification: "`pvresize` actualiza el tamaño del PV según el del dispositivo, y las nuevas extensiones quedan libres en el VG. `vgextend` sirve para añadir un PV nuevo, no para uno que ya pertenece al grupo."
    },
    {
        objetivo: "204.3",
        text: "¿Qué hace el comando `vgscan`?",
        options: [
            "Explora los dispositivos de bloque en busca de metadatos LVM y muestra los grupos de volúmenes encontrados",
            "Comprueba y repara los sistemas de archivos de todos los LV",
            "Activa todos los grupos de volúmenes del sistema",
            "Busca sectores defectuosos en los volúmenes físicos"
        ],
        correct: 0,
        justification: "`vgscan` (como `pvscan` y `lvscan` en su ámbito) busca y lista los VG presentes. La activación se hace con `vgchange -ay`."
    },
    {
        objetivo: "204.3",
        text: "¿Por qué una instantánea LVM clásica puede ser mucho más pequeña que el LV de origen?",
        options: [
            "Porque usa copy-on-write y solo guarda los bloques originales que cambian después de crearla",
            "Porque comprime todos los datos del origen",
            "Porque solo copia los metadatos del sistema de archivos, no los datos",
            "Porque guarda únicamente los archivos abiertos en el momento de crearla"
        ],
        correct: 0,
        justification: "Al crear la instantánea no se copia nada; cuando un bloque del origen va a modificarse, su contenido original se guarda primero en la instantánea. Su tamaño debe cubrir el volumen de cambios previsto."
    },
    {
        objetivo: "204.3",
        tipo: "texto",
        text: "Escribe el comando LVM (solo el nombre) que permite tanto ampliar como reducir el tamaño de un volumen lógico.",
        answers: ["lvresize"],
        justification: "`lvresize` admite tamaños mayores o menores (`-L +5G`, `-L -2G`); `lvextend` y `lvreduce` solo actúan en un sentido."
    },
    {
        objetivo: "204.3",
        text: "¿Qué dos acciones puedes realizar con `vgchange`? (Elige DOS)",
        options: [
            "Activar los LV de un grupo de volúmenes",
            "Desactivar los LV de un grupo de volúmenes",
            "Añadir un nuevo PV al grupo",
            "Renombrar el grupo de volúmenes",
            "Mover las extensiones de un PV a otro"
        ],
        correct: [0, 1],
        justification: "`vgchange -a y` y `-a n` activan y desactivan los LV del grupo. Añadir PV es tarea de `vgextend`, renombrar de `vgrename` y mover extensiones de `pvmove`."
    }
]);
