/* Apuntes del Tema 4: Sistemas de archivos (objetivos 203.1, 203.2, 203.3) */
registrarResumen(4, {
    intro: "Este tema cubre la gestión de sistemas de archivos: montaje con fstab, UUID, swap y unidades .mount de systemd (203.1), creación y mantenimiento de ext2/3/4, XFS y Btrfs, nociones de ZFS y vigilancia SMART (203.2), y automontaje con AutoFS o .automount, imágenes ISO9660/UDF y cifrado con dm-crypt/LUKS (203.3). Es del examen 201 y pesa 4 + 3 + 2 = 9 puntos, unas 9 preguntas. Lo que más se pregunta: los seis campos de fstab, qué herramienta corresponde a cada sistema de archivos y la sintaxis de los mapas de AutoFS.",
    secciones: [
        {
            titulo: "Capas del almacenamiento y conceptos básicos",
            objetivo: "203.1",
            bloques: [
                "El almacenamiento se organiza en capas: dispositivo físico, partición (o RAID/LVM, ver tema 5), capa opcional de cifrado dm-crypt, sistema de archivos y, por último, punto de montaje en el árbol único que empieza en /. El VFS del kernel ofrece la misma interfaz para ext4, XFS, Btrfs, ISO9660, FAT, NTFS o NFS.",
                { lista: [
                    "Bloque: unidad mínima de asignación.",
                    "Inodo: metadatos de un fichero (permisos, propietario, fechas, punteros a los datos); el nombre no está en el inodo sino en el directorio.",
                    "Superbloque: datos globales del sistema de archivos (tamaño, número de inodos, estado). ext guarda copias de respaldo.",
                    "Journal (diario): registra las operaciones pendientes para recuperar la coherencia tras un corte. No es una copia de seguridad.",
                    "El nodo /dev/sdb1 no es el punto de montaje: el punto de montaje es un directorio existente (/mnt/datos)."
                ] },
                { tabla: { cabecera: ["Particionado", "MBR", "GPT"], filas: [
                    ["Direcciones", "LBA de 32 bits (límite unos 2 TiB con sectores de 512 B)", "LBA de 64 bits"],
                    ["Particiones", "4 primarias, o 3 + 1 extendida con lógicas", "128 por defecto, sin extendidas"],
                    ["Robustez", "Sin copia de la tabla", "Cabecera y tabla de respaldo al final del disco, CRC"],
                    ["Herramientas", "`fdisk`, `parted`", "`gdisk`, `fdisk` moderno, `parted`"]
                ] } },
                { aviso: "Particionar, formatear (mkfs) y montar son tres pasos distintos. La tabla de particiones no crea ningún sistema de archivos." }
            ]
        },
        {
            titulo: "Montar y desmontar: mount, umount, sync",
            objetivo: "203.1",
            bloques: [
                { codigo: "sudo mkdir -p /mnt/datos\nsudo mount -t ext4 /dev/sdb1 /mnt/datos     # -t es opcional si se detecta el tipo\nsudo mount UUID=3f2a...-c1 /mnt/datos        # por UUID\nsudo mount -o remount,ro /mnt/datos          # cambiar opciones sin desmontar\nsudo mount --bind /var/www /srv/www          # otra vista del mismo directorio\nsudo mount -a                                # montar todo lo de fstab (salvo noauto)\nfindmnt /mnt/datos                           # árbol de montajes\ndf -hT                                       # espacio y tipo de cada montaje\nsync                                         # vaciar búferes pendientes a disco\nsudo umount /mnt/datos                       # ojo: umount, sin n" },
                "Al montar sobre un directorio que tenía ficheros, estos quedan ocultos hasta desmontar. Si umount devuelve target is busy, algún proceso usa el montaje: localízalo con `fuser -vm /mnt/datos` o `lsof /mnt/datos`. `umount -l` (lazy) lo separa del árbol y lo libera cuando deja de usarse.",
                { tabla: { cabecera: ["Opción de montaje", "Efecto"], filas: [
                    ["`ro` / `rw`", "Solo lectura / lectura y escritura"],
                    ["`noexec`", "No permite ejecutar binarios desde ese montaje"],
                    ["`nosuid`", "Ignora los bits SUID y SGID"],
                    ["`nodev`", "No interpreta ficheros de dispositivo"],
                    ["`noauto`", "No se monta con mount -a ni al arrancar"],
                    ["`user` / `users`", "Un usuario normal puede montar (user: solo él desmonta; users: cualquiera)"],
                    ["`defaults`", "rw, suid, dev, exec, auto, nouser, async"],
                    ["`sync` / `async`", "Escritura inmediata o diferida"],
                    ["`loop`", "Monta un fichero (imagen) mediante un dispositivo /dev/loopN"],
                    ["`nofail`", "No detiene el arranque si el dispositivo no está"],
                    ["`_netdev`", "Sistema de red: esperar a que haya red"]
                ] } },
                { lista: [
                    "`/etc/mtab`: lista de montajes activos; hoy es un enlace simbólico a `/proc/self/mounts`.",
                    "`/proc/mounts`: montajes vistos por el kernel (siempre fiable).",
                    "`/proc/filesystems`: tipos de sistema de archivos que soporta el kernel en ese momento."
                ] },
                { clave: "`sync` fuerza la escritura de los búferes en memoria a disco; se usa antes de retirar un medio o apagar de forma forzada." }
            ]
        },
        {
            titulo: "UUID, etiquetas y blkid",
            objetivo: "203.1",
            bloques: [
                "Los nombres /dev/sdX dependen del orden de detección y pueden cambiar al añadir un disco. El UUID (Universally Unique Identifier) se genera al crear el sistema de archivos y no cambia; la etiqueta (LABEL) la elige el administrador y puede repetirse.",
                { codigo: "blkid                       # UUID, LABEL y TYPE de todos los dispositivos\nblkid /dev/sdb1\nlsblk -f                    # árbol con FSTYPE, LABEL, UUID y punto de montaje\nls -l /dev/disk/by-uuid/    # enlaces creados por udev\nfindfs UUID=3f2a...         # qué dispositivo tiene ese UUID\nsudo e2label /dev/sdb1 DATOS        # etiqueta ext (también tune2fs -L)\nsudo xfs_admin -L DATOS /dev/sdc1   # etiqueta XFS" },
                { clave: "Para montar de forma fiable en fstab se usa `UUID=...` (o `LABEL=...`) en el primer campo. blkid es el comando que muestra el UUID." }
            ]
        },
        {
            titulo: "/etc/fstab: montajes persistentes",
            objetivo: "203.1",
            bloques: [
                { codigo: "# origen                               punto     tipo  opciones          dump pass\nUUID=3f2a1c9e-...                      /         ext4  defaults          0    1\nUUID=7b10...                           /datos    xfs   defaults,nofail   0    2\nLABEL=BACKUP                           /backup   ext4  noauto,user       0    0\nUUID=91ac...                           none      swap  sw                0    0\nservidor:/export/home                  /home     nfs   defaults,_netdev  0    0\n/srv/imagen.iso                        /mnt/iso  iso9660 loop,ro         0    0" },
                { tabla: { cabecera: ["Campo", "Contenido"], filas: [
                    ["1 origen", "Dispositivo, UUID=, LABEL=, servidor:/ruta"],
                    ["2 punto de montaje", "Directorio; none para swap"],
                    ["3 tipo", "ext4, xfs, btrfs, swap, nfs, iso9660, auto..."],
                    ["4 opciones", "Separadas por comas, sin espacios"],
                    ["5 dump", "1 = incluir en copias con dump; normalmente 0"],
                    ["6 pass", "Orden de fsck al arrancar: 1 la raíz, 2 el resto, 0 no comprobar"]
                ] } },
                { codigo: "sudo findmnt --verify      # validar fstab antes de reiniciar\nsudo mount -a              # probar: monta lo pendiente y muestra errores\nsudo systemctl daemon-reload   # regenerar las unidades derivadas de fstab" },
                { clave: "Seis campos en orden: origen, punto de montaje, tipo, opciones, dump, pass. pass=1 solo para la raíz, 2 para el resto, 0 para no comprobar (swap, XFS, Btrfs, red)." },
                { aviso: "Un error en fstab puede dejar el sistema en modo de emergencia al arrancar. Usa nofail en discos externos y comprueba con mount -a o findmnt --verify." }
            ]
        },
        {
            titulo: "Unidades .mount y .automount de systemd",
            objetivo: "203.1",
            bloques: [
                "systemd convierte cada línea de fstab en una unidad .mount (con systemd-fstab-generator) y también admite unidades escritas a mano en /etc/systemd/system/. El nombre de la unidad debe coincidir con la ruta del punto de montaje: se quita la / inicial y las demás / se cambian por guiones.",
                { tabla: { cabecera: ["Punto de montaje", "Nombre de la unidad"], filas: [
                    ["/datos", "datos.mount"],
                    ["/home/datos", "home-datos.mount"],
                    ["/mnt/backup-usb", "mnt-backup\\x2dusb.mount (el guion se escapa; usa systemd-escape -p)"]
                ] } },
                { codigo: "# /etc/systemd/system/datos.mount\n[Unit]\nDescription=Disco de datos\n\n[Mount]\nWhat=/dev/disk/by-uuid/7b10...\nWhere=/datos\nType=xfs\nOptions=defaults\n\n[Install]\nWantedBy=multi-user.target" },
                { codigo: "sudo systemctl daemon-reload\nsudo systemctl enable --now datos.mount\nsystemctl status datos.mount\nsystemctl list-units --type=mount" },
                { clave: "Secciones clave: [Mount] con What= (origen), Where= (destino, debe coincidir con el nombre de la unidad), Type= y Options=. Una unidad .automount con el mismo nombre activa la .mount al acceder." }
            ]
        },
        {
            titulo: "Swap: particiones y ficheros de intercambio",
            objetivo: "203.1",
            bloques: [
                "El swap guarda en disco páginas de memoria poco usadas. Puede ser una partición (tipo 82 en MBR, Linux swap en GPT), un volumen lógico o un fichero. No sustituye a la RAM: un uso intensivo degrada el rendimiento. La tendencia a usarlo se ajusta con `vm.swappiness`.",
                { codigo: "# partición\nsudo mkswap /dev/sdb2          # preparar (destructivo)\nsudo swapon /dev/sdb2          # activar\n# fichero\nsudo dd if=/dev/zero of=/swapfile bs=1M count=2048   # o fallocate -l 2G\nsudo chmod 600 /swapfile\nsudo mkswap /swapfile\nsudo swapon /swapfile\n# consultar y desactivar\nswapon --show                  # o swapon -s, cat /proc/swaps\nfree -h\nsudo swapoff /swapfile         # swapoff -a desactiva todos" },
                { lista: [
                    "En fstab: `UUID=... none swap sw 0 0` o `/swapfile none swap sw 0 0`.",
                    "`swapon -a` activa todo el swap de fstab; `swapon -p N` fija la prioridad.",
                    "Un fichero de swap debe tener permisos 600 y no tener huecos (por eso dd es más seguro que fallocate en algunos FS)."
                ] },
                { aviso: "En Btrfs un fichero de swap exige requisitos especiales (sin COW ni compresión, en un subvolumen sin snapshots); no vale cualquier fichero." },
                { clave: "mkswap prepara, swapon activa, swapoff desactiva. /proc/swaps muestra el swap activo." }
            ]
        },
        {
            titulo: "Crear sistemas de archivos: mkfs y tipos",
            objetivo: "203.2",
            bloques: [
                "`mkfs` es un frontal que llama a `mkfs.TIPO` (mkfs.ext4, mkfs.xfs, mkfs.btrfs, mkfs.vfat...). Sobrescribe los metadatos anteriores: comprueba antes con lsblk -f que el dispositivo es el correcto.",
                { codigo: "sudo mkfs -t ext4 /dev/sdb1         # equivale a mkfs.ext4\nsudo mkfs.ext4 -L DATOS /dev/sdb1   # con etiqueta\nsudo mke2fs -t ext3 -j /dev/sdb1     # herramienta nativa de ext\nsudo mkfs.xfs -f /dev/sdc1           # -f fuerza si ya había un FS\nsudo mkfs.btrfs -L pool /dev/sdd /dev/sde   # Btrfs sobre dos discos\nsudo mkfs.vfat -F 32 /dev/sdf1" },
                { tabla: { cabecera: ["Sistema", "Características", "Herramientas"], filas: [
                    ["ext2", "Sin journal, sencillo", "mke2fs, e2fsck, tune2fs"],
                    ["ext3", "ext2 + journal; se convierte desde ext2 con `tune2fs -j`", "las mismas"],
                    ["ext4", "Extents, volúmenes y ficheros más grandes, asignación retardada", "las mismas + resize2fs"],
                    ["XFS", "Journal, gran escala y paralelismo; crece en línea, NO se reduce", "mkfs.xfs, xfs_*"],
                    ["Btrfs", "Copy-on-Write, checksums, subvolúmenes, snapshots, multidispositivo, compresión", "btrfs, mkfs.btrfs"],
                    ["ZFS", "COW, pools y datasets, checksums, snapshots; fuera del kernel por licencia (CDDL)", "zpool, zfs"]
                ] } },
                { aviso: "Journaling y Copy-on-Write son mecanismos distintos: el journal registra cambios antes de aplicarlos; COW escribe siempre en bloques nuevos y luego cambia las referencias." }
            ]
        },
        {
            titulo: "Mantenimiento de ext2/3/4: fsck, e2fsck, tune2fs, dumpe2fs, debugfs",
            objetivo: "203.2",
            bloques: [
                "`fsck` es un frontal que llama a `fsck.TIPO` (para ext, e2fsck). Comprueba y repara la estructura lógica. Debe ejecutarse con el sistema de archivos DESMONTADO (o montado en solo lectura).",
                { codigo: "sudo umount /dev/sdb1\nsudo fsck /dev/sdb1                # usa fsck.ext4 = e2fsck\nsudo e2fsck -f /dev/sdb1           # forzar aunque parezca limpio\nsudo e2fsck -p /dev/sdb1           # reparar lo seguro sin preguntar\nsudo e2fsck -n /dev/sdb1           # solo comprobar, responder no a todo\nsudo e2fsck -b 32768 /dev/sdb1     # usar un superbloque de respaldo\nsudo fsck -A                       # todos los de fstab (por orden de pass)" },
                { codigo: "sudo tune2fs -l /dev/sdb1          # ver superbloque, contadores, opciones\nsudo tune2fs -c 30 -i 1m /dev/sdb1 # fsck cada 30 montajes o cada mes\nsudo tune2fs -j /dev/sdb1          # añadir journal (ext2 a ext3)\nsudo tune2fs -L DATOS /dev/sdb1    # etiqueta\nsudo tune2fs -m 1 /dev/sdb1        # % de bloques reservados para root\nsudo tune2fs -U random /dev/sdb1   # nuevo UUID\nsudo dumpe2fs -h /dev/sdb1         # superbloque\nsudo dumpe2fs /dev/sdb1 | grep -i superblock   # posiciones de los respaldos\nsudo resize2fs /dev/sdb1 20G       # cambiar tamaño (reducir: desmontado)\nsudo debugfs /dev/sdb1             # depurador interactivo (stat, ls, undel...)" },
                { tabla: { cabecera: ["Herramienta", "Para qué"], filas: [
                    ["e2fsck", "Comprobar y reparar"],
                    ["tune2fs", "Ajustar parámetros (contadores, journal, etiqueta, reservado, UUID)"],
                    ["dumpe2fs", "Volcar información del superbloque y los grupos de bloques"],
                    ["debugfs", "Examinar y modificar a bajo nivel, recuperar ficheros borrados"],
                    ["resize2fs", "Ampliar o reducir"],
                    ["e2label", "Leer o cambiar la etiqueta"]
                ] } },
                "Tras una reparación, los ficheros que han perdido su entrada de directorio aparecen en `lost+found` de la raíz de ese sistema de archivos, nombrados por número de inodo.",
                { clave: "tune2fs ajusta, dumpe2fs muestra, debugfs depura, e2fsck repara. Si el superbloque principal está dañado: e2fsck -b con un respaldo que indique dumpe2fs." }
            ]
        },
        {
            titulo: "XFS: utilidades propias",
            objetivo: "203.2",
            bloques: [
                "XFS no usa las herramientas de ext. Su journal hace que rara vez necesite reparación; `fsck.xfs` no hace nada real (solo existe para que el arranque no falle) y por eso en fstab el sexto campo suele ser 0.",
                { codigo: "xfs_info /datos                     # geometría (montado)\nsudo xfs_growfs /datos              # ampliar en línea (tras ampliar el LV/partición)\nsudo xfs_repair -n /dev/sdc1        # solo comprobar\nsudo xfs_repair /dev/sdc1           # reparar (desmontado)\nsudo xfs_repair -L /dev/sdc1        # último recurso: borra el log\nsudo xfs_admin -L DATOS -U generate /dev/sdc1   # etiqueta y UUID\nsudo xfsdump -l 0 -f /backup/datos.dump /datos   # copia nivel 0 (completa)\nsudo xfsrestore -f /backup/datos.dump /restaurado\nsudo xfs_fsr /datos                 # desfragmentar\nsudo xfs_db -r /dev/sdc1            # depurador" },
                { aviso: "`xfs_check` está obsoleto y ya no existe en muchas distribuciones: se usa `xfs_repair -n`. XFS no se puede reducir: para encoger hay que hacer copia, recrear y restaurar." },
                { clave: "xfs_info informa, xfs_repair repara, xfs_growfs amplía, xfsdump/xfsrestore hacen copia y restauración (con niveles de 0 a 9 como dump)." }
            ]
        },
        {
            titulo: "Btrfs: subvolúmenes, snapshots y mantenimiento",
            objetivo: "203.2",
            bloques: [
                "Con Copy-on-Write los datos modificados se escriben en bloques nuevos y después se actualizan las referencias; los bloques antiguos siguen vivos si una snapshot los referencia. Btrfs añade checksums de datos y metadatos, RAID integrado, compresión (compress=zstd) y redimensionado en línea.",
                { codigo: "sudo mkfs.btrfs /dev/sdd1\nsudo mount /dev/sdd1 /datos\nsudo btrfs subvolume create /datos/proyecto\nsudo btrfs subvolume list /datos\nsudo btrfs subvolume snapshot /datos/proyecto /datos/snap-lunes      # escribible\nsudo btrfs subvolume snapshot -r /datos/proyecto /datos/snap-ro      # solo lectura\nsudo btrfs subvolume delete /datos/snap-lunes\nsudo mount -o subvol=proyecto /dev/sdd1 /mnt/proyecto\nsudo btrfs filesystem show                # discos y uso\nsudo btrfs filesystem df /datos           # datos, metadatos, perfil RAID\nsudo btrfs filesystem resize +10g /datos\nsudo btrfs device add /dev/sde /datos     # añadir disco\nsudo btrfs balance start /datos           # redistribuir chunks\nsudo btrfs scrub start /datos             # verificar checksums (y corregir con redundancia)\nsudo btrfs check /dev/sdd1                # comprobar desmontado\nsudo btrfs-convert /dev/sdb1              # convertir ext2/3/4 en Btrfs (in situ)" },
                { tabla: { cabecera: ["Concepto", "Qué es"], filas: [
                    ["Subvolumen", "Árbol de ficheros independiente dentro del FS, montable con subvol= o subvolid="],
                    ["Snapshot", "Subvolumen creado como copia instantánea de otro; comparte bloques gracias a COW"],
                    ["scrub", "Lee todo y verifica checksums; repara si hay copia redundante"],
                    ["balance", "Reparte los chunks entre dispositivos o cambia el perfil RAID"],
                    ["check / restore / rescue", "Comprobar offline / extraer datos de un FS dañado / recuperar estructuras"]
                ] } },
                { aviso: "Un snapshot no es una copia de seguridad: vive en los mismos discos. btrfs-convert guarda la imagen original en el subvolumen ext2_saved y permite deshacer (-r) mientras no se borre." },
                { clave: "Crear subvolumen: `btrfs subvolume create`. Snapshot: `btrfs subvolume snapshot ORIGEN DESTINO` (-r solo lectura). Convertir desde ext: `btrfs-convert`." }
            ]
        },
        {
            titulo: "ZFS: lo que hay que conocer",
            objetivo: "203.2",
            bloques: [
                "El objetivo solo pide conocer ZFS. Nació en Solaris; en Linux se usa como OpenZFS (antes ZFS on Linux, ZoL), un módulo externo por incompatibilidad de licencias (CDDL frente a GPL), a menudo compilado con DKMS.",
                { lista: [
                    "Combina gestor de volúmenes y sistema de archivos: los discos forman un pool (zpool) y dentro se crean datasets (zfs).",
                    "Copy-on-Write, checksums de extremo a extremo, snapshots y clones, compresión, deduplicación, RAID-Z.",
                    "Los datasets se montan automáticamente sin fstab ni mount."
                ] },
                { codigo: "sudo zpool create tanque mirror /dev/sdb /dev/sdc   # pool en espejo\nzpool status\nsudo zfs create tanque/datos                         # se monta en /tanque/datos\nsudo zfs snapshot tanque/datos@lunes\nzfs list -t snapshot" }
            ]
        },
        {
            titulo: "SMART: salud física de los discos",
            objetivo: "203.2",
            bloques: [
                "SMART (Self-Monitoring, Analysis and Reporting Technology) es la autovigilancia del propio disco. El paquete smartmontools aporta `smartctl` (consultas y pruebas manuales) y el demonio `smartd` (vigilancia periódica y avisos). Comprobar el FS (lógico) y SMART (físico) son cosas complementarias.",
                { codigo: "sudo smartctl -i /dev/sda          # identificación y si SMART está activo\nsudo smartctl -s on /dev/sda       # activar SMART\nsudo smartctl -H /dev/sda          # salud global: PASSED o FAILED\nsudo smartctl -a /dev/sda          # todo: atributos, registro de errores, tests\nsudo smartctl -t short /dev/sda    # lanzar test corto (long = completo)\nsudo smartctl -l selftest /dev/sda # resultados de los tests\nsudo smartctl -a /dev/nvme0        # también NVMe" },
                { codigo: "# /etc/smartd.conf (o /etc/smartmontools/smartd.conf)\nDEVICESCAN -a -o on -S on -s (S/../.././02|L/../../6/03) -m root\n# -a vigilar todo, -s calendario de tests: corto diario 2h, largo sábados 3h, -m avisar por correo" },
                "Atributos a vigilar: Reallocated_Sector_Ct, Current_Pending_Sector, Offline_Uncorrectable, Power_On_Hours y temperatura.",
                { aviso: "PASSED no garantiza que el disco no vaya a fallar. Ante sectores reasignados que crecen: copia de seguridad y sustitución." },
                { clave: "smartctl consulta y lanza tests; smartd vigila en segundo plano según smartd.conf." }
            ]
        },
        {
            titulo: "AutoFS: montaje bajo demanda",
            objetivo: "203.3",
            bloques: [
                "AutoFS monta un recurso (NFS, CIFS, USB, CD...) solo cuando alguien accede a su ruta y lo desmonta tras un tiempo de inactividad. Evita esperas en el arranque por recursos de red. Lo gestiona el demonio automount (servicio autofs).",
                { codigo: "# /etc/auto.master: punto base  mapa  opciones\n/mnt/red    /etc/auto.red    --timeout=60     # mapa indirecto\n/-          /etc/auto.direct                  # mapa directo\n/misc       /etc/auto.misc\n\n# /etc/auto.red (indirecto): clave  opciones  ubicación\nproyecto   -fstype=nfs,rw         servidor:/export/proyecto\nfotos      -fstype=cifs,ro,credentials=/root/.smb   ://nas/fotos\n*          -fstype=nfs,rw         servidor:/export/home/&   # comodín\n\n# /etc/auto.misc\ncd         -fstype=iso9660,ro     :/dev/cdrom\n\n# /etc/auto.direct (directo): la clave es una ruta absoluta\n/srv/compartido  -fstype=nfs,rw   servidor:/export/compartido" },
                { codigo: "sudo systemctl restart autofs\nls /mnt/red/proyecto      # el acceso dispara el montaje\nmount | grep autofs" },
                { tabla: { cabecera: ["Tipo de mapa", "Línea en auto.master", "Clave del mapa"], filas: [
                    ["Indirecto", "`/mnt/red /etc/auto.red`", "Nombre relativo que se añade al punto base (/mnt/red/proyecto)"],
                    ["Directo", "`/- /etc/auto.direct`", "Ruta absoluta completa"]
                ] } },
                { lista: [
                    "Los mapas se llaman por convención `/etc/auto.[dir]` (auto.misc, auto.net, auto.home...). También existe `/etc/auto.master.d/*.autofs`.",
                    "Opciones del demonio: `/etc/autofs.conf`, `/etc/sysconfig/autofs` (Red Hat) o `/etc/default/autofs` (Debian).",
                    "Los subdirectorios de un mapa indirecto no existen hasta que se accede: ls del punto base puede salir vacío.",
                    "El carácter `:` delante de un dispositivo local (`:/dev/cdrom`) indica que no es un recurso remoto."
                ] },
                { clave: "auto.master asocia un directorio base con un mapa; el mapa indirecto contiene clave, opciones (-fstype=...) y ubicación. Para el mapa directo, el punto base es /-." }
            ]
        },
        {
            titulo: "Automount con systemd",
            objetivo: "203.3",
            bloques: [
                "Una unidad .automount vigila una ruta y, al primer acceso, activa la unidad .mount del mismo nombre. Es la alternativa de systemd a AutoFS.",
                { codigo: "# /etc/systemd/system/datos.automount\n[Unit]\nDescription=Automontaje de /datos\n\n[Automount]\nWhere=/datos\nTimeoutIdleSec=90        # desmontar tras 90 s sin uso\n\n[Install]\nWantedBy=multi-user.target\n\n# requiere datos.mount con [Mount] What=... Where=/datos\nsudo systemctl daemon-reload\nsudo systemctl enable --now datos.automount" },
                "Desde fstab se consigue lo mismo con las opciones `noauto,x-systemd.automount,x-systemd.idle-timeout=90`.",
                { clave: "Se habilita la .automount, no la .mount. AutoFS usa mapas y un demonio; systemd usa unidades. Ambos ofrecen montaje bajo demanda con formatos diferentes." }
            ]
        },
        {
            titulo: "Sistemas de archivos ópticos: ISO9660, UDF y extensiones",
            objetivo: "203.3",
            bloques: [
                { tabla: { cabecera: ["Formato / extensión", "Qué aporta"], filas: [
                    ["ISO9660", "Estándar clásico de CD-ROM; nombres cortos (8.3) y jerarquía limitada"],
                    ["Rock Ridge", "Extensión POSIX: permisos, propietario, enlaces, nombres largos (Unix/Linux)"],
                    ["Joliet", "Extensión de Microsoft: nombres largos Unicode (Windows)"],
                    ["El Torito", "Permite que el CD/DVD sea arrancable"],
                    ["UDF", "Universal Disk Format: DVD, Blu-ray y medios regrabables; ficheros grandes"],
                    ["HFS / HFS+", "Sistema de archivos de Apple Macintosh, usado en discos híbridos"]
                ] } },
                { codigo: "mkisofs -o datos.iso -R -J /home/ana/docs        # -R Rock Ridge, -J Joliet\ngenisoimage -o datos.iso -R -J /home/ana/docs    # mismo programa (fork de Debian)\nmkisofs -o arranque.iso -b isolinux/isolinux.bin -c isolinux/boot.cat \\\n  -no-emul-boot -boot-load-size 4 -boot-info-table dir/   # El Torito\nmkisofs -o mac.iso -hfs dir/                     # híbrido con HFS\nmkisofs -udf -o dvd.iso dir/                     # con UDF\nisoinfo -d -i datos.iso                          # ver cabecera\nsudo mount -o loop,ro datos.iso /mnt/iso         # montar la imagen\nwodim dev=/dev/sr0 datos.iso                     # grabar (antes cdrecord)\ngrowisofs -Z /dev/sr0=datos.iso                  # grabar DVD\nmkudffs /dev/sdb1                                # crear UDF (udftools)" },
                { aviso: "Crear la imagen (mkisofs/genisoimage, xorriso) y grabarla (wodim/cdrecord, growisofs) son pasos distintos." },
                { clave: "Utilidad del objetivo: mkisofs. Rock Ridge = Unix, Joliet = Windows, El Torito = arranque, HFS = Mac, UDF = DVD/medios modernos." }
            ]
        },
        {
            titulo: "Cifrado: dm-crypt, LUKS y cryptsetup",
            objetivo: "203.3",
            bloques: [
                "dm-crypt es el módulo del kernel que cifra un dispositivo de bloques mediante Device Mapper: al abrirlo aparece un dispositivo descifrado en /dev/mapper/NOMBRE, sobre el que se crea y monta el sistema de archivos. LUKS (Linux Unified Key Setup) es el formato estándar sobre dm-crypt: añade una cabecera con metadatos y varias ranuras de clave (keyslots), de modo que se pueden tener varias contraseñas y cambiarlas sin recifrar. Ambos se manejan con `cryptsetup`.",
                { codigo: "sudo cryptsetup luksFormat /dev/sdb3          # crear LUKS (destruye el contenido)\nsudo cryptsetup luksOpen /dev/sdb3 seguro      # = cryptsetup open; crea /dev/mapper/seguro\nsudo mkfs.ext4 /dev/mapper/seguro\nsudo mount /dev/mapper/seguro /mnt/seguro\nsudo umount /mnt/seguro\nsudo cryptsetup luksClose seguro               # = cryptsetup close\nsudo cryptsetup luksDump /dev/sdb3             # cabecera y keyslots\nsudo cryptsetup luksAddKey /dev/sdb3           # otra contraseña\nsudo cryptsetup status seguro\nsudo cryptsetup isLuks /dev/sdb3 && echo es LUKS" },
                { codigo: "# /etc/crypttab: nombre  dispositivo  clave  opciones\nseguro  UUID=5d2e...  none  luks      # none = pedir contraseña al arrancar\n# /etc/fstab: se monta el dispositivo descifrado\n/dev/mapper/seguro  /mnt/seguro  ext4  defaults  0  2" },
                { tabla: { cabecera: ["", "dm-crypt / LUKS", "eCryptfs"], filas: [
                    ["Nivel", "Bloques: cifra todo el dispositivo", "Ficheros: capa apilada sobre un FS existente"],
                    ["Uso", "cryptsetup, /dev/mapper, crypttab", "mount -t ecryptfs DIR DIR"],
                    ["Metadatos", "Cabecera LUKS al inicio del dispositivo", "Cabecera en cada fichero cifrado"],
                    ["Situación actual", "Estándar para cifrado completo", "Histórico, en desuso en muchas distribuciones"]
                ] } },
                { aviso: "dm-crypt en modo plain (sin LUKS) no guarda cabecera: no hay keyslots ni forma de comprobar si la clave es correcta. Para cifrar la raíz, el initramfs debe incluir cryptsetup." },
                { clave: "Orden: luksFormat, luksOpen (open), mkfs sobre /dev/mapper/NOMBRE, mount. Persistencia: /etc/crypttab para abrir y /etc/fstab para montar." }
            ]
        }
    ],
    comandos: [
        ["mount -t TIPO DISPOSITIVO DIR", "Monta un sistema de archivos"],
        ["mount -a", "Monta todo lo de /etc/fstab que no tenga noauto"],
        ["mount -o remount,ro DIR", "Cambia opciones de un montaje activo"],
        ["mount -o loop imagen.iso DIR", "Monta un fichero de imagen"],
        ["umount DIR", "Desmonta (umount -l: diferido)"],
        ["findmnt / findmnt --verify", "Árbol de montajes / validar fstab"],
        ["sync", "Escribe a disco los búferes pendientes"],
        ["fuser -vm DIR / lsof DIR", "Procesos que mantienen ocupado un montaje"],
        ["blkid", "UUID, LABEL y tipo de cada dispositivo"],
        ["lsblk -f", "Árbol de dispositivos con FS, UUID y montaje"],
        ["mkswap / swapon / swapoff", "Preparar, activar y desactivar swap"],
        ["swapon --show", "Swap activo (como /proc/swaps)"],
        ["mkfs -t ext4 / mkfs.xfs / mkfs.btrfs", "Crear sistemas de archivos"],
        ["fsck / e2fsck -f", "Comprobar y reparar (desmontado)"],
        ["tune2fs -l / -c / -i / -j / -L", "Ver y ajustar parámetros ext"],
        ["dumpe2fs -h", "Información del superbloque ext"],
        ["debugfs", "Depurador interactivo de ext"],
        ["resize2fs", "Redimensionar ext"],
        ["e2label", "Etiqueta de un ext"],
        ["xfs_info", "Geometría de un XFS"],
        ["xfs_repair (-n)", "Reparar (o solo comprobar) XFS"],
        ["xfs_check", "Comprobación XFS antigua (obsoleta)"],
        ["xfs_growfs", "Ampliar un XFS montado"],
        ["xfsdump / xfsrestore", "Copia y restauración de XFS"],
        ["xfs_admin -L", "Etiqueta y UUID de XFS"],
        ["btrfs subvolume create/list/snapshot/delete", "Gestionar subvolúmenes y snapshots"],
        ["btrfs filesystem show/df/resize", "Estado y tamaño de Btrfs"],
        ["btrfs scrub start / btrfs balance start", "Verificar checksums / redistribuir datos"],
        ["btrfs-convert", "Convertir ext2/3/4 a Btrfs"],
        ["zpool create / zfs create", "Crear pool y dataset ZFS"],
        ["smartctl -H / -a / -t short", "Salud, informe completo y test SMART"],
        ["smartd", "Demonio de vigilancia SMART"],
        ["systemctl restart autofs", "Recargar AutoFS tras editar mapas"],
        ["systemctl enable --now X.automount", "Activar automontaje systemd"],
        ["mkisofs -R -J -o img.iso DIR", "Crear imagen ISO9660 con Rock Ridge y Joliet"],
        ["isoinfo -d -i img.iso", "Ver información de una ISO"],
        ["cryptsetup luksFormat DISP", "Crear volumen LUKS"],
        ["cryptsetup luksOpen DISP NOMBRE", "Abrir en /dev/mapper/NOMBRE"],
        ["cryptsetup luksClose NOMBRE", "Cerrar el volumen cifrado"],
        ["cryptsetup luksDump DISP", "Ver cabecera LUKS y keyslots"]
    ],
    ficheros: [
        ["/etc/fstab", "Montajes persistentes: 6 campos"],
        ["/etc/mtab", "Montajes activos (hoy enlace a /proc/self/mounts)"],
        ["/proc/mounts", "Montajes según el kernel"],
        ["/proc/filesystems", "Tipos de FS que soporta el kernel"],
        ["/proc/swaps", "Swap activo"],
        ["/dev/disk/by-uuid/, by-label/", "Enlaces estables creados por udev"],
        ["/etc/systemd/system/*.mount", "Unidades de montaje de systemd"],
        ["/etc/systemd/system/*.automount", "Unidades de automontaje de systemd"],
        ["lost+found/", "Ficheros recuperados por fsck"],
        ["/etc/smartd.conf o /etc/smartmontools/smartd.conf", "Configuración de smartd"],
        ["/etc/auto.master", "Mapa maestro de AutoFS"],
        ["/etc/auto.master.d/*.autofs", "Entradas adicionales del mapa maestro"],
        ["/etc/auto.[dir] (auto.misc, auto.net...)", "Mapas de AutoFS"],
        ["/etc/autofs.conf, /etc/sysconfig/autofs, /etc/default/autofs", "Opciones del demonio autofs"],
        ["/etc/crypttab", "Volúmenes cifrados a abrir al arrancar"],
        ["/dev/mapper/NOMBRE", "Dispositivo descifrado tras cryptsetup open"]
    ],
    trampas: [
        "pass=1 solo para la raíz; el resto 2; swap, XFS, Btrfs y red llevan 0.",
        "El comando es umount, no unmount.",
        "fsck/e2fsck sobre un sistema montado en lectura-escritura puede corromperlo: desmonta antes.",
        "XFS no usa e2fsck ni tune2fs: xfs_repair, xfs_admin, xfs_growfs. xfs_check está obsoleto.",
        "XFS puede crecer en línea pero no reducirse.",
        "Un snapshot Btrfs no es una copia de seguridad: comparte discos con el original.",
        "btrfs balance redistribuye datos, no comprueba integridad; eso es btrfs scrub.",
        "Una unidad .mount debe llamarse como su ruta: /home/datos = home-datos.mount.",
        "Con automount de systemd se habilita la unidad .automount, no la .mount.",
        "En un mapa indirecto de AutoFS la clave es relativa; en uno directo es una ruta absoluta y en auto.master se indica /-.",
        "mkswap no activa el swap: hace falta swapon.",
        "Joliet es la extensión para Windows; Rock Ridge para Unix; El Torito para arranque.",
        "eCryptfs cifra ficheros sobre un FS existente; dm-crypt/LUKS cifra el dispositivo de bloques.",
        "Tras luksOpen se formatea y monta /dev/mapper/NOMBRE, nunca el dispositivo físico cifrado.",
        "smartctl -H PASSED no garantiza que el disco no vaya a fallar."
    ],
    repaso: [
        ["¿Los seis campos de fstab?", "Origen, punto de montaje, tipo, opciones, dump, pass"],
        ["¿Qué significa pass=0?", "Que fsck no comprueba ese sistema al arrancar"],
        ["¿Por qué usar UUID en fstab?", "Porque no cambia aunque cambie el orden de los discos (/dev/sdX)"],
        ["¿Qué comando muestra el UUID?", "blkid (o lsblk -f)"],
        ["¿Qué fichero lista los montajes según el kernel?", "/proc/mounts"],
        ["¿Qué hace sync?", "Vacía a disco los búferes de escritura pendientes"],
        ["¿Cómo se llama la unidad para /srv/web?", "srv-web.mount"],
        ["¿Cómo crear y activar un fichero swap?", "dd o fallocate, chmod 600, mkswap, swapon"],
        ["¿Cómo convertir ext2 en ext3?", "tune2fs -j"],
        ["¿Qué muestra dumpe2fs -h?", "La información del superbloque"],
        ["¿Herramienta interactiva de depuración de ext?", "debugfs"],
        ["¿Cómo comprobar un XFS sin reparar?", "xfs_repair -n"],
        ["¿Cómo ampliar un XFS montado?", "xfs_growfs PUNTO_DE_MONTAJE"],
        ["¿Copia y restauración nativas de XFS?", "xfsdump y xfsrestore"],
        ["¿Cómo crear una snapshot de solo lectura en Btrfs?", "btrfs subvolume snapshot -r ORIGEN DESTINO"],
        ["¿Qué hace btrfs-convert?", "Convierte un ext2/3/4 en Btrfs conservando los datos"],
        ["¿Qué une ZFS en una sola herramienta?", "Gestión de volúmenes (zpool) y sistema de archivos (zfs)"],
        ["¿Qué comando lanza un test SMART corto?", "smartctl -t short /dev/sdX"],
        ["¿Qué fichero es el mapa maestro de AutoFS?", "/etc/auto.master"],
        ["¿Cómo se indica un mapa directo en auto.master?", "Con /- como punto base"],
        ["¿Opción de .automount para desmontar por inactividad?", "TimeoutIdleSec="],
        ["¿Qué extensión ISO hace un CD arrancable?", "El Torito"],
        ["¿Qué opciones de mkisofs añaden Rock Ridge y Joliet?", "-R y -J"],
        ["¿Qué aporta LUKS sobre dm-crypt plano?", "Cabecera con metadatos y varias ranuras de clave"],
        ["¿Qué fichero abre volúmenes cifrados al arrancar?", "/etc/crypttab"]
    ]
});
