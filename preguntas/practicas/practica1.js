// Práctica 1: instalación de sistemas, red y gestión de paquetes.
// La opción correcta va siempre la primera: la web baraja las opciones en cada test.
registrarPreguntas("practicas", 101, [
    // ===== P1.1 VirtualBox e instalación =====
    {
        objetivo: "P1.1",
        text: "En la Práctica 1 cada máquina virtual tiene dos adaptadores de red. ¿Qué función cumple el adaptador NAT / Red NAT?",
        options: ["Dar salida a Internet a la máquina virtual", "Comunicar el anfitrión con la máquina virtual en una red privada", "Conectar la máquina directamente a la red física del aula", "Aislar la máquina de cualquier otra red"],
        correct: 0,
        justification: "El adaptador NAT da acceso a Internet (paquetes, actualizaciones). La comunicación privada anfitrión ↔ invitado la da el adaptador solo-anfitrión (Host-Only)."
    },
    {
        objetivo: "P1.1",
        text: "¿Qué tipo de adaptador de VirtualBox crea una red privada entre el anfitrión y las máquinas virtuales, sin salida a Internet?",
        options: ["Solo-anfitrión (Host-Only)", "NAT", "Adaptador puente (Bridged)", "Red interna"],
        correct: 0,
        justification: "Host-Only une al anfitrión con los invitados. En la red interna el anfitrión no participa, y el puente conecta la máquina a la red física."
    },
    {
        objetivo: "P1.1",
        text: "¿Qué diferencia hay entre los modos «NAT» y «Red NAT» de VirtualBox?",
        options: ["En «Red NAT» las máquinas se comunican entre sí; en «NAT», no", "En «NAT» el anfitrión puede hacer ping al invitado y en «Red NAT» no", "«Red NAT» no da acceso a Internet y «NAT» sí", "«NAT» asigna IP públicas y «Red NAT» privadas"],
        correct: 0,
        justification: "Ambos dan salida a Internet, pero en «NAT» cada máquina tiene su propio router virtual aislado, mientras que «Red NAT» las sitúa en una misma red."
    },
    {
        objetivo: "P1.1",
        text: "Al instalar FreeBSD, ¿a qué grupo hay que añadir al usuario para que pueda convertirse en root con `su`?",
        options: ["wheel", "sudo", "admin", "operator"],
        correct: 0,
        justification: "En los sistemas BSD solo los miembros de `wheel` pueden usar `su` para pasar a root."
    },
    {
        objetivo: "P1.1",
        text: "Durante la instalación de FreeBSD con los dos adaptadores, ¿por qué se elige la interfaz `em0` y no `em1`?",
        options: ["Porque em0 es la que tiene acceso a Internet", "Porque em1 no es compatible con DHCP", "Porque em0 es la interfaz de loopback del sistema", "Porque FreeBSD solo permite configurar em0"],
        correct: 0,
        justification: "`em0` es el primer adaptador (NAT). El instalador necesita Internet para descargar componentes; `em1` es la red Host-Only."
    },
    {
        objetivo: "P1.1",
        text: "¿Qué asistente se usa para instalar Arch Linux de forma guiada en la práctica?",
        options: ["archinstall", "Anaconda", "YaST", "bsdinstall"],
        correct: 0,
        justification: "`archinstall` es el instalador guiado oficial de Arch. Anaconda es el de la familia Red Hat, YaST el de openSUSE y `bsdinstall` el de FreeBSD."
    },
    {
        objetivo: "P1.1",
        text: "¿Qué sistema de archivos nativo hay que usar para formatear el disco al instalar Haiku?",
        options: ["BFS", "UFS", "ext4", "Btrfs"],
        correct: 0,
        justification: "Haiku es heredero de BeOS y usa BFS. UFS es propio de los BSD y ext4 y Btrfs de Linux."
    },
    {
        objetivo: "P1.1",
        text: "¿A qué familia pertenece GhostBSD?",
        options: ["BSD", "Debian", "Red Hat", "Arch"],
        correct: 0,
        justification: "GhostBSD es un escritorio basado en FreeBSD: usa `pkg`, `/etc/rc.conf` y el grupo `wheel`."
    },
    {
        objetivo: "P1.1",
        text: "En Linux Mint o Elementary OS la cuenta root está bloqueada tras la instalación. ¿Qué orden le asigna una contraseña?",
        options: ["sudo passwd root", "su - passwd", "sudo useradd root", "sudo gpasswd root"],
        correct: 0,
        justification: "Con `sudo passwd root` se define la contraseña de root y a partir de entonces se puede usar `su -`. `gpasswd` administra grupos."
    },
    {
        objetivo: "P1.1",
        text: "Para que FreeBSD arranque GNOME hay que añadir una línea de `procfs`. ¿En qué fichero?",
        options: ["/etc/fstab", "/etc/rc.conf", "/boot/loader.conf", "/etc/profile"],
        correct: 0,
        justification: "`proc /proc procfs rw 0 0` es un montaje, así que va en `/etc/fstab`. En `/etc/rc.conf` van los servicios (`gdm_enable=\"YES\"`, `dbus_enable=\"YES\"`)."
    },

    // ===== P1.2 Configuración de red =====
    {
        objetivo: "P1.2",
        text: "¿En qué fichero se configuran las interfaces de red en Debian con el método tradicional (sin NetworkManager)?",
        options: ["/etc/network/interfaces", "/etc/sysconfig/network", "/etc/rc.conf", "/etc/netctl/interfaces"],
        correct: 0,
        justification: "Debian usa `/etc/network/interfaces` (ifupdown), y se aplica con `systemctl restart networking`."
    },
    {
        objetivo: "P1.2",
        text: "Observa este fragmento de `/etc/network/interfaces`. ¿Qué hace la primera línea?\n```bash\nauto lo enp0s3 enp0s8\niface enp0s3 inet dhcp\niface enp0s8 inet dhcp\n```",
        options: ["Indica que esas interfaces se levanten automáticamente en el arranque", "Hace que obtengan la IP automáticamente por DHCP", "Crea un puente entre las tres interfaces", "Detecta automáticamente la velocidad de cada tarjeta"],
        correct: 0,
        justification: "`auto` marca las interfaces que se activan en el arranque. El uso de DHCP lo define `inet dhcp` en cada línea `iface`."
    },
    {
        objetivo: "P1.2",
        text: "Quieres que NetworkManager gestione las tarjetas de Debian y evitar conflictos. ¿Qué debe contener `/etc/network/interfaces`?",
        options: ["Solo la configuración de la interfaz de loopback", "Las dos interfaces con `inet manual` y su IP", "Las mismas interfaces configuradas también en nmcli", "Nada: hay que borrar el fichero"],
        correct: 0,
        justification: "NetworkManager ignora las interfaces declaradas en ese fichero, así que se deja solo `lo` y el resto se configura con `nmcli`."
    },
    {
        objetivo: "P1.2",
        text: "¿Qué orden muestra el estado de los dispositivos de red según NetworkManager (conectado, desconectado, tipo y conexión)?",
        options: ["nmcli device status", "nmcli con add", "ip route show", "systemctl status networking"],
        correct: 0,
        justification: "`nmcli device status` lista los dispositivos y su estado; `nmcli con show` lista los perfiles de conexión."
    },
    {
        objetivo: "P1.2",
        text: "¿Qué orden crea con NetworkManager un perfil para `enp0s8` que se active solo al arrancar?",
        options: ["nmcli con add type ethernet ifname enp0s8 con-name enp0s8 autoconnect yes", "nmcli device add type ethernet ifname enp0s8 --permanent", "nmcli con up enp0s8 --permanent", "nmcli con mod enp0s8 ipv4.method auto"],
        correct: 0,
        justification: "`con add` crea el perfil y `autoconnect yes` lo activa en el arranque. `con up` solo activa un perfil que ya existe, y `con mod` modifica uno existente."
    },
    {
        objetivo: "P1.2",
        text: "¿Qué línea configura la interfaz `em1` por DHCP en FreeBSD y en qué fichero va?",
        options: ["ifconfig_em1=\"DHCP\" en /etc/rc.conf", "iface em1 inet dhcp en /etc/network/interfaces", "em1_dhcp=\"YES\" en /boot/loader.conf", "BOOTPROTO=dhcp en /etc/sysconfig/em1"],
        correct: 0,
        justification: "La configuración persistente de FreeBSD, incluida la red, está en `/etc/rc.conf` con variables `ifconfig_<interfaz>`."
    },
    {
        objetivo: "P1.2",
        text: "Tras editar la red en `/etc/rc.conf`, ¿qué orden la aplica sin reiniciar FreeBSD?",
        options: ["service netif restart", "systemctl restart networking", "nmcli con reload", "service network restart"],
        correct: 0,
        justification: "El servicio de FreeBSD se llama `netif`. `systemctl` y `nmcli` son de Linux."
    },
    {
        objetivo: "P1.2",
        text: "¿Qué paquete hay que instalar en Debian para disponer de la orden `ifconfig`?",
        options: ["net-tools", "iproute2", "iputils-ping", "network-manager"],
        correct: 0,
        justification: "`ifconfig`, `route`, `arp` y `netstat` están en `net-tools`, considerado obsoleto. Su sustituto es `iproute2` (`ip`, `ss`)."
    },
    {
        objetivo: "P1.2",
        text: "Desde el anfitrión no puedes hacer ping a Windows Server, pero Windows sí hace ping al anfitrión. ¿Qué hay que hacer?",
        options: ["Permitir el eco ICMPv4 entrante en el Firewall de Windows", "Añadir una puerta de enlace a la tarjeta Host-Only", "Abrir el puerto TCP 7 en el anfitrión", "Cambiar la tarjeta Host-Only a modo NAT"],
        correct: 0,
        justification: "Windows bloquea por defecto el eco entrante. Se habilita «Compartir archivos e impresoras (solicitud de eco - ICMPv4-In)». ICMP no usa puertos."
    },
    {
        objetivo: "P1.2",
        text: "¿Qué orden muestra solo las direcciones IPv4 de las interfaces en Linux?",
        options: ["ip -4 addr", "ip route -4", "ip -4 neigh", "ifconfig -4"],
        correct: 0,
        justification: "`ip -4 addr` filtra las direcciones IPv4. `ip route` muestra rutas y `ip neigh` los vecinos (ARP)."
    },

    // ===== P1.3 Usuarios, privilegios y versiones =====
    {
        objetivo: "P1.3",
        text: "¿Qué orden quita al usuario `alumno` del grupo `wheel` en Rocky Linux?",
        options: ["gpasswd -d alumno wheel", "usermod -aG wheel alumno", "groupdel wheel alumno", "userdel -G wheel alumno"],
        correct: 0,
        justification: "`gpasswd -d usuario grupo` elimina al usuario del grupo. `usermod -aG` hace lo contrario: lo añade."
    },
    {
        objetivo: "P1.3",
        text: "¿Qué grupo da permiso para usar `sudo` en Rocky y Fedora, y cuál en Linux Mint y Elementary OS?",
        options: ["wheel en Rocky y Fedora; sudo en Mint y Elementary", "sudo en Rocky y Fedora; wheel en Mint y Elementary", "root en todos ellos", "admin en Rocky y Fedora; users en Mint y Elementary"],
        correct: 0,
        justification: "La familia Red Hat usa el grupo `wheel` y la familia Debian/Ubuntu el grupo `sudo`."
    },
    {
        objetivo: "P1.3",
        text: "Has quitado a un usuario del grupo `wheel`, pero en su sesión abierta sigue pudiendo usar privilegios de ese grupo. ¿Por qué?",
        options: ["Los grupos se leen al iniciar sesión, así que tiene que cerrarla y volver a entrar", "Hay que ejecutar `systemctl restart wheel`", "`gpasswd` solo surte efecto si el usuario cambia de contraseña", "Falta borrar al usuario de /etc/shadow"],
        correct: 0,
        justification: "Los procesos conservan los grupos con los que empezó la sesión. Por eso en la práctica se reinicia tras el cambio."
    },
    {
        objetivo: "P1.3",
        text: "¿Qué orden comprueba a qué grupos pertenece el usuario `alumno`?",
        options: ["id alumno", "who alumno", "passwd -S alumno", "last alumno"],
        correct: 0,
        justification: "`id` muestra el UID, el GID y todos los grupos. `passwd -S` muestra el estado de la contraseña y `last` los inicios de sesión."
    },
    {
        objetivo: "P1.3",
        text: "¿Qué orden muestra solo la versión del kernel en ejecución?",
        options: ["uname -r", "cat /etc/os-release", "uname -m", "hostnamectl hostname"],
        correct: 0,
        justification: "`uname -r` da la versión (release) del kernel. `/etc/os-release` identifica la distribución y `uname -m` la arquitectura."
    },
    {
        objetivo: "P1.3",
        text: "¿Qué fichero de texto identifica la distribución y su versión tanto en Debian como en Rocky, Arch o FreeBSD?",
        options: ["/etc/os-release", "/etc/debian_version", "/proc/version", "/etc/issue.net"],
        correct: 0,
        justification: "`/etc/os-release` es el fichero estándar y en la práctica se usa en todos. `/proc/version` describe el kernel."
    },
    {
        objetivo: "P1.3",
        text: "¿Qué orden actualiza el sistema base de FreeBSD (no los paquetes)?",
        options: ["freebsd-update fetch install", "pkg upgrade", "pkg update", "portsnap fetch update"],
        correct: 0,
        justification: "`freebsd-update` actualiza kernel y sistema base. `pkg upgrade` actualiza los paquetes de terceros y `pkg update` solo el catálogo."
    },
    {
        objetivo: "P1.3",
        text: "¿Qué dos órdenes de Windows Server muestran la versión del sistema?",
        options: ["systeminfo y winver", "uname y ver-release", "ipconfig y hostname", "winget y regedit"],
        correct: 0,
        justification: "`systeminfo` da un informe completo en consola y `winver` abre una ventana con la versión y la compilación."
    },

    // ===== P1.4 Gestión de paquetes =====
    {
        objetivo: "P1.4",
        text: "¿Qué gestor de paquetes corresponde a openSUSE?",
        options: ["zypper", "dnf", "pacman", "apt"],
        correct: 0,
        justification: "openSUSE usa `zypper` sobre paquetes RPM. `dnf` es de Red Hat/Fedora, `pacman` de Arch y `apt` de Debian."
    },
    {
        objetivo: "P1.4",
        text: "¿Qué orden muestra los repositorios configurados y sus prioridades en Debian y Linux Mint?",
        options: ["apt policy", "apt search", "apt depends", "apt show repos"],
        correct: 0,
        justification: "`apt policy` sin argumentos lista los orígenes y sus prioridades. `apt depends` muestra las dependencias de un paquete."
    },
    {
        objetivo: "P1.4",
        text: "¿Qué orden instala un `.deb` que ya tienes descargado resolviendo además sus dependencias?",
        options: ["apt install ./vscode.deb", "apt install vscode.deb", "dpkg -i --resolve vscode.deb", "apt-get download vscode.deb"],
        correct: 0,
        justification: "El `./` le indica a apt que es un fichero local y no un nombre de paquete. `dpkg -i` lo instala, pero no resuelve dependencias."
    },
    {
        objetivo: "P1.4",
        text: "En Rocky Linux, ¿qué orden muestra las dependencias de `neovim`?",
        options: ["dnf repoquery --requires neovim", "dnf search --requires neovim", "dnf repolist neovim", "dnf depends neovim"],
        correct: 0,
        justification: "`dnf repoquery --requires` consulta lo que necesita un paquete. `dnf depends` no existe (es `apt depends`)."
    },
    {
        objetivo: "P1.4",
        text: "¿Qué repositorio adicional se instala en Rocky con `dnf install epel-release` y qué aporta?",
        options: ["EPEL: paquetes extra mantenidos por la comunidad Fedora", "RPM Fusion: controladores oficiales de Red Hat", "BaseOS: el núcleo mínimo del sistema", "AppStream: aplicaciones propias de Rocky"],
        correct: 0,
        justification: "EPEL = Extra Packages for Enterprise Linux. BaseOS y AppStream ya vienen activados; RPM Fusion se añade aparte para multimedia."
    },
    {
        objetivo: "P1.4",
        text: "¿Por qué no se puede instalar `build-essential` en Rocky o Fedora?",
        options: ["Es un metapaquete propio de Debian y sus derivadas", "Porque requiere una licencia de Red Hat", "Porque solo existe para arquitecturas de 32 bits", "Porque dnf no admite paquetes de compilación"],
        correct: 0,
        justification: "El equivalente en la familia Red Hat son los paquetes sueltos o el grupo «Development Tools»."
    },
    {
        objetivo: "P1.4",
        text: "¿Qué hace `pacman -Syu` en Arch Linux o Manjaro?",
        options: ["Actualiza los repositorios y todos los paquetes", "Busca un paquete en los repositorios", "Desinstala los paquetes que no se usan", "Instala un paquete desde un fichero local"],
        correct: 0,
        justification: "`-S` sincroniza, `y` refresca el catálogo y `u` actualiza lo instalado."
    },
    {
        objetivo: "P1.4",
        text: "¿Qué orden desinstala un paquete en Arch junto con sus dependencias huérfanas y sus ficheros de configuración?",
        options: ["pacman -Rns paquete", "pacman -R paquete", "pacman -Ss paquete", "pacman -Sc paquete"],
        correct: 0,
        justification: "`-R` elimina, `s` quita las dependencias que ya no necesita nadie y `n` no guarda copias de la configuración."
    },
    {
        objetivo: "P1.4",
        text: "En Arch quieres descargar un paquete sin instalarlo y luego instalarlo desde el fichero. ¿Qué dos opciones usas, por orden?",
        options: ["pacman -Sw y después pacman -U", "pacman -Si y después pacman -S", "pacman -Ss y después pacman -R", "pacman -U y después pacman -Sw"],
        correct: 0,
        justification: "`-Sw` descarga a `/var/cache/pacman/pkg/` sin instalar, y `-U` instala desde un fichero local."
    },
    {
        objetivo: "P1.4",
        text: "¿Qué orden de Arch muestra la información de un paquete del repositorio, incluidas sus dependencias?",
        options: ["pacman -Si paquete", "pacman -Ss paquete", "pacman -Sw paquete", "pacman -V paquete"],
        correct: 0,
        justification: "`-Si` = sync info. `-Ss` busca, `-Sw` descarga y `-V` muestra la versión de pacman."
    },
    {
        objetivo: "P1.4",
        text: "¿Qué hace `pkg fetch -d neovim` en FreeBSD?",
        options: ["Descarga neovim y sus dependencias sin instalarlos", "Desinstala neovim y sus dependencias", "Muestra las dependencias de neovim", "Instala neovim y sus dependencias en modo depuración"],
        correct: 0,
        justification: "`pkg fetch` solo descarga, y `-d` incluye las dependencias. Los ficheros quedan en `/var/cache/pkg/` y se instalan con `pkg install <fichero>`."
    },
    {
        objetivo: "P1.4",
        text: "¿Qué orden consulta las dependencias de un paquete en el catálogo remoto de FreeBSD?",
        options: ["pkg rquery \"%dn\" neovim", "pkg search neovim", "pkg -v neovim", "pkg remove -n neovim"],
        correct: 0,
        justification: "`rquery` consulta el catálogo remoto y `%dn` imprime el nombre de cada dependencia. `pkg query` haría lo mismo con los paquetes instalados."
    },
    {
        objetivo: "P1.4",
        text: "En openSUSE, ¿qué orden lista los repositorios configurados?",
        options: ["zypper repos", "zypper search", "zypper info", "zypper repolist"],
        correct: 0,
        justification: "`zypper repos` (o `zypper lr`). `repolist` es de dnf."
    },
    {
        objetivo: "P1.4",
        text: "¿Qué orden de Windows Server descarga el instalador de una aplicación sin instalarla?",
        options: ["winget download paquete", "winget show paquete", "winget source list", "winget install paquete"],
        correct: 0,
        justification: "`winget download` guarda el instalador. `show` muestra los metadatos y `source list` los repositorios."
    },
    {
        objetivo: "P1.4",
        text: "¿Qué gestor de paquetes usa Haiku y qué extensión tienen sus paquetes?",
        options: ["pkgman, con ficheros .hpkg", "pkg, con ficheros .pkg", "pacman, con ficheros .pkg.tar.zst", "dpkg, con ficheros .deb"],
        correct: 0,
        justification: "Haiku usa `pkgman` y paquetes `.hpkg`. `pkg` es de FreeBSD y `.pkg.tar.zst` de Arch."
    },
    {
        objetivo: "P1.4",
        text: "Al instalar PostgreSQL en FreeBSD con `pkg`, ¿qué particularidad hay?",
        options: ["El paquete lleva la versión en el nombre", "Hay que compilarlo siempre desde los ports", "Se instala con el nombre genérico postgresql", "Solo está disponible el cliente"],
        correct: 0,
        justification: "FreeBSD empaqueta cada versión por separado: `postgresql15-server` y `postgresql15-client`."
    }
]);
