registrarResumen(5, {
    intro: "Almacenamiento avanzado: RAID por software con mdadm, ajuste y diagnóstico de dispositivos de almacenamiento (ATA/SATA, SCSI/SAS, NVMe, SSD, iSCSI y SAN) y gestión de volúmenes lógicos con LVM y Device Mapper. Pertenece al examen 201 y suma un peso de 8 (204.1 = 3, 204.2 = 2, 204.3 = 3), así que cuenta con unas 8 preguntas de 60. Lo que más cae: niveles RAID y su capacidad, opciones de mdadm, orden PV → VG → LV y redimensionado/snapshots en LVM, y los comandos de iscsiadm.",
    secciones: [
        {
            titulo: "Mapa del tema: capas de almacenamiento",
            objetivo: "204.1",
            bloques: [
                "El tema trata cómo construir almacenamiento más disponible, rápido o flexible a partir de discos físicos. RAID y LVM son capas independientes que se pueden apilar: lo habitual es disco → RAID (opcional) → LVM (opcional) → sistema de archivos → montaje.",
                { lista: [
                    "RAID (204.1): niveles, paridad, `mdadm`, `/proc/mdstat`, `mdadm.conf`, repuestos y recuperación.",
                    "Acceso a dispositivos (204.2): PATA/IDE, SATA/AHCI, SCSI/SAS, NVMe, DMA, IRQ, cachés, `hdparm`, `sdparm`, `nvme`, TRIM, iSCSI y SAN (AoE, FCoE).",
                    "LVM (204.3): PV, VG, LV, PE/LE; crear, ampliar, reducir, renombrar, eliminar, snapshots y activación.",
                    "Device Mapper: la capa del kernel que hay debajo de LVM (y de LUKS); rutas `/dev/mapper/` y `dmsetup`."
                ] },
                { clave: "RAID se orienta a rendimiento/redundancia; LVM a agrupar y redimensionar espacio con flexibilidad. Se pueden combinar (por ejemplo, un PV sobre `/dev/md0`). Ninguno de los dos es una copia de seguridad." }
            ]
        },
        {
            titulo: "Niveles RAID: striping, mirroring y paridad",
            objetivo: "204.1",
            bloques: [
                "RAID (Redundant Array of Independent Disks) combina varios discos en un único dispositivo lógico. Tres técnicas base: striping (reparte bloques entre discos, más velocidad), mirroring (copia idéntica en varios discos) y paridad (información extra para reconstruir un disco perdido). Puede ser RAID hardware (controladora) o RAID software (subsistema `md` del kernel, gestionado con `mdadm`).",
                { tabla: { cabecera: ["Nivel", "Mín. discos", "Capacidad útil (N discos de S)", "Fallos tolerados"], filas: [
                    ["RAID 0 (striping)", "2", "N × S", "0: si falla uno se pierde todo"],
                    ["RAID 1 (mirroring)", "2", "S (una copia)", "N − 1 (1 en un espejo de dos)"],
                    ["RAID 5 (paridad distribuida)", "3", "(N − 1) × S", "1 disco"],
                    ["RAID 6 (doble paridad)", "4", "(N − 2) × S", "2 discos"],
                    ["RAID 10 (espejos + bandas)", "4 (pares)", "(N / 2) × S", "1 seguro; más si caen en espejos distintos"]
                ] } },
                "Niveles históricos: RAID 2 (corrección de errores tipo Hamming), RAID 3 (bandas por bytes con disco de paridad dedicado) y RAID 4 (bandas por bloques con disco de paridad dedicado). RAID 5 reparte la paridad entre todos los discos para evitar el cuello de botella del disco de paridad único de RAID 4.",
                { clave: "Calcula capacidades: 4 discos de 1 TB → RAID 0 = 4 TB, RAID 5 = 3 TB, RAID 6 = 2 TB, RAID 10 = 2 TB, RAID 1 = 1 TB. El objetivo oficial cita expresamente RAID 0, 1 y 5." },
                { aviso: "RAID no protege contra borrados accidentales, ransomware, corrupción lógica ni incendios: siempre hace falta backup. Además, la reconstrucción de discos grandes es lenta y deja el conjunto expuesto." }
            ]
        },
        {
            titulo: "Preparar y crear un RAID software con mdadm",
            objetivo: "204.1",
            bloques: [
                "Antes de crear el conjunto se comprueba el soporte del kernel (módulos `md_mod`, `raid0`, `raid1`, `raid456`...) y se preparan las particiones miembro. En MBR el tipo de partición Linux RAID es `0xFD` (en `fdisk`, comando `t` y código `fd`); en GPT se usa el tipo equivalente (código `FD00` en `gdisk`), no el byte 0xFD.",
                { codigo: "cat /proc/mdstat                 # Personalities: niveles RAID que el kernel soporta\nlsmod | grep -E 'md_mod|raid'\nsudo modprobe raid456           # módulo de RAID 4/5/6\nsudo fdisk /dev/sdb             # t -> fd (Linux raid autodetect)\n\n# RAID 5 con cuatro particiones vacías\nsudo mdadm --create /dev/md0 --level=5 --raid-devices=4 \\\n     /dev/sdb1 /dev/sdc1 /dev/sdd1 /dev/sde1\n# forma corta: mdadm -C /dev/md0 -l 5 -n 4 /dev/sd[b-e]1\n\n# RAID 1 con un disco de reserva (hot spare)\nsudo mdadm -C /dev/md1 -l 1 -n 2 -x 1 /dev/sdf1 /dev/sdg1 /dev/sdh1\n\nsudo mkfs.ext4 /dev/md0         # luego se formatea y monta como cualquier disco" },
                { lista: [
                    "`--level` / `-l`: nivel (0, 1, 4, 5, 6, 10, linear).",
                    "`--raid-devices` / `-n`: número de miembros activos.",
                    "`--spare-devices` / `-x`: número de discos de reserva.",
                    "`--chunk` / `-c`: tamaño de la banda (chunk) en KiB."
                ] },
                { aviso: "`mdadm --create` escribe superbloques RAID en los miembros: nunca sobre discos con datos que quieras conservar. Tras crear un RAID 1/5/6 empieza una sincronización inicial (resync) que se ve en `/proc/mdstat`." }
            ]
        },
        {
            titulo: "mdadm: modos, /proc/mdstat y mdadm.conf",
            objetivo: "204.1",
            bloques: [
                "mdadm trabaja por modos. No solo crea: también ensambla conjuntos existentes, los vigila, gestiona miembros y cambia su geometría.",
                { tabla: { cabecera: ["Modo / opción", "Qué hace"], filas: [
                    ["--create (-C)", "Crea el conjunto y escribe los superbloques"],
                    ["--assemble (-A)", "Ensambla un conjunto existente leyendo sus metadatos (p. ej. tras reiniciar)"],
                    ["--detail (-D) /dev/md0", "Estado del conjunto ya ensamblado: nivel, miembros, fallos, resync"],
                    ["--examine (-E) /dev/sdb1", "Lee el superbloque de un miembro individual, aunque el array no esté activo"],
                    ["--manage", "Modo por defecto de --add, --fail, --remove sobre un array"],
                    ["--monitor (-F)", "Vigila eventos y avisa (por correo con MAILADDR o con un programa)"],
                    ["--grow (-G)", "Cambia tamaño, número de discos o nivel"],
                    ["--stop (-S)", "Detiene el array (desmontar antes)"]
                ] } },
                { codigo: "cat /proc/mdstat\n# md0 : active raid5 sde1[3] sdd1[2] sdc1[1] sdb1[0]\n#       ... [4/4] [UUUU]      <- U = miembro OK, _ = miembro caído\nsudo mdadm --detail --scan                      # genera líneas ARRAY\nsudo mdadm --detail --scan >> /etc/mdadm/mdadm.conf\nsudo mdadm --assemble --scan                    # ensambla todo lo definido/detectado\nsudo mdadm --monitor --scan --daemonise         # vigilancia en segundo plano" },
                "El fichero de configuración es `/etc/mdadm.conf` (Red Hat) o `/etc/mdadm/mdadm.conf` (Debian/Ubuntu). Contiene líneas `DEVICE` (qué dispositivos examinar), `ARRAY` (definición de cada conjunto con su UUID) y `MAILADDR` (destinatario de alertas de `--monitor`).",
                { codigo: "# /etc/mdadm/mdadm.conf\nDEVICE partitions\nARRAY /dev/md0 metadata=1.2 UUID=3aaa0122:29827cfa:5331ad66:ca767371\nMAILADDR root@localhost" },
                { clave: "`--detail` es para el array (/dev/mdX); `--examine` es para un miembro (/dev/sdXN). `/proc/mdstat` muestra estado y progreso de reconstrucción; `[UU_]` indica un miembro caído." },
                { aviso: "Si el sistema arranca desde el RAID, tras cambiar `mdadm.conf` hay que regenerar el initramfs (`update-initramfs -u` o `dracut -f`). Una entrada en `/etc/fstab` no ensambla el RAID: solo lo monta." }
            ]
        },
        {
            titulo: "RAID degradado: fallo, sustitución y reconstrucción",
            objetivo: "204.1",
            bloques: [
                "Un array degradado sigue funcionando con un miembro menos (si el nivel lo permite). Flujo: detectar en `/proc/mdstat` → confirmar con `mdadm --detail` → marcar como fallido → retirar → añadir el reemplazo → vigilar el rebuild.",
                { codigo: "sudo mdadm /dev/md0 --fail /dev/sdb1      # -f: marcar como fallido\nsudo mdadm /dev/md0 --remove /dev/sdb1    # -r: retirar del array\nsudo mdadm /dev/md0 --add /dev/sdf1       # -a: añadir reemplazo o reserva\nwatch cat /proc/mdstat                    # progreso de recovery\n\n# Ampliar un RAID 5 de 4 a 5 discos\nsudo mdadm /dev/md0 --add /dev/sdg1\nsudo mdadm --grow /dev/md0 --raid-devices=5\n\n# Desmantelar\nsudo umount /mnt/raid\nsudo mdadm --stop /dev/md0\nsudo mdadm --zero-superblock /dev/sdb1    # borra metadatos RAID del miembro" },
                "Un hot spare es un disco de reserva que el array incorpora automáticamente cuando falla un miembro. Si se usa `--add` en un array sano, el disco queda como spare; en uno degradado, empieza la reconstrucción sobre él.",
                { clave: "Orden correcto para cambiar un disco: --fail, --remove, --add. No se puede retirar con --remove un miembro activo que no esté marcado como fallido." },
                { aviso: "`--stop` detiene el dispositivo lógico; `--zero-superblock` destruye los metadatos del miembro para que deje de reconocerse como RAID. Son operaciones distintas. Revisar también `mdadm.conf`, initramfs y `/etc/fstab` al eliminar un array." }
            ]
        },
        {
            titulo: "Interfaces de disco y nombres de dispositivo",
            objetivo: "204.2",
            bloques: [
                "La interfaz describe cómo se comunica el disco con el sistema. Linux pasa casi todo (SATA, SAS, USB, iSCSI) por el subsistema SCSI, así que un SATA moderno aparece como `/dev/sda`.",
                { tabla: { cabecera: ["Tecnología", "Idea clave", "Nombre en Linux"], filas: [
                    ["PATA / IDE (+ ATAPI)", "Paralela, heredada; PIO o DMA; ATAPI para ópticas", "/dev/hda, /dev/hdb (drivers antiguos)"],
                    ["SATA / AHCI", "Serie; AHCI aporta NCQ y hot-plug", "/dev/sda, /dev/sdb..."],
                    ["SCSI / SAS", "Servidores; LUN, páginas de modo; sdparm, sg3_utils", "/dev/sdX, /dev/sgN (genérico), /dev/stN (cinta)"],
                    ["NVMe sobre PCIe", "Protocolo para SSD, colas paralelas, namespaces", "/dev/nvme0 (controladora), /dev/nvme0n1 (namespace), /dev/nvme0n1p1 (partición)"]
                ] } },
                { codigo: "lsblk -o NAME,TRAN,MODEL,SIZE,ROTA,TYPE   # TRAN = sata, nvme, usb, iscsi; ROTA=0 -> SSD\nlshw -class disk\nlspci -k | grep -A3 -i -E 'sata|nvme|raid'\nls -l /dev/disk/by-id/ /dev/disk/by-path/\nsudo nvme list" },
                { clave: "Reconoce el patrón de nombres: `/dev/hd*` (IDE heredado), `/dev/sd*` (SCSI/SATA/USB/iSCSI) y `/dev/nvme*` con `nXpY` (namespace X, partición Y)." }
            ]
        },
        {
            titulo: "Recursos del sistema: DMA, IRQ, cachés y sysctl",
            objetivo: "204.2",
            bloques: [
                "DMA (Direct Memory Access) permite que el dispositivo transfiera datos a memoria sin que la CPU copie cada byte (como ocurre en modo PIO). Sin DMA un disco IDE/ATAPI es muchísimo más lento y consume CPU. Las interrupciones (IRQ), los canales DMA y los puertos de E/S que usa cada dispositivo se consultan en `/proc`.",
                { codigo: "cat /proc/interrupts       # IRQ por dispositivo y CPU\ncat /proc/dma              # canales DMA (ISA heredado)\ncat /proc/ioports          # rangos de puertos de E/S\nlspci -v                   # recursos de cada dispositivo PCI\ncat /sys/block/sda/queue/scheduler   # planificador de E/S\nsysctl -a | grep vm.dirty\nsudo sysctl -w vm.dirty_ratio=10     # cambio en caliente (no persistente)\necho 'vm.dirty_ratio = 10' | sudo tee /etc/sysctl.d/90-disco.conf" },
                "Caché write-through: la escritura se confirma cuando ha llegado al medio (más segura). Write-back: se confirma al quedar en caché y se vuelca después (más rápida, pero se pierde lo pendiente si se va la luz sin batería/UPS). El journaling reduce inconsistencias pero no recupera datos que estaban solo en caché.",
                { aviso: "`sysctl -w` solo dura hasta el reinicio; para hacerlo persistente se usa `/etc/sysctl.conf` o un fichero en `/etc/sysctl.d/` (y `sysctl -p` / `sysctl --system` para recargar)." }
            ]
        },
        {
            titulo: "hdparm, sdparm y tune2fs",
            objetivo: "204.2",
            bloques: [
                "hdparm consulta y ajusta parámetros de discos ATA (PATA, SATA y ATAPI). sdparm hace lo propio con dispositivos SCSI/SAS: lee y modifica páginas de modo y datos VPD (Vital Product Data). No son intercambiables.",
                { codigo: "sudo hdparm -I /dev/sda      # identificación completa y capacidades (TRIM, NCQ...)\nsudo hdparm -i /dev/sda      # identificación resumida (del arranque)\nsudo hdparm -t /dev/sda      # lectura secuencial real del disco\nsudo hdparm -T /dev/sda      # lectura de la caché (memoria), no del disco\nsudo hdparm -tT /dev/sda     # ambas pruebas\nsudo hdparm -d /dev/hda      # consultar DMA; -d1 activa, -d0 desactiva (IDE)\nsudo hdparm -W /dev/sda      # caché de escritura; -W0 off, -W1 on\nsudo hdparm -S 120 /dev/sda  # standby tras 10 min (120 x 5 s)\nsudo hdparm -B /dev/sda      # gestión avanzada de energía (APM)\n\nsudo sdparm --all /dev/sdb           # todas las páginas de modo\nsudo sdparm --inquiry /dev/sdb       # datos VPD (INQUIRY)\nsudo sdparm --get=WCE /dev/sdb       # estado de la caché de escritura\nsudo sdparm --set=WCE /dev/sdb       # activar caché de escritura\nsudo sdparm --command=stop /dev/sdb  # detener el disco" },
                "tune2fs ajusta parámetros de sistemas ext2/3/4 que afectan al rendimiento y uso del dispositivo: modo de journal y opciones de montaje por defecto (por ejemplo `discard` para SSD), bloques reservados, intervalos de fsck.",
                { codigo: "sudo tune2fs -l /dev/sda1 | less          # listar superbloque\nsudo tune2fs -o discard /dev/sda1         # opción de montaje por defecto: discard\nsudo tune2fs -o journal_data_writeback /dev/sda1\nsudo tune2fs -m 1 /dev/sda1               # 1% de bloques reservados a root" },
                { clave: "`hdparm -t` mide el disco; `hdparm -T` mide la caché (cifra mucho mayor, no significa que el disco sea así de rápido). `-d` es DMA, `-W` caché de escritura, `-I` identificación." },
                { aviso: "Los ajustes de DMA con `hdparm -d1` y los modos `-X` son de la época IDE; en SATA/AHCI moderno el driver activa DMA solo. No apliques opciones de escritura de hdparm sin saber si el disco las soporta." }
            ]
        },
        {
            titulo: "SSD y NVMe: nvme-cli, TRIM y fstrim",
            objetivo: "204.2",
            bloques: [
                "Los SSD SATA usan AHCI (como cualquier disco SATA); los SSD NVMe se conectan por PCIe con su propio protocolo y se gestionan con `nvme` (paquete nvme-cli). Cada controladora NVMe expone uno o varios namespaces, cada uno visto como un dispositivo de bloques.",
                { codigo: "sudo nvme list                    # controladoras y namespaces\nsudo nvme id-ctrl /dev/nvme0      # identificación de la controladora\nsudo nvme id-ns /dev/nvme0n1      # identificación del namespace\nsudo nvme smart-log /dev/nvme0    # salud: temperatura, desgaste, errores\nsudo nvme error-log /dev/nvme0\nsudo smartctl -a /dev/nvme0       # smartmontools también entiende NVMe" },
                "TRIM (discard en Linux) es el aviso del sistema de archivos al SSD de qué bloques ya no tienen datos válidos, para que su recolector de basura trabaje mejor. Se aplica de dos formas: continua con la opción de montaje `discard`, o periódica con `fstrim` (lo recomendado hoy, vía `fstrim.timer`).",
                { codigo: "lsblk -D                          # DISC-GRAN/DISC-MAX > 0 -> soporta discard\nsudo hdparm -I /dev/sda | grep -i trim\nsudo fstrim -v /                  # TRIM sobre el espacio libre de un FS montado\nsudo fstrim -av                   # todos los FS montados que lo soporten\nsystemctl enable --now fstrim.timer\n# /etc/fstab con TRIM continuo:\n# UUID=...  /  ext4  defaults,discard  0 1" },
                { aviso: "fstrim actúa sobre un sistema de archivos montado (se le pasa el punto de montaje), no sobre el dispositivo en bruto. TRIM no es un borrado seguro ni sustituye al backup." }
            ]
        },
        {
            titulo: "SAN e iSCSI: conceptos y vocabulario",
            objetivo: "204.2",
            bloques: [
                "Una SAN (Storage Area Network) ofrece almacenamiento de bloques por red: el cliente ve un disco, no una carpeta compartida (a diferencia de NFS o SMB, que son NAS/ficheros).",
                { tabla: { cabecera: ["Protocolo", "Transporte", "Notas"], filas: [
                    ["FCP (Fibre Channel)", "Red Fibre Channel dedicada", "Rápido y caro; WWN para identificar puertos/dispositivos"],
                    ["iSCSI", "Comandos SCSI sobre TCP/IP", "Puerto TCP 3260; enrutable; usa red Ethernet normal"],
                    ["AoE (ATA over Ethernet)", "Comandos ATA en tramas Ethernet (capa 2)", "No usa IP: no es enrutable; ligero"],
                    ["FCoE", "Tramas Fibre Channel sobre Ethernet", "Capa 2, requiere Ethernet sin pérdidas; no es iSCSI"]
                ] } },
                { lista: [
                    "Target: el servidor que ofrece el almacenamiento.",
                    "Initiator (iniciador): el cliente que descubre el target y se conecta.",
                    "LUN (Logical Unit Number): cada unidad lógica que expone un target; un target puede tener varias LUN.",
                    "IQN (iSCSI Qualified Name): nombre único de target o iniciador, formato `iqn.AAAA-MM.dominio.invertido:identificador` (p. ej. `iqn.2026-11.lab.test:almacen`).",
                    "Portal: IP y puerto (por defecto 3260) por el que se accede al target.",
                    "WWID / WWN (World Wide Identifier / Name): identificador único y persistente de un dispositivo; se usan como sinónimos. `scsi_id` obtiene el identificador de un dispositivo SCSI (a partir de su VPD)."
                ] },
                { clave: "Términos de examen: target ofrece, initiator consume; LUN identifica la unidad lógica; WWID = WWN; AoE va en capa 2 (no enrutable) y FCoE transporta Fibre Channel por Ethernet. `scsi_id` suele estar en `/lib/udev/scsi_id`, no en el PATH." },
                { aviso: "Dos iniciadores no deben montar a la vez la misma LUN con ext4/XFS: se corrompe. Haría falta un sistema de archivos de clúster (GFS2, OCFS2). CHAP autentica pero no cifra el tráfico." }
            ]
        },
        {
            titulo: "iSCSI en la práctica: target e iniciador",
            objetivo: "204.2",
            bloques: [
                "En el servidor, el target del kernel actual es LIO, configurado con `targetcli` (en sistemas antiguos se usaba tgt/`tgtadm` con `/etc/tgt/targets.conf`). En el cliente se usa open-iscsi: el demonio `iscsid` y la herramienta `iscsiadm`.",
                { codigo: "# --- Target (servidor) con targetcli, esquema orientativo ---\nsudo targetcli\n/backstores/block create disco1 /dev/sdb\n/iscsi create iqn.2026-11.lab.test:almacen\n/iscsi/iqn.2026-11.lab.test:almacen/tpg1/luns create /backstores/block/disco1\n/iscsi/iqn.2026-11.lab.test:almacen/tpg1/acls create iqn.2026-11.lab.test:cliente1\nsaveconfig\n\n# --- Iniciador (cliente) ---\nsudo systemctl enable --now iscsid\nsudo iscsiadm -m discovery -t sendtargets -p 192.0.2.10   # descubrir targets (-t st)\nsudo iscsiadm -m node                                      # nodos conocidos\nsudo iscsiadm -m node -T iqn.2026-11.lab.test:almacen -p 192.0.2.10 --login\nsudo iscsiadm -m session -P 3                              # sesiones activas y discos\nlsblk; dmesg | tail                                        # aparece un nuevo /dev/sdX\nsudo iscsiadm -m node -T iqn.2026-11.lab.test:almacen --logout" },
                { lista: [
                    "`/etc/iscsi/iscsid.conf`: configuración del iniciador (arranque automático `node.startup = automatic`, credenciales CHAP `node.session.auth.*`, tiempos).",
                    "`/etc/iscsi/initiatorname.iscsi`: IQN del propio iniciador (`InitiatorName=iqn....`), que debe coincidir con la ACL del target.",
                    "`/var/lib/iscsi/nodes/` (o `/etc/iscsi/nodes/`): base de datos de targets descubiertos."
                ] },
                { clave: "Modos de iscsiadm: `-m discovery` busca targets, `-m node --login/--logout` conecta/desconecta, `-m session` lista sesiones. Para montar en el arranque una LUN iSCSI en fstab usa `_netdev`." },
                { aviso: "Antes de `--logout`, desmonta el sistema de archivos y deja de usar el dispositivo." }
            ]
        },
        {
            titulo: "LVM: modelo PV, VG, LV y extents",
            objetivo: "204.3",
            bloques: [
                "LVM (Logical Volume Manager) mete una capa de abstracción entre discos y sistemas de archivos. Permite juntar espacio de varios discos, repartirlo en volúmenes y redimensionarlos sin depender de los límites de una partición.",
                { tabla: { cabecera: ["Elemento", "Qué es", "Se crea con"], filas: [
                    ["PV (Physical Volume)", "Disco, partición o RAID preparado para LVM", "pvcreate"],
                    ["VG (Volume Group)", "Bolsa de espacio formada por uno o más PV", "vgcreate"],
                    ["LV (Logical Volume)", "Trozo del VG que se formatea y monta", "lvcreate"],
                    ["PE (Physical Extent)", "Unidad mínima de asignación en el PV (4 MiB por defecto)", "vgcreate -s"],
                    ["LE (Logical Extent)", "Unidad equivalente dentro del LV; cada LE se mapea a un PE", "automático"]
                ] } },
                "Un PV pertenece a un único VG; un VG puede contener varios PV y varios LV. En MBR el tipo de partición LVM es `0x8E` (GPT: `8E00`), aunque también se puede usar un disco entero sin particionar.",
                { clave: "No confundas PV (dispositivo preparado), VG (reserva común) y LV (volumen usable); ni PE (físico) con LE (lógico). Los comandos siguen el prefijo: pv*, vg*, lv* (en `/sbin` o `/usr/sbin`)." }
            ]
        },
        {
            titulo: "LVM: crear, consultar y montar",
            objetivo: "204.3",
            bloques: [
                "Orden de creación: pvcreate → vgcreate → lvcreate → mkfs → mount. También existe el intérprete interactivo `lvm` (dentro se escriben los mismos subcomandos).",
                { codigo: "sudo pvcreate /dev/sdb1 /dev/sdc1\nsudo vgcreate datos /dev/sdb1 /dev/sdc1     # -s 8M para PE de 8 MiB\nsudo lvcreate -L 10G -n trabajo datos       # tamaño absoluto\nsudo lvcreate -l 100%FREE -n resto datos    # en extents o porcentaje\nsudo mkfs.ext4 /dev/datos/trabajo\nsudo mount /dev/datos/trabajo /srv/trabajo\n\n# Consultar: resumen / detalle / escaneo\npvs; vgs; lvs -a\npvdisplay; vgdisplay datos; lvdisplay /dev/datos/trabajo\npvscan; vgscan; lvscan\n\n# /etc/fstab\n/dev/mapper/datos-trabajo  /srv/trabajo  ext4  defaults  0 2" },
                { lista: [
                    "`-L` tamaño en unidades (K, M, G, T); `-l` número de extents o porcentaje (`50%VG`, `100%FREE`).",
                    "`-n` nombre del LV; `-s` snapshot; `-i`/`-I` stripes y tamaño de stripe; `--type raid1 -m 1` LV en espejo (RAID dentro de LVM).",
                    "El LV aparece como `/dev/VG/LV` y como `/dev/mapper/VG-LV` (los guiones de los nombres se duplican: VG `mi-vg` → `/dev/mapper/mi--vg-LV`)."
                ] },
                "El comportamiento global de LVM se configura en `/etc/lvm/lvm.conf` (filtros de dispositivos a escanear, rutas de backup de metadatos, activación automática). No es obligatorio editarlo: hay valores por defecto.",
                { clave: "`pvs/vgs/lvs` dan resumen tabular, `*display` dan detalle, `*scan` buscan en los discos. `vgdisplay` muestra `PE Size`, `Total PE` y `Free PE`." }
            ]
        },
        {
            titulo: "LVM: ampliar y reducir",
            objetivo: "204.3",
            bloques: [
                "Ampliar sigue el orden de las capas de abajo arriba: espacio físico → PV → VG → LV → sistema de archivos. Ampliar el LV no hace crecer solo el sistema de archivos (salvo con `-r`).",
                { codigo: "sudo pvcreate /dev/sdd1\nsudo vgextend datos /dev/sdd1               # añadir PV al VG\nsudo lvextend -L +5G /dev/datos/trabajo     # +5G = sumar; 5G = tamaño total\nsudo resize2fs /dev/datos/trabajo           # ext3/ext4 (en caliente)\nsudo xfs_growfs /srv/trabajo                # XFS: se pasa el punto de montaje\nsudo lvextend -r -l +100%FREE /dev/datos/trabajo   # -r redimensiona también el FS\nsudo pvresize /dev/sdb1                     # si el disco/partición del PV creció" },
                "Reducir es al revés y peligroso: backup, desmontar, `e2fsck -f`, reducir primero el sistema de archivos y después el LV (o usar `lvreduce -r`, que lo hace en orden).",
                { codigo: "sudo umount /srv/trabajo\nsudo e2fsck -f /dev/datos/trabajo\nsudo resize2fs /dev/datos/trabajo 8G\nsudo lvreduce -L 8G /dev/datos/trabajo\n# o todo junto: sudo lvreduce -r -L 8G /dev/datos/trabajo\n# lvresize vale para ambos sentidos: lvresize -L +2G / -L -2G" },
                { aviso: "XFS no se puede reducir. Ejecutar `lvreduce` antes de encoger el sistema de archivos destruye los datos que quedan fuera. ext4 crece en caliente pero solo se reduce desmontado." },
                { clave: "Si `lvs` muestra el tamaño nuevo pero `df -h` el antiguo, falta redimensionar el sistema de archivos (resize2fs / xfs_growfs)." }
            ]
        },
        {
            titulo: "LVM: snapshots (instantáneas)",
            objetivo: "204.3",
            bloques: [
                "Un snapshot LVM clásico congela la vista de un LV en un instante usando copy-on-write: cuando cambia un bloque del origen, el bloque antiguo se guarda en el espacio del snapshot. Solo ocupa lo que cambia, pero si ese espacio se llena el snapshot queda inválido. Uso típico: hacer un backup consistente de un volumen en uso.",
                { codigo: "sudo lvcreate -L 2G -s -n copia /dev/datos/trabajo   # -s = snapshot\nsudo lvs -a -o +origin,snap_percent                    # uso (Data%) del snapshot\nsudo mount -o ro /dev/datos/copia /mnt/copia           # XFS: añadir -o nouuid\ntar czf /backup/trabajo.tgz -C /mnt/copia .\nsudo umount /mnt/copia\nsudo lvremove /dev/datos/copia                         # eliminar el snapshot\nsudo lvconvert --merge /dev/datos/copia                # o revertir el origen al snapshot\nsudo lvextend -L +1G /dev/datos/copia                  # ampliar si se está llenando" },
                { clave: "Snapshot = `lvcreate -s`, necesita espacio libre en el mismo VG y se elimina con `lvremove`. `lvconvert --merge` devuelve el LV original al estado del snapshot." },
                { aviso: "Un snapshot vive en los mismos discos que el origen: no es un backup. Los thin snapshots (LV thin provisioning) se gestionan de otra forma y no reservan tamaño fijo. Diferénciese del snapshot de Btrfs, que es interno al sistema de archivos." }
            ]
        },
        {
            titulo: "LVM: activar, renombrar, mover y eliminar",
            objetivo: "204.3",
            bloques: [
                "Un LV debe estar activo para usarse (aparece en `/dev/VG/`). Tras mover discos a otra máquina o arrancar desde un sistema de rescate hay que escanear y activar los VG.",
                { codigo: "sudo vgscan; sudo vgchange -ay            # activar todos los VG (-a y)\nsudo vgchange -an datos                   # desactivar un VG (desmontado antes)\nsudo lvchange -an /dev/datos/trabajo      # activar/desactivar un LV concreto\nsudo lvrename datos trabajo archivo       # renombrar LV\nsudo vgrename datos almacen               # renombrar VG\n\n# Retirar un disco de un VG\nsudo pvmove /dev/sdb1                     # mover sus extents a otros PV\nsudo vgreduce almacen /dev/sdb1           # sacarlo del VG\nsudo pvremove /dev/sdb1                   # borrar la etiqueta LVM\n\n# Eliminar de arriba abajo\nsudo umount /srv/archivo\nsudo lvremove /dev/almacen/archivo\nsudo vgremove almacen\n\n# Mover un VG a otra máquina\nsudo vgexport almacen   # en origen (tras vgchange -an)\nsudo vgimport almacen   # en destino\n\n# Copias de metadatos\nsudo vgcfgbackup datos            # -> /etc/lvm/backup/datos\nsudo vgcfgrestore -l datos        # listar copias en /etc/lvm/archive/" },
                { clave: "Para quitar un disco de un VG: `pvmove` → `vgreduce` → `pvremove`. Para eliminar todo: `lvremove` → `vgremove` → `pvremove`. Activar VG: `vgchange -ay`." },
                { aviso: "No confundas `pvmove` (traslada extents a otros PV) con `pvremove` (borra la firma LVM). `pvmove` exige espacio libre suficiente en el resto del VG." }
            ]
        },
        {
            titulo: "Device Mapper y /dev/mapper",
            objetivo: "204.3",
            bloques: [
                "Device Mapper es el marco del kernel que crea dispositivos de bloques virtuales mapeando rangos de otros dispositivos. LVM lo usa para sus LV, y también lo usan LUKS (dm-crypt), multipath y dmraid. Los dispositivos reales son `/dev/dm-N`; `/dev/mapper/VG-LV` y `/dev/VG/LV` son enlaces al mismo objeto.",
                { codigo: "ls -l /dev/mapper/ /dev/datos/     # enlaces a ../dm-0, ../dm-1...\nsudo dmsetup ls                    # dispositivos mapeados\nsudo dmsetup info datos-trabajo\nsudo dmsetup table                 # tabla de mapeo (linear, striped, snapshot, crypt...)\nlsblk                              # muestra la pila disco -> md -> lvm" },
                { clave: "El objetivo cita `/dev/mapper/`: es donde aparecen los LV (formato VG-LV). En la administración diaria se usan pv*/vg*/lv*; `dmsetup` es la herramienta de bajo nivel." }
            ]
        },
        {
            titulo: "Averías frecuentes y qué mirar",
            objetivo: "204.1",
            bloques: [
                { tabla: { cabecera: ["Síntoma", "Comprobaciones"], filas: [
                    ["RAID degradado", "/proc/mdstat ([UU_]), mdadm --detail, dmesg, smartctl; --fail, --remove, --add"],
                    ["El RAID no aparece tras reiniciar", "mdadm --examine en miembros, mdadm --assemble --scan, mdadm.conf, initramfs"],
                    ["Disco lento", "hdparm -tT, DMA, caché, /proc/interrupts, iostat, SMART"],
                    ["LUN iSCSI no aparece", "ping/puerto 3260, iscsid activo, ACL/IQN, CHAP, iscsiadm discovery/login, lsblk, dmesg"],
                    ["VG sin espacio", "vgs/pvs; nuevo PV + vgextend antes de lvextend"],
                    ["LV ampliado pero df no cambia", "falta resize2fs / xfs_growfs (o usar lvextend -r)"],
                    ["LV no visible tras rescate", "pvscan, vgscan, vgchange -ay"],
                    ["Snapshot inválido", "lvs -a: Data% al 100%; reservar más espacio o lvextend antes"]
                ] } }
            ]
        }
    ],
    comandos: [
        ["cat /proc/mdstat", "Estado de los arrays md, niveles soportados y progreso de resync"],
        ["mdadm -C /dev/md0 -l 5 -n 3 /dev/sd[bcd]1", "Crear un RAID 5 de tres miembros"],
        ["mdadm --detail /dev/md0", "Estado del array ensamblado"],
        ["mdadm --examine /dev/sdb1", "Superbloque RAID de un miembro"],
        ["mdadm --detail --scan", "Genera líneas ARRAY para mdadm.conf"],
        ["mdadm --assemble --scan", "Ensambla los arrays definidos o detectados"],
        ["mdadm /dev/md0 --fail /dev/sdb1 --remove /dev/sdb1", "Marcar fallido y retirar un miembro"],
        ["mdadm /dev/md0 --add /dev/sdf1", "Añadir reemplazo o disco de reserva"],
        ["mdadm --grow /dev/md0 -n 4", "Cambiar número de discos (o nivel/tamaño)"],
        ["mdadm --monitor --scan --daemonise", "Vigilar arrays y avisar (MAILADDR)"],
        ["mdadm --stop /dev/md0", "Detener un array"],
        ["mdadm --zero-superblock /dev/sdb1", "Borrar metadatos RAID de un miembro"],
        ["hdparm -tT /dev/sda", "Prueba de lectura del disco (-t) y de la caché (-T)"],
        ["hdparm -I /dev/sda", "Identificación ATA completa (incluye soporte TRIM)"],
        ["hdparm -d1 /dev/hda", "Activar DMA en un disco IDE (heredado)"],
        ["sdparm --all /dev/sdb", "Páginas de modo de un dispositivo SCSI"],
        ["sdparm --inquiry /dev/sdb", "Datos VPD del dispositivo SCSI"],
        ["/lib/udev/scsi_id -g -u -d /dev/sdb", "Identificador único (WWID) de un disco SCSI"],
        ["nvme list", "Listar controladoras y namespaces NVMe"],
        ["nvme smart-log /dev/nvme0", "Salud y desgaste de un SSD NVMe"],
        ["fstrim -av", "TRIM del espacio libre en todos los FS montados compatibles"],
        ["tune2fs -o discard /dev/sda1", "Fijar discard como opción de montaje por defecto (ext)"],
        ["sysctl -w vm.dirty_ratio=10", "Cambiar un parámetro del kernel en caliente"],
        ["cat /proc/interrupts", "Ver IRQ asignadas a cada dispositivo"],
        ["iscsiadm -m discovery -t st -p IP", "Descubrir targets iSCSI en un portal"],
        ["iscsiadm -m node --login", "Iniciar sesión en los targets descubiertos"],
        ["iscsiadm -m session", "Listar sesiones iSCSI activas"],
        ["targetcli", "Configurar el target iSCSI LIO del kernel"],
        ["pvcreate / pvs / pvdisplay", "Crear y consultar volúmenes físicos"],
        ["vgcreate -s 8M datos /dev/sdb1", "Crear VG con PE de 8 MiB"],
        ["vgextend / vgreduce", "Añadir o quitar PV de un VG"],
        ["vgchange -ay", "Activar todos los grupos de volúmenes"],
        ["lvcreate -L 10G -n lv datos", "Crear un LV de 10 GiB"],
        ["lvcreate -L 1G -s -n snap /dev/datos/lv", "Crear un snapshot"],
        ["lvextend -r -L +5G /dev/datos/lv", "Ampliar LV y sistema de archivos"],
        ["lvreduce -r -L 8G /dev/datos/lv", "Reducir FS y LV en el orden correcto"],
        ["lvrename / vgrename", "Renombrar LV o VG"],
        ["pvmove /dev/sdb1", "Mover extents fuera de un PV"],
        ["lvremove / vgremove / pvremove", "Eliminar LV, VG y firma de PV"],
        ["dmsetup ls / dmsetup table", "Dispositivos de Device Mapper y su mapeo"]
    ],
    ficheros: [
        ["/proc/mdstat", "Estado en tiempo real de los arrays RAID software"],
        ["/etc/mdadm.conf, /etc/mdadm/mdadm.conf", "Configuración de mdadm: DEVICE, ARRAY, MAILADDR"],
        ["/dev/md0, /dev/md/nombre", "Dispositivo lógico del array RAID"],
        ["/proc/interrupts", "Interrupciones (IRQ) por dispositivo"],
        ["/proc/dma, /proc/ioports", "Canales DMA y puertos de E/S en uso"],
        ["/proc/sys/, /etc/sysctl.conf, /etc/sysctl.d/", "Parámetros del kernel y su configuración persistente"],
        ["/dev/hd*", "Discos IDE/PATA con drivers antiguos"],
        ["/dev/sd*", "Discos SCSI, SATA, SAS, USB e iSCSI"],
        ["/dev/nvme0, /dev/nvme0n1, /dev/nvme0n1p1", "Controladora NVMe, namespace y partición"],
        ["/dev/disk/by-id/, by-path/, by-uuid/", "Nombres persistentes (WWN/WWID, ruta física, UUID)"],
        ["/etc/iscsi/iscsid.conf", "Configuración del iniciador open-iscsi (arranque, CHAP)"],
        ["/etc/iscsi/initiatorname.iscsi", "IQN del iniciador"],
        ["/var/lib/iscsi/nodes/", "Targets descubiertos por iscsiadm"],
        ["/etc/target/saveconfig.json", "Configuración guardada del target LIO (targetcli)"],
        ["/lib/udev/scsi_id", "Utilidad para obtener el identificador único de un disco SCSI"],
        ["/etc/lvm/lvm.conf", "Configuración global de LVM (filtros, backups, activación)"],
        ["/etc/lvm/backup/, /etc/lvm/archive/", "Copias de metadatos de los VG (vgcfgbackup/vgcfgrestore)"],
        ["/dev/VG/LV", "Ruta del volumen lógico"],
        ["/dev/mapper/", "Dispositivos de Device Mapper (VG-LV, LUKS...)"],
        ["/sbin/pv*, /sbin/vg*, /sbin/lv*", "Utilidades de la suite LVM"],
        ["/etc/fstab", "Montaje de /dev/md0 o /dev/mapper/VG-LV (_netdev para iSCSI)"]
    ],
    trampas: [
        "RAID 0 no tiene redundancia: es solo rendimiento. Perder un disco = perder todo el array.",
        "RAID 5 necesita mínimo 3 discos y pierde la capacidad de uno; RAID 6 necesita 4 y pierde dos.",
        "El tipo de partición Linux RAID es 0xFD; el de LVM es 0x8E; Linux normal es 0x83.",
        "`mdadm --detail` va contra /dev/mdX; `mdadm --examine` contra un miembro /dev/sdXN.",
        "Para retirar un disco activo primero hay que marcarlo con --fail; --remove a secas no vale.",
        "`hdparm -T` mide la caché, no el disco; la velocidad real de lectura es `hdparm -t`.",
        "hdparm es para ATA/SATA; sdparm para SCSI/SAS. nvme para NVMe.",
        "AoE no usa IP (capa 2, no enrutable); iSCSI sí va sobre TCP/IP (puerto 3260); FCoE no es iSCSI.",
        "WWID y WWN son lo mismo; LUN identifica la unidad lógica dentro de un target.",
        "Orden LVM: pvcreate → vgcreate → lvcreate. vgextend añade PV al VG; lvextend amplía el LV.",
        "`lvextend -L 5G` fija el tamaño total; `-L +5G` suma. Sin -r el sistema de archivos no crece.",
        "Al reducir, primero el sistema de archivos y luego el LV. XFS no se puede reducir.",
        "pvmove mueve datos; pvremove borra la firma LVM. Para sacar un disco: pvmove → vgreduce → pvremove.",
        "Un snapshot LVM que se llena queda inválido; y no es backup porque vive en los mismos discos.",
        "`vgchange -ay` activa (a = activate, y = yes); no confundir con `lvchange` (un LV)."
    ],
    repaso: [
        ["Capacidad útil de RAID 5 con 5 discos de 2 TB", "8 TB ((5-1) × 2)"],
        ["Discos mínimos para RAID 6", "4"],
        ["Fichero que muestra el estado de los RAID software", "/proc/mdstat"],
        ["Tipo de partición MBR para RAID Linux", "0xFD"],
        ["Comando para generar líneas ARRAY de mdadm.conf", "mdadm --detail --scan"],
        ["Secuencia para sustituir un disco fallido", "mdadm --fail, --remove, --add"],
        ["Directiva de mdadm.conf para el correo de alertas", "MAILADDR"],
        ["Qué indica [UU_] en /proc/mdstat", "Un miembro del array está caído (degradado)"],
        ["Opción de hdparm para consultar/activar DMA", "-d (-d1 activa)"],
        ["Herramienta para páginas de modo SCSI", "sdparm"],
        ["Nombre del primer namespace de la primera controladora NVMe", "/dev/nvme0n1"],
        ["Comando que hace TRIM del espacio libre de un FS montado", "fstrim"],
        ["Puerto TCP por defecto de iSCSI", "3260"],
        ["Cliente y servidor en iSCSI", "Initiator (cliente) y target (servidor)"],
        ["Comando iscsiadm para descubrir targets", "iscsiadm -m discovery -t sendtargets -p IP"],
        ["Fichero con el IQN del iniciador", "/etc/iscsi/initiatorname.iscsi"],
        ["Protocolo SAN de capa 2 que lleva comandos ATA", "AoE (ATA over Ethernet)"],
        ["Tamaño por defecto de un PE", "4 MiB"],
        ["Comando para añadir un PV a un VG existente", "vgextend"],
        ["Opción de lvcreate para crear un snapshot", "-s"],
        ["Comando para ampliar un ext4 tras lvextend", "resize2fs"],
        ["Activar todos los VG tras arrancar un sistema de rescate", "vgchange -ay"],
        ["Fichero de configuración global de LVM", "/etc/lvm/lvm.conf"],
        ["Herramienta de bajo nivel de Device Mapper", "dmsetup"],
        ["Ruta en /dev/mapper del LV 'web' del VG 'datos'", "/dev/mapper/datos-web"]
    ]
});
