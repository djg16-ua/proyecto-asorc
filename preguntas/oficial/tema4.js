registrarPreguntas("oficial", 4, [
    // ===== 203.1 Manejar el sistema de archivos de Linux =====
    {
        objetivo: "203.1",
        text: "En `/etc/fstab`, ¿qué valor debe tener el sexto campo (orden de comprobación de `fsck`) para el sistema de archivos raíz `/`?",
        options: ["0", "1", "2", "-1"],
        correct: 1,
        justification: "El sexto campo (pass) indica el orden de `fsck` en el arranque: 1 para la raíz, 2 para el resto de sistemas que deban comprobarse y 0 para no comprobarlo nunca."
    },
    {
        objetivo: "203.1",
        tipo: "texto",
        text: "Escribe el comando (solo el nombre) que, ejecutado sin argumentos, muestra para cada dispositivo de bloque líneas como `/dev/sda1: UUID=\"...\" TYPE=\"ext4\" PARTUUID=\"...\"`.",
        answers: ["blkid"],
        justification: "`blkid` identifica los dispositivos de bloque y muestra sus atributos (UUID, LABEL, TYPE, PARTUUID), que luego pueden usarse en `/etc/fstab`."
    },
    {
        objetivo: "203.1",
        text: "Has añadido una nueva línea a `/etc/fstab` y quieres montar todos los sistemas de archivos listados que aún no estén montados, sin reiniciar. ¿Qué comando utilizas?",
        options: ["mount -a", "mount -f", "mount --all-fstab", "umount -a && sync"],
        correct: 0,
        justification: "`mount -a` monta todos los sistemas de archivos de `/etc/fstab` excepto los marcados con `noauto`. `mount -f` (fake) simula el montaje sin realizar la llamada al sistema."
    },
    {
        objetivo: "203.1",
        text: "¿Qué dos archivos muestran los sistemas de archivos que están montados actualmente? (Elige DOS)",
        options: ["/proc/mounts", "/etc/mtab", "/etc/fstab", "/proc/partitions", "/etc/filesystems"],
        correct: [0, 1],
        justification: "`/proc/mounts` lo genera el kernel y `/etc/mtab` (hoy normalmente un enlace a `/proc/self/mounts`) también refleja lo montado. `/etc/fstab` solo describe lo que se debe montar y `/proc/partitions` lista particiones, no montajes."
    },
    {
        objetivo: "203.1",
        text: "Quieres crear una unidad de montaje de systemd para montar un disco en `/mnt/backup`. ¿Cómo debe llamarse obligatoriamente el archivo de la unidad?",
        options: ["mnt-backup.mount", "backup.mount", "mnt_backup.mount", "mnt-backup.service"],
        correct: 0,
        justification: "El nombre de una unidad `.mount` debe corresponder a la ruta del punto de montaje con las barras sustituidas por guiones y sin la barra inicial: `/mnt/backup` → `mnt-backup.mount`."
    },
    {
        objetivo: "203.1",
        text: "Al ejecutar `umount /mnt/datos` obtienes el error `target is busy`. ¿Qué comando te ayuda a identificar los procesos que mantienen ocupado ese sistema de archivos?",
        options: ["fuser -vm /mnt/datos", "blkid /mnt/datos", "swapoff /mnt/datos", "sync /mnt/datos"],
        correct: 0,
        justification: "`fuser -m` lista los procesos que usan archivos del sistema de archivos montado (`-v` da detalle); también serviría `lsof`. `blkid` y `sync` no informan de procesos."
    },
    {
        objetivo: "203.1",
        tipo: "texto",
        text: "Escribe el comando completo (con su opción) que activa todas las áreas de intercambio definidas en `/etc/fstab`.",
        answers: ["swapon -a", "swapon --all"],
        justification: "`swapon -a` activa todos los dispositivos y archivos de intercambio marcados como `swap` en `/etc/fstab` (salvo los que tengan `noauto`)."
    },
    {
        objetivo: "203.1",
        text: "Antes de retirar físicamente una memoria USB montada, quieres asegurarte de que todos los datos que están en los búferes del kernel se escriban en disco. ¿Qué comando lo hace?",
        options: ["sync", "flush", "blkid -c", "mount -o remount"],
        correct: 0,
        justification: "`sync` fuerza la escritura en disco de los datos modificados que aún están en la caché de páginas del kernel. `flush` no es un comando estándar de Linux."
    },
    {
        objetivo: "203.1",
        text: "Quieres que un disco externo listado en `/etc/fstab` se monte en el arranque si está conectado, pero que su ausencia no provoque un fallo en el arranque. ¿Qué opción de montaje añades?",
        options: ["nofail", "noauto", "_netdev", "nouser"],
        correct: 0,
        justification: "`nofail` hace que no se informe de error (ni se bloquee el arranque) si el dispositivo no existe. `noauto` evitaría que se montase en el arranque incluso estando conectado."
    },
    {
        objetivo: "203.1",
        text: "¿Qué dos formas de indicar el dispositivo en el primer campo de `/etc/fstab` siguen funcionando aunque el disco cambie de `/dev/sdb` a `/dev/sdc` tras añadir hardware? (Elige DOS)",
        options: ["UUID=3e6be9de-8139-4a5c-9106-a43f08d823a6", "LABEL=datos", "/dev/sdb1", "/dev/sdb", "/dev/disk/by-path/pci-0000:00:1f.2-ata-2-part1"],
        correct: [0, 1],
        justification: "UUID y LABEL se guardan en el propio sistema de archivos, así que no dependen del nombre que el kernel asigne al disco. `/dev/sdb1` cambia con el orden de detección y `by-path` depende del puerto físico donde esté conectado."
    },
    {
        objetivo: "203.1",
        text: "Has arrancado en modo de emergencia y la raíz está montada en solo lectura. ¿Qué comando la vuelve a montar en lectura-escritura sin desmontarla?",
        options: ["mount -o remount,rw /", "mount -o rw,bind /", "umount -l / && mount /", "mount -t rw /"],
        correct: 0,
        justification: "La opción `remount` cambia las opciones de un sistema ya montado; con `rw` lo pasa a lectura-escritura. `-t` indica el tipo de sistema de archivos, no el modo."
    },

    // ===== 203.2 Mantenimiento de un sistema de archivos Linux =====
    {
        objetivo: "203.2",
        text: "Quieres que un sistema de archivos ext4 se compruebe automáticamente con `fsck` cada 30 montajes. ¿Qué comando utilizas?",
        options: ["tune2fs -c 30 /dev/sdb1", "tune2fs -i 30 /dev/sdb1", "tune2fs -C 30 /dev/sdb1", "e2fsck -c 30 /dev/sdb1"],
        correct: 0,
        justification: "`tune2fs -c` fija el número máximo de montajes entre comprobaciones. `-i` fija un intervalo de tiempo y `-C` modifica el contador actual de montajes."
    },
    {
        objetivo: "203.2",
        tipo: "texto",
        text: "Escribe el comando (solo el nombre) que convierte in situ un sistema de archivos ext2/ext3/ext4 desmontado a Btrfs, conservando los datos.",
        answers: ["btrfs-convert"],
        justification: "`btrfs-convert` transforma un sistema ext2/3/4 en Btrfs y guarda una imagen del original que permite revertir la conversión con `btrfs-convert -r`."
    },
    {
        objetivo: "203.2",
        text: "Un sistema de archivos XFS desmontado presenta errores de metadatos. ¿Qué comando debes usar para repararlo?",
        options: ["xfs_repair /dev/sdc1", "fsck.xfs -y /dev/sdc1", "xfs_info /dev/sdc1", "xfs_check -r /dev/sdc1"],
        correct: 0,
        justification: "`xfs_repair` es la herramienta de reparación de XFS. `fsck.xfs` es un simple envoltorio que normalmente sale con éxito sin comprobar nada, `xfs_info` solo muestra la geometría y `xfs_check` solo comprobaba (está obsoleto) y no tiene opción de reparación."
    },
    {
        objetivo: "203.2",
        text: "¿Qué dos comandos muestran el contenido del superbloque de un sistema de archivos ext4 (contador de montajes, tamaño de bloque, características, etc.)? (Elige DOS)",
        options: ["dumpe2fs -h /dev/sda1", "tune2fs -l /dev/sda1", "xfs_info /dev/sda1", "e2label /dev/sda1", "resize2fs -P /dev/sda1"],
        correct: [0, 1],
        justification: "`dumpe2fs -h` y `tune2fs -l` imprimen la información del superbloque. `e2label` solo muestra la etiqueta, `resize2fs -P` estima el tamaño mínimo y `xfs_info` es para XFS."
    },
    {
        objetivo: "203.2",
        text: "Quieres consultar únicamente el resultado de la autoevaluación global de salud SMART del disco `/dev/sda` (PASSED/FAILED). ¿Qué comando usas?",
        options: ["smartctl -H /dev/sda", "smartctl -i /dev/sda", "smartctl -t short /dev/sda", "smartctl -l error /dev/sda"],
        correct: 0,
        justification: "`smartctl -H` muestra el estado de salud global. `-i` muestra la información de identificación, `-t short` lanza una prueba y `-l error` muestra el registro de errores."
    },
    {
        objetivo: "203.2",
        text: "El superbloque principal de un ext4 en `/dev/sdb1` (bloques de 4 KiB) está dañado y `e2fsck` no puede abrirlo. ¿Qué comando intenta la reparación usando una copia de seguridad del superbloque?",
        options: ["e2fsck -b 32768 /dev/sdb1", "tune2fs -s 32768 /dev/sdb1", "dumpe2fs -b /dev/sdb1", "fsck -N /dev/sdb1"],
        correct: 0,
        justification: "`e2fsck -b` indica un superbloque alternativo; con bloques de 4 KiB la primera copia suele estar en el bloque 32768. `dumpe2fs -b` lista bloques defectuosos y `fsck -N` solo muestra lo que se ejecutaría."
    },
    {
        objetivo: "203.2",
        text: "En un servidor con ZFS instalado, ¿qué comando crea un pool llamado `tank` formado por un espejo de dos discos?",
        options: ["zpool create tank mirror /dev/sdb /dev/sdc", "zfs create tank mirror /dev/sdb /dev/sdc", "mkfs.zfs -m mirror tank /dev/sdb /dev/sdc", "btrfs device add tank /dev/sdb /dev/sdc"],
        correct: 0,
        justification: "En ZFS los pools (vdevs, espejos, raidz) se gestionan con `zpool`, mientras que `zfs` crea y administra conjuntos de datos dentro de un pool ya existente."
    },
    {
        objetivo: "203.2",
        tipo: "texto",
        text: "Escribe el comando (solo el nombre) que realiza copias de seguridad completas o incrementales (niveles 0 a 9) de un sistema de archivos XFS.",
        answers: ["xfsdump"],
        justification: "`xfsdump` hace volcados por niveles de un XFS montado y `xfsrestore` los restaura."
    },

    // ===== 203.3 Crear y configurar las opciones del sistema de archivos =====
    {
        objetivo: "203.3",
        text: "En `/etc/auto.master` aparece la línea siguiente. ¿Qué representa `/misc`?\n```bash\n/misc   /etc/auto.misc   --timeout=60\n```",
        options: [
            "El directorio base bajo el que autofs montará las claves definidas en /etc/auto.misc",
            "El sistema de archivos remoto que se exporta a los clientes",
            "El archivo de mapa que contiene las entradas de montaje",
            "El directorio donde autofs guarda su registro de actividad"
        ],
        correct: 0,
        justification: "Cada línea de `auto.master` asocia un punto de montaje base con un archivo de mapa; las claves del mapa se montan como subdirectorios de `/misc` y se desmontan tras 60 s de inactividad."
    },
    {
        objetivo: "203.3",
        text: "Con la línea `/misc /etc/auto.misc` en `/etc/auto.master`, el archivo `/etc/auto.misc` contiene:\n```bash\nproyectos  -fstype=nfs,rw  srv1:/export/proyectos\n```\n¿Qué ruta debe accederse para que autofs monte el recurso NFS?",
        options: ["/misc/proyectos", "/export/proyectos", "/misc/srv1/proyectos", "/etc/auto.misc/proyectos"],
        correct: 0,
        justification: "La primera columna del mapa (la clave) es el nombre del subdirectorio bajo el punto base: al acceder a `/misc/proyectos` autofs monta `srv1:/export/proyectos`."
    },
    {
        objetivo: "203.3",
        tipo: "texto",
        text: "Escribe el comando (solo el nombre) que se utiliza para inicializar, abrir y cerrar volúmenes cifrados con dm-crypt/LUKS.",
        answers: ["cryptsetup"],
        justification: "`cryptsetup` gestiona dm-crypt: `luksFormat` inicializa el volumen, `luksOpen` (u `open`) lo desbloquea y `luksClose` (o `close`) lo cierra."
    },
    {
        objetivo: "203.3",
        text: "Tras ejecutar `cryptsetup luksOpen /dev/sdc1 secreto` e introducir la frase de paso, ¿qué dispositivo debes formatear y montar?",
        options: ["/dev/mapper/secreto", "/dev/sdc1", "/dev/crypt/secreto", "/dev/secreto"],
        correct: 0,
        justification: "Al abrir el volumen LUKS, device-mapper crea el dispositivo descifrado `/dev/mapper/<nombre>`. Escribir directamente en `/dev/sdc1` dañaría la cabecera LUKS y los datos cifrados."
    },
    {
        objetivo: "203.3",
        text: "Vas a crear con `mkisofs` una imagen ISO que debe conservar nombres largos y permisos POSIX en Linux y mostrar nombres largos en Windows. ¿Qué dos opciones necesitas? (Elige DOS)",
        options: ["-R", "-J", "-V", "-b", "-o"],
        correct: [0, 1],
        justification: "`-R` añade las extensiones Rock Ridge (permisos, propietarios, enlaces y nombres largos POSIX) y `-J` añade Joliet (nombres largos Unicode para Windows). `-V` fija la etiqueta del volumen, `-b` la imagen de arranque y `-o` el archivo de salida."
    },
    {
        objetivo: "203.3",
        text: "¿Qué extensión del estándar ISO9660 permite que un CD/DVD sea arrancable?",
        options: ["El Torito", "Rock Ridge", "Joliet", "UDF"],
        correct: 0,
        justification: "El Torito define cómo incluir una imagen de arranque en un ISO9660 (con `mkisofs -b`). Rock Ridge y Joliet amplían los nombres y metadatos, y UDF es un sistema de archivos distinto."
    }
]);
