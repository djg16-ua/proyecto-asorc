registrarPreguntas("oficial", 3, [
    // ===== 201.1 Componentes del kernel =====
    {
        objetivo: "201.1",
        text: "¿Qué afirmación describe correctamente la diferencia entre las imágenes de kernel `zImage` y `bzImage`?",
        options: [
            "bzImage («big zImage») se carga por encima del primer megabyte de memoria y no está limitada a unos 512 KB como zImage",
            "bzImage está comprimida con bzip2 y zImage con gzip",
            "zImage es la imagen sin comprimir y bzImage la comprimida",
            "zImage solo se usa en UEFI y bzImage solo en BIOS"
        ],
        correct: 0,
        justification: "La «b» significa big, no bzip2: ambas se comprimen por defecto con gzip (o con xz, lzma, etc.). zImage se carga en memoria baja y su tamaño está limitado; bzImage se carga en memoria alta y es la que se usa hoy."
    },
    {
        objetivo: "201.1",
        text: "En kernel.org, ¿qué caracteriza a un kernel «longterm»?",
        options: [
            "Es una versión estable elegida para recibir correcciones de errores y de seguridad durante varios años",
            "Es la rama de desarrollo de Linus Torvalds donde entran las nuevas funciones",
            "Es una versión candidata (-rc) previa a la estable",
            "Es un kernel al que se han aplicado parches de terceros no aceptados en mainline"
        ],
        correct: 0,
        justification: "Las versiones longterm (LTS) reciben backports de correcciones durante años. La rama mainline es la de desarrollo y las -rc son candidatas de mainline."
    },
    {
        objetivo: "201.1",
        text: "Estás en `/usr/src/linux-4.19` y has descargado `patch-4.19.5.xz`. ¿Qué comando aplica el parche al árbol de fuentes?",
        options: [
            "xzcat ../patch-4.19.5.xz | patch -p1",
            "xz -d ../patch-4.19.5.xz | patch -p0 -R",
            "patch -p1 ../patch-4.19.5.xz",
            "tar -xJf ../patch-4.19.5.xz"
        ],
        correct: 0,
        justification: "El parche se descomprime a la salida estándar (xzcat o `xz -dc`) y se pasa a `patch -p1`, que quita el primer componente de las rutas (a/ y b/). La opción -R revertiría el parche."
    },
    {
        objetivo: "201.1",
        tipo: "texto",
        text: "Escribe la ruta del directorio del árbol de fuentes del kernel (instalado en `/usr/src/linux`) que contiene la documentación oficial del kernel.",
        answers: ["/usr/src/linux/Documentation", "/usr/src/linux/Documentation/", "Documentation", "Documentation/"],
        justification: "/usr/src/linux/Documentation/ contiene la documentación del kernel, como admin-guide/kernel-parameters.txt, que lista los parámetros de arranque."
    },
    {
        objetivo: "201.1",
        text: "Tras ejecutar `make bzImage` en un sistema x86_64, ¿dónde queda la imagen del kernel comprimida?",
        options: [
            "arch/x86/boot/bzImage",
            "/boot/vmlinuz",
            "/usr/src/linux/bzImage",
            "/lib/modules/bzImage"
        ],
        correct: 0,
        justification: "La imagen se genera en arch/<arquitectura>/boot/ dentro del árbol de fuentes; `make install` la copia después a /boot como vmlinuz-<versión>. En la raíz del árbol queda vmlinux, la imagen ELF sin comprimir."
    },

    // ===== 201.2 Compilación de un kernel =====
    {
        objetivo: "201.2",
        text: "Has copiado el `.config` de tu kernel actual en las fuentes de una versión más reciente. ¿Qué objetivo de make conserva tus opciones y solo pregunta por las opciones nuevas?",
        options: [
            "make oldconfig",
            "make mrproper",
            "make defconfig",
            "make config"
        ],
        correct: 0,
        justification: "`make oldconfig` lee el .config existente y solo pregunta por los símbolos que no tiene. `make config` pregunta por todas las opciones, defconfig parte de la configuración por defecto y mrproper borra el .config."
    },
    {
        objetivo: "201.2",
        text: "¿Qué objetivo de make elimina todos los archivos generados en el árbol del kernel, incluido el archivo `.config`?",
        options: [
            "make mrproper",
            "make clean",
            "make modules_install",
            "make oldconfig"
        ],
        correct: 0,
        justification: "`make mrproper` borra los archivos generados, la configuración y las copias de .config; `make distclean` hace lo mismo y además borra copias de seguridad de editores. `make clean` conserva el .config."
    },
    {
        objetivo: "201.2",
        text: "Con el kernel ya configurado, ¿qué secuencia compila e instala el kernel y sus módulos?",
        options: [
            "make ; make modules_install ; make install",
            "make install ; make ; make modules",
            "make modules_install ; make menuconfig ; make",
            "make mrproper ; make install ; make modules_install"
        ],
        correct: 0,
        justification: "`make` (objetivo all) compila la imagen y los módulos, `make modules_install` los copia a /lib/modules/<versión>/ y `make install` copia el kernel y System.map a /boot. mrproper borraría la configuración."
    },
    {
        objetivo: "201.2",
        tipo: "texto",
        text: "Escribe el objetivo de make (solo el objetivo) que copia los módulos compilados a `/lib/modules/<versión>/` y ejecuta depmod.",
        answers: ["modules_install", "make modules_install"],
        justification: "`make modules_install` instala los módulos en /lib/modules/<versión>/kernel/ y regenera modules.dep. `make modules` solo los compila."
    },
    {
        objetivo: "201.2",
        text: "¿Qué comando genera con dracut la imagen initramfs para el kernel 6.1.0 en la ruta indicada?",
        options: [
            "dracut /boot/initramfs-6.1.0.img 6.1.0",
            "dracut 6.1.0 /boot/initramfs-6.1.0.img",
            "mkinitramfs /boot/initramfs-6.1.0.img 6.1.0",
            "depmod -o /boot/initramfs-6.1.0.img 6.1.0"
        ],
        correct: 0,
        justification: "La sintaxis es `dracut [opciones] <imagen> <versión-kernel>` (con --force si la imagen ya existe). mkinitramfs de Debian necesita la opción -o para indicar el archivo de salida."
    },
    {
        objetivo: "201.2",
        text: "¿Qué afirmaciones sobre DKMS (Dynamic Kernel Module Support) son correctas? (Elige DOS)",
        options: [
            "Recompila automáticamente los módulos registrados cuando se instala un kernel nuevo",
            "Las fuentes del módulo se guardan en /usr/src/<módulo>-<versión>/ junto con un archivo dkms.conf",
            "Sustituye a modprobe para cargar los módulos al arrancar",
            "Obliga a recompilar el kernel completo cada vez que se añade un módulo",
            "Solo admite módulos incluidos en el árbol oficial del kernel"
        ],
        correct: [0, 1],
        justification: "DKMS compila módulos externos (por ejemplo, de VirtualBox o NVIDIA) contra cada kernel instalado a partir de las fuentes de /usr/src. Los módulos se siguen cargando con modprobe."
    },
    {
        objetivo: "201.2",
        text: "Quieres empaquetar el kernel compilado para instalarlo en otros servidores Red Hat, pero solo necesitas el paquete RPM binario, sin RPM de fuentes. ¿Qué objetivo de make usas?",
        options: [
            "make binrpm-pkg",
            "make rpm-pkg",
            "make deb-pkg",
            "make modules_install"
        ],
        correct: 0,
        justification: "binrpm-pkg genera solo el RPM binario; rpm-pkg genera el RPM de fuentes y el binario y deb-pkg genera paquetes Debian."
    },
    {
        objetivo: "201.2",
        text: "¿Qué objetivo de make abre una interfaz de configuración del kernel basada en menús de texto (ncurses), útil en un servidor sin entorno gráfico?",
        options: [
            "make menuconfig",
            "make xconfig",
            "make gconfig",
            "make oldconfig"
        ],
        correct: 0,
        justification: "menuconfig usa ncurses en la terminal. xconfig (Qt) y gconfig (GTK) necesitan un entorno gráfico y oldconfig solo hace preguntas en modo texto plano."
    },

    // ===== 201.3 Gestión del kernel en ejecución y resolución de problemas =====
    {
        objetivo: "201.3",
        text: "¿Qué diferencias entre `insmod` y `modprobe` son correctas? (Elige DOS)",
        options: [
            "modprobe resuelve y carga las dependencias usando modules.dep",
            "insmod necesita la ruta del archivo .ko y no carga dependencias",
            "insmod aplica las opciones definidas en /etc/modprobe.d/",
            "modprobe solo funciona con controladores compilados dentro del kernel",
            "insmod -r descarga el módulo junto con sus dependencias"
        ],
        correct: [0, 1],
        justification: "modprobe busca el módulo por nombre en /lib/modules/$(uname -r), consulta modules.dep y aplica /etc/modprobe.d/. insmod solo inserta el archivo indicado; si faltan dependencias falla con «Unknown symbol»."
    },
    {
        objetivo: "201.3",
        tipo: "texto",
        text: "Has copiado a mano un módulo `.ko` en `/lib/modules/$(uname -r)/extra/` y `modprobe` no lo encuentra. Escribe el comando (solo el nombre) que regenera `modules.dep` y los mapas de alias.",
        answers: ["depmod"],
        justification: "`depmod` (o `depmod -a`) analiza los módulos de /lib/modules/<versión>/ y genera modules.dep y modules.alias, que usa modprobe."
    },
    {
        objetivo: "201.3",
        text: "¿Qué comando muestra solo los parámetros que acepta el módulo `e1000e`?",
        options: [
            "modinfo -p e1000e",
            "lsmod -p e1000e",
            "modprobe -c e1000e",
            "rmmod -v e1000e"
        ],
        correct: 0,
        justification: "`modinfo -p` lista los parámetros (líneas parm) del módulo; sin -p modinfo muestra además archivo, licencia, dependencias y alias. `modprobe -c` vuelca la configuración de modprobe."
    },
    {
        objetivo: "201.3",
        text: "Quieres que `modprobe red0` cargue el controlador `e1000e`. ¿Qué línea añades a un archivo de `/etc/modprobe.d/`?",
        options: [
            "alias red0 e1000e",
            "options red0 e1000e",
            "install e1000e red0",
            "blacklist red0 e1000e"
        ],
        correct: 0,
        justification: "La directiva `alias <nombre> <módulo>` permite cargar un módulo con otro nombre. `options` pasa parámetros, `install` sustituye la carga por un comando y `blacklist` impide la carga automática."
    },
    {
        objetivo: "201.3",
        text: "¿Qué métodos hacen que `net.ipv4.ip_forward = 1` se mantenga después de reiniciar? (Elige DOS)",
        options: [
            "Añadir la línea net.ipv4.ip_forward = 1 a /etc/sysctl.conf",
            "Crear /etc/sysctl.d/99-forward.conf con la línea net.ipv4.ip_forward = 1",
            "Ejecutar sysctl -w net.ipv4.ip_forward=1",
            "Ejecutar echo 1 > /proc/sys/net/ipv4/ip_forward",
            "Ejecutar modprobe ip_forward"
        ],
        correct: [0, 1],
        justification: "Los archivos /etc/sysctl.conf y /etc/sysctl.d/*.conf se aplican en cada arranque (y en el momento con `sysctl -p` o `sysctl --system`). `sysctl -w` y escribir en /proc/sys solo cambian el valor hasta el siguiente reinicio."
    },
    {
        objetivo: "201.3",
        tipo: "texto",
        text: "Escribe el comando (solo el nombre) que lee y modifica en tiempo de ejecución los parámetros del kernel expuestos en `/proc/sys/`, por ejemplo `kernel.hostname`.",
        answers: ["sysctl"],
        justification: "sysctl traduce los puntos del nombre a barras de /proc/sys (kernel.hostname es /proc/sys/kernel/hostname). Con -a lista todos los parámetros y con -w los modifica."
    },
    {
        objetivo: "201.3",
        text: "Observa esta salida:\n```bash\n$ lsmod | grep snd_pcm\nsnd_pcm               143360  2 snd_hda_intel,snd_hda_codec\n$ rmmod snd_pcm\nrmmod: ERROR: Module snd_pcm is in use by: snd_hda_intel snd_hda_codec\n```\n¿Por qué no se puede descargar el módulo?",
        options: [
            "Otros dos módulos cargados dependen de él; hay que descargarlos antes",
            "rmmod necesita la ruta completa del archivo .ko",
            "El módulo está compilado dentro del kernel y no se puede descargar",
            "Falta ejecutar depmod antes de descargarlo"
        ],
        correct: 0,
        justification: "La columna «Used by» muestra un contador de uso de 2 y los módulos que lo usan. Solo se puede descargar un módulo con contador 0; `modprobe -r snd_hda_intel` quitaría la cadena si nada más la usa."
    },
    {
        objetivo: "201.3",
        text: "Al conectar un disco USB quieres ver en tiempo real los eventos que el kernel envía y que procesa udev. ¿Qué comando usas?",
        options: [
            "udevadm monitor",
            "udevadm info -a",
            "udevadm trigger",
            "lsusb -t"
        ],
        correct: 0,
        justification: "`udevadm monitor` (antes udevmonitor) muestra los uevents del kernel y los eventos de udev al ocurrir. `info` consulta un dispositivo, `trigger` reenvía eventos de dispositivos ya presentes y `lsusb -t` muestra el árbol USB."
    },
    {
        objetivo: "201.3",
        text: "Has escrito una regla para crear el enlace `/dev/backupdisk` a un disco USB concreto. ¿Dónde debes guardar el archivo `.rules` para que no se pierda al actualizar paquetes?",
        options: [
            "/etc/udev/rules.d/",
            "/lib/udev/rules.d/",
            "/etc/udev/udev.conf",
            "/run/udev/data/"
        ],
        correct: 0,
        justification: "Las reglas del administrador van en /etc/udev/rules.d/ y tienen prioridad sobre las de igual nombre en /lib/udev/rules.d/ (o /usr/lib/udev/rules.d/), que pertenecen a los paquetes. udev.conf es la configuración del demonio y /run/udev/data su base de datos."
    },
    {
        objetivo: "201.3",
        text: "Una tarjeta de red no funciona y quieres saber qué módulo del kernel la está controlando. ¿Qué comando muestra, para cada dispositivo PCI, la línea «Kernel driver in use»?",
        options: [
            "lspci -k",
            "lspci -t",
            "lsusb -v",
            "lsmod -k"
        ],
        correct: 0,
        justification: "`lspci -k` muestra el controlador en uso y los módulos capaces de manejar cada dispositivo. `lspci -t` dibuja el árbol del bus y lsusb trata dispositivos USB."
    },
    {
        objetivo: "201.3",
        text: "Quieres que el módulo `nouveau` no se cargue automáticamente al detectar la tarjeta gráfica. ¿Qué línea añades a `/etc/modprobe.d/blacklist-nouveau.conf`?",
        options: [
            "blacklist nouveau",
            "alias nouveau off",
            "options nouveau blacklist=1",
            "remove nouveau"
        ],
        correct: 0,
        justification: "`blacklist <módulo>` impide que se cargue automáticamente por sus alias de hardware, aunque se puede seguir cargando a mano o como dependencia. Para bloquearlo del todo se añade `install nouveau /bin/false`. Si el módulo está en el initramfs, también hay que regenerarlo."
    },
    {
        objetivo: "201.3",
        text: "¿Qué archivo de `/proc/sys/kernel/` contiene la misma cadena que muestra `uname -r`?",
        options: [
            "/proc/sys/kernel/osrelease",
            "/proc/sys/kernel/version",
            "/proc/sys/kernel/ostype",
            "/proc/sys/kernel/hostname"
        ],
        correct: 0,
        justification: "osrelease contiene la versión del kernel (por ejemplo 5.15.0-91-generic). version contiene el número de compilación y la fecha (lo que muestra `uname -v`) y ostype contiene «Linux»."
    }
]);
