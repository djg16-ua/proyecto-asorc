/* Apuntes del Tema 3: El kernel Linux (objetivos 201.1, 201.2, 201.3) */
registrarResumen(3, {
    intro: "Este tema trata el núcleo Linux: qué componentes tiene, qué imágenes genera y cómo se documenta (201.1), cómo se configura, compila e instala junto con sus módulos e initramfs (201.2) y cómo se gestiona en ejecución con módulos, /proc, sysctl y udev (201.3). Pertenece al examen 201 y sus objetivos pesan 2 + 3 + 4 = 9 puntos, así que cuenta con unas 9 preguntas. El objetivo con más peso es 201.3: domina lsmod, modprobe, modinfo, depmod, dmesg, sysctl y udevadm.",
    secciones: [
        {
            titulo: "El kernel y sus subsistemas",
            objetivo: "201.1",
            bloques: [
                "El kernel es el núcleo del sistema: controla el hardware y ofrece servicios a los procesos mediante llamadas al sistema (system calls). Una distribución añade encima bibliotecas, herramientas y aplicaciones de espacio de usuario. El espacio de kernel ejecuta código privilegiado; el espacio de usuario no puede tocar el hardware directamente.",
                { tabla: { cabecera: ["Subsistema", "Qué hace", "Dónde observarlo"], filas: [
                    ["Gestión de procesos", "Planificador: reparte CPU entre procesos e hilos", "`ps`, `top`, `/proc/PID/`"],
                    ["Memoria", "RAM, memoria virtual, paginación, caché y swap", "`free -h`, `/proc/meminfo`"],
                    ["Dispositivos", "Controladores (drivers) y comunicación con el hardware", "`/dev`, `/sys`, `dmesg`"],
                    ["Sistemas de archivos", "VFS: interfaz común para ext4, XFS, Btrfs, NFS...", "`mount`, `/proc/filesystems`"],
                    ["Red", "Pila TCP/IP", "`ip`, `/proc/sys/net/`"],
                    ["Módulos", "Añaden drivers o funciones sin recompilar todo el kernel", "`lsmod`, `modprobe`"]
                ] } },
                "Cada funcionalidad del kernel puede estar integrada (compilada dentro de la imagen, siempre disponible), compilada como módulo (fichero `.ko` cargable bajo demanda) o desactivada.",
                { clave: "Un driver necesario para montar la raíz (controlador de disco, sistema de archivos, LVM, RAID, cifrado) debe estar integrado en el kernel o incluido en el initramfs. Si solo existe como módulo en /lib/modules, el sistema no arranca porque /lib/modules está en la raíz aún no montada." }
            ]
        },
        {
            titulo: "Versiones, ramas y documentación",
            objetivo: "201.1",
            bloques: [
                "La numeración actual es `mayor.menor.revisión` (por ejemplo 6.8.12). La antigua regla de que una versión menor impar era de desarrollo y una par estable (2.4 estable, 2.5 desarrollo) desapareció con la serie 2.6.",
                { tabla: { cabecera: ["Rama (kernel.org)", "Significado"], filas: [
                    ["mainline", "Desarrollo principal de Linus Torvalds; versiones -rc en preparación"],
                    ["stable", "Última versión publicada, recibe correcciones durante un tiempo corto"],
                    ["longterm (LTS)", "Versiones seleccionadas mantenidas varios años con correcciones de fallos y seguridad"]
                ] } },
                { codigo: "uname -r                  # versión del kernel en ejecución: 6.8.0-45-generic\nuname -a                  # kernel, hostname, arquitectura, fecha de compilación\ncat /proc/version         # versión, compilador gcc y fecha de compilación\nls /usr/src/linux/Documentation/   # documentación incluida en las fuentes" },
                "La documentación oficial viaja con el código fuente en `/usr/src/linux/Documentation/` (en kernels modernos en formato reStructuredText, publicada también en kernel.org/doc). Allí se describen parámetros de arranque, subsistemas y opciones de módulos.",
                { clave: "Ruta de las fuentes: `/usr/src/linux/` (a menudo un enlace simbólico a `/usr/src/linux-VERSIÓN`). Documentación: `/usr/src/linux/Documentation/`. Configuración de compilación: `/usr/src/linux/.config`." }
            ]
        },
        {
            titulo: "Imágenes del kernel: zImage, bzImage, vmlinuz y compresión",
            objetivo: "201.1",
            bloques: [
                { tabla: { cabecera: ["Nombre", "Qué es"], filas: [
                    ["vmlinux", "Kernel sin comprimir (ELF) que queda en la raíz del árbol tras compilar; no se arranca directamente"],
                    ["zImage", "Imagen comprimida clásica; limitada a unos 512 KB porque se cargaba en memoria baja"],
                    ["bzImage", "big zImage: se carga en memoria alta y admite kernels grandes. Es la habitual en x86"],
                    ["vmlinuz-VERSIÓN", "Nombre que recibe la imagen comprimida una vez instalada en /boot"]
                ] } },
                "Tras `make bzImage` (o `make`), la imagen queda en `arch/x86/boot/bzImage`. Al instalarla se copia como `/boot/vmlinuz-VERSIÓN` junto a `System.map-VERSIÓN` y `config-VERSIÓN`.",
                "El algoritmo de compresión se elige en la configuración (General setup > Kernel compression mode): gzip (tradicional y compatible), bzip2, LZMA, xz (alta compresión, imagen más pequeña), LZO, LZ4 o zstd (rápido al descomprimir).",
                { aviso: "La b de bzImage significa big, no bzip2. Una bzImage suele ir comprimida con gzip, xz, zstd u otro algoritmo." }
            ]
        },
        {
            titulo: "Parches del código fuente",
            objetivo: "201.1",
            bloques: [
                "Un parche (patch) es un fichero de diferencias generado con `diff -u` que modifica el código fuente. Se usan para aplicar correcciones o pasar de una versión a la siguiente sin descargar el árbol completo. Los parches incrementales de kernel.org se aplican sobre la versión base indicada.",
                { codigo: "cd /usr/src/linux\nxz -dc ../patch-6.8.1.xz | patch -p1 --dry-run   # probar sin modificar\nxz -dc ../patch-6.8.1.xz | patch -p1             # aplicar\npatch -R -p1 < ../cambio.patch                   # revertir (reverse)" },
                { lista: [
                    "`-p1` elimina el primer componente de las rutas del parche (el directorio raíz a/ o b/).",
                    "`-R` deshace un parche ya aplicado.",
                    "`--dry-run` comprueba si aplicaría limpiamente sin tocar nada.",
                    "El parche debe corresponder exactamente a la versión del árbol; si no, aparecen rechazos (ficheros `.rej`)."
                ] }
            ]
        },
        {
            titulo: "Configurar el kernel: .config y objetivos make",
            objetivo: "201.2",
            bloques: [
                "Las opciones elegidas se guardan en `/usr/src/linux/.config`. Lo recomendable es partir de la configuración del kernel que ya funciona: `/boot/config-$(uname -r)` o `/proc/config.gz` (si el kernel se compiló con esa opción) y adaptarla con `make oldconfig`.",
                { tabla: { cabecera: ["Línea en .config", "Significado"], filas: [
                    ["`CONFIG_EXT4_FS=y`", "Integrado en la imagen del kernel"],
                    ["`CONFIG_E1000E=m`", "Compilado como módulo cargable (.ko)"],
                    ["`# CONFIG_XYZ is not set`", "Desactivado"]
                ] } },
                { tabla: { cabecera: ["Objetivo make", "Qué hace"], filas: [
                    ["`make config`", "Preguntas secuenciales en texto, una por opción"],
                    ["`make menuconfig`", "Menú en terminal basado en ncurses"],
                    ["`make xconfig`", "Configurador gráfico Qt"],
                    ["`make gconfig`", "Configurador gráfico GTK"],
                    ["`make oldconfig`", "Reutiliza el .config existente y solo pregunta por las opciones nuevas"],
                    ["`make defconfig`", "Configuración por defecto para la arquitectura"],
                    ["`make clean`", "Borra ficheros compilados pero conserva .config"],
                    ["`make mrproper`", "Limpieza total: borra también .config y copias de seguridad"],
                    ["`make help`", "Lista todos los objetivos disponibles"]
                ] } },
                "El fichero `Makefile` de la raíz del árbol define los objetivos, las dependencias y la versión (variables VERSION, PATCHLEVEL, SUBLEVEL y EXTRAVERSION). EXTRAVERSION permite añadir un sufijo propio para distinguir tu kernel (por ejemplo -lab1); también existe la opción CONFIG_LOCALVERSION.",
                { clave: "y = integrado, m = módulo, is not set = excluido. `make mrproper` borra tu .config (haz copia antes); `make clean` no. `make oldconfig` es la forma de aprovechar una configuración previa con un árbol nuevo." }
            ]
        },
        {
            titulo: "Compilar e instalar un kernel nuevo",
            objetivo: "201.2",
            bloques: [
                "Secuencia lógica: fuentes, .config, compilación de imagen y módulos, instalación de módulos, instalación de la imagen, initramfs, actualización del gestor de arranque, reinicio y verificación.",
                { codigo: "cd /usr/src/linux\ncp /boot/config-$(uname -r) .config   # partir de la config actual\nmake oldconfig                         # preguntar solo lo nuevo\nmake menuconfig                        # ajustes a mano\nmake -j$(nproc)                        # 'all': bzImage + modules (en paralelo)\nsudo make modules_install              # copia a /lib/modules/VERSIÓN/ y ejecuta depmod\nsudo make install                      # copia vmlinuz, System.map y config a /boot\nsudo dracut -f --kver 6.8.1-lab1       # initramfs (o mkinitramfs/update-initramfs)\nsudo grub-mkconfig -o /boot/grub/grub.cfg   # o update-grub / grub2-mkconfig\nsudo reboot\nuname -r                               # verificar el kernel cargado" },
                { tabla: { cabecera: ["Objetivo", "Resultado"], filas: [
                    ["`make` o `make all`", "Compila la imagen y todos los módulos"],
                    ["`make zImage` / `make bzImage`", "Solo la imagen comprimida"],
                    ["`make modules`", "Solo los módulos marcados con m"],
                    ["`make modules_install`", "Instala módulos en /lib/modules/VERSIÓN/"],
                    ["`make install`", "Instala la imagen en /boot (suele invocar installkernel)"],
                    ["`make rpm-pkg`", "Paquetes RPM fuente y binario"],
                    ["`make binrpm-pkg`", "Solo paquete RPM binario"],
                    ["`make deb-pkg`", "Paquetes .deb (bindeb-pkg genera solo los binarios)"]
                ] } },
                { aviso: "Compilar no es instalar. Sin `modules_install`, initramfs y entrada en el gestor de arranque el kernel nuevo no arranca o arranca sin módulos. Conserva siempre el kernel anterior en GRUB hasta verificar el nuevo." },
                { clave: "Nombres de los paquetes: rpm-pkg, binrpm-pkg y deb-pkg. El examen puede preguntar cuál genera solo el RPM binario (binrpm-pkg)." }
            ]
        },
        {
            titulo: "initrd e initramfs: dracut, mkinitrd, mkinitramfs",
            objetivo: "201.2",
            bloques: [
                "Al arrancar, el kernel puede necesitar drivers de disco, RAID, LVM o descifrado antes de montar la raíz. La imagen inicial en RAM los proporciona: el gestor de arranque carga kernel e imagen, el kernel la descomprime, ejecuta su /init, carga los módulos, monta la raíz real y pasa el control a systemd o init.",
                { tabla: { cabecera: ["Concepto", "Detalle"], filas: [
                    ["initrd (clásico)", "Imagen de un sistema de archivos (disco RAM) que el kernel monta como dispositivo de bloque"],
                    ["initramfs (actual)", "Archivo cpio comprimido (gzip, xz, zstd...) que se extrae en un tmpfs; más simple y flexible"]
                ] } },
                { tabla: { cabecera: ["Herramienta", "Distribución"], filas: [
                    ["`dracut`", "Fedora, RHEL, SUSE y otras; genérica y modular"],
                    ["`mkinitrd`", "Clásica en Red Hat/SUSE (hoy suele ser un envoltorio de dracut)"],
                    ["`mkinitramfs`", "Debian/Ubuntu, de bajo nivel (paquete initramfs-tools)"],
                    ["`update-initramfs -u`", "Debian/Ubuntu: regenera la imagen del kernel indicado o actual"],
                    ["`mkinitcpio -P`", "Arch Linux"]
                ] } },
                { codigo: "sudo dracut -f                               # regenera initramfs del kernel actual\nsudo dracut -f /boot/initramfs-6.8.1.img 6.8.1   # para otra versión\nsudo mkinitramfs -o /boot/initrd.img-6.8.1 6.8.1\nsudo update-initramfs -u -k all\nlsinitrd /boot/initramfs-$(uname -r).img | less   # ver contenido (dracut)\nlsinitramfs /boot/initrd.img-$(uname -r)          # ver contenido (Debian)" },
                { clave: "El objetivo 201.2 pide expresamente conocer dracut. `dracut -f` fuerza sobrescribir una imagen existente." },
                { aviso: "Aunque el nombre del fichero siga siendo initrd.img en Debian, el contenido actual es un initramfs (cpio)." }
            ]
        },
        {
            titulo: "DKMS: módulos externos que sobreviven a las actualizaciones",
            objetivo: "201.2",
            bloques: [
                "DKMS (Dynamic Kernel Module Support) recompila automáticamente módulos que no forman parte del árbol oficial (drivers de NVIDIA, VirtualBox, ZFS, wifi...) cada vez que se instala un kernel nuevo. Las fuentes del módulo se guardan en `/usr/src/NOMBRE-VERSIÓN/` con un fichero `dkms.conf`; necesita las cabeceras del kernel (paquete kernel-headers o linux-headers).",
                { codigo: "sudo dkms add -m mimodulo -v 1.0       # registrar /usr/src/mimodulo-1.0\nsudo dkms build -m mimodulo -v 1.0     # compilar para el kernel actual\nsudo dkms install -m mimodulo -v 1.0   # instalar en /lib/modules/...\ndkms status                            # módulos gestionados y estado\nsudo dkms remove -m mimodulo -v 1.0 --all" },
                { clave: "Ciclo de DKMS: add, build, install. Para comprobar el estado: `dkms status`." }
            ]
        },
        {
            titulo: "Módulos: listar, informar, cargar y descargar",
            objetivo: "201.3",
            bloques: [
                "Los módulos son ficheros `.ko` (a veces comprimidos como `.ko.xz` o `.ko.zst`) bajo `/lib/modules/$(uname -r)/kernel/`. Cada versión de kernel tiene su propio directorio y solo puede cargar módulos compilados para ella.",
                { tabla: { cabecera: ["Comando", "Qué hace", "Matiz"], filas: [
                    ["`lsmod`", "Lista los módulos cargados", "Columnas Module, Size, Used by. Lee /proc/modules"],
                    ["`modinfo e1000e`", "Descripción, fichero, licencia, alias, dependencias y parámetros", "`-p` solo parámetros"],
                    ["`insmod /ruta/mod.ko`", "Inserta un fichero concreto", "Necesita ruta completa y NO resuelve dependencias"],
                    ["`modprobe mod`", "Carga por nombre con sus dependencias", "Usa modules.dep y /etc/modprobe.d/"],
                    ["`rmmod mod`", "Descarga un módulo", "Falla si está en uso; no quita dependencias"],
                    ["`modprobe -r mod`", "Descarga el módulo y las dependencias que queden sin usar", "Forma recomendada"],
                    ["`depmod -a`", "Regenera modules.dep y los índices", "Tras añadir módulos a mano"]
                ] } },
                { codigo: "lsmod | grep snd\nmodinfo -p e1000e                  # parámetros admitidos\nsudo modprobe e1000e InterruptThrottleRate=3000   # cargar con parámetro\ncat /sys/module/e1000e/parameters/*  # parámetros actuales\nsudo modprobe -r e1000e\nsudo modprobe -n -v bonding        # simula (dry-run) y muestra qué haría\nmodprobe -c | less                 # configuración efectiva de modprobe" },
                { clave: "Un módulo puede descargarse solo cuando su contador Used by de lsmod es 0 (ningún proceso ni otro módulo lo usa). modprobe trabaja con NOMBRES de módulo; insmod con RUTAS de fichero." },
                { aviso: "En sistemas modernos las utilidades proceden del paquete kmod y /sbin suele ser enlace a /usr/sbin. Las rutas del objetivo (/sbin/modprobe, /bin/dmesg...) siguen siendo válidas." }
            ]
        },
        {
            titulo: "Configuración de módulos: modprobe.d, alias y blacklist",
            objetivo: "201.3",
            bloques: [
                "La configuración de modprobe está en `/etc/modprobe.d/*.conf` (el antiguo `/etc/modprobe.conf` y el aún más antiguo `/etc/conf.modules` o `/etc/modules.conf` están obsoletos). Las dependencias generadas por depmod están en `/lib/modules/VERSIÓN/modules.dep`.",
                { codigo: "# /etc/modprobe.d/local.conf\noptions e1000e InterruptThrottleRate=3000   # parámetros por defecto\nalias red0 e1000e                         # 'modprobe red0' carga e1000e\nblacklist pcspkr                          # no cargarlo automáticamente\ninstall usb-storage /bin/true             # bloqueo real: sustituye la carga\nsoftdep nouveau pre: video               # dependencia blanda" },
                { lista: [
                    "`alias` permite cargar un módulo con un nombre distinto al de su fichero (área clave del objetivo).",
                    "`options` fija parámetros que se aplican cada vez que se carga.",
                    "`blacklist` evita la carga automática por alias de hardware, pero un `modprobe nombre` explícito o una dependencia aún pueden cargarlo; para bloquearlo del todo se usa `install nombre /bin/true` (o /bin/false).",
                    "Módulos a cargar al arranque: `/etc/modules-load.d/*.conf` con systemd (un nombre por línea); en Debian clásico `/etc/modules`."
                ] },
                { clave: "Para que el sistema use un módulo con otro nombre: línea `alias` en /etc/modprobe.d/. Para parámetros persistentes: línea `options`." }
            ]
        },
        {
            titulo: "/proc, /sys, /boot y /lib/modules",
            objetivo: "201.3",
            bloques: [
                "/proc y /sys son sistemas de archivos virtuales generados por el kernel en memoria: nada de lo que contienen está en disco.",
                { tabla: { cabecera: ["Ruta", "Contenido"], filas: [
                    ["`/proc/cpuinfo`, `/proc/meminfo`", "Procesadores y memoria"],
                    ["`/proc/interrupts`", "IRQ asignadas y contador por CPU"],
                    ["`/proc/ioports`", "Rangos de puertos de E/S reservados"],
                    ["`/proc/dma`", "Canales DMA en uso"],
                    ["`/proc/modules`", "Módulos cargados (lo que muestra lsmod)"],
                    ["`/proc/cmdline`", "Parámetros con los que arrancó el kernel"],
                    ["`/proc/sys/kernel/`", "Parámetros ajustables del kernel: hostname, osrelease, panic, sysrq..."],
                    ["`/sys/`", "sysfs: árbol de dispositivos, buses, drivers y módulos"],
                    ["`/boot/`", "vmlinuz-*, initramfs/initrd-*, System.map-*, config-*, grub/"],
                    ["`/lib/modules/VERSIÓN/`", "kernel/ (módulos .ko), modules.dep, modules.alias, build/ (enlace a cabeceras)"]
                ] } },
                { codigo: "cat /proc/sys/kernel/osrelease     # igual que uname -r\ncat /proc/cmdline\nls /lib/modules/$(uname -r)/\nls /boot" },
                "`System.map` contiene la tabla de símbolos del kernel (direcciones de funciones), útil para depurar un kernel oops o panic.",
                { aviso: "Los ficheros de /proc aparentan tener tamaño 0 pero muestran contenido al leerlos. Se leen con cat, no con editores." }
            ]
        },
        {
            titulo: "sysctl: parámetros del kernel en ejecución",
            objetivo: "201.3",
            bloques: [
                "Cada fichero bajo `/proc/sys/` es un parámetro. sysctl los nombra sustituyendo / por punto: `/proc/sys/net/ipv4/ip_forward` es `net.ipv4.ip_forward`.",
                { codigo: "sysctl -a | grep forward              # listar todos\nsysctl net.ipv4.ip_forward            # leer uno\nsudo sysctl -w net.ipv4.ip_forward=1  # cambiar (temporal, se pierde al reiniciar)\necho 1 | sudo tee /proc/sys/net/ipv4/ip_forward   # equivalente\n# persistente: /etc/sysctl.d/99-router.conf\nnet.ipv4.ip_forward = 1\nvm.swappiness = 10\nsudo sysctl -p /etc/sysctl.d/99-router.conf   # aplicar un fichero\nsudo sysctl --system                  # aplicar todos los ficheros de configuración" },
                { clave: "`sysctl -w` cambia en caliente (no persiste). Para persistir: `/etc/sysctl.conf` o un fichero en `/etc/sysctl.d/`. `sysctl -p` sin argumento recarga /etc/sysctl.conf." },
                { aviso: "Al reiniciar se pierden los cambios hechos con -w o echo en /proc/sys. Error típico de examen: creer que sysctl -w es permanente." }
            ]
        },
        {
            titulo: "Información de hardware y mensajes del kernel",
            objetivo: "201.3",
            bloques: [
                { tabla: { cabecera: ["Herramienta", "Uso"], filas: [
                    ["`lspci`", "Dispositivos PCI; `-v` detalle, `-k` driver en uso y módulos posibles, `-nn` IDs vendor:device"],
                    ["`lsusb`", "Dispositivos USB; `-v` detalle, `-t` árbol"],
                    ["`lsdev`", "Resumen de IRQ, DMA y puertos de E/S a partir de /proc (paquete procinfo, poco habitual hoy)"],
                    ["`dmesg`", "Buffer circular de mensajes del kernel; `-T` hora legible, `-w` seguir, `-l err` por nivel"],
                    ["`journalctl -k`", "Mensajes del kernel guardados por systemd-journald; `-b` arranque actual, `-b -1` anterior"],
                    ["`uname -r`", "Versión del kernel en ejecución"],
                    ["`lsblk`, `lscpu`, `lshw`", "Discos, CPU, inventario completo (lshw no siempre instalado)"]
                ] } },
                { codigo: "lspci -k | grep -A3 -i ethernet   # qué driver usa la tarjeta de red\nlsusb -t\ndmesg -T | tail -20               # últimos mensajes tras conectar algo\ndmesg | grep -i error\njournalctl -k -b -1               # kernel del arranque anterior" },
                { tabla: { cabecera: ["Síntoma", "Qué revisar primero"], filas: [
                    ["Dispositivo no funciona", "`lspci -k` / `lsusb`, después `dmesg`, `lsmod`, `modinfo`"],
                    ["Módulo no carga", "Versión de kernel, `depmod -a`, dependencias, blacklist, `dmesg`"],
                    ["Kernel nuevo no arranca", "Elegir el anterior en GRUB; revisar /boot, initramfs y módulos"],
                    ["Kernel panic: unable to mount root fs", "Falta driver de disco o FS en el kernel o en initramfs; parámetro root= incorrecto"],
                    ["Cambio de sysctl desaparece", "Hacerlo persistente en /etc/sysctl.d/"]
                ] } },
                { clave: "Separa capas: detección de hardware (lspci, lsusb), driver/módulo (lspci -k, lsmod, modinfo) y errores (dmesg, journalctl -k)." }
            ]
        },
        {
            titulo: "udev: gestión dinámica de dispositivos",
            objetivo: "201.3",
            bloques: [
                "Al detectar hardware, el kernel emite un evento (uevent). El demonio udev (systemd-udevd) lo recibe, consulta sysfs, aplica las reglas, carga el módulo adecuado si hace falta y crea el nodo en `/dev` con su nombre, permisos y enlaces simbólicos (por ejemplo /dev/disk/by-uuid/).",
                { tabla: { cabecera: ["Ruta", "Uso"], filas: [
                    ["`/usr/lib/udev/rules.d/` (o /lib/udev/rules.d/)", "Reglas del sistema y de los paquetes: no editar"],
                    ["`/etc/udev/rules.d/`", "Reglas del administrador; tienen prioridad sobre las de igual nombre"],
                    ["`/run/udev/rules.d/`", "Reglas temporales en tiempo de ejecución"],
                    ["`/etc/udev/udev.conf`", "Configuración del demonio (por ejemplo udev_log)"]
                ] } },
                "Las reglas se procesan por orden léxico de nombre (por eso empiezan con número: 70-..., 99-local.rules). Se usa `==` para comparar y `=`, `+=` para asignar.",
                { codigo: "# /etc/udev/rules.d/99-usbdisco.rules\nSUBSYSTEM==\"block\", ATTRS{idVendor}==\"0781\", ATTRS{serial}==\"4C53\", SYMLINK+=\"backupusb\", GROUP=\"disk\", MODE=\"0660\"" },
                { codigo: "udevadm info --query=all --name=/dev/sdb       # propiedades del dispositivo\nudevadm info --attribute-walk --name=/dev/sdb  # atributos para escribir reglas\nudevadm monitor                 # ver eventos del kernel y de udev en vivo\nsudo udevadm control --reload   # recargar reglas\nsudo udevadm trigger            # reprocesar dispositivos existentes\nudevadm test /sys/class/net/eth0   # simular reglas" },
                { aviso: "`udevmonitor` y `udevinfo` son las utilidades antiguas; hoy todo se hace con `udevadm` (udevadm monitor, udevadm info). El objetivo cita ambas." },
                { clave: "Reglas propias en `/etc/udev/rules.d/`. Para ver qué pasa al enchufar un dispositivo: `udevadm monitor`. Claves típicas: SUBSYSTEM, KERNEL, ATTRS{...}, NAME, SYMLINK+=, MODE, OWNER, GROUP, RUN+=." }
            ]
        }
    ],
    comandos: [
        ["uname -r", "Versión del kernel en ejecución"],
        ["uname -a", "Toda la información del kernel y la máquina"],
        ["cat /proc/version", "Versión, compilador y fecha de compilación del kernel"],
        ["patch -p1 < cambio.patch", "Aplica un parche desde la raíz del árbol (-R lo revierte)"],
        ["make menuconfig", "Configurador en terminal (ncurses)"],
        ["make xconfig / make gconfig", "Configuradores gráficos Qt / GTK"],
        ["make oldconfig", "Adapta un .config existente preguntando solo lo nuevo"],
        ["make defconfig", "Configuración por defecto de la arquitectura"],
        ["make mrproper", "Limpieza total, incluido .config"],
        ["make clean", "Borra compilados y conserva .config"],
        ["make -j$(nproc)", "Compila imagen y módulos en paralelo (objetivo all)"],
        ["make bzImage", "Compila solo la imagen comprimida x86"],
        ["make modules", "Compila los módulos"],
        ["make modules_install", "Instala módulos en /lib/modules/VERSIÓN/"],
        ["make install", "Instala la imagen y ficheros asociados en /boot"],
        ["make rpm-pkg / binrpm-pkg / deb-pkg", "Genera paquetes del kernel"],
        ["dracut -f", "Regenera el initramfs (Fedora/RHEL)"],
        ["mkinitramfs -o FICHERO VERSIÓN", "Crea un initramfs en Debian"],
        ["update-initramfs -u", "Actualiza el initramfs en Debian/Ubuntu"],
        ["mkinitrd", "Herramienta clásica para crear el initrd"],
        ["grub-mkconfig -o /boot/grub/grub.cfg", "Regenera el menú de GRUB 2 con el kernel nuevo"],
        ["dkms status", "Estado de los módulos gestionados por DKMS"],
        ["dkms add/build/install -m MOD -v VER", "Registra, compila e instala un módulo externo"],
        ["lsmod", "Módulos cargados y quién los usa"],
        ["modinfo -p MOD", "Parámetros que acepta un módulo"],
        ["insmod /ruta/mod.ko", "Carga un fichero de módulo sin dependencias"],
        ["modprobe MOD param=valor", "Carga un módulo con dependencias y parámetros"],
        ["modprobe -r MOD", "Descarga un módulo y sus dependencias no usadas"],
        ["rmmod MOD", "Descarga un módulo que no esté en uso"],
        ["depmod -a", "Regenera modules.dep"],
        ["modprobe -c", "Muestra la configuración efectiva de modprobe"],
        ["sysctl -a", "Lista todos los parámetros del kernel"],
        ["sysctl -w clave=valor", "Cambia un parámetro en caliente (no persistente)"],
        ["sysctl -p / sysctl --system", "Aplica /etc/sysctl.conf / todos los ficheros de configuración"],
        ["dmesg -T", "Mensajes del kernel con hora legible"],
        ["journalctl -k -b", "Mensajes del kernel del arranque actual"],
        ["lspci -k", "Dispositivos PCI con su driver"],
        ["lsusb -v", "Dispositivos USB en detalle"],
        ["lsdev", "IRQ, DMA y puertos de E/S (paquete procinfo)"],
        ["udevadm monitor", "Muestra eventos de dispositivos en vivo (antes udevmonitor)"],
        ["udevadm info -a -n /dev/sdb", "Atributos de un dispositivo para escribir reglas"],
        ["udevadm control --reload", "Recarga las reglas de udev"]
    ],
    ficheros: [
        ["/usr/src/linux/", "Árbol de código fuente del kernel (a menudo enlace simbólico)"],
        ["/usr/src/linux/Documentation/", "Documentación del kernel incluida en las fuentes"],
        ["/usr/src/linux/.config", "Opciones elegidas para compilar (y, m, is not set)"],
        ["/usr/src/linux/Makefile", "Reglas de compilación, objetivos y versión (EXTRAVERSION)"],
        ["arch/x86/boot/bzImage", "Imagen compilada antes de instalarla"],
        ["/boot/vmlinuz-VERSIÓN", "Imagen del kernel instalada"],
        ["/boot/initramfs-VERSIÓN.img o /boot/initrd.img-VERSIÓN", "Imagen inicial en RAM"],
        ["/boot/System.map-VERSIÓN", "Tabla de símbolos del kernel"],
        ["/boot/config-VERSIÓN", "Configuración con la que se compiló ese kernel"],
        ["/proc/config.gz", "Configuración del kernel en ejecución (si está habilitada)"],
        ["/lib/modules/VERSIÓN/", "Módulos de cada versión de kernel"],
        ["/lib/modules/VERSIÓN/modules.dep", "Dependencias entre módulos generadas por depmod"],
        ["/etc/modprobe.d/*.conf", "alias, options, blacklist e install para modprobe"],
        ["/etc/modules-load.d/*.conf", "Módulos a cargar al arranque (systemd)"],
        ["/etc/modules", "Módulos a cargar al arranque (Debian clásico)"],
        ["/etc/modprobe.conf, /etc/conf.modules", "Configuración antigua de módulos (obsoleta)"],
        ["/usr/src/MÓDULO-VERSIÓN/dkms.conf", "Definición de un módulo gestionado por DKMS"],
        ["/proc/sys/kernel/", "Parámetros del kernel ajustables en ejecución"],
        ["/proc/modules", "Módulos cargados"],
        ["/proc/interrupts, /proc/ioports, /proc/dma", "IRQ, puertos de E/S y canales DMA"],
        ["/proc/cmdline", "Parámetros de arranque del kernel actual"],
        ["/etc/sysctl.conf, /etc/sysctl.d/", "Parámetros sysctl persistentes"],
        ["/etc/udev/rules.d/", "Reglas udev del administrador"],
        ["/usr/lib/udev/rules.d/", "Reglas udev del sistema y paquetes"],
        ["/etc/udev/udev.conf", "Configuración del demonio udev"]
    ],
    trampas: [
        "insmod necesita la ruta del fichero .ko y no resuelve dependencias; modprobe usa el nombre del módulo y sí las resuelve.",
        "rmmod no descarga dependencias y falla si el módulo está en uso; modprobe -r descarga también las dependencias que quedan libres.",
        "La b de bzImage es big, no bzip2.",
        "make mrproper borra el .config; make clean lo conserva.",
        "make oldconfig reutiliza la configuración; make defconfig la sustituye por la de por defecto.",
        "sysctl -w no es persistente: para que sobreviva al reinicio hay que escribirlo en /etc/sysctl.conf o /etc/sysctl.d/.",
        "Un driver de la raíz compilado como módulo exige que esté en el initramfs; si no, kernel panic al montar root.",
        "blacklist no impide la carga explícita con modprobe ni como dependencia; para bloquear del todo se usa install MOD /bin/true.",
        "Tras copiar un .ko a mano en /lib/modules hay que ejecutar depmod para que modprobe lo encuentre.",
        "Las reglas udev del administrador van en /etc/udev/rules.d/, no en /usr/lib/udev/rules.d/ (se sobrescribe al actualizar paquetes).",
        "udevmonitor es el nombre antiguo; el comando actual es udevadm monitor.",
        "/proc y /sys no ocupan disco: son virtuales y se regeneran en cada arranque.",
        "La regla de versiones pares estables e impares de desarrollo ya no se aplica desde la serie 2.6.",
        "binrpm-pkg genera solo el paquete RPM binario; rpm-pkg genera también el fuente.",
        "En una regla udev, == compara y = asigna; confundirlos hace que la regla no funcione."
    ],
    repaso: [
        ["¿Dónde está la documentación del kernel en las fuentes?", "/usr/src/linux/Documentation/"],
        ["¿Qué significa CONFIG_X=m?", "Que X se compila como módulo cargable"],
        ["¿Diferencia entre zImage y bzImage?", "bzImage (big) se carga en memoria alta y admite kernels grandes; zImage está limitada en tamaño"],
        ["¿Qué compresión produce imágenes pequeñas citada en el objetivo?", "xz"],
        ["¿Qué rama de kernel.org se mantiene varios años?", "longterm (LTS)"],
        ["¿Qué objetivo make reutiliza un .config antiguo?", "make oldconfig"],
        ["¿Qué hace make modules_install?", "Copia los módulos a /lib/modules/VERSIÓN/ y ejecuta depmod"],
        ["¿Qué objetivo crea paquetes .deb del kernel?", "make deb-pkg"],
        ["¿Herramienta de initramfs que el objetivo pide conocer?", "dracut"],
        ["¿Comando Debian para regenerar el initramfs?", "update-initramfs -u (o mkinitramfs)"],
        ["¿Para qué sirve DKMS?", "Recompilar módulos externos automáticamente al instalar un kernel nuevo"],
        ["¿Qué fichero lee modprobe para las dependencias?", "/lib/modules/VERSIÓN/modules.dep"],
        ["¿Cómo ver los parámetros que acepta un módulo?", "modinfo -p módulo"],
        ["¿Cuándo puede descargarse un módulo?", "Cuando su contador Used by en lsmod es 0"],
        ["¿Cómo cargar un módulo con otro nombre?", "Línea alias NOMBRE módulo en /etc/modprobe.d/*.conf"],
        ["¿Cómo fijar parámetros de un módulo de forma permanente?", "Línea options módulo param=valor en /etc/modprobe.d/"],
        ["¿Equivalente sysctl de /proc/sys/net/ipv4/ip_forward?", "net.ipv4.ip_forward"],
        ["¿Cómo hacer persistente un parámetro sysctl?", "Escribirlo en /etc/sysctl.conf o /etc/sysctl.d/*.conf y aplicar con sysctl -p"],
        ["¿Qué comando muestra el driver de cada dispositivo PCI?", "lspci -k"],
        ["¿Qué muestra /proc/interrupts?", "Las IRQ asignadas y cuántas ha atendido cada CPU"],
        ["¿Comando para ver eventos udev en vivo?", "udevadm monitor"],
        ["¿Dónde van las reglas udev propias?", "/etc/udev/rules.d/"],
        ["¿Cómo recargar reglas udev?", "udevadm control --reload (y udevadm trigger)"],
        ["¿Qué contiene System.map?", "La tabla de símbolos del kernel"]
    ]
});
