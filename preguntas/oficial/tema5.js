registrarPreguntas("oficial", 5, [
    // ===== 204.1 Configuración de RAID =====
    {
        objetivo: "204.1",
        text: "¿Qué comando crea un RAID 1 por software `/dev/md0` con las particiones `/dev/sdb1` y `/dev/sdc1`?",
        options: [
            "mdadm --create /dev/md0 --level=1 --raid-devices=2 /dev/sdb1 /dev/sdc1",
            "mdadm --assemble /dev/md0 --level=1 --raid-devices=2 /dev/sdb1 /dev/sdc1",
            "mdadm --create /dev/md0 --level=1 --raid-devices=3 /dev/sdb1 /dev/sdc1",
            "mdadm --manage /dev/md0 --level=1 --add /dev/sdb1 /dev/sdc1"
        ],
        correct: 0,
        justification: "`--create` (`-C`) crea un array nuevo con el nivel (`-l`) y el número de dispositivos activos (`-n`) indicados, que debe coincidir con los dispositivos listados. `--assemble` solo reensambla arrays que ya existen."
    },
    {
        objetivo: "204.1",
        text: "Observa este fragmento de `/proc/mdstat`. ¿Qué afirmación es correcta?\n```bash\nmd0 : active raid1 sdc1[1](F) sdb1[0]\n      1047552 blocks super 1.2 [2/1] [U_]\n```",
        options: [
            "El array está degradado: sdc1 ha fallado y solo sdb1 está activo",
            "El array se está reconstruyendo sobre sdc1",
            "sdc1 es un disco de reserva (spare) a la espera de usarse",
            "El array está detenido y debe reensamblarse"
        ],
        correct: 0,
        justification: "`(F)` marca un componente fallido, y `[2/1] [U_]` indica que de 2 dispositivos solo 1 funciona. Un disco de reserva aparecería como `(S)` y una reconstrucción mostraría una línea `recovery`."
    },
    {
        objetivo: "204.1",
        text: "El componente `/dev/sdc1` de `/dev/md0` ya está marcado como fallido. ¿Qué comando lo retira del array para poder sustituir el disco?",
        options: [
            "mdadm --manage /dev/md0 --remove /dev/sdc1",
            "mdadm --manage /dev/md0 --fail /dev/sdc1",
            "mdadm --stop /dev/sdc1",
            "mdadm --zero-superblock /dev/md0"
        ],
        correct: 0,
        justification: "`--remove` (`-r`) quita del array un componente fallido o de reserva; después se añade el nuevo con `--add`. `--fail` solo lo marca como defectuoso y `--stop` detiene arrays completos."
    },
    {
        objetivo: "204.1",
        tipo: "texto",
        text: "Escribe la ruta del archivo del kernel que muestra el estado de todos los arrays RAID por software (niveles, componentes y progreso de reconstrucción).",
        answers: ["/proc/mdstat"],
        justification: "`/proc/mdstat` lo genera el driver md e incluye los arrays activos, sus componentes, el estado `[UU]` y el progreso de `resync`/`recovery`."
    },
    {
        objetivo: "204.1",
        text: "Quieres guardar la configuración de los arrays existentes para que se ensamblen de forma automática en el arranque (Red Hat). ¿Qué comando usas?",
        options: [
            "mdadm --detail --scan >> /etc/mdadm.conf",
            "mdadm --examine /dev/md0 > /etc/mdadm.conf",
            "cat /proc/mdstat >> /etc/mdadm.conf",
            "mdadm --monitor --scan > /etc/mdadm.conf"
        ],
        correct: 0,
        justification: "`mdadm --detail --scan` genera líneas `ARRAY` con el UUID de cada array, en el formato de `mdadm.conf` (en Debian, `/etc/mdadm/mdadm.conf`). El contenido de `/proc/mdstat` no tiene ese formato."
    },
    {
        objetivo: "204.1",
        text: "Al crear particiones MBR con `fdisk` para un RAID por software, ¿qué código de tipo de partición se utiliza (Linux raid autodetect)?",
        options: ["fd", "8e", "82", "83"],
        correct: 0,
        justification: "0xFD es «Linux raid autodetect». 0x8E es Linux LVM, 0x82 Linux swap y 0x83 Linux nativo."
    },
    {
        objetivo: "204.1",
        text: "¿Qué dos afirmaciones sobre RAID 5 son correctas? (Elige DOS)",
        options: [
            "Necesita como mínimo tres discos",
            "Sigue funcionando si falla uno cualquiera de sus discos",
            "Su capacidad útil es la suma de todos los discos",
            "Soporta el fallo simultáneo de dos discos",
            "Guarda toda la paridad en un único disco dedicado"
        ],
        correct: [0, 1],
        justification: "RAID 5 reparte la paridad entre todos los discos, requiere al menos 3, ofrece (n-1) discos de capacidad y tolera un fallo. La paridad en un disco dedicado es RAID 4 y tolerar dos fallos es propio de RAID 6."
    },
    {
        objetivo: "204.1",
        text: "¿Qué nivel de RAID reparte los datos en bandas entre los discos para obtener el máximo rendimiento y capacidad, pero sin ninguna tolerancia a fallos?",
        options: ["RAID 0", "RAID 1", "RAID 5", "RAID 10"],
        correct: 0,
        justification: "RAID 0 (striping) usa toda la capacidad y paraleliza la E/S, pero el fallo de cualquier disco provoca la pérdida de todo el array."
    },
    {
        objetivo: "204.1",
        tipo: "texto",
        text: "Escribe la opción larga de `mdadm` que muestra el superbloque md almacenado en un dispositivo componente (por ejemplo `/dev/sdb1`), en lugar de los detalles del array.",
        answers: ["--examine", "-E"],
        justification: "`mdadm --examine` (`-E`) lee el superbloque de un componente. `--detail` (`-D`) muestra la información de un array activo como `/dev/md0`."
    },

    // ===== 204.2 Ajustes del acceso a los dispositivos de almacenamiento =====
    {
        objetivo: "204.2",
        text: "¿Qué dos opciones de `hdparm` sirven para medir el rendimiento de lectura de un disco? (Elige DOS)",
        options: ["-t", "-T", "-I", "-W", "-d"],
        correct: [0, 1],
        justification: "`-t` mide lecturas del disco a través del búfer (sin datos previos en caché) y `-T` mide lecturas desde la caché (memoria y CPU). `-I` muestra la identificación, `-W` el caché de escritura y `-d` el uso de DMA."
    },
    {
        objetivo: "204.2",
        text: "En un sistema antiguo con un disco IDE `/dev/hda`, ¿qué comando activa el uso de DMA?",
        options: ["hdparm -d1 /dev/hda", "hdparm -D1 /dev/hda", "sdparm --dma=1 /dev/hda", "sysctl dev.hda.dma=1"],
        correct: 0,
        justification: "`hdparm -d1` activa DMA y `-d0` lo desactiva (`-d` sin valor lo consulta). `-D` controla la gestión de defectos de la unidad, y DMA no se configura con sysctl."
    },
    {
        objetivo: "204.2",
        text: "Desde un iniciador iSCSI quieres descubrir los targets que ofrece el servidor `192.168.1.50`. ¿Qué comando usas?",
        options: [
            "iscsiadm -m discovery -t sendtargets -p 192.168.1.50",
            "iscsiadm -m node -p 192.168.1.50 --login",
            "iscsid --discover 192.168.1.50",
            "scsi_id --discover 192.168.1.50"
        ],
        correct: 0,
        justification: "El modo `discovery` con tipo `sendtargets` (`st`) consulta los targets del portal (puerto 3260 por defecto) y guarda los registros de nodo. Después se inicia sesión con `-m node ... --login`."
    },
    {
        objetivo: "204.2",
        text: "¿Qué dos protocolos SAN transportan el almacenamiento directamente sobre tramas Ethernet, sin usar IP, por lo que no son enrutables? (Elige DOS)",
        options: ["AoE", "FCoE", "iSCSI", "NFS", "SMB"],
        correct: [0, 1],
        justification: "ATA over Ethernet y Fibre Channel over Ethernet funcionan en la capa 2. iSCSI encapsula SCSI en TCP/IP y sí es enrutable; NFS y SMB son protocolos de archivos, no de bloques."
    },
    {
        objetivo: "204.2",
        tipo: "texto",
        text: "Escribe el comando (solo el nombre) que informa a un SSD de los bloques no utilizados de un sistema de archivos montado (TRIM), y que suele ejecutarse periódicamente mediante un temporizador de systemd.",
        answers: ["fstrim"],
        justification: "`fstrim` envía descartes de los bloques libres (por ejemplo `fstrim -av` para todos los sistemas montados que lo admitan); `fstrim.timer` lo ejecuta semanalmente."
    },
    {
        objetivo: "204.2",
        text: "¿Qué comando muestra el registro de salud SMART (temperatura, porcentaje usado, errores de medios) de un SSD NVMe?",
        options: ["nvme smart-log /dev/nvme0", "nvme list /dev/nvme0", "hdparm -I /dev/nvme0", "sdparm --inquiry /dev/nvme0"],
        correct: 0,
        justification: "`nvme smart-log` lee la página de registro SMART/health del controlador. `nvme list` enumera los dispositivos, y hdparm/sdparm están pensados para ATA y SCSI."
    },
    {
        objetivo: "204.2",
        text: "En un iniciador open-iscsi, ¿en qué archivo se configuran los valores por defecto como `node.startup = automatic` o la autenticación CHAP (`node.session.auth.username`)?",
        options: ["/etc/iscsi/iscsid.conf", "/etc/iscsi/initiatorname.iscsi", "/etc/tgt/targets.conf", "/etc/multipath.conf"],
        correct: 0,
        justification: "`iscsid.conf` contiene la configuración del demonio `iscsid` y los valores por defecto de los nodos. `initiatorname.iscsi` solo guarda el IQN del iniciador y `targets.conf` configura un target con tgtd."
    },

    // ===== 204.3 Gestión de volúmenes lógicos =====
    {
        objetivo: "204.3",
        text: "¿Cuál es el orden correcto para empezar a usar LVM en un disco nuevo `/dev/sdb`?",
        options: [
            "pvcreate /dev/sdb; vgcreate vg0 /dev/sdb; lvcreate -L 10G -n datos vg0",
            "vgcreate vg0 /dev/sdb; pvcreate vg0; lvcreate -L 10G -n datos vg0",
            "lvcreate -L 10G -n datos /dev/sdb; vgcreate vg0 datos; pvcreate vg0",
            "pvcreate /dev/sdb; lvcreate -L 10G -n datos /dev/sdb; vgcreate vg0 datos"
        ],
        correct: 0,
        justification: "Primero se inicializa el volumen físico (PV), luego se crea el grupo de volúmenes (VG) con él y finalmente se crean los volúmenes lógicos (LV) dentro del grupo."
    },
    {
        objetivo: "204.3",
        text: "¿Qué comando crea una instantánea de 2 GiB llamada `snapdatos` del volumen lógico `/dev/vg0/datos`?",
        options: [
            "lvcreate -s -L 2G -n snapdatos /dev/vg0/datos",
            "lvsnapshot -L 2G -n snapdatos /dev/vg0/datos",
            "lvcreate -L 2G -n snapdatos vg0 --origin",
            "vgcreate -s 2G snapdatos /dev/vg0/datos"
        ],
        correct: 0,
        justification: "`lvcreate -s` (`--snapshot`) crea una instantánea copy-on-write del LV de origen indicado; `-L` reserva el espacio para los bloques que cambien. En `vgcreate`, `-s` indica el tamaño de extensión física."
    },
    {
        objetivo: "204.3",
        text: "Quieres ampliar en 10 GiB el LV `/dev/vg0/datos` (ext4, montado) y redimensionar también su sistema de archivos en un solo paso. ¿Qué comando usas?",
        options: [
            "lvextend -r -L +10G /dev/vg0/datos",
            "lvextend -L 10G /dev/vg0/datos",
            "vgextend -L +10G /dev/vg0/datos",
            "resize2fs -L +10G /dev/vg0/datos"
        ],
        correct: 0,
        justification: "`-r` (`--resizefs`) llama a `fsadm`/`resize2fs` tras ampliar el LV, y `+10G` suma al tamaño actual. Sin el `+`, `-L 10G` fijaría el tamaño total en 10 GiB."
    },
    {
        objetivo: "204.3",
        text: "¿Qué dos comandos muestran información sobre los volúmenes físicos (PV) de LVM? (Elige DOS)",
        options: ["pvs", "pvdisplay", "vgs", "lvscan", "vgck"],
        correct: [0, 1],
        justification: "`pvs` da un resumen en columnas y `pvdisplay` un informe detallado de cada PV. `vgs` informa de grupos de volúmenes, `lvscan` lista volúmenes lógicos y `vgck` comprueba los metadatos del VG."
    },
    {
        objetivo: "204.3",
        tipo: "texto",
        text: "Escribe el comando LVM (solo el nombre) que, con la opción `-a y`, activa los volúmenes lógicos de un grupo de volúmenes.",
        answers: ["vgchange"],
        justification: "`vgchange -a y vg0` (o `-ay`) activa los LV del grupo y crea sus dispositivos; `-a n` los desactiva."
    },
    {
        objetivo: "204.3",
        text: "Quieres retirar el disco `/dev/sdc1` del VG `vg0`, pero contiene extensiones en uso. ¿Qué comando debes ejecutar antes de `vgreduce vg0 /dev/sdc1`?",
        options: ["pvmove /dev/sdc1", "pvremove /dev/sdc1", "lvreduce /dev/sdc1", "vgsplit vg0 /dev/sdc1"],
        correct: 0,
        justification: "`pvmove` traslada las extensiones en uso a otros PV del grupo con espacio libre; después `vgreduce` puede sacar el PV. `pvremove` borra la etiqueta de PV y no funciona mientras pertenezca a un VG."
    },
    {
        objetivo: "204.3",
        text: "¿Qué comando crea el grupo de volúmenes `vg0` con un tamaño de extensión física (PE) de 16 MiB?",
        options: [
            "vgcreate -s 16M vg0 /dev/sdb1",
            "vgcreate -L 16M vg0 /dev/sdb1",
            "vgcreate -l 16M vg0 /dev/sdb1",
            "pvcreate -s 16M vg0 /dev/sdb1"
        ],
        correct: 0,
        justification: "`vgcreate -s` (`--physicalextentsize`) fija el tamaño de PE, que por defecto es 4 MiB. `-L` es el tamaño de un LV en `lvcreate` y en `vgcreate` `-l` limita el número máximo de LV."
    },
    {
        objetivo: "204.3",
        text: "El VG `vg0` se ha quedado sin espacio y has preparado el nuevo PV `/dev/sdd1`. ¿Qué comando lo añade al grupo?",
        options: ["vgextend vg0 /dev/sdd1", "lvextend vg0 /dev/sdd1", "pvresize vg0 /dev/sdd1", "vgcreate -a vg0 /dev/sdd1"],
        correct: 0,
        justification: "`vgextend` añade uno o varios PV a un VG existente (si el dispositivo aún no es PV, lo inicializa). `lvextend` amplía un LV y `pvresize` ajusta un PV cuyo dispositivo ha cambiado de tamaño."
    },
    {
        objetivo: "204.3",
        text: "Observa la salida de `lvs`. ¿Qué ocurrirá si la columna `Data%` de `snapdatos` llega al 100 %?\n```bash\n  LV        VG   Attr       LSize  Origin Data%\n  datos     vg0  owi-aos--- 20.00g\n  snapdatos vg0  swi-a-s---  1.00g datos  87.40\n```",
        options: [
            "La instantánea se invalida y deja de poder usarse, pero el LV datos sigue funcionando",
            "El LV datos pasa a solo lectura hasta que se elimine la instantánea",
            "LVM amplía siempre la instantánea con el espacio libre del VG",
            "Los cambios de la instantánea se fusionan automáticamente con datos"
        ],
        correct: 0,
        justification: "Una instantánea clásica guarda los bloques originales que cambian; si se llena, queda inválida. Solo se amplía automáticamente si se configura `snapshot_autoextend_threshold` en `lvm.conf`, y la fusión requiere `lvconvert --merge`."
    }
]);
