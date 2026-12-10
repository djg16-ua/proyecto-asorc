registrarPreguntas("extendido", 4, [
    // ===== 203.1 Manejar el sistema de archivos de Linux =====
    {
        objetivo: "203.1",
        text: "En la siguiente línea de `/etc/fstab`, ¿qué indica el quinto campo (el `0`)?\n```bash\nUUID=0a3c6f1e-2b44-4d1e-9f7a-6c8e2d1b5a90  /home  ext4  defaults  0  2\n```",
        options: [
            "Que la utilidad dump no debe incluir este sistema de archivos en sus copias",
            "Que fsck no debe comprobar nunca este sistema de archivos",
            "Que el sistema de archivos se monta en solo lectura",
            "Que el sistema de archivos no se monta automáticamente en el arranque"
        ],
        correct: 0,
        justification: "El quinto campo es el indicador de `dump` (0 = no hacer copia). El orden de `fsck` es el sexto campo (aquí 2) y el montaje automático se controla con las opciones `auto`/`noauto`."
    },
    {
        objetivo: "203.1",
        text: "¿Qué dos opciones forman parte de lo que implica `defaults` en `/etc/fstab`? (Elige DOS)",
        options: ["rw", "exec", "noatime", "user", "sync"],
        correct: [0, 1],
        justification: "`defaults` equivale a `rw,suid,dev,exec,auto,nouser,async`. `noatime` no está incluida, `user` es lo contrario de `nouser` y `sync` lo contrario de `async`."
    },
    {
        objetivo: "203.1",
        text: "¿Qué afirmación sobre la opción `user` en `/etc/fstab` es correcta?",
        options: [
            "Permite a un usuario normal montar el sistema de archivos e implica noexec, nosuid y nodev salvo que se indique lo contrario",
            "Permite a cualquier usuario desmontar el sistema de archivos aunque lo haya montado otro usuario",
            "Hace que los archivos del sistema de archivos pertenezcan al usuario que lo monta",
            "Solo es válida para sistemas de archivos de red como NFS o CIFS"
        ],
        correct: 0,
        justification: "Con `user` un usuario sin privilegios puede montar el sistema, y solo él (o root) puede desmontarlo; además implica `noexec,nosuid,nodev`. Permitir que cualquier usuario desmonte es lo que hace `users`."
    },
    {
        objetivo: "203.1",
        text: "¿Para qué sirve la opción `_netdev` en una entrada de `/etc/fstab` de un volumen iSCSI?",
        options: [
            "Indica que el dispositivo necesita la red, por lo que no se intentará montar hasta que esta esté disponible",
            "Hace que el sistema de archivos se exporte automáticamente por NFS",
            "Obliga a montar el dispositivo en solo lectura mientras no haya red",
            "Desactiva la comprobación con fsck para dispositivos remotos"
        ],
        correct: 0,
        justification: "`_netdev` marca el sistema de archivos como dependiente de la red; systemd lo ordena después de `network-online.target` (y antes `remote-fs`), evitando fallos en el arranque."
    },
    {
        objetivo: "203.1",
        text: "Un administrador quiere que una partición aparezca en `/etc/fstab` para poder montarla escribiendo solo `mount /mnt/rescate`, pero sin que se monte en el arranque ni con `mount -a`. ¿Qué opción debe usar?",
        options: ["noauto", "nofail", "ro", "nouser"],
        correct: 0,
        justification: "`noauto` excluye la entrada del montaje automático (arranque y `mount -a`), pero mantiene sus datos en fstab para montarla bajo demanda. `nofail` sí intenta montarla en el arranque."
    },
    {
        objetivo: "203.1",
        text: "En una distribución moderna con systemd, ¿qué es normalmente `/etc/mtab`?",
        options: [
            "Un enlace simbólico a /proc/self/mounts, mantenido por el kernel",
            "Un archivo de texto que el administrador edita para definir montajes permanentes",
            "Un archivo binario que actualiza mount en cada operación",
            "Un enlace simbólico a /etc/fstab"
        ],
        correct: 0,
        justification: "Hoy `/etc/mtab` suele ser un enlace a `../proc/self/mounts`, de modo que refleja la tabla de montajes real del kernel. Antiguamente era un archivo regular escrito por `mount`/`umount`; los montajes permanentes se definen en `/etc/fstab`."
    },
    {
        objetivo: "203.1",
        text: "Observa la salida de `blkid`. ¿Qué línea de `/etc/fstab` monta correctamente `/dev/sdb1` en `/backup` usando su UUID?\n```bash\n/dev/sda1: UUID=\"7C1A-2B3D\" TYPE=\"vfat\" PARTUUID=\"5e2d...-01\"\n/dev/sda2: UUID=\"b2d5c1f0-6a7e-4d33-8f21-0c9e7a5b3d14\" TYPE=\"ext4\"\n/dev/sdb1: LABEL=\"backup\" UUID=\"9f1c0e2a-5d3b-4f6e-8a7c-1b2d3e4f5a6b\" TYPE=\"xfs\"\n```",
        options: [
            "UUID=9f1c0e2a-5d3b-4f6e-8a7c-1b2d3e4f5a6b  /backup  xfs  defaults  0 0",
            "UUID=9f1c0e2a-5d3b-4f6e-8a7c-1b2d3e4f5a6b  /backup  ext4  defaults  0 0",
            "/backup  UUID=9f1c0e2a-5d3b-4f6e-8a7c-1b2d3e4f5a6b  xfs  defaults  0 0",
            "UUID=backup  /backup  xfs  defaults  0 0"
        ],
        correct: 0,
        justification: "El orden es dispositivo, punto de montaje, tipo, opciones, dump y pass; el tipo según `blkid` es xfs. `backup` es la etiqueta, que se usaría como `LABEL=backup`, no como UUID."
    },
    {
        objetivo: "203.1",
        text: "¿En qué directorio crea udev enlaces simbólicos a los dispositivos de bloque cuyo nombre es el UUID del sistema de archivos?",
        options: ["/dev/disk/by-uuid/", "/dev/disk/by-id/", "/sys/block/uuid/", "/dev/mapper/"],
        correct: 0,
        justification: "udev mantiene `/dev/disk/by-uuid/`, `by-label/`, `by-id/`, `by-path/` y `by-partuuid/`. `by-id` usa identificadores del hardware (modelo, número de serie, WWN), no el UUID del sistema de archivos."
    },
    {
        objetivo: "203.1",
        text: "¿Qué hace el comando `mount --bind /var/www /srv/jaula/www`?",
        options: [
            "Hace visible el árbol de /var/www también en /srv/jaula/www, sin copiar datos",
            "Copia el contenido de /var/www a /srv/jaula/www y lo mantiene sincronizado",
            "Mueve el punto de montaje de /var/www a /srv/jaula/www",
            "Crea un enlace simbólico persistente de /srv/jaula/www a /var/www"
        ],
        correct: 0,
        justification: "Un montaje `bind` vuelve a montar un directorio ya accesible en otra ubicación; ambos puntos muestran los mismos datos. Mover un montaje sería `mount --move`."
    },
    {
        objetivo: "203.1",
        text: "¿Qué hace `umount -l /mnt/datos`?",
        options: [
            "Desvincula el sistema de archivos de la jerarquía de inmediato y libera sus referencias cuando deje de estar ocupado",
            "Lista los procesos que mantienen ocupado el sistema de archivos",
            "Desmonta todos los sistemas de archivos de tipo local (no de red)",
            "Fuerza el desmontaje matando los procesos que lo usan"
        ],
        correct: 0,
        justification: "`-l` (lazy) realiza un desmontaje perezoso: el punto deja de ser visible ya, y la limpieza se completa cuando no queden procesos usándolo. No mata procesos (eso sería `fuser -km`)."
    },
    {
        objetivo: "203.1",
        text: "¿Cuál es una entrada válida de `/etc/fstab` para un archivo de intercambio `/swapfile`?",
        options: [
            "/swapfile  none  swap  defaults  0 0",
            "/swapfile  swap  none  defaults  0 0",
            "swap  /swapfile  none  defaults  0 0",
            "/swapfile  none  ext4  swap  0 0"
        ],
        correct: 0,
        justification: "Para el intercambio el segundo campo no se usa (se pone `none`) y el tipo (tercer campo) debe ser `swap`. Las demás líneas tienen los campos desordenados o un tipo incorrecto."
    },
    {
        objetivo: "203.1",
        text: "¿Cuál es la secuencia correcta para crear y activar un archivo de intercambio de 1 GiB?",
        options: [
            "fallocate -l 1G /swapfile; chmod 600 /swapfile; mkswap /swapfile; swapon /swapfile",
            "mkswap /swapfile; fallocate -l 1G /swapfile; swapon /swapfile",
            "fallocate -l 1G /swapfile; swapon /swapfile; mkswap /swapfile",
            "touch /swapfile; mkfs.swap /swapfile; mount -t swap /swapfile"
        ],
        correct: 0,
        justification: "Primero se reserva el espacio, se restringen los permisos (swapon avisa si son inseguros), se inicializa con `mkswap` y por último se activa con `swapon`. No se puede activar antes de ejecutar `mkswap`."
    },
    {
        objetivo: "203.1",
        text: "Según esta salida de `cat /proc/swaps`, ¿qué área de intercambio usará primero el kernel?\n```bash\nFilename        Type       Size     Used  Priority\n/dev/sda3       partition  2097148  0     -2\n/swapfile       file       1048572  0     5\n```",
        options: [
            "/swapfile, porque tiene la prioridad más alta",
            "/dev/sda3, porque las particiones siempre tienen preferencia sobre los archivos",
            "/dev/sda3, porque es la de mayor tamaño",
            "Ambas por igual, repartiendo las páginas en turnos"
        ],
        correct: 0,
        justification: "El kernel usa primero el área de mayor prioridad (5 > -2). Solo se reparten en turnos (round-robin) las áreas con la misma prioridad. La prioridad se fija con `swapon -p` o la opción `pri=` en fstab."
    },
    {
        objetivo: "203.1",
        text: "Quieres crear una unidad de montaje de systemd para el punto `/srv/web-data`. ¿Qué nombre debe tener el archivo de la unidad?",
        options: ["srv-web\\x2ddata.mount", "srv-web-data.mount", "srv-web_data.mount", "srv\\x2fweb-data.mount"],
        correct: 0,
        justification: "Las barras se convierten en guiones, así que un guion literal de la ruta debe escaparse como `\\x2d`. El nombre puede obtenerse con `systemd-escape -p --suffix=mount /srv/web-data`."
    },
    {
        objetivo: "203.1",
        text: "Has creado el archivo `/etc/systemd/system/srv-datos.mount` mostrado abajo. ¿Qué comando lo monta ahora y hace que se monte en cada arranque?\n```bash\n[Unit]\nDescription=Disco de datos\n\n[Mount]\nWhat=/dev/disk/by-uuid/9f1c0e2a-5d3b-4f6e-8a7c-1b2d3e4f5a6b\nWhere=/srv/datos\nType=xfs\nOptions=defaults\n\n[Install]\nWantedBy=multi-user.target\n```",
        options: [
            "systemctl enable --now srv-datos.mount",
            "systemctl start srv-datos.service",
            "systemctl enable --now datos.mount",
            "mount -a"
        ],
        correct: 0,
        justification: "`enable --now` crea el enlace para `multi-user.target` y arranca la unidad inmediatamente. La unidad es de tipo `.mount` y su nombre debe coincidir con `Where=`; `mount -a` solo lee `/etc/fstab`."
    },
    {
        objetivo: "203.1",
        text: "¿Qué afirmación describe correctamente la relación entre `/etc/fstab` y systemd?",
        options: [
            "systemd-fstab-generator traduce las entradas de /etc/fstab a unidades .mount (y .swap) en el arranque y al recargar la configuración",
            "systemd ignora /etc/fstab y solo monta lo definido en unidades .mount",
            "systemd reescribe /etc/fstab cada vez que se habilita una unidad .mount",
            "Las entradas de /etc/fstab solo se aplican si el servicio fstab.service está habilitado"
        ],
        correct: 0,
        justification: "Un generador de systemd convierte fstab en unidades transitorias (en `/run/systemd/generator`), por eso tras editarlo conviene ejecutar `systemctl daemon-reload`. No existe un `fstab.service`."
    },
    {
        objetivo: "203.1",
        tipo: "texto",
        text: "Escribe la ruta del archivo virtual del kernel que lista los sistemas de archivos montados en un formato similar a fstab y al que (a través de `self/mounts`) suele apuntar `/etc/mtab`.",
        answers: ["/proc/mounts", "/proc/self/mounts"],
        justification: "`/proc/mounts` es un enlace a `/proc/self/mounts` y muestra la tabla de montajes del espacio de nombres del proceso, siempre actualizada por el kernel."
    },
    {
        objetivo: "203.1",
        text: "Un servidor NFS se ha caído y `umount /mnt/nfs` se queda bloqueado. ¿Qué opción de `umount` está pensada para forzar el desmontaje de un sistema NFS inaccesible?",
        options: ["-f", "-r", "-a", "-n"],
        correct: 0,
        justification: "`umount -f` fuerza el desmontaje, útil con NFS inaccesible. `-r` intenta remontar en solo lectura si falla, `-a` desmonta todo lo de `/etc/mtab` y `-n` no escribe en `/etc/mtab`."
    },
    {
        objetivo: "203.1",
        tipo: "texto",
        text: "Tras modificar `/etc/fstab` en un sistema con systemd, escribe el comando completo que hace que systemd vuelva a generar sus unidades de montaje a partir del archivo.",
        answers: ["systemctl daemon-reload"],
        justification: "`systemctl daemon-reload` relanza los generadores, incluido `systemd-fstab-generator`, para que las unidades reflejen el nuevo fstab."
    },
    {
        objetivo: "203.1",
        text: "Quieres desactivar el intercambio en `/dev/sda3` antes de redimensionar esa partición. ¿Qué comando usas?",
        options: ["swapoff /dev/sda3", "swapon -d /dev/sda3", "mkswap --off /dev/sda3", "umount /dev/sda3"],
        correct: 0,
        justification: "`swapoff` desactiva un área de intercambio (o todas con `-a`), moviendo las páginas a memoria o a otras áreas. El swap no está montado, así que `umount` no sirve; `swapon -d` sirve para descartes (discard), no para desactivar."
    },

    // ===== 203.2 Mantenimiento de un sistema de archivos Linux =====
    {
        objetivo: "203.2",
        text: "¿A qué equivale `mkfs -t ext4 /dev/sdb1`?",
        options: ["mkfs.ext4 /dev/sdb1", "mke2fs -j /dev/sdb1", "tune2fs -O ext4 /dev/sdb1", "fsck.ext4 -c /dev/sdb1"],
        correct: 0,
        justification: "`mkfs` es un frontal que invoca `mkfs.<tipo>`. `mke2fs -j` crea ext3 (ext2 con journal) y `tune2fs` no crea sistemas de archivos."
    },
    {
        objetivo: "203.2",
        text: "Tienes un sistema ext2 con datos y quieres añadirle journal para convertirlo en ext3 sin reformatear. ¿Qué comando usas?",
        options: ["tune2fs -j /dev/sdb1", "mke2fs -j /dev/sdb1", "e2fsck -j /dev/sdb1", "resize2fs -j /dev/sdb1"],
        correct: 0,
        justification: "`tune2fs -j` añade un journal a un ext2 existente sin perder datos. `mke2fs -j` crearía un ext3 nuevo, destruyendo el contenido."
    },
    {
        objetivo: "203.2",
        text: "¿Qué dos comandos permiten asignar la etiqueta `datos` a un sistema de archivos ext4 existente en `/dev/sdb1`? (Elige DOS)",
        options: ["e2label /dev/sdb1 datos", "tune2fs -L datos /dev/sdb1", "xfs_admin -L datos /dev/sdb1", "mkswap -L datos /dev/sdb1", "blkid -L datos /dev/sdb1"],
        correct: [0, 1],
        justification: "`e2label` y `tune2fs -L` cambian la etiqueta de ext2/3/4. `xfs_admin` solo vale para XFS, `mkswap` sobrescribiría la partición como swap y `blkid -L` busca un dispositivo por etiqueta."
    },
    {
        objetivo: "203.2",
        text: "La salida de `dumpe2fs -h /dev/sdb1` incluye estas líneas. ¿Qué conclusión es correcta?\n```bash\nMount count:              14\nMaximum mount count:      -1\nCheck interval:           0 (<none>)\n```",
        options: [
            "Las comprobaciones periódicas forzadas por número de montajes y por tiempo están desactivadas",
            "El sistema se comprobará en el siguiente montaje porque se ha superado el máximo",
            "El sistema de archivos tiene 14 errores pendientes de reparar",
            "Se comprobará cada 14 montajes y, como mínimo, una vez al día"
        ],
        correct: 0,
        justification: "Un máximo de -1 y un intervalo de 0 desactivan los chequeos periódicos (valores habituales en ext4 recientes). Se pueden activar con `tune2fs -c` y `tune2fs -i`."
    },
    {
        objetivo: "203.2",
        text: "¿Qué comando muestra dónde estarían las copias de seguridad del superbloque de un ext4 sin modificar nada (si se creó con los parámetros por defecto)?",
        options: ["mke2fs -n /dev/sdb1", "mke2fs -S /dev/sdb1", "e2fsck -y /dev/sdb1", "tune2fs -O ^has_journal /dev/sdb1"],
        correct: 0,
        justification: "`mke2fs -n` simula la creación e informa de las ubicaciones de los superbloques sin escribir. `mke2fs -S` reescribe superbloques y descriptores (último recurso) y las otras opciones modifican el sistema. También sirve `dumpe2fs /dev/sdb1 | grep -i superblock`."
    },
    {
        objetivo: "203.2",
        text: "¿Cómo debe invocarse `debugfs` para poder modificar el sistema de archivos ext4 de `/dev/sdb1` (por defecto lo abre en solo lectura)?",
        options: ["debugfs -w /dev/sdb1", "debugfs -rw /dev/sdb1", "debugfs --write-mode /dev/sdb1", "debugfs -f /dev/sdb1"],
        correct: 0,
        justification: "`debugfs` abre el sistema en solo lectura salvo que se use `-w`. `-f` sirve para leer los comandos desde un archivo."
    },
    {
        objetivo: "203.2",
        text: "Quieres que `e2fsck` revise un ext4 sin modificar nada, abriéndolo en solo lectura y respondiendo \"no\" a todas las preguntas. ¿Qué opción usas?",
        options: ["-n", "-p", "-y", "-f"],
        correct: 0,
        justification: "`-n` abre en solo lectura y responde no a todo. `-p` repara automáticamente lo que es seguro, `-y` responde sí a todo y `-f` fuerza la comprobación aunque el sistema parezca limpio."
    },
    {
        objetivo: "203.2",
        text: "`xfs_check` está obsoleto. ¿Qué comando lo sustituye para comprobar un XFS sin realizar cambios?",
        options: ["xfs_repair -n /dev/sdc1", "xfs_info -c /dev/sdc1", "xfs_db -x /dev/sdc1", "xfs_repair -L /dev/sdc1"],
        correct: 0,
        justification: "`xfs_repair -n` (no modify) solo informa de los problemas. `xfs_repair -L` pone a cero el log, una operación destructiva de último recurso."
    },
    {
        objetivo: "203.2",
        text: "¿Qué comando restaura en `/home` el volcado XFS guardado en `/backup/home.dump`?",
        options: [
            "xfsrestore -f /backup/home.dump /home",
            "xfsdump -r /backup/home.dump /home",
            "xfsrestore /home /backup/home.dump",
            "xfs_repair -f /backup/home.dump /home"
        ],
        correct: 0,
        justification: "`xfsrestore` recibe el origen con `-f` y como último argumento el directorio de destino. `xfsdump` crea las copias, no las restaura."
    },
    {
        objetivo: "203.2",
        text: "¿Qué afirmación sobre el redimensionado de XFS es correcta?",
        options: [
            "Puede ampliarse en caliente con xfs_growfs indicando el punto de montaje, pero no puede reducirse",
            "Solo puede ampliarse desmontado con resize2fs",
            "Puede ampliarse y reducirse con xfs_growfs mientras está montado",
            "Puede reducirse con xfs_repair -s indicando el nuevo tamaño"
        ],
        correct: 0,
        justification: "XFS solo crece, y lo hace montado con `xfs_growfs <punto_de_montaje>`. Para reducirlo hay que hacer copia (por ejemplo con `xfsdump`), recrearlo y restaurar."
    },
    {
        objetivo: "203.2",
        text: "En un Btrfs (`/dev/sdb1`) existe un subvolumen llamado `web`. ¿Cómo lo montas directamente en `/srv/web`?",
        options: [
            "mount -o subvol=web /dev/sdb1 /srv/web",
            "mount -t subvolume /dev/sdb1/web /srv/web",
            "btrfs subvolume mount web /srv/web",
            "mount --bind /dev/sdb1:web /srv/web"
        ],
        correct: 0,
        justification: "Los subvolúmenes se montan con la opción `subvol=` (o `subvolid=`) del dispositivo Btrfs. `btrfs subvolume` no tiene subcomando `mount`."
    },
    {
        objetivo: "203.2",
        text: "Quieres crear una instantánea de solo lectura del subvolumen Btrfs `/datos` en `/datos/.snap/lunes`. ¿Qué comando usas?",
        options: [
            "btrfs subvolume snapshot -r /datos /datos/.snap/lunes",
            "btrfs subvolume create -s /datos /datos/.snap/lunes",
            "btrfs filesystem snapshot --ro /datos /datos/.snap/lunes",
            "lvcreate -s -n lunes /datos"
        ],
        correct: 0,
        justification: "`btrfs subvolume snapshot` crea una instantánea copy-on-write, y con `-r` es de solo lectura (necesaria, por ejemplo, para `btrfs send`). `lvcreate -s` crea instantáneas LVM, no Btrfs."
    },
    {
        objetivo: "203.2",
        text: "Convertiste `/dev/sdb1` de ext4 a Btrfs con `btrfs-convert` y no has borrado la imagen guardada del sistema original. ¿Cómo vuelves a ext4?",
        options: ["btrfs-convert -r /dev/sdb1", "btrfs-convert --to ext4 /dev/sdb1", "tune2fs -O ext4 /dev/sdb1", "mkfs.ext4 -r /dev/sdb1"],
        correct: 0,
        justification: "`btrfs-convert -r` (rollback) restaura el sistema original a partir del subvolumen `ext2_saved`, siempre que no se haya eliminado."
    },
    {
        objetivo: "203.2",
        text: "¿Qué comando crea un Btrfs en `/dev/sdb` y `/dev/sdc` con los datos y los metadatos en espejo?",
        options: [
            "mkfs.btrfs -d raid1 -m raid1 /dev/sdb /dev/sdc",
            "mkfs.btrfs -l 1 -n 2 /dev/sdb /dev/sdc",
            "btrfs device add --mirror /dev/sdb /dev/sdc",
            "mkfs.btrfs --level=mirror /dev/sdb /dev/sdc"
        ],
        correct: 0,
        justification: "`-d` fija el perfil de los datos y `-m` el de los metadatos (single, dup, raid0, raid1, raid10, raid5, raid6). `btrfs device add` añade dispositivos a un Btrfs ya montado."
    },
    {
        objetivo: "203.2",
        text: "¿Qué componente de smartmontools se ejecuta como demonio, vigila periódicamente los atributos SMART de los discos y puede enviar avisos por correo?",
        options: ["smartd", "smartctl", "hdparm", "udisksd"],
        correct: 0,
        justification: "`smartd` es el demonio de monitorización y se configura en `smartd.conf` (por ejemplo, `DEVICESCAN -m root`). `smartctl` es la herramienta de consulta y pruebas manuales."
    },
    {
        objetivo: "203.2",
        text: "¿Por qué ZFS no está incluido en el kernel Linux oficial y suele instalarse como módulo externo (OpenZFS)?",
        options: [
            "Porque su licencia CDDL se considera incompatible con la GPLv2 del kernel",
            "Porque solo funciona en arquitecturas SPARC",
            "Porque requiere un gestor de arranque específico distinto de GRUB",
            "Porque sustituye completamente a LVM y al RAID por software"
        ],
        correct: 0,
        justification: "ZFS, creado por Sun para Solaris, se distribuye bajo CDDL. Por eso se usa mediante módulos externos (p. ej. `zfs-dkms`) y se gestiona con `zpool` y `zfs`."
    },
    {
        objetivo: "203.2",
        tipo: "texto",
        text: "Escribe el comando (solo el nombre) que inicializa una partición o un archivo como área de intercambio de Linux.",
        answers: ["mkswap"],
        justification: "`mkswap` escribe la firma de intercambio (admite `-L` para la etiqueta); después se activa con `swapon`."
    },

    // ===== 203.3 Crear y configurar las opciones del sistema de archivos =====
    {
        objetivo: "203.3",
        text: "`/etc/auto.master` contiene `/home/remota /etc/auto.home` y `/etc/auto.home` contiene la línea siguiente. ¿Qué ocurre cuando el usuario accede a `/home/remota/ana`?\n```bash\n*   -fstype=nfs,rw   nas:/home/&\n```",
        options: [
            "autofs monta nas:/home/ana en /home/remota/ana",
            "autofs monta nas:/home en /home/remota y crea el directorio ana",
            "autofs monta nas:/home/* en todos los subdirectorios a la vez",
            "Se produce un error porque las claves deben ser nombres literales"
        ],
        correct: 0,
        justification: "La clave comodín `*` coincide con cualquier nombre, y `&` se sustituye por la clave usada, así que cada usuario obtiene su propio directorio remoto bajo demanda."
    },
    {
        objetivo: "203.3",
        text: "¿Qué indica la línea `/-  /etc/auto.direct` en `/etc/auto.master`?",
        options: [
            "Que /etc/auto.direct es un mapa directo cuyas claves son rutas absolutas de montaje",
            "Que autofs debe montar el raíz del sistema desde /etc/auto.direct",
            "Que se desactivan todos los mapas indirectos",
            "Que los montajes de /etc/auto.direct no tienen tiempo de expiración"
        ],
        correct: 0,
        justification: "`/-` define un mapa directo: cada entrada de `auto.direct` empieza por una ruta absoluta (por ejemplo `/srv/comun -rw nas:/export/comun`) en lugar de un nombre relativo a un directorio base."
    },
    {
        objetivo: "203.3",
        text: "¿Qué efecto tiene `--timeout=300` en la línea `/misc /etc/auto.misc --timeout=300` de `/etc/auto.master`?",
        options: [
            "Los sistemas montados bajo /misc se desmontan tras 300 segundos sin usarse",
            "autofs espera hasta 300 segundos a que responda el servidor antes de fallar",
            "Los montajes se renuevan cada 300 segundos aunque estén en uso",
            "El servicio autofs se reinicia cada 300 segundos para releer los mapas"
        ],
        correct: 0,
        justification: "`--timeout` fija el tiempo de inactividad, en segundos, tras el que autofs desmonta automáticamente el recurso."
    },
    {
        objetivo: "203.3",
        text: "¿Cómo se llama el demonio del paquete autofs que vigila los puntos de montaje definidos en los mapas y realiza los montajes bajo demanda?",
        options: ["automount", "autofsd", "rpc.mountd", "udisksd"],
        correct: 0,
        justification: "El servicio autofs ejecuta el demonio `automount`, que lee `/etc/auto.master`. `rpc.mountd` es el demonio de montaje del servidor NFS."
    },
    {
        objetivo: "203.3",
        text: "Con la línea `/net -hosts` activa en `/etc/auto.master`, ¿qué ocurre al ejecutar `ls /net/nas01`?",
        options: [
            "Se muestran, montadas bajo demanda, las exportaciones NFS del host nas01",
            "Se lista el contenido de /etc/hosts filtrado por nas01",
            "Se monta el disco local etiquetado como nas01",
            "Se crea un recurso compartido Samba llamado nas01"
        ],
        correct: 0,
        justification: "El mapa especial `-hosts` consulta las exportaciones NFS del host indicado y las monta bajo `/net/<host>/...` cuando se accede a ellas."
    },
    {
        objetivo: "203.3",
        text: "En lugar de autofs, quieres que systemd monte un recurso NFS de `/etc/fstab` solo en el primer acceso al directorio. ¿Qué opción añades a la entrada?",
        options: ["x-systemd.automount", "noauto,user", "x-systemd.device-timeout=0", "_netdev"],
        correct: 0,
        justification: "`x-systemd.automount` hace que el generador cree una unidad `.automount` además de la `.mount`; el montaje real se produce al acceder al directorio (y puede desmontarse con `x-systemd.idle-timeout`)."
    },
    {
        objetivo: "203.3",
        text: "¿Qué comando monta la imagen `debian.iso` en `/mnt/iso` para examinar su contenido?",
        options: [
            "mount -o loop -t iso9660 debian.iso /mnt/iso",
            "mount -t udf -o bind debian.iso /mnt/iso",
            "mkisofs -m debian.iso /mnt/iso",
            "losetup -m debian.iso /mnt/iso"
        ],
        correct: 0,
        justification: "La opción `loop` asocia el archivo a un dispositivo loop para poder montarlo como si fuera un disco. `mkisofs` crea imágenes, no las monta."
    },
    {
        objetivo: "203.3",
        text: "¿Qué sistema de archivos para medios ópticos se diseñó para DVD y Blu-ray, incluidos medios regrabables con escritura por paquetes?",
        options: ["UDF", "ISO9660", "HFS", "Joliet"],
        correct: 0,
        justification: "UDF (Universal Disk Format) sustituye a ISO9660 en DVD/Blu-ray y admite escritura incremental; en Linux se crea con `mkudffs` o con la opción `-udf` de `mkisofs`/`genisoimage`."
    },
    {
        objetivo: "203.3",
        text: "¿Con qué plataforma se asocia el sistema de archivos HFS que `mkisofs -hfs` puede añadir a una imagen híbrida?",
        options: ["Apple Macintosh", "Microsoft Windows", "IBM AIX", "Solaris"],
        correct: 0,
        justification: "HFS (Hierarchical File System) es el sistema de archivos clásico de Apple; una imagen híbrida ISO9660/HFS es legible en Linux, Windows y Mac."
    },
    {
        objetivo: "203.3",
        text: "¿Qué extensión de ISO9660 aporta permisos, propietarios, enlaces simbólicos y nombres largos POSIX a un CD para sistemas Unix/Linux?",
        options: ["Rock Ridge", "Joliet", "El Torito", "HFS+"],
        correct: 0,
        justification: "Rock Ridge (`-R`/`-r` en mkisofs) añade la semántica POSIX. Joliet aporta nombres largos Unicode para Windows y El Torito permite arrancar."
    },
    {
        objetivo: "203.3",
        tipo: "texto",
        text: "Escribe la ruta del archivo que indica qué volúmenes cifrados deben abrirse en el arranque, con líneas como `datos UUID=... none luks`.",
        answers: ["/etc/crypttab", "crypttab"],
        justification: "`/etc/crypttab` asocia un nombre de mapeo con el dispositivo, el archivo de clave (o `none` para pedir la frase) y las opciones; después `/etc/fstab` monta `/dev/mapper/<nombre>`."
    },
    {
        objetivo: "203.3",
        text: "Quieres añadir una segunda frase de paso a un volumen LUKS existente en `/dev/sdc1` sin perder la actual. ¿Qué comando usas?",
        options: ["cryptsetup luksAddKey /dev/sdc1", "cryptsetup luksFormat /dev/sdc1", "cryptsetup luksDump /dev/sdc1", "cryptsetup resize /dev/sdc1"],
        correct: 0,
        justification: "`luksAddKey` ocupa una nueva ranura de clave (key slot). `luksFormat` reinicializa el volumen y destruye el acceso a los datos, y `luksDump` solo muestra la cabecera."
    },
    {
        objetivo: "203.3",
        text: "¿Cuál es la principal diferencia entre dm-crypt en modo plain y LUKS?",
        options: [
            "LUKS guarda en el dispositivo una cabecera con los metadatos del cifrado y varias ranuras de clave; el modo plain no tiene cabecera",
            "El modo plain cifra con AES y LUKS solo admite cifrados obsoletos",
            "LUKS cifra únicamente los nombres de archivo y plain el contenido",
            "El modo plain requiere un módulo TPM y LUKS no"
        ],
        correct: 0,
        justification: "La cabecera de LUKS almacena cifrado, parámetros y varias ranuras de clave, lo que permite cambiar o añadir frases. En modo plain hay que indicar siempre los mismos parámetros al abrir y solo hay una clave."
    }
]);
