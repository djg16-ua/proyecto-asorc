registrarPreguntas("oficial", 1, [
    // ===== 202.1 Personalizar el inicio del sistema =====
    {
        objetivo: "202.1",
        text: "Has modificado el archivo de unidad `/etc/systemd/system/app.service` y, al ejecutar `systemctl restart app`, systemd avisa de que el archivo ha cambiado en disco. ¿Qué comando debes ejecutar para que systemd lea la nueva versión de la unidad?",
        options: [
            "systemctl reload app.service",
            "systemctl daemon-reload",
            "systemctl reset-failed app.service",
            "systemctl preset app.service"
        ],
        correct: 1,
        justification: "`systemctl daemon-reload` hace que systemd vuelva a leer todos los archivos de unidad y regenere el árbol de dependencias. `systemctl reload app.service` solo pide al servicio que recargue SU configuración, no el archivo de unidad."
    },
    {
        objetivo: "202.1",
        tipo: "texto",
        text: "Escribe el comando (solo el nombre) de systemd que muestra qué archivos de unidad de `/usr/lib/systemd/system/` han sido sobrescritos, enmascarados o ampliados con drop-ins desde `/etc/systemd/system/` o `/run/systemd/system/`.",
        answers: ["systemd-delta"],
        justification: "`systemd-delta` lista los archivos de configuración sobrescritos (OVERRIDDEN), ampliados (EXTENDED), enmascarados (MASKED) o redirigidos entre los distintos directorios de unidades."
    },
    {
        objetivo: "202.1",
        text: "Existe un archivo `sshd.service` en `/usr/lib/systemd/system/`, otro en `/run/systemd/system/` y otro en `/etc/systemd/system/`. ¿Cuál de ellos utilizará systemd?",
        options: [
            "El de /usr/lib/systemd/system/, porque es el que instaló el paquete",
            "El de /run/systemd/system/, porque es el de tiempo de ejecución",
            "El de /etc/systemd/system/, porque tiene la máxima prioridad",
            "Los tres, combinados en orden alfabético de directorio"
        ],
        correct: 2,
        justification: "El orden de prioridad es /etc/systemd/system (administrador) > /run/systemd/system (tiempo de ejecución) > /usr/lib/systemd/system (paquetes). Un archivo con el mismo nombre en un directorio de mayor prioridad reemplaza por completo a los demás."
    },
    {
        objetivo: "202.1",
        text: "En un servidor CentOS 6 con SysV init, quieres que el servicio `httpd` arranque automáticamente solo en los niveles de ejecución 3 y 5. ¿Qué comando lo consigue?",
        options: [
            "chkconfig --level 35 httpd on",
            "chkconfig httpd on --runlevel 3,5",
            "update-rc.d httpd enable 35",
            "service httpd enable 3 5"
        ],
        correct: 0,
        justification: "En la familia Red Hat con SysV, `chkconfig --level <niveles> <servicio> on` crea los enlaces S correspondientes en /etc/rc.d/rcN.d. `update-rc.d` es la herramienta equivalente de Debian y `service` no habilita servicios."
    },
    {
        objetivo: "202.1",
        text: "Un script de `/etc/init.d/` compatible con LSB incluye un bloque `### BEGIN INIT INFO` ... `### END INIT INFO`. ¿Qué palabras clave son válidas dentro de ese bloque? (Elige DOS)",
        options: [
            "Required-Start:",
            "Default-Stop:",
            "WantedBy=",
            "ExecStart=",
            "After="
        ],
        correct: [0, 1],
        justification: "La cabecera LSB usa campos como Provides, Required-Start, Required-Stop, Default-Start y Default-Stop, que leen herramientas como insserv, update-rc.d o chkconfig. WantedBy=, ExecStart= y After= son directivas de unidades systemd."
    },
    {
        objetivo: "202.1",
        tipo: "texto",
        text: "Has editado `/etc/inittab` en un sistema con SysV init. Escribe el comando completo que indica a init que vuelva a leer ese archivo sin reiniciar ni cambiar de nivel de ejecución.",
        answers: ["telinit q", "telinit Q", "init q", "init Q"],
        justification: "`telinit q` (o `init q`) obliga a init a reexaminar /etc/inittab. `telinit u` reejecuta init pero no relee inittab."
    },
    {
        objetivo: "202.1",
        text: "En un sistema Debian con SysV init has copiado un nuevo script en `/etc/init.d/miservicio`. ¿Qué comando crea los enlaces de arranque y parada en los directorios `/etc/rcN.d/` usando los niveles por defecto?",
        options: [
            "update-rc.d miservicio defaults",
            "update-rc.d defaults miservicio",
            "update-rc.d -f miservicio add",
            "insserv --remove miservicio"
        ],
        correct: 0,
        justification: "La sintaxis es `update-rc.d <nombre> defaults`. Con `-f <nombre> remove` se eliminan los enlaces; `insserv --remove` también los elimina."
    },
    {
        objetivo: "202.1",
        text: "Un servidor con systemd arranca en `graphical.target`. Quieres pasar ahora mismo a modo multiusuario sin entorno gráfico y que además ese sea el modo de los siguientes arranques. ¿Qué dos comandos lo consiguen? (Elige DOS)",
        options: [
            "systemctl isolate multi-user.target",
            "systemctl set-default multi-user.target",
            "systemctl enable multi-user.target",
            "systemctl default multi-user.target",
            "systemctl mask graphical.target --now"
        ],
        correct: [0, 1],
        justification: "`isolate` cambia el target activo inmediatamente y `set-default` cambia el enlace default.target para los próximos arranques. `systemctl default` entra en el target por defecto ya configurado y no acepta un target como argumento."
    },

    // ===== 202.2 Recuperación del sistema =====
    {
        objetivo: "202.2",
        text: "Tras una actualización, el equipo muestra el prompt `grub rescue>`. Con `ls` has comprobado que `/boot/grub` está en `(hd0,msdos1)`. ¿Qué secuencia de comandos carga el menú normal de GRUB 2?",
        options: [
            "set prefix=(hd0,msdos1)/boot/grub ; set root=(hd0,msdos1) ; insmod normal ; normal",
            "root (hd0,0) ; setup (hd0) ; boot",
            "grub-install /dev/sda ; update-grub ; reboot",
            "set root=(hd0,msdos1) ; configfile /etc/default/grub ; boot"
        ],
        correct: 0,
        justification: "En `grub rescue>` solo hay unos pocos comandos: hay que fijar prefix y root, cargar el módulo normal con `insmod normal` y ejecutar `normal`. `root`/`setup` son de GRUB Legacy y `grub-install` es un programa de Linux, no de la shell de GRUB."
    },
    {
        objetivo: "202.2",
        text: "Un sistema con systemd se cuelga al montar un sistema de archivos de `/etc/fstab`. En el menú de GRUB 2 pulsas `e` y quieres añadir a la línea `linux` un parámetro que arranque en el modo más mínimo: pide la contraseña de root, monta solo la raíz (en solo lectura) y no monta el resto de sistemas de archivos ni inicia servicios. ¿Qué parámetro añades antes de arrancar con `Ctrl+X`?",
        options: [
            "systemd.unit=emergency.target",
            "systemd.unit=rescue.target",
            "systemd.unit=multi-user.target",
            "init=/bin/bash"
        ],
        correct: 0,
        justification: "emergency.target solo monta la raíz en solo lectura y abre una shell de root. rescue.target (equivale a single) monta los sistemas de archivos locales, así que volvería a colgarse. init=/bin/bash no pide contraseña ni usa systemd."
    },
    {
        objetivo: "202.2",
        text: "Tras instalar un segundo sistema operativo en un equipo UEFI, el firmware arranca primero la entrada `Boot0002` y tú quieres que arranque `Boot0001` por defecto. ¿Qué comando cambia el orden de arranque de forma permanente?",
        options: [
            "efibootmgr -o 0001,0002",
            "efibootmgr -n 0001",
            "efibootmgr -b 0002 -B",
            "efibootmgr -a -b 0001"
        ],
        correct: 0,
        justification: "`efibootmgr -o` (--bootorder) define la variable BootOrder en la NVRAM. `-n` (BootNext) solo afecta al siguiente arranque, `-b XXXX -B` borra la entrada y `-a` la marca como activa."
    },
    {
        objetivo: "202.2",
        text: "Has arrancado desde un medio live y montado la raíz del sistema dañado (`/dev/sda2`) en `/mnt`. Antes de hacer `chroot /mnt` para reinstalar GRUB, ¿qué debes hacer para que las herramientas funcionen dentro del chroot? (Elige DOS)",
        options: [
            "mount --bind /dev /mnt/dev",
            "mount -t proc proc /mnt/proc",
            "mount -o remount,ro /mnt",
            "fsck -y /dev/sda2",
            "umount /mnt/boot"
        ],
        correct: [0, 1],
        justification: "Dentro del chroot hacen falta /dev, /proc y /sys (montados con bind o con su tipo de sistema de archivos) para que grub-install detecte los discos. Remontar en solo lectura o ejecutar fsck sobre un sistema montado es contraproducente."
    },
    {
        objetivo: "202.2",
        tipo: "texto",
        text: "Escribe el comando (solo el nombre) que genera el archivo `grub.cfg` de GRUB 2 a partir de `/etc/default/grub` y de los scripts de `/etc/grub.d/` (se usa con la opción `-o`).",
        answers: ["grub-mkconfig", "grub2-mkconfig"],
        justification: "`grub-mkconfig -o /boot/grub/grub.cfg` (o `grub2-mkconfig -o /boot/grub2/grub.cfg` en la familia Red Hat) regenera la configuración. `update-grub` de Debian es un envoltorio de grub-mkconfig."
    },
    {
        objetivo: "202.2",
        text: "Has arrancado con `init=/bin/bash` para restablecer la contraseña de root, pero `passwd` falla con «Read-only file system». ¿Qué comando debes ejecutar primero?",
        options: [
            "mount -o remount,rw /",
            "fsck -f /",
            "systemctl isolate rescue.target",
            "telinit 1"
        ],
        correct: 0,
        justification: "Con init=/bin/bash el kernel monta la raíz en solo lectura y no se ejecuta ningún script de inicio, así que hay que remontarla en lectura/escritura. Ni systemd ni SysV init están en ejecución, por lo que systemctl y telinit no funcionan."
    },
    {
        objetivo: "202.2",
        text: "¿Qué afirmaciones sobre la partición de sistema EFI (ESP) son correctas? (Elige DOS)",
        options: [
            "Se formatea con FAT (normalmente FAT32)",
            "En Linux suele montarse en /boot/efi",
            "Debe formatearse en ext4 para que el firmware pueda leer el kernel",
            "Solo existe en discos con tabla de particiones MBR",
            "Su código de tipo en gdisk es 8300"
        ],
        correct: [0, 1],
        justification: "El firmware UEFI lee la ESP, que usa FAT (tipo EF00 en gdisk) y se monta habitualmente en /boot/efi. 8300 es el código de una partición de datos Linux."
    },
    {
        objetivo: "202.2",
        text: "¿Qué comando instala GRUB 2 en un sistema UEFI x86_64 cuya ESP está montada en `/boot/efi`?",
        options: [
            "grub-install --target=x86_64-efi --efi-directory=/boot/efi --bootloader-id=debian",
            "grub-install --target=i386-pc /dev/sda",
            "grub-install --boot-directory=/boot/efi /dev/sda1",
            "grub-mkconfig --target=x86_64-efi -o /boot/efi"
        ],
        correct: 0,
        justification: "Para UEFI se indica el target x86_64-efi y el directorio de la ESP; grub-install copia grubx64.efi en EFI/<bootloader-id>/ y crea la entrada en la NVRAM. El target i386-pc corresponde a BIOS/MBR."
    },
    {
        objetivo: "202.2",
        text: "Un servidor con BIOS tiene como único disco un SSD NVMe. ¿Qué comando instala GRUB 2 en el sector de arranque de ese disco?",
        options: [
            "grub-install /dev/nvme0n1",
            "grub-install /dev/nvme0n1p1",
            "grub-install /dev/nvme0",
            "grub-install /dev/sda"
        ],
        correct: 0,
        justification: "Los discos NVMe se nombran /dev/nvmeXnY (controlador X, espacio de nombres Y) y sus particiones con el sufijo pN. /dev/nvme0 es el dispositivo de caracteres del controlador, no un dispositivo de bloques."
    },
    {
        objetivo: "202.2",
        text: "En un sistema antiguo con GRUB Legacy, ¿qué línea del archivo `/boot/grub/menu.lst` hace que se arranque por defecto la primera entrada del menú?",
        options: [
            "default 0",
            "GRUB_DEFAULT=0",
            "set default=0",
            "timeout 0"
        ],
        correct: 0,
        justification: "En menu.lst (o grub.conf en Red Hat) se usa la directiva `default N`, numerando desde 0. GRUB_DEFAULT=0 va en /etc/default/grub de GRUB 2 y `set default=0` es la sintaxis de grub.cfg de GRUB 2."
    },
    {
        objetivo: "202.2",
        text: "La NVRAM de un equipo UEFI ha perdido la entrada de Linux y estás en la shell UEFI. ¿Cómo lanzas manualmente el cargador de arranque?",
        options: [
            "Ejecutando `fs0:` y después `\\EFI\\debian\\grubx64.efi`",
            "Ejecutando `mount /dev/sda1` y después `./grubx64.efi`",
            "Ejecutando `boot (hd0,gpt1)`",
            "Ejecutando `chainloader +1` y después `boot`"
        ],
        correct: 0,
        justification: "En la shell UEFI los sistemas de archivos FAT detectados se llaman fs0:, fs1:... (se listan con `map`); se cambia a uno y se ejecuta el binario .efi por su ruta. `chainloader +1` es un comando de GRUB."
    },

    // ===== 202.3 Gestores de arranque alternativos =====
    {
        objetivo: "202.3",
        tipo: "texto",
        text: "Escribe el comando (solo el nombre) que se utiliza para instalar, actualizar y consultar el estado de systemd-boot en la ESP.",
        answers: ["bootctl"],
        justification: "`bootctl install`, `bootctl update` y `bootctl status` gestionan systemd-boot. Su configuración está en loader/loader.conf y loader/entries/*.conf dentro de la ESP."
    },
    {
        objetivo: "202.3",
        text: "Un cliente PXE con MAC `88:99:AA:BB:CC:DD` e IP `192.168.1.10` arranca con PXELINUX. Tras buscar un archivo con su UUID, ¿qué archivo de `pxelinux.cfg/` intenta cargar a continuación?",
        options: [
            "pxelinux.cfg/01-88-99-aa-bb-cc-dd",
            "pxelinux.cfg/88:99:AA:BB:CC:DD",
            "pxelinux.cfg/C0A8010A",
            "pxelinux.cfg/192.168.1.10"
        ],
        correct: 0,
        justification: "PXELINUX busca primero por UUID, luego por MAC (tipo ARP 01, hexadecimal en minúsculas y guiones), después por la IP en hexadecimal en mayúsculas quitando dígitos por la derecha (C0A8010A, C0A8010...) y por último el archivo default."
    },
    {
        objetivo: "202.3",
        text: "Al crear una ISO híbrida con ISOLINUX, ¿para qué sirve el archivo `isohdpfx.bin`?",
        options: [
            "Contiene el código MBR que permite arrancar la ISO copiada en una memoria USB en equipos BIOS",
            "Es la imagen FAT con el cargador EFI que usa el arranque UEFI desde el CD",
            "Es el cargador de arranque por red que se descarga por TFTP",
            "Es el archivo de configuración con las entradas del menú de ISOLINUX"
        ],
        correct: 0,
        justification: "isohdpfx.bin es el código MBR que añaden isohybrid o xorriso (-isohybrid-mbr) para que la ISO arranque también como disco. La imagen FAT para UEFI es efiboot.img, el cargador de red es pxelinux.0 y el menú está en isolinux.cfg."
    },
    {
        objetivo: "202.3",
        text: "Preparas una imagen ISO que debe arrancar con ISOLINUX en equipos BIOS. ¿Qué archivos son propios de ISOLINUX? (Elige DOS)",
        options: [
            "isolinux.bin",
            "isolinux.cfg",
            "pxelinux.0",
            "grubx64.efi",
            "extlinux.conf"
        ],
        correct: [0, 1],
        justification: "isolinux.bin es el cargador El Torito e isolinux.cfg su configuración. pxelinux.0 es para arranque por red, grubx64.efi es GRUB para UEFI y extlinux.conf es la configuración de EXTLINUX."
    },
    {
        objetivo: "202.3",
        text: "Configuras arranque PXE para clientes UEFI con Secure Boot activado. ¿Qué archivo debe entregar primero el servidor (opción filename del DHCP) para que el firmware acepte la cadena de arranque?",
        options: [
            "uefi/shim.efi",
            "uefi/grubx64.efi",
            "pxelinux.0",
            "isolinux.bin"
        ],
        correct: 0,
        justification: "shim.efi está firmado con la clave de Microsoft que el firmware reconoce y verifica a su vez grubx64.efi, firmado por la distribución. pxelinux.0 e isolinux.bin solo sirven para BIOS."
    },
    {
        objetivo: "202.3",
        text: "¿Qué gestor de arranque se usa habitualmente en sistemas embebidos y placas ARM (por ejemplo, routers o placas de desarrollo)?",
        options: [
            "U-Boot",
            "systemd-boot",
            "ISOLINUX",
            "GRUB Legacy"
        ],
        correct: 0,
        justification: "Das U-Boot es el cargador de referencia para sistemas embebidos (ARM, MIPS, PowerPC...). systemd-boot solo funciona sobre firmware UEFI e ISOLINUX es para medios ópticos."
    }
]);
