registrarPreguntas("extendido", 3, [
    // ===== 201.1 Componentes del kernel =====
    {
        objetivo: "201.1",
        text: "¿Por qué el formato `zImage` dejó de usarse para kernels modernos en x86?",
        options: [
            "Porque se carga en la memoria baja (por debajo de 640 KB) y su tamaño comprimido está limitado a unos 512 KB",
            "Porque no admite compresión y ocupa demasiado en /boot",
            "Porque solo puede arrancar desde disquete con LILO",
            "Porque no puede contener controladores compilados de forma estática"
        ],
        correct: 0,
        justification: "zImage debe caber en la memoria convencional baja, lo que limita mucho su tamaño. bzImage se carga por encima de 1 MB, por eso es la imagen habitual."
    },
    {
        objetivo: "201.1",
        text: "¿Qué diferencia hay entre los archivos `vmlinux` y `vmlinuz`?",
        options: [
            "vmlinux es la imagen ELF sin comprimir que se genera en la raíz del árbol de fuentes; vmlinuz es la imagen comprimida y arrancable que se instala en /boot",
            "vmlinux es el kernel de 32 bits y vmlinuz el de 64 bits",
            "vmlinux contiene solo los módulos y vmlinuz solo el núcleo",
            "vmlinuz es la imagen initramfs y vmlinux el kernel"
        ],
        correct: 0,
        justification: "vmlinux es el kernel enlazado sin comprimir, útil para depuración. La «z» de vmlinuz indica que está comprimido; normalmente es una copia de bzImage."
    },
    {
        objetivo: "201.1",
        text: "Al configurar el kernel eliges `CONFIG_KERNEL_XZ` en lugar de `CONFIG_KERNEL_GZIP`. ¿Qué efecto tiene?",
        options: [
            "La imagen del kernel será más pequeña, a cambio de una descompresión algo más lenta en el arranque",
            "Los módulos dejarán de comprimirse",
            "El kernel no podrá arrancar con GRUB 2",
            "La imagen ocupará más, pero se descomprimirá más rápido"
        ],
        correct: 0,
        justification: "La opción elige el compresor de la imagen arrancable. xz (LZMA2) comprime más que gzip, pero descomprime más despacio. La compresión de módulos se configura con otras opciones (CONFIG_MODULE_COMPRESS_*)."
    },
    {
        objetivo: "201.1",
        text: "En la versión de kernel `4.19.85`, ¿qué indica el número `85`?",
        options: [
            "El número de la versión estable de mantenimiento (correcciones) de la serie 4.19",
            "El número de la versión candidata (release candidate)",
            "El número de compilación local del administrador",
            "El nivel de parche de la distribución"
        ],
        correct: 0,
        justification: "Desde 3.x el esquema es mayor.menor.revisión: 4.19 es la versión principal publicada por mainline y .85 la 85.ª actualización estable de esa serie. Las candidatas se marcan como -rcN."
    },
    {
        objetivo: "201.1",
        text: "Antes de la serie 2.6, ¿qué indicaba que el número menor de versión del kernel fuera impar (por ejemplo, 2.5)?",
        options: [
            "Que era una rama de desarrollo",
            "Que era una rama estable de producción",
            "Que era una versión de soporte extendido",
            "Que era una versión solo para servidores"
        ],
        correct: 0,
        justification: "En las series 2.0 a 2.5, un número menor par (2.2, 2.4) indicaba versión estable y uno impar (2.3, 2.5) desarrollo. Desde 2.6 ya no se sigue ese criterio."
    },
    {
        objetivo: "201.1",
        text: "Tienes las fuentes de la versión `4.19.5` y quieres pasar a la `4.19.6` usando el parche `patch-4.19.6.xz` de kernel.org, que se aplica sobre la versión base 4.19. ¿Qué debes hacer?",
        options: [
            "Revertir primero patch-4.19.5 con patch -R -p1 y después aplicar patch-4.19.6",
            "Aplicar directamente patch-4.19.6 sobre 4.19.5",
            "Aplicar todos los parches desde patch-4.19.1 hasta patch-4.19.6 en orden",
            "Ejecutar make oldconfig, que descarga y aplica el parche"
        ],
        correct: 0,
        justification: "Los parches estables de kernel.org se aplican a la versión base x.y, no a la estable anterior. Hay que volver a 4.19 con -R o usar un parche incremental (patch-4.19.5-6)."
    },
    {
        objetivo: "201.1",
        text: "¿Dónde puedes consultar la lista completa y documentada de los parámetros de arranque que acepta el kernel?",
        options: [
            "En Documentation/admin-guide/kernel-parameters.txt del árbol de fuentes",
            "En /proc/cmdline",
            "En /etc/default/grub",
            "En /usr/src/linux/.config"
        ],
        correct: 0,
        justification: "kernel-parameters.txt (en Documentation/ en kernels antiguos, en admin-guide/ en los modernos) documenta cada parámetro. /proc/cmdline solo muestra los parámetros usados en el arranque actual."
    },
    {
        objetivo: "201.1",
        text: "Habitualmente, ¿qué es `/usr/src/linux`?",
        options: [
            "Un enlace simbólico al directorio de fuentes de la versión en uso, por ejemplo /usr/src/linux-4.19.5",
            "El directorio donde se instalan los módulos compilados",
            "Un dispositivo especial que da acceso a la memoria del kernel",
            "El archivo binario del kernel en ejecución"
        ],
        correct: 0,
        justification: "Por convención, cada versión de las fuentes se descomprime en /usr/src/linux-<versión> y /usr/src/linux apunta a la que se va a compilar. Los módulos se instalan en /lib/modules/<versión>/."
    },
    {
        objetivo: "201.1",
        tipo: "texto",
        text: "Escribe el nombre del archivo con la imagen ELF del kernel sin comprimir que deja la compilación en la raíz del árbol de fuentes.",
        answers: ["vmlinux"],
        justification: "vmlinux es la imagen enlazada sin comprimir. A partir de ella se genera la imagen comprimida arch/x86/boot/bzImage."
    },
    {
        objetivo: "201.1",
        text: "¿Qué extensiones de archivo corresponden a módulos cargables de un kernel 2.6 o posterior? (Elige DOS)",
        options: [
            ".ko",
            ".ko.xz",
            ".so",
            ".rpm",
            ".a"
        ],
        correct: [0, 1],
        justification: "Desde 2.6 los módulos son objetos .ko (kernel object). Pueden estar comprimidos (.ko.xz, .ko.gz, .ko.zst) y kmod los descomprime al cargarlos. .so son bibliotecas de espacio de usuario y .a bibliotecas estáticas."
    },
    {
        objetivo: "201.1",
        text: "¿Qué ventaja principal tiene compilar un controlador como módulo (`=m`) frente a incluirlo en la imagen (`=y`)?",
        options: [
            "Se carga solo cuando hace falta y puede descargarse o actualizarse sin reiniciar",
            "Se ejecuta en espacio de usuario y no puede bloquear el kernel",
            "Está disponible antes de montar la raíz sin necesidad de initramfs",
            "No necesita coincidir con la versión del kernel en ejecución"
        ],
        correct: 0,
        justification: "Los módulos se cargan y descargan en tiempo de ejecución y reducen el tamaño de la imagen. Se ejecutan en espacio del kernel, deben corresponder a la versión del kernel y, si hacen falta para montar la raíz, deben estar en el initramfs."
    },

    // ===== 201.2 Compilación de un kernel =====
    {
        objetivo: "201.2",
        text: "¿Qué objetivo de make abre una herramienta gráfica de configuración del kernel basada en Qt?",
        options: [
            "make xconfig",
            "make gconfig",
            "make menuconfig",
            "make config"
        ],
        correct: 0,
        justification: "xconfig usa Qt y gconfig usa GTK; ambas necesitan X. menuconfig usa ncurses en terminal y config hace preguntas una a una en texto plano."
    },
    {
        objetivo: "201.2",
        text: "Observa este fragmento del archivo `.config`:\n```bash\nCONFIG_EXT4_FS=y\nCONFIG_XFS_FS=m\n# CONFIG_BTRFS_FS is not set\n```\n¿Qué afirmación es correcta?",
        options: [
            "ext4 se compila dentro de la imagen, XFS como módulo cargable y Btrfs no se compila",
            "ext4 y XFS se compilan como módulos y Btrfs dentro de la imagen",
            "Las tres opciones se compilan como módulos porque la línea comentada se ignora",
            "XFS se compila dentro de la imagen y ext4 como módulo"
        ],
        correct: 0,
        justification: "En .config, =y integra la función en la imagen, =m la compila como módulo y la línea «is not set» indica que está desactivada (equivale a n)."
    },
    {
        objetivo: "201.2",
        text: "Para distinguir tu kernel personalizado del de la distribución, cambias `EXTRAVERSION = -custom` en el `Makefile` de las fuentes 4.19.5. ¿Dónde se instalarán los módulos con `make modules_install`?",
        options: [
            "/lib/modules/4.19.5-custom/",
            "/lib/modules/4.19.5/custom/",
            "/usr/src/linux/modules/-custom/",
            "/boot/modules-4.19.5-custom/"
        ],
        correct: 0,
        justification: "La versión del kernel se forma con VERSION.PATCHLEVEL.SUBLEVEL más EXTRAVERSION (y CONFIG_LOCALVERSION). Esa cadena aparece en `uname -r` y da nombre al directorio de /lib/modules."
    },
    {
        objetivo: "201.2",
        text: "Dentro de `/lib/modules/<versión>/`, ¿en qué subdirectorio instala `make modules_install` los módulos del árbol oficial?",
        options: [
            "kernel/",
            "extra/",
            "updates/",
            "build/"
        ],
        correct: 0,
        justification: "Los módulos del árbol oficial van a kernel/ (kernel/drivers, kernel/fs...). extra/ y updates/ se usan para módulos externos (DKMS los suele poner en updates/dkms) y build es un enlace a las fuentes o cabeceras."
    },
    {
        objetivo: "201.2",
        text: "Tras `make install` en un sistema x86, ¿qué archivos aparecen en `/boot`? (Elige DOS)",
        options: [
            "vmlinuz-<versión>",
            "System.map-<versión>",
            "modules.dep",
            "Kconfig",
            "Makefile"
        ],
        correct: [0, 1],
        justification: "make install (mediante installkernel) copia la imagen como vmlinuz-<versión> y la tabla de símbolos System.map-<versión>; según la distribución también config-<versión> y la initramfs. modules.dep está en /lib/modules y Kconfig y Makefile son archivos de las fuentes."
    },
    {
        objetivo: "201.2",
        text: "¿Para qué sirve el archivo `System.map`?",
        options: [
            "Relaciona los nombres de los símbolos del kernel con sus direcciones de memoria, lo que ayuda a depurar un oops",
            "Lista los dispositivos de hardware detectados en el arranque",
            "Indica a GRUB qué particiones contienen kernels",
            "Define qué módulos se cargan al arrancar"
        ],
        correct: 0,
        justification: "System.map es la tabla de símbolos del kernel compilado. Herramientas como klogd o ksymoops la usaban para traducir direcciones a nombres de funciones; hoy también existe /proc/kallsyms."
    },
    {
        objetivo: "201.2",
        text: "¿En qué se diferencia `make olddefconfig` de `make oldconfig`?",
        options: [
            "olddefconfig aplica el valor por defecto a las opciones nuevas sin preguntar; oldconfig pregunta por cada una",
            "olddefconfig borra el .config y crea uno por defecto",
            "olddefconfig solo funciona con kernels 2.4",
            "olddefconfig compila el kernel después de configurarlo"
        ],
        correct: 0,
        justification: "Ambos parten del .config existente. oldconfig pregunta de forma interactiva por los símbolos nuevos y olddefconfig (desde el kernel 3.7) les asigna el valor por defecto sin preguntar."
    },
    {
        objetivo: "201.2",
        text: "Quieres partir de la configuración del kernel en ejecución para compilar uno nuevo. ¿Qué comandos te dan un `.config` válido en el árbol de fuentes? (Elige DOS)",
        options: [
            "zcat /proc/config.gz > .config",
            "cp /boot/config-$(uname -r) .config",
            "cp /proc/cmdline .config",
            "cp /lib/modules/$(uname -r)/modules.dep .config",
            "make mrproper > .config"
        ],
        correct: [0, 1],
        justification: "/proc/config.gz existe si el kernel se compiló con CONFIG_IKCONFIG_PROC, y la mayoría de distribuciones instalan /boot/config-<versión>. Después conviene ejecutar `make oldconfig`."
    },
    {
        objetivo: "201.2",
        text: "En Debian/Ubuntu, ¿qué comando crea con `mkinitramfs` la imagen initramfs del kernel 4.19.5?",
        options: [
            "mkinitramfs -o /boot/initrd.img-4.19.5 4.19.5",
            "mkinitramfs /boot/initrd.img-4.19.5 4.19.5",
            "mkinitramfs -k 4.19.5 -u",
            "mkinitramfs --force 4.19.5"
        ],
        correct: 0,
        justification: "mkinitramfs necesita -o para el archivo de salida y la versión como argumento. En el uso diario se prefiere `update-initramfs -c -k 4.19.5` o `-u`, que llaman a mkinitramfs."
    },
    {
        objetivo: "201.2",
        text: "En distribuciones Red Hat antiguas (por ejemplo, RHEL 5), ¿cuál era la sintaxis de `mkinitrd` para crear el initrd del kernel 2.6.18?",
        options: [
            "mkinitrd /boot/initrd-2.6.18.img 2.6.18",
            "mkinitrd -o /boot/initrd-2.6.18.img",
            "mkinitrd 2.6.18 > /boot/initrd-2.6.18.img",
            "mkinitrd --kernel /boot/vmlinuz-2.6.18"
        ],
        correct: 0,
        justification: "mkinitrd recibe primero la imagen que se va a crear y después la versión del kernel. En RHEL 6 y posteriores, mkinitrd es un envoltorio de dracut."
    },
    {
        objetivo: "201.2",
        text: "¿Qué comando, incluido con dracut, lista el contenido de una imagen initramfs (módulos, scripts y archivos incluidos)?",
        options: [
            "lsinitrd",
            "dracut --list-modules",
            "depmod -n",
            "lsmod -i"
        ],
        correct: 0,
        justification: "`lsinitrd [imagen]` muestra el contenido del initramfs (por defecto el del kernel en ejecución). `dracut --list-modules` lista los módulos de dracut disponibles, no el contenido de una imagen."
    },
    {
        objetivo: "201.2",
        text: "Observa esta salida:\n```bash\n$ dkms status\nvirtualbox/6.1.38, 5.15.0-91-generic, x86_64: installed\nvirtualbox/6.1.38, 5.15.0-92-generic, x86_64: built\n```\n¿Qué significa?",
        options: [
            "El módulo está compilado e instalado para 5.15.0-91, y para 5.15.0-92 está compilado pero aún no instalado en /lib/modules",
            "El módulo está cargado en memoria en ambos kernels",
            "Hay dos versiones distintas de VirtualBox instaladas",
            "El módulo falló al compilarse para 5.15.0-92"
        ],
        correct: 0,
        justification: "dkms status muestra el estado por módulo, versión y kernel: added (registrado), built (compilado) e installed (copiado a /lib/modules). No indica si el módulo está cargado; eso se comprueba con lsmod."
    },
    {
        objetivo: "201.2",
        text: "¿Cuál es el orden correcto para registrar, compilar e instalar a mano un módulo con DKMS?",
        options: [
            "dkms add → dkms build → dkms install",
            "dkms build → dkms add → dkms install",
            "dkms install → dkms build → dkms add",
            "dkms add → dkms install → dkms build"
        ],
        correct: 0,
        justification: "add registra las fuentes de /usr/src/<módulo>-<versión>, build las compila para el kernel indicado e install copia el .ko al árbol de módulos y ejecuta depmod."
    },
    {
        objetivo: "201.2",
        tipo: "texto",
        text: "Escribe el nombre del archivo que DKMS espera encontrar en `/usr/src/<módulo>-<versión>/` con el nombre del paquete, su versión y cómo compilar e instalar el módulo.",
        answers: ["dkms.conf"],
        justification: "dkms.conf define variables como PACKAGE_NAME, PACKAGE_VERSION, BUILT_MODULE_NAME, DEST_MODULE_LOCATION y AUTOINSTALL."
    },
    {
        objetivo: "201.2",
        text: "Quieres borrar los archivos objeto de una compilación anterior pero conservar tu archivo `.config`. ¿Qué objetivo de make usas?",
        options: [
            "make clean",
            "make mrproper",
            "make distclean",
            "make oldconfig"
        ],
        correct: 0,
        justification: "make clean borra la mayoría de archivos generados pero mantiene .config y lo necesario para compilar módulos externos. mrproper y distclean también eliminan la configuración."
    },
    {
        objetivo: "201.2",
        text: "Has instalado un kernel compilado a mano con `make install`, pero no aparece en el menú de GRUB 2. ¿Qué debes hacer?",
        options: [
            "Regenerar la configuración con grub-mkconfig -o /boot/grub/grub.cfg (o update-grub)",
            "Editar /boot/grub/menu.lst y añadir una entrada kernel",
            "Ejecutar depmod -a para registrar el kernel",
            "Ejecutar make modules_install otra vez"
        ],
        correct: 0,
        justification: "El script /etc/grub.d/10_linux detecta los vmlinuz-* de /boot al regenerar grub.cfg. menu.lst es de GRUB Legacy y depmod solo actualiza las dependencias de módulos."
    },

    // ===== 201.3 Gestión del kernel en ejecución y resolución de problemas =====
    {
        objetivo: "201.3",
        text: "¿De qué archivo obtiene `lsmod` la información que muestra?",
        options: [
            "/proc/modules",
            "/lib/modules/$(uname -r)/modules.dep",
            "/etc/modules",
            "/proc/sys/kernel/modprobe"
        ],
        correct: 0,
        justification: "lsmod solo presenta de forma legible /proc/modules, que lista los módulos cargados, su tamaño, el contador de uso y los módulos que dependen de cada uno. /proc/sys/kernel/modprobe contiene la ruta del binario modprobe."
    },
    {
        objetivo: "201.3",
        text: "¿Qué hace `modprobe -r snd_hda_intel` que no haría `rmmod snd_hda_intel`?",
        options: [
            "Además del módulo, descarga las dependencias que hayan quedado sin usar",
            "Fuerza la descarga aunque el módulo esté en uso",
            "Borra el archivo .ko del disco",
            "Añade el módulo a la lista negra"
        ],
        correct: 0,
        justification: "modprobe -r usa modules.dep para quitar también los módulos de los que dependía, si ya nadie los usa. rmmod solo descarga el módulo indicado; para forzar existe `rmmod -f`, que es peligroso."
    },
    {
        objetivo: "201.3",
        text: "Observa esta salida:\n```bash\n$ modinfo e1000e\nfilename:  /lib/modules/5.15.0/kernel/drivers/net/ethernet/intel/e1000e/e1000e.ko\nlicense:   GPL v2\ndepends:   ptp\nparm:      IntMode:Interrupt Mode (array of int)\nparm:      SmartPowerDownEnable:Enable PHY smart power down (array of int)\n```\n¿Qué módulo cargará `modprobe` antes que e1000e?",
        options: [
            "ptp",
            "IntMode",
            "SmartPowerDownEnable",
            "GPL"
        ],
        correct: 0,
        justification: "El campo depends indica los módulos necesarios (ptp, que a su vez puede depender de otros). Las líneas parm son parámetros y license es la licencia."
    },
    {
        objetivo: "201.3",
        text: "Quieres que el módulo `e1000e` se cargue siempre con el parámetro `IntMode=1`. ¿Qué línea añades a un archivo de `/etc/modprobe.d/`?",
        options: [
            "options e1000e IntMode=1",
            "alias e1000e IntMode=1",
            "e1000e: IntMode=1",
            "parm e1000e IntMode=1"
        ],
        correct: 0,
        justification: "La directiva `options <módulo> <parámetro>=<valor>` se aplica cada vez que modprobe carga el módulo. En un uso puntual también se puede escribir `modprobe e1000e IntMode=1`."
    },
    {
        objetivo: "201.3",
        text: "¿Qué diferencia hay entre estas dos líneas de `/etc/modprobe.d/`?\n```bash\nblacklist usb_storage\ninstall usb_storage /bin/false\n```",
        options: [
            "blacklist solo evita la carga automática por alias; install con /bin/false impide también la carga con modprobe usb_storage",
            "Son equivalentes",
            "install borra el módulo del disco y blacklist lo desactiva temporalmente",
            "blacklist impide cualquier carga e install solo afecta al arranque"
        ],
        correct: 0,
        justification: "Con blacklist, `modprobe usb_storage` o una dependencia aún pueden cargar el módulo. La directiva install sustituye la carga por el comando indicado, así que modprobe ejecuta /bin/false y no carga nada."
    },
    {
        objetivo: "201.3",
        text: "¿Qué comando muestra qué haría `modprobe` para cargar un módulo (incluidas sus dependencias) sin cargar nada?",
        options: [
            "modprobe -n -v nfs",
            "modprobe -c nfs",
            "modprobe -a nfs",
            "modprobe -r nfs"
        ],
        correct: 0,
        justification: "-n (--dry-run) simula la operación y -v muestra los insmod que se ejecutarían. También existe --show-depends. -c vuelca la configuración, -a carga varios módulos y -r descarga."
    },
    {
        objetivo: "201.3",
        tipo: "texto",
        text: "Escribe el nombre del archivo de `/lib/modules/<versión>/`, generado por depmod, que modprobe consulta para conocer las dependencias de cada módulo.",
        answers: ["modules.dep", "/lib/modules/kernel-version/modules.dep"],
        justification: "modules.dep lista cada módulo con los módulos que necesita. depmod también genera modules.dep.bin, modules.alias, modules.symbols y otros archivos."
    },
    {
        objetivo: "201.3",
        text: "¿Dónde puedes indicar módulos que deben cargarse siempre al arrancar? (Elige DOS)",
        options: [
            "En un archivo /etc/modules-load.d/*.conf (systemd)",
            "En /etc/modules (Debian/Ubuntu)",
            "En un archivo /etc/modprobe.d/*.conf",
            "En /proc/modules",
            "En /etc/sysctl.d/*.conf"
        ],
        correct: [0, 1],
        justification: "systemd-modules-load lee /etc/modules-load.d/*.conf (un módulo por línea) y Debian sigue admitiendo /etc/modules. /etc/modprobe.d/ solo configura cómo se cargan (options, alias, blacklist), no fuerza la carga."
    },
    {
        objetivo: "201.3",
        text: "¿Qué opción de `dmesg` muestra las marcas de tiempo en formato de fecha y hora legible, en lugar de segundos desde el arranque?",
        options: [
            "dmesg -T",
            "dmesg -c",
            "dmesg -n 1",
            "dmesg -C"
        ],
        correct: 0,
        justification: "-T (--ctime) convierte las marcas en fechas legibles, aunque pueden ser inexactas tras suspender el equipo. -c muestra y vacía el búfer, -C solo lo vacía y -n fija el nivel de mensajes que llegan a la consola."
    },
    {
        objetivo: "201.3",
        text: "Observa esta salida:\n```bash\n$ uname -a\nLinux srv01 5.15.0-91-generic #101-Ubuntu SMP Tue Nov 14 13:30:08 UTC 2023 x86_64 x86_64 x86_64 GNU/Linux\n```\n¿Qué opción de uname muestra únicamente `5.15.0-91-generic`?",
        options: [
            "uname -r",
            "uname -v",
            "uname -m",
            "uname -n"
        ],
        correct: 0,
        justification: "-r (release) muestra la versión del kernel, la misma que da nombre a /lib/modules. -v muestra la cadena de compilación (#101-Ubuntu SMP...), -m la arquitectura (x86_64) y -n el nombre del host."
    },
    {
        objetivo: "201.3",
        text: "Observa esta salida:\n```bash\n02:00.0 Ethernet controller: Intel Corporation 82574L Gigabit Network Connection\n        Subsystem: Intel Corporation Gigabit CT Desktop Adapter\n        Kernel driver in use: e1000e\n        Kernel modules: e1000e\n```\n¿Qué comando la ha generado?",
        options: [
            "lspci -k",
            "lsusb -v",
            "lsmod",
            "lsdev"
        ],
        correct: 0,
        justification: "lspci -k añade a cada dispositivo PCI el controlador en uso y los módulos candidatos. lsmod no muestra dispositivos y lsdev muestra IRQ, DMA y puertos de E/S."
    },
    {
        objetivo: "201.3",
        text: "¿Qué información muestra el comando `lsdev`?",
        options: [
            "Una tabla con los dispositivos y los recursos de hardware que usan (IRQ, canales DMA y puertos de E/S), obtenida de /proc",
            "La lista de dispositivos de bloque y sus particiones",
            "Los dispositivos USB conectados y su árbol de concentradores",
            "Los módulos del kernel que controlan cada dispositivo PCI"
        ],
        correct: 0,
        justification: "lsdev (paquete procinfo) reúne /proc/interrupts, /proc/ioports y /proc/dma. Los dispositivos de bloque se listan con lsblk, los USB con lsusb y los controladores PCI con lspci -k."
    },
    {
        objetivo: "201.3",
        text: "¿Qué archivos de `/proc` muestran recursos de hardware asignados a los dispositivos? (Elige DOS)",
        options: [
            "/proc/interrupts",
            "/proc/ioports",
            "/proc/sys/kernel/hostname",
            "/proc/cmdline",
            "/proc/sys/vm/swappiness"
        ],
        correct: [0, 1],
        justification: "/proc/interrupts muestra las IRQ y sus contadores por CPU y /proc/ioports los rangos de puertos de E/S. hostname y swappiness son parámetros ajustables y /proc/cmdline contiene la línea de arranque del kernel."
    },
    {
        objetivo: "201.3",
        text: "Para comprobar si un parámetro añadido en GRUB llegó al kernel, ¿qué archivo consultas?",
        options: [
            "/proc/cmdline",
            "/proc/version",
            "/proc/sys/kernel/osrelease",
            "/boot/grub/grub.cfg"
        ],
        correct: 0,
        justification: "/proc/cmdline contiene exactamente la línea de parámetros con la que arrancó el kernel actual. grub.cfg muestra lo configurado, que puede haberse cambiado a mano en el menú."
    },
    {
        objetivo: "201.3",
        text: "¿Qué efecto tiene `echo 10 > /proc/sys/kernel/panic`?",
        options: [
            "Tras un kernel panic, el sistema se reiniciará automáticamente a los 10 segundos",
            "El kernel provocará un panic dentro de 10 segundos",
            "Se registrarán como máximo 10 mensajes de panic en dmesg",
            "El nivel de log de la consola pasará a 10"
        ],
        correct: 0,
        justification: "kernel.panic fija los segundos de espera antes de reiniciar tras un panic; 0 significa esperar indefinidamente. El cambio dura hasta el siguiente arranque, salvo que se guarde en sysctl.conf."
    },
    {
        objetivo: "201.3",
        text: "¿Qué hace `sysctl --system`?",
        options: [
            "Carga los parámetros de todos los archivos de configuración de sysctl (/etc/sysctl.d/, /run/sysctl.d/, /usr/lib/sysctl.d/ y /etc/sysctl.conf)",
            "Carga solo /etc/sysctl.conf",
            "Muestra todos los parámetros actuales del kernel",
            "Restablece todos los parámetros a sus valores por defecto"
        ],
        correct: 0,
        justification: "`sysctl --system` lee todos los directorios de configuración en orden. `sysctl -p` sin argumentos solo lee /etc/sysctl.conf y `sysctl -a` lista los valores actuales."
    },
    {
        objetivo: "201.3",
        tipo: "texto",
        text: "Para escribir una regla de udev necesitas ver los atributos de un dispositivo y de sus dispositivos padre. Escribe el subcomando de `udevadm` que se usa con `-a -n /dev/sdb` para ello.",
        answers: ["info", "udevadm info"],
        justification: "`udevadm info -a -n /dev/sdb` (o `-a -p /sys/...`) recorre la cadena de dispositivos en sysfs y muestra los atributos KERNEL, SUBSYSTEM, ATTR y ATTRS que se pueden usar en las reglas."
    },
    {
        objetivo: "201.3",
        text: "¿Cuál de estas reglas de udev crea el enlace `/dev/disco_backup` para un disco con número de serie `ABC123`?",
        options: [
            "SUBSYSTEM==\"block\", ATTRS{serial}==\"ABC123\", SYMLINK+=\"disco_backup\"",
            "SUBSYSTEM=\"block\", ATTRS{serial}=\"ABC123\", SYMLINK==\"disco_backup\"",
            "SUBSYSTEM==\"block\", ATTRS{serial}==\"ABC123\", SYMLINK==\"disco_backup\"",
            "SUBSYSTEM=\"block\"; ATTRS{serial}=\"ABC123\"; SYMLINK+=\"disco_backup\""
        ],
        correct: 0,
        justification: "En las reglas de udev, == compara (condición), = asigna y += añade a una lista; los pares se separan con comas. SYMLINK+= añade el enlace sin quitar otros."
    },
    {
        objetivo: "201.3",
        text: "En la salida de `udevadm info -a -n /dev/sdb` aparece:\n```bash\n  looking at parent device '/devices/pci0000:00/0000:00:14.0/usb1/1-2':\n    KERNELS==\"1-2\"\n    SUBSYSTEMS==\"usb\"\n    ATTRS{idVendor}==\"0781\"\n    ATTRS{idProduct}==\"5581\"\n```\n¿Qué clave debes usar en tu regla para comparar el fabricante de este dispositivo padre?",
        options: [
            "ATTRS{idVendor}==\"0781\"",
            "ATTR{idVendor}==\"0781\"",
            "ENV{idVendor}=\"0781\"",
            "VENDOR=\"0781\""
        ],
        correct: 0,
        justification: "Las claves en plural (KERNELS, SUBSYSTEMS, ATTRS) buscan en el dispositivo y en sus padres; ATTR solo mira el propio dispositivo. Los atributos de padres usados en una misma regla deben pertenecer todos a un único padre."
    },
    {
        objetivo: "201.3",
        text: "Has creado una regla nueva en `/etc/udev/rules.d/` y quieres aplicarla a un dispositivo ya conectado sin reiniciar. ¿Qué comandos usas? (Elige DOS)",
        options: [
            "udevadm control --reload",
            "udevadm trigger",
            "udevadm monitor --reload",
            "depmod -a",
            "sysctl --system"
        ],
        correct: [0, 1],
        justification: "`udevadm control --reload` (--reload-rules) recarga las reglas y `udevadm trigger` reenvía los eventos de los dispositivos existentes para que se apliquen. depmod y sysctl no tienen relación con udev."
    },
    {
        objetivo: "201.3",
        text: "¿Qué archivo de `/lib/modules/<versión>/` relaciona los identificadores de hardware (por ejemplo `pci:v00008086d000010D3...`) con el módulo que los controla, para que se cargue automáticamente al detectar el dispositivo?",
        options: [
            "modules.alias",
            "modules.dep",
            "modules.builtin",
            "modules.order"
        ],
        correct: 0,
        justification: "depmod genera modules.alias a partir de las tablas MODULE_DEVICE_TABLE; udev pasa el MODALIAS del dispositivo a modprobe. modules.builtin lista lo compilado dentro de la imagen y modules.order el orden de enlace."
    },
    {
        objetivo: "201.3",
        text: "Tras cargar un controlador propietario, `cat /proc/sys/kernel/tainted` devuelve un valor distinto de 0. ¿Qué significa?",
        options: [
            "Que el kernel está «contaminado» y los desarrolladores pueden no aceptar informes de error de ese sistema",
            "Que el módulo se ha cargado de forma incorrecta y debe descargarse",
            "Que el sistema se reiniciará al producirse un panic",
            "Que el kernel ha detectado un fallo de memoria RAM"
        ],
        correct: 0,
        justification: "tainted es una máscara de bits que indica, por ejemplo, módulos no GPL (P), sin firmar o cargados a la fuerza. No impide que el sistema funcione, pero se indica en los oops."
    },
    {
        objetivo: "201.3",
        text: "Observa esta salida:\n```bash\n$ lsmod\nModule                  Size  Used by\nsnd_hda_intel          57344  3\nsnd_hda_codec         172032  1 snd_hda_intel\nsnd_pcm               143360  2 snd_hda_intel,snd_hda_codec\nvfat                   20480  0\nfat                    86016  1 vfat\n```\n¿Qué módulo puede descargarse ahora mismo con `rmmod`?",
        options: [
            "vfat",
            "fat",
            "snd_pcm",
            "snd_hda_codec"
        ],
        correct: 0,
        justification: "Solo se puede descargar un módulo con contador de uso 0. fat lo usa vfat, snd_pcm y snd_hda_codec los usan otros módulos de sonido y snd_hda_intel tiene contador 3 (lo usan procesos o dispositivos)."
    }
]);
