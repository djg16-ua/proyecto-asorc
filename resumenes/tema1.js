registrarResumen(1, {
    intro: "Este tema recorre el arranque completo de Linux: firmware (BIOS/UEFI), gestor de arranque (GRUB Legacy, GRUB 2 y alternativos como SYSLINUX, PXELINUX, systemd-boot o U-Boot), kernel e initramfs y, por último, el sistema de inicio (SysV init, systemd y el histórico Upstart). También cubre cómo recuperar un sistema que no arranca: editar GRUB, modos rescue/emergency, medio live, fsck y chroot. Pertenece al examen 201 (objetivos 202.1, 202.2 y 202.3, peso total 9), así que cuenta con unas 9 preguntas de las 60.",
    secciones: [
        {
            titulo: "Panorama del arranque y mensajes de inicio",
            objetivo: "202.2",
            bloques: [
                "El arranque es una cadena: firmware (BIOS o UEFI) → gestor de arranque (GRUB u otro) → kernel + initrd/initramfs → PID 1 (init/systemd) → servicios → login. El firmware detecta y comprueba el hardware; el gestor localiza y carga el kernel; el kernel inicializa dispositivos y monta la raíz; init levanta los servicios.",
                { lista: [
                    "Firmware: POST y búsqueda del dispositivo de arranque según el orden configurado.",
                    "Gestor de arranque: muestra el menú, carga kernel e initrd en memoria y les pasa parámetros.",
                    "Kernel: detecta e inicializa hardware, usa el initramfs para cargar módulos (disco, LVM, RAID, cifrado) y monta la raíz real.",
                    "PID 1: arranca demonios y servicios hasta alcanzar el runlevel o target por defecto."
                ] },
                "Los mensajes del kernel se guardan en el kernel ring buffer, un búfer circular donde los mensajes nuevos acaban sobrescribiendo a los antiguos. Con systemd, el journal guarda además los registros de cada arranque.",
                { codigo: "dmesg | less              # mensajes del kernel (ring buffer)\ndmesg -T | tail -50       # con marcas de tiempo legibles\njournalctl -k -b          # solo kernel, arranque actual\njournalctl -b -1          # arranque anterior (si el journal es persistente)\njournalctl --list-boots   # arranques registrados\nsystemctl --failed        # unidades que fallaron" },
                "Algunas distribuciones guardan también `/var/log/boot.log` o `/var/log/boot`. Las opciones `quiet` y `splash` de la línea del kernel ocultan mensajes: quitarlas al editar GRUB ayuda a diagnosticar.",
                { clave: "El firmware no es el kernel y el bootloader no sustituye a init. Saber en qué eslabón se corta la cadena es la mitad del diagnóstico." }
            ]
        },
        {
            titulo: "BIOS, POST y MBR",
            objetivo: "202.2",
            bloques: [
                "La BIOS ejecuta el POST (Power-On Self Test) y recorre el orden de arranque (disco, USB, CD/DVD, red). En un disco con particionado MBR lee el primer sector del disco (512 bytes): contiene el código de arranque inicial (446 bytes), la tabla de 4 particiones primarias (64 bytes) y la firma 0x55AA.",
                "Como ese código es diminuto, los gestores trabajan por etapas: la etapa 1 en el MBR carga etapas posteriores (en GRUB 2, `core.img` en el hueco tras el MBR o en una partición BIOS boot en discos GPT) que ya entienden sistemas de archivos y leen `/boot/grub/`.",
                "Chainloading: el gestor no arranca un kernel sino que cede el control a otro gestor (por ejemplo, al de Windows en el sector de arranque de su partición). Útil en arranque dual.",
                { clave: "El MBR está en el primer sector del DISCO, no de una partición. El gestor puede instalarse en el MBR (`/dev/sda`) o en el sector de arranque de una partición (`/dev/sda1`); también en dispositivos extraíbles (USB)." }
            ]
        },
        {
            titulo: "UEFI, ESP, NVMe y Secure Boot",
            objetivo: "202.2",
            bloques: [
                "UEFI no ejecuta código de un sector: tiene su propio gestor de arranque, con entradas guardadas en NVRAM, que lanza ejecutables `.efi` almacenados en la ESP (EFI System Partition). La ESP es una partición FAT (normalmente FAT32, tipo EF00 en GPT) que Linux monta en `/boot/efi`. Dentro hay un directorio por sistema: `/boot/efi/EFI/debian/grubx64.efi`, `/boot/efi/EFI/fedora/shimx64.efi`, y el cargador por defecto `EFI/BOOT/BOOTX64.EFI`.",
                { tabla: { cabecera: ["Aspecto", "BIOS + MBR", "UEFI + ESP"], filas: [
                    ["Qué se ejecuta", "Código del primer sector del disco", "Binarios .efi desde la ESP"],
                    ["Entradas de arranque", "Orden de dispositivos en la BIOS", "Entradas en NVRAM (efibootmgr)"],
                    ["Particionado típico", "MBR (máx. 2 TiB, 4 primarias)", "GPT (aunque UEFI y GPT son cosas distintas)"],
                    ["Instalación de GRUB", "grub-install /dev/sda escribe en el MBR", "grub-install copia .efi a la ESP y registra entrada"],
                    ["Seguridad", "No verifica firmas", "Secure Boot verifica firmas"]
                ] } },
                { codigo: "ls /sys/firmware/efi      # si existe, se arrancó en modo UEFI\nfindmnt /boot/efi         # comprobar que la ESP está montada\nefibootmgr -v             # listar entradas y BootOrder\nefibootmgr -o 0001,0000   # cambiar el orden de arranque\nefibootmgr -c -d /dev/nvme0n1 -p 1 -L Linux -l '\\EFI\\debian\\grubx64.efi'  # crear entrada" },
                "Shell UEFI: muchos firmwares incluyen un intérprete propio (Shell.efi) desde el que se pueden listar dispositivos (`map`), navegar por la ESP (`fs0:`, `ls`) y lanzar a mano un .efi, por ejemplo `fs0:\\EFI\\debian\\grubx64.efi`. Sirve para arrancar cuando la entrada de NVRAM se ha perdido.",
                "Arranque NVMe: los SSD NVMe se nombran `/dev/nvme0n1` (controlador 0, namespace 1) y sus particiones `/dev/nvme0n1p1`. El firmware debe soportar NVMe (en la práctica, UEFI); el initramfs debe incluir el módulo `nvme`.",
                "Secure Boot: el firmware solo ejecuta binarios firmados con claves que conoce. Opciones: desactivarlo, firmar tus propios binarios o usar un cargador intermedio firmado. `shim.efi` (Fedora/Red Hat, el más usado) está firmado por Microsoft y carga después `grubx64.efi` del mismo directorio; PreLoader es la alternativa de la Linux Foundation.",
                { aviso: "Secure Boot no cifra nada y no sustituye a las actualizaciones: solo garantiza que la cadena de arranque está firmada." }
            ]
        },
        {
            titulo: "GRUB Legacy",
            objetivo: "202.2",
            bloques: [
                "GRUB Legacy (versión 0.9x) sustituyó a LILO. Su configuración se edita a mano en `/boot/grub/menu.lst` (Debian/SUSE) o `/boot/grub/grub.conf` (Red Hat). Discos y particiones se numeran desde 0: `(hd0,0)` es el primer disco, primera partición.",
                { codigo: "default 0                  # entrada por defecto (la primera)\ntimeout 10                 # segundos de espera\nfallback 1                 # entrada si falla la default\nsplashimage (hd0,0)/grub/splash.xpm.gz\nhiddenmenu                 # ocultar el menú\n\ntitle Linux\n    root (hd0,0)           # partición donde están kernel e initrd\n    kernel /vmlinuz root=/dev/sda2 ro quiet\n    initrd /initrd.img\n\ntitle Windows\n    rootnoverify (hd0,1)   # no intenta montar el FS\n    chainloader +1         # cede el control al sector de arranque" },
                "Instalación: `grub-install /dev/sda`, o desde la shell de GRUB Legacy con `root (hd0,0)` y `setup (hd0)`. Con `find /boot/grub/stage1` se localiza qué partición contiene los ficheros.",
                "En el menú: `e` edita la entrada, `a` añade parámetros a la línea kernel, `c` abre la línea de comandos, `b` arranca la entrada editada, `p` pide contraseña si está protegida.",
                { aviso: "En GRUB Legacy los cambios en menu.lst se aplican directamente (no hay que regenerar nada). En GRUB 2 es al revés: no se edita grub.cfg." }
            ]
        },
        {
            titulo: "GRUB 2: configuración y comandos",
            objetivo: "202.2",
            bloques: [
                "GRUB 2 genera `/boot/grub/grub.cfg` (en Red Hat `/boot/grub2/grub.cfg`; en UEFI a veces dentro de la ESP). Ese fichero NO se edita a mano: se modifican `/etc/default/grub` (opciones generales) y los scripts de `/etc/grub.d/` (00_header, 10_linux, 30_os-prober, 40_custom para entradas propias) y se regenera.",
                { codigo: "# /etc/default/grub\nGRUB_DEFAULT=0\nGRUB_TIMEOUT=5\nGRUB_CMDLINE_LINUX_DEFAULT=\"quiet splash\"\nGRUB_CMDLINE_LINUX=\"\"           # parámetros para todas las entradas\nGRUB_DISABLE_RECOVERY=\"false\"\n\n# Regenerar configuración\ngrub-mkconfig -o /boot/grub/grub.cfg      # general\nupdate-grub                               # envoltorio Debian/Ubuntu\ngrub2-mkconfig -o /boot/grub2/grub.cfg    # Red Hat/CentOS" },
                { codigo: "# Entrada típica (en grub.cfg o en /etc/grub.d/40_custom)\nmenuentry \"Linux\" {\n    insmod ext2\n    set root=(hd0,1)              # primer disco, PRIMERA partición\n    linux /vmlinuz root=/dev/sda1 ro\n    initrd /initrd.img\n}\nmenuentry \"Windows\" {\n    set root=(hd0,2)\n    chainloader +1\n}" },
                { tabla: { cabecera: ["Concepto", "GRUB Legacy", "GRUB 2"], filas: [
                    ["Fichero", "menu.lst / grub.conf (se edita)", "grub.cfg generado desde /etc/default/grub y /etc/grub.d/"],
                    ["Entrada", "title", "menuentry { ... }"],
                    ["Kernel", "kernel", "linux (linux16/linuxefi en algunas distros)"],
                    ["Partición raíz de GRUB", "root (hd0,0)", "set root=(hd0,1)"],
                    ["Numeración", "discos y particiones desde 0", "discos desde 0, particiones desde 1"],
                    ["Extras", "-", "módulos (insmod), scripts, variables, UUID, LVM/RAID"]
                ] } },
                "Instalar vs. configurar: `grub-install` escribe el cargador (en el MBR en BIOS, o en la ESP en UEFI); `grub-mkconfig` solo genera el fichero de menú. Tras un cambio en `/etc/default/grub` basta con regenerar; tras sobrescribir el MBR (por ejemplo, al reinstalar Windows) hay que reinstalar.",
                { codigo: "grub-install /dev/sda                                   # BIOS: en el MBR del disco\ngrub-install --target=x86_64-efi --efi-directory=/boot/efi --bootloader-id=debian   # UEFI\ngrub-install --boot-directory=/mnt/usb/boot /dev/sdb    # en un USB" },
                { clave: "Preguntas típicas: qué fichero se edita para cambiar el timeout (`/etc/default/grub`), qué orden aplica el cambio (`grub-mkconfig -o` o `update-grub`), y que `(hd0,1)` en GRUB 2 equivale a `(hd0,0)` en Legacy." }
            ]
        },
        {
            titulo: "La shell de GRUB y modificar el arranque",
            objetivo: "202.2",
            bloques: [
                "Desde el menú de GRUB 2: `e` edita la entrada (los cambios valen solo para ese arranque; se arranca con Ctrl+X o F10) y `c` abre la shell de GRUB. Si GRUB no encuentra su configuración, cae directamente en el prompt `grub>` o, si ni siquiera encuentra sus módulos, en `grub rescue>`.",
                { codigo: "grub> ls                              # discos y particiones: (hd0) (hd0,msdos1) ...\ngrub> ls (hd0,1)/                     # contenido de una partición\ngrub> set root=(hd0,1)\ngrub> linux /vmlinuz root=/dev/sda1 ro single\ngrub> initrd /initrd.img\ngrub> boot\n\ngrub rescue> set prefix=(hd0,1)/boot/grub\ngrub rescue> insmod normal\ngrub rescue> normal                   # vuelve al menú normal" },
                "Parámetros útiles que se añaden a la línea `linux` (o `kernel` en Legacy): `single`, `1` o `S` (monousuario en SysV), `systemd.unit=rescue.target`, `systemd.unit=emergency.target`, `init=/bin/bash` (salta init por completo, raíz en solo lectura), `rd.break` (para en el initramfs en Red Hat), quitar `quiet`.",
                { clave: "Editar la entrada en el menú NO modifica `/etc/default/grub` ni `grub.cfg`: es temporal. Para hacerlo permanente hay que editar `/etc/default/grub` y regenerar." }
            ]
        },
        {
            titulo: "Kernel, initrd/initramfs y contenido de /boot",
            objetivo: "202.2",
            bloques: [
                "El gestor carga en memoria el kernel (`vmlinuz-VERSION`, comprimido) y la imagen inicial (`initrd.img-VERSION` o `initramfs-VERSION.img`). El initramfs es un pequeño sistema de archivos en RAM (cpio comprimido) con los módulos y scripts necesarios para montar la raíz real (controladores de disco, LVM, RAID, LUKS, NFS). Después se pasa el control a `/sbin/init` de la raíz real.",
                { tabla: { cabecera: ["Ruta", "Contenido"], filas: [
                    ["/boot/vmlinuz-*", "Imagen del kernel"],
                    ["/boot/initrd.img-* o initramfs-*.img", "Imagen RAM inicial"],
                    ["/boot/System.map-*", "Tabla de símbolos del kernel"],
                    ["/boot/config-*", "Configuración con la que se compiló el kernel"],
                    ["/boot/grub/ (o /boot/grub2/)", "grub.cfg, módulos (i386-pc/, x86_64-efi/), fuentes, grubenv"],
                    ["/boot/efi/", "Punto de montaje de la ESP (EFI/DISTRO/*.efi)"]
                ] } },
                { codigo: "uname -r                                  # versión del kernel en uso\nls /boot                                  # kernels e initrd instalados\nupdate-initramfs -u -k $(uname -r)        # regenerar initramfs (Debian)\ndracut -f                                 # regenerar initramfs (Red Hat)\nmkinitrd                                  # herramienta antigua" },
                "El kernel busca el primer proceso en `/sbin/init`, `/etc/init`, `/bin/init` y finalmente `/bin/sh` (se puede forzar con `init=`). Si no encuentra ninguno ni puede montar la raíz, se produce un kernel panic (por ejemplo, `VFS: Unable to mount root fs`).",
                { aviso: "Al actualizar el kernel conserva el anterior en el menú: si el nuevo falla, basta con elegir la versión previa en GRUB." }
            ]
        },
        {
            titulo: "SysV init: runlevels e /etc/inittab",
            objetivo: "202.1",
            bloques: [
                "En SysV init, PID 1 lee `/etc/inittab` y arranca el conjunto de servicios del runlevel por defecto. Formato de línea: `id:runlevels:acción:proceso`.",
                { codigo: "id:3:initdefault:                         # runlevel por defecto = 3\nsi::sysinit:/etc/rc.d/rc.sysinit          # tareas tempranas\nl3:3:wait:/etc/rc.d/rc 3                  # scripts del runlevel 3\nca::ctrlaltdel:/sbin/shutdown -t3 -r now  # Ctrl+Alt+Supr\n1:2345:respawn:/sbin/mingetty tty1        # consola, se relanza si muere" },
                { tabla: { cabecera: ["Acción", "Significado"], filas: [
                    ["initdefault", "Fija el runlevel de arranque (sin proceso)"],
                    ["sysinit", "Se ejecuta al arrancar, antes que boot/bootwait"],
                    ["boot / bootwait", "Durante el arranque (bootwait espera a que termine)"],
                    ["wait", "Se ejecuta al entrar en el runlevel y se espera a que acabe"],
                    ["once", "Se ejecuta una vez al entrar en el runlevel, sin esperar"],
                    ["respawn", "Se relanza cada vez que termina (getty)"],
                    ["ctrlaltdel", "Al pulsar Ctrl+Alt+Supr"],
                    ["powerfail / powerwait", "Aviso de fallo eléctrico (SAI)"]
                ] } },
                { tabla: { cabecera: ["Runlevel", "Uso habitual"], filas: [
                    ["0", "Apagar"],
                    ["1 (S, s)", "Monousuario / mantenimiento, sin red"],
                    ["2", "Multiusuario (en Debian, el nivel normal, con gráfico)"],
                    ["3", "Multiusuario en modo texto con red (Red Hat)"],
                    ["4", "Sin definir, personalizable"],
                    ["5", "Multiusuario gráfico (Red Hat)"],
                    ["6", "Reiniciar"]
                ] } },
                { codigo: "runlevel        # 'N 3' = no hubo nivel anterior, actual 3\nwho -r          # runlevel actual\ninit 1          # pasar a monousuario\ntelinit 5       # igual que init 5 (telinit es enlace a init)\ntelinit q       # releer /etc/inittab sin cambiar de nivel" },
                { clave: "`runlevel` muestra DOS valores: anterior y actual; `N` significa que no hubo anterior. 0 = apagar, 1 = monousuario, 6 = reiniciar son universales; 2, 3 y 5 cambian según la distribución." }
            ]
        },
        {
            titulo: "SysV init: scripts, enlaces S/K, chkconfig, update-rc.d y LSB",
            objetivo: "202.1",
            bloques: [
                "Los scripts de servicio viven en `/etc/init.d/` (en Red Hat `/etc/rc.d/init.d/`, con `/etc/init.d` como enlace) y aceptan `start`, `stop`, `restart`, `reload`, `status`. Cada runlevel tiene un directorio `/etc/rcN.d/` (o `/etc/rc.d/rcN.d/`) con enlaces simbólicos: `S` = start, `K` = kill (parar), y el número fija el orden (de menor a mayor). Al entrar en un nivel se ejecutan primero los K y luego los S.",
                { codigo: "ls /etc/rc3.d/\n# K20nfs  S10network  S55sshd  S99local\n/etc/init.d/sshd restart          # usar el script directamente\nservice sshd status               # envoltorio portable\n\n# Red Hat clásico\nchkconfig --list sshd             # sshd 0:off 1:off 2:on 3:on 4:on 5:on 6:off\nchkconfig --level 35 sshd on\nchkconfig --add miservicio        # crea enlaces según cabecera del script\n\n# Debian clásico\nupdate-rc.d apache2 defaults      # enlaces S en 2-5 y K en 0,1,6\nupdate-rc.d apache2 disable\nupdate-rc.d -f apache2 remove     # borra enlaces (-f si el script aún existe)" },
                "LSB (Linux Standard Base) define una cabecera estándar en los scripts de init y los códigos de salida/acciones obligatorias. `insserv`, `chkconfig` y `update-rc.d` la leen para calcular dependencias y orden:",
                { codigo: "### BEGIN INIT INFO\n# Provides:          miservicio\n# Required-Start:    $network $remote_fs\n# Required-Stop:     $network $remote_fs\n# Default-Start:     2 3 4 5\n# Default-Stop:      0 1 6\n# Short-Description: Servicio de ejemplo\n### END INIT INFO" },
                "`/etc/rc.local` (o `/etc/rc.d/rc.local`) es un script que se ejecuta al final del arranque para órdenes locales; systemd lo soporta como compatibilidad si es ejecutable.",
                { aviso: "chkconfig = familia Red Hat; update-rc.d = familia Debian. Ninguno arranca el servicio en ese momento: solo gestionan los enlaces para futuros arranques." }
            ]
        },
        {
            titulo: "systemd: unidades, directorios y targets",
            objetivo: "202.1",
            bloques: [
                "systemd es el PID 1 en las distribuciones actuales. Gestiona unidades: `.service`, `.socket`, `.target`, `.mount`, `.automount`, `.device`, `.path`, `.timer`, `.swap`, `.slice`, `.scope` (y la antigua `.snapshot`). Arranca en paralelo según dependencias.",
                { tabla: { cabecera: ["Directorio", "Contenido", "Prioridad"], filas: [
                    ["/etc/systemd/system/", "Unidades y overrides del administrador, enlaces de enable", "La más alta"],
                    ["/run/systemd/system/", "Unidades generadas en tiempo de ejecución (volátil)", "Media"],
                    ["/usr/lib/systemd/system/ (o /lib/systemd/system/)", "Unidades instaladas por los paquetes (no editar)", "La más baja"]
                ] } },
                { codigo: "[Unit]\nDescription=Servidor de ejemplo\nAfter=network.target          # orden: después de...\nWants=network-online.target    # dependencia débil\n\n[Service]\nType=simple\nExecStart=/usr/local/bin/servidor\nRestart=on-failure\n\n[Install]\nWantedBy=multi-user.target     # enable crea el enlace en multi-user.target.wants/" },
                "Dependencias: `Requires=` es fuerte (si la otra falla, esta también); `Wants=` es débil; `After=`/`Before=` solo ordenan, no arrancan nada; `Conflicts=` impide la coexistencia. `WantedBy=` en [Install] dice dónde se engancha la unidad al hacer `enable`.",
                { tabla: { cabecera: ["Runlevel SysV", "Target systemd"], filas: [
                    ["0", "poweroff.target (runlevel0.target)"],
                    ["1, S", "rescue.target (runlevel1.target)"],
                    ["2, 3, 4", "multi-user.target"],
                    ["5", "graphical.target (runlevel5.target)"],
                    ["6", "reboot.target (runlevel6.target)"],
                    ["-", "emergency.target (sin equivalente exacto)"]
                ] } },
                "El target por defecto es el enlace `/etc/systemd/system/default.target`.",
                { aviso: "Para modificar una unidad de paquete no edites `/usr/lib/systemd/system/`: usa `systemctl edit unidad` (crea un drop-in en `/etc/systemd/system/unidad.d/override.conf`) o copia la unidad a `/etc/systemd/system/`. Después `systemctl daemon-reload`." }
            ]
        },
        {
            titulo: "systemctl y systemd-delta",
            objetivo: "202.1",
            bloques: [
                { codigo: "systemctl status sshd.service       # estado, PID y últimas líneas de log\nsystemctl start|stop|restart sshd   # acción inmediata\nsystemctl reload sshd               # releer configuración sin parar\nsystemctl enable sshd               # arrancar en futuros arranques\nsystemctl enable --now sshd         # enable + start\nsystemctl disable sshd\nsystemctl mask sshd                 # enlace a /dev/null: no arranca ni a mano\nsystemctl is-enabled sshd; systemctl is-active sshd\nsystemctl list-units --type=service\nsystemctl list-unit-files --state=enabled\nsystemctl list-dependencies graphical.target\nsystemctl get-default\nsystemctl set-default multi-user.target   # futuros arranques\nsystemctl isolate rescue.target           # cambiar YA (como telinit)\nsystemctl rescue | emergency | reboot | poweroff\nsystemctl daemon-reload             # releer ficheros de unidad\nsystemd-delta                       # unidades sobrescritas/extendidas\nsystemd-delta --type=overridden" },
                "`systemd-delta` lista qué ficheros de configuración de `/etc` o `/run` sobrescriben (`[OVERRIDDEN]`), extienden (`[EXTENDED]`), enmascaran (`[MASKED]`) o redirigen a los de `/usr/lib`. Es la forma rápida de ver qué ha tocado el administrador.",
                { clave: "`enable` no equivale a `start`; `set-default` afecta al próximo arranque e `isolate` cambia el estado actual; `mask` es más fuerte que `disable`. Con systemd, `runlevel`, `init N` y `telinit N` siguen funcionando por compatibilidad." }
            ]
        },
        {
            titulo: "Upstart (histórico)",
            objetivo: "202.1",
            bloques: [
                "Upstart (Ubuntu hasta 14.10, RHEL 6) era un init basado en eventos. Sus trabajos (jobs) se definen en `/etc/init/*.conf` (no confundir con `/etc/init.d/` de SysV) y se controlan con `start`, `stop`, `status` e `initctl list`.",
                { codigo: "# /etc/init/tty1.conf\nstart on runlevel [2345]\nstop on runlevel [!2345]\nrespawn\nexec /sbin/getty -8 38400 tty1" },
                { aviso: "Upstart ya no se usa en distribuciones actuales (todas migraron a systemd) y no aparece en los objetivos v4.5; basta con reconocerlo." }
            ]
        },
        {
            titulo: "Recuperación: rescue, emergency, medio live, fsck y chroot",
            objetivo: "202.2",
            bloques: [
                "Lo primero es localizar dónde falla: ¿no aparece GRUB? (firmware, MBR/ESP, orden de arranque) ¿GRUB aparece pero el kernel no arranca? (parámetros, kernel/initrd dañados) ¿el kernel arranca pero no monta la raíz? (initramfs sin módulo, `root=` erróneo, FS dañado, `/etc/fstab`) ¿init falla? (servicios, unidades).",
                { tabla: { cabecera: ["Modo", "Qué hace", "Cómo entrar"], filas: [
                    ["rescue.target", "Monousuario: monta todos los FS locales, servicios básicos, sin red; pide contraseña de root", "systemd.unit=rescue.target, single, 1, systemctl rescue"],
                    ["emergency.target", "Mínimo: raíz en solo lectura, nada más montado; pide contraseña de root", "systemd.unit=emergency.target, emergency, systemctl emergency"],
                    ["init=/bin/bash", "Shell sin init ni contraseña; raíz en solo lectura", "Parámetro del kernel"]
                ] } },
                { codigo: "# En emergency o init=/bin/bash la raíz está en solo lectura\nmount -o remount,rw /\n\n# Raíz dañada: arrancar desde un live USB/CD de rescate\nlsblk -f                      # identificar particiones y FS\nblkid\nfsck -f /dev/sda2             # SOLO con el FS desmontado\n\n# Reparar GRUB desde el medio live con chroot\nmount /dev/sda2 /mnt\nmount /dev/sda1 /mnt/boot/efi          # si es UEFI\nfor d in dev proc sys run; do mount --bind /$d /mnt/$d; done\nchroot /mnt\ngrub-install /dev/sda                  # o la variante UEFI\nupdate-grub                            # o grub-mkconfig -o ...\nexit; umount -R /mnt" },
                "`fsck` es un frontal que llama al comprobador del tipo de sistema de archivos (`e2fsck` para ext2/3/4, `fsck.vfat`); XFS usa `xfs_repair`. Un error en `/etc/fstab` (UUID cambiado, disco ausente) suele dejar el sistema en emergency mode: corrígelo tras remontar la raíz en escritura, o añade `nofail` a montajes no críticos.",
                { clave: "Nunca ejecutar `fsck` de reparación sobre un FS montado en escritura. rescue.target monta más cosas que emergency.target; ambos piden la contraseña de root." }
            ]
        },
        {
            titulo: "Gestores alternativos: SYSLINUX, ISOLINUX, EXTLINUX, PXE, systemd-boot, U-Boot",
            objetivo: "202.3",
            bloques: [
                { tabla: { cabecera: ["Cargador", "Uso", "Ficheros clave"], filas: [
                    ["SYSLINUX", "Arrancar desde FS FAT (USB, disquetes)", "syslinux.cfg, orden syslinux /dev/sdb1"],
                    ["EXTLINUX", "Arrancar desde ext2/3/4, Btrfs, XFS", "extlinux.conf, orden extlinux --install /boot"],
                    ["ISOLINUX", "CD/DVD e imágenes ISO (ISO 9660)", "isolinux.bin, isolinux.cfg, isohdpfx.bin"],
                    ["PXELINUX", "Arranque por red (PXE + TFTP)", "pxelinux.0, pxelinux.cfg/"],
                    ["MEMDISK", "Emular un disco/disquete en RAM para imágenes antiguas", "memdisk"],
                    ["systemd-boot", "Gestor solo UEFI, sencillo, sin menú complejo", "ESP/loader/loader.conf, loader/entries/*.conf, bootctl"],
                    ["U-Boot", "Sistemas embebidos y ARM (Raspberry Pi, routers)", "boot.scr, variables de entorno"],
                    ["LILO", "Histórico; había que reejecutar lilo tras cada cambio", "/etc/lilo.conf"]
                ] } },
                "ISO híbridas: `isohdpfx.bin` es el MBR que permite que una imagen ISOLINUX arranque también copiada con dd a un USB (`isohybrid`). `efiboot.img` es una pequeña imagen FAT dentro de la ISO que contiene el cargador EFI, para que el CD/ISO arranque en UEFI (El Torito).",
                { codigo: "# syslinux.cfg / isolinux.cfg / pxelinux.cfg/default\nDEFAULT linux\nPROMPT 1\nTIMEOUT 50          # en décimas de segundo (5 s)\nLABEL linux\n    KERNEL vmlinuz\n    APPEND initrd=initrd.img root=/dev/sda1 ro" },
                "PXE en BIOS: la tarjeta de red pide IP por DHCP; el servidor DHCP indica el servidor TFTP (`next-server`) y el fichero de arranque (`filename \"pxelinux.0\"`). El cliente descarga `pxelinux.0` por TFTP y este busca su configuración en `pxelinux.cfg/` probando, en orden: el UUID del cliente, la MAC con prefijo de tipo (`01-aa-bb-cc-dd-ee-ff`), la IP en hexadecimal recortándola por la derecha (`C0A8010A`, `C0A801`...) y finalmente `default`.",
                "PXE en UEFI: el DHCP entrega un binario EFI en vez de pxelinux.0, normalmente `shim.efi` (firmado, para Secure Boot) que carga `grubx64.efi` desde el directorio `uefi/` del servidor TFTP; luego GRUB lee su grub.cfg. También existe `syslinux.efi`. El servidor DHCP distingue a los clientes por la arquitectura que anuncian (opción 93).",
                { clave: "Asocia cada variante con su medio: SYSLINUX = FAT, EXTLINUX = ext, ISOLINUX = CD/ISO (isolinux.bin + isolinux.cfg), PXELINUX = red (pxelinux.0 + pxelinux.cfg/). PXE necesita DHCP + TFTP; TFTP transfiere ficheros, no es un cargador." }
            ]
        }
    ],
    comandos: [
        ["dmesg -T", "Mensajes del kernel (ring buffer) con hora legible"],
        ["journalctl -b / -b -1 / -k", "Journal del arranque actual / anterior / solo kernel"],
        ["efibootmgr -v", "Ver entradas UEFI y BootOrder (-o cambia orden, -c crea entrada, -b N -B borra)"],
        ["grub-install /dev/sda", "Instalar GRUB en el MBR (BIOS); con --target=x86_64-efi --efi-directory=/boot/efi en UEFI"],
        ["grub-mkconfig -o /boot/grub/grub.cfg", "Regenerar la configuración de GRUB 2"],
        ["update-grub", "Envoltorio de grub-mkconfig en Debian/Ubuntu"],
        ["grub2-mkconfig -o /boot/grub2/grub.cfg", "Lo mismo en Red Hat/CentOS"],
        ["grub> ls / set root= / linux / initrd / boot", "Arrancar a mano desde la shell de GRUB 2"],
        ["grub> root (hd0,0) + setup (hd0)", "Instalar GRUB Legacy desde su shell"],
        ["update-initramfs -u", "Regenerar el initramfs (Debian); en Red Hat dracut -f"],
        ["uname -r", "Versión del kernel en ejecución"],
        ["runlevel", "Runlevel anterior y actual (N = ninguno anterior)"],
        ["who -r", "Runlevel actual"],
        ["init N / telinit N", "Cambiar de runlevel (telinit q relee inittab)"],
        ["service nombre start|stop|status", "Controlar un servicio SysV (o systemd por compatibilidad)"],
        ["chkconfig --list / --level 35 svc on", "Gestionar enlaces de arranque (Red Hat clásico)"],
        ["update-rc.d svc defaults|remove|disable", "Gestionar enlaces de arranque (Debian clásico)"],
        ["systemctl start|stop|restart|reload svc", "Actuar sobre un servicio ahora"],
        ["systemctl enable|disable [--now] svc", "Arrancar o no en futuros arranques"],
        ["systemctl mask|unmask svc", "Bloquear totalmente una unidad (enlace a /dev/null)"],
        ["systemctl status svc", "Estado, PID y últimos logs"],
        ["systemctl list-units / list-unit-files", "Unidades cargadas / instaladas y su estado"],
        ["systemctl get-default / set-default T", "Ver o fijar el target de arranque"],
        ["systemctl isolate T", "Cambiar al target T inmediatamente"],
        ["systemctl rescue / emergency", "Pasar a modo rescate o emergencia"],
        ["systemctl daemon-reload", "Releer ficheros de unidad tras editarlos"],
        ["systemctl edit svc", "Crear un drop-in override en /etc/systemd/system/svc.d/"],
        ["systemd-delta", "Mostrar unidades/configuración sobrescrita o extendida"],
        ["mount -o remount,rw /", "Poner la raíz en lectura/escritura en modo emergencia"],
        ["fsck -f /dev/sdXN", "Comprobar un FS desmontado (e2fsck, xfs_repair según tipo)"],
        ["lsblk -f / blkid", "Identificar particiones, FS y UUID"],
        ["chroot /mnt", "Entrar en el sistema instalado desde un medio de rescate"],
        ["syslinux /dev/sdb1", "Instalar SYSLINUX en una partición FAT"],
        ["extlinux --install /boot", "Instalar EXTLINUX en un FS ext"],
        ["bootctl install / status", "Instalar o consultar systemd-boot"]
    ],
    ficheros: [
        ["/boot/grub/menu.lst, /boot/grub/grub.conf", "Configuración de GRUB Legacy (se edita a mano)"],
        ["/boot/grub/grub.cfg (/boot/grub2/grub.cfg)", "Configuración generada de GRUB 2 (no editar)"],
        ["/etc/default/grub", "Opciones generales de GRUB 2 (timeout, default, parámetros del kernel)"],
        ["/etc/grub.d/", "Scripts que generan grub.cfg; 40_custom para entradas propias"],
        ["/boot/efi/", "Punto de montaje de la ESP (EFI/DISTRO/grubx64.efi, shimx64.efi)"],
        ["/boot/vmlinuz-*, /boot/initrd.img-*", "Kernel e imagen RAM inicial"],
        ["/sys/firmware/efi/", "Existe si el sistema arrancó en modo UEFI"],
        ["/etc/inittab", "Configuración de SysV init: runlevel por defecto y procesos"],
        ["/etc/init.d/", "Scripts de servicios SysV"],
        ["/etc/rc.d/, /etc/rcN.d/", "Enlaces S/K por runlevel (Red Hat: /etc/rc.d/rcN.d/)"],
        ["/etc/rc.local", "Órdenes locales al final del arranque"],
        ["/etc/init/*.conf", "Trabajos de Upstart (histórico)"],
        ["/usr/lib/systemd/system/", "Unidades instaladas por paquetes"],
        ["/etc/systemd/system/", "Unidades y overrides del administrador; default.target"],
        ["/run/systemd/", "Unidades y estado de systemd en tiempo de ejecución"],
        ["/etc/lilo.conf", "Configuración de LILO (histórico)"],
        ["isolinux.bin, isolinux.cfg", "Cargador y configuración de ISOLINUX en CD/ISO"],
        ["isohdpfx.bin, efiboot.img", "MBR para ISO híbridas / imagen FAT con el cargador EFI de la ISO"],
        ["pxelinux.0, pxelinux.cfg/default", "Cargador PXE y su configuración en el servidor TFTP"],
        ["uefi/shim.efi, uefi/grubx64.efi", "Cargador firmado (Secure Boot) y GRUB EFI que este carga"],
        ["loader/loader.conf, loader/entries/", "Configuración de systemd-boot en la ESP"]
    ],
    trampas: [
        "`grub-install` instala el cargador; `grub-mkconfig`/`update-grub` solo regeneran grub.cfg. Cambiar el timeout no requiere grub-install.",
        "En GRUB 2 no se edita grub.cfg: se edita /etc/default/grub (o /etc/grub.d/40_custom) y se regenera.",
        "GRUB Legacy numera particiones desde 0 `(hd0,0)`; GRUB 2 desde 1 `(hd0,1)`. Los discos empiezan en 0 en ambos.",
        "Las directivas `title`/`kernel` son de GRUB Legacy; `menuentry`/`linux`/`set root=` son de GRUB 2.",
        "`systemctl enable` no arranca el servicio ahora (salvo con --now) y `start` no lo hace persistente.",
        "`set-default` cambia el target para el próximo arranque; `isolate` cambia el actual.",
        "`After=` solo ordena; no provoca que se arranque la otra unidad (eso lo hacen Wants=/Requires=).",
        "En `runlevel`, la `N` significa que no hubo runlevel anterior, no que el actual sea desconocido.",
        "Los enlaces `K` paran servicios y se ejecutan antes que los `S`; el número indica el orden.",
        "`/etc/init/` es de Upstart; `/etc/init.d/` es de SysV. Y `/usr/lib/systemd/system` es del paquete: los cambios van en `/etc/systemd/system`.",
        "emergency.target monta solo la raíz (en solo lectura); rescue.target monta todos los FS locales.",
        "El MBR está en el primer sector del disco, no de una partición; UEFI no usa el MBR para arrancar sino la ESP (FAT).",
        "SYSLINUX = FAT, EXTLINUX = ext, ISOLINUX = CD, PXELINUX = red. No los mezcles.",
        "Editar una entrada en el menú de GRUB es temporal: no cambia ningún fichero.",
        "chkconfig es de Red Hat y update-rc.d de Debian; ninguno de los dos arranca el servicio en el momento."
    ],
    repaso: [
        ["¿Qué contiene el MBR y dónde está?", "Primer sector del disco: código de arranque inicial, tabla de particiones y firma 0x55AA"],
        ["¿Dónde se monta la ESP y qué FS usa?", "/boot/efi, FAT (normalmente FAT32)"],
        ["¿Qué orden lista y modifica las entradas de arranque UEFI?", "efibootmgr"],
        ["¿Cómo saber si el sistema arrancó en UEFI?", "Si existe /sys/firmware/efi"],
        ["¿Qué fichero editas para cambiar el timeout de GRUB 2?", "/etc/default/grub (GRUB_TIMEOUT) y luego grub-mkconfig -o /boot/grub/grub.cfg"],
        ["Primera partición del primer disco en GRUB Legacy y GRUB 2", "(hd0,0) y (hd0,1)"],
        ["¿Qué tecla abre la shell de GRUB desde el menú? ¿Y editar?", "c para la shell, e para editar"],
        ["¿Para qué sirve shim.efi?", "Cargador firmado para Secure Boot que carga grubx64.efi"],
        ["¿Qué parámetro del kernel arranca en modo rescate con systemd?", "systemd.unit=rescue.target"],
        ["¿Qué hace la acción respawn en /etc/inittab?", "Relanza el proceso cada vez que termina"],
        ["¿Qué línea fija el runlevel 3 por defecto en SysV?", "id:3:initdefault:"],
        ["¿Qué significa S20network en /etc/rc3.d?", "Enlace que arranca network con orden 20 al entrar en el runlevel 3"],
        ["¿Qué hace telinit q?", "Hace que init relea /etc/inittab"],
        ["Equivalente systemd de los runlevels 3 y 5", "multi-user.target y graphical.target"],
        ["¿Cómo fijar el target por defecto?", "systemctl set-default multi-user.target (enlace /etc/systemd/system/default.target)"],
        ["¿Qué muestra systemd-delta?", "Ficheros de configuración/unidades sobrescritos, extendidos o enmascarados"],
        ["¿Dónde deben ir las unidades modificadas por el administrador?", "/etc/systemd/system/ (o drop-ins con systemctl edit)"],
        ["¿Qué hace la cabecera LSB ### BEGIN INIT INFO?", "Declara dependencias y runlevels por defecto del script de init"],
        ["¿Qué ficheros necesita ISOLINUX?", "isolinux.bin y isolinux.cfg"],
        ["¿Qué servicios necesita PXE?", "DHCP (IP y nombre del fichero) y TFTP (descarga de pxelinux.0 o del .efi)"],
        ["¿En qué orden busca PXELINUX su configuración?", "UUID, MAC (01-...), IP en hexadecimal recortada y default"],
        ["¿Qué gestor de arranque es habitual en ARM/embebidos?", "U-Boot"],
        ["¿Cómo se pone la raíz en escritura en modo emergencia?", "mount -o remount,rw /"],
        ["¿Qué es el initramfs?", "Sistema de archivos en RAM con los módulos y scripts necesarios para montar la raíz real"]
    ]
});
