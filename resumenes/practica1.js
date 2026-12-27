registrarResumen(101, {
    intro: "Instalar varios sistemas en VirtualBox, ponerles red y manejar sus gestores de paquetes. Lo más preguntable es la equivalencia entre sistemas: qué fichero configura la red en cada uno, qué grupo da privilegios y cómo se busca, instala o descarga un paquete con apt, dnf, pacman, zypper, pkg y winget.",
    secciones: [
        {
            titulo: "Redes de VirtualBox",
            objetivo: "P1.1",
            bloques: [
                "Cada máquina lleva dos adaptadores: uno para salir a Internet y otro para hablar con el anfitrión.",
                { tabla: { cabecera: ["Modo", "Internet", "Anfitrión ↔ máquina", "Máquinas entre sí"], filas: [
                    ["NAT", "Sí", "No (salvo reenvío de puertos)", "No, cada una está aislada"],
                    ["Red NAT", "Sí", "No (salvo reenvío de puertos)", "Sí"],
                    ["Solo-anfitrión (Host-Only)", "No", "Sí", "Sí"],
                    ["Puente (Bridged)", "Sí, como un equipo más de la red física", "Sí", "Sí"],
                    ["Red interna", "No", "No", "Sí"]
                ] } },
                { lista: [
                    "Adaptador 1, NAT: `enp0s3` en Linux y `em0` en FreeBSD. Descarga paquetes y actualizaciones.",
                    "Adaptador 2, Host-Only: `enp0s8` en Linux y `em1` en FreeBSD. Sirve para probar los servicios desde el anfitrión."
                ] },
                { clave: "NAT = Internet. Host-Only = anfitrión ↔ máquina. En «NAT» las máquinas no se ven entre sí; en «Red NAT», sí." }
            ]
        },
        {
            titulo: "Sistemas instalados y sus particularidades",
            objetivo: "P1.1",
            bloques: [
                { tabla: { cabecera: ["Sistema", "Familia", "Paquetes", "Grupo con privilegios"], filas: [
                    ["Debian 13", "Debian", "apt / .deb", "sudo"],
                    ["Linux Mint, elementary OS", "Ubuntu", "apt / .deb", "sudo"],
                    ["Rocky 10, Fedora", "Red Hat", "dnf / .rpm", "wheel"],
                    ["openSUSE Leap", "SUSE", "zypper / .rpm", "wheel"],
                    ["Arch, Manjaro", "Arch", "pacman / .pkg.tar.zst", "wheel"],
                    ["FreeBSD 15, GhostBSD", "BSD", "pkg / .pkg", "wheel (necesario para `su`)"],
                    ["Haiku", "BeOS", "pkgman / .hpkg", "No aplica"],
                    ["Windows Server 2025", "Windows", "winget", "Administradores"]
                ] } },
                { lista: [
                    "FreeBSD: en la instalación se configura `em0`, que es la que tiene Internet, y se añade el usuario a `wheel`.",
                    "Arch: `archinstall` es el instalador guiado.",
                    "Haiku: usa el sistema de archivos BFS.",
                    "Instaladores: Anaconda (Red Hat), YaST (openSUSE), bsdinstall (FreeBSD)."
                ] },
                "GNOME en FreeBSD necesita `procfs` montado y dos servicios activos:",
                { codigo: String.raw`# /etc/fstab
proc   /proc   procfs   rw   0   0

# /etc/rc.conf
dbus_enable="YES"
gdm_enable="YES"` },
                { aviso: "Los montajes van en `/etc/fstab` y los servicios de FreeBSD en `/etc/rc.conf`. Es fácil confundirlos." }
            ]
        },
        {
            titulo: "Configurar la red en cada sistema",
            objetivo: "P1.2",
            bloques: [
                { tabla: { cabecera: ["Sistema", "Dónde se configura", "Cómo se aplica"], filas: [
                    ["Debian (ifupdown)", "`/etc/network/interfaces`", "`systemctl restart networking`"],
                    ["Rocky, Fedora (NetworkManager)", "Perfiles con `nmcli`", "`nmcli con down X` y `nmcli con up X`"],
                    ["FreeBSD", "`/etc/rc.conf`", "`service netif restart`"],
                    ["Windows", "Propiedades del adaptador (IPv4)", "Inmediato"]
                ] } },
                { codigo: String.raw`# Debian: /etc/network/interfaces
auto lo enp0s3 enp0s8        # se levantan solas al arrancar
iface lo inet loopback
iface enp0s3 inet dhcp
iface enp0s8 inet dhcp

# NetworkManager
nmcli device status          # estado de las tarjetas
nmcli con show               # perfiles de conexión
nmcli con add type ethernet ifname enp0s8 con-name enp0s8 autoconnect yes
nmcli con mod enp0s8 ipv4.addresses 192.168.26.10/24 ipv4.method manual
nmcli con up enp0s8

# FreeBSD: /etc/rc.conf
ifconfig_em0="DHCP"
ifconfig_em1="inet 192.168.26.11 netmask 255.255.255.0"` },
                { aviso: "Si una tarjeta está declarada en `/etc/network/interfaces`, NetworkManager no la gestiona. Para usar nmcli en Debian, deja en ese fichero solo `lo`." },
                { clave: "`auto` = se activa al arrancar. `inet dhcp` = pide la IP. En nmcli, `ipv4.method auto` es DHCP y `manual` es IP fija." }
            ]
        },
        {
            titulo: "Comprobar la red y el ping a Windows",
            objetivo: "P1.2",
            bloques: [
                { codigo: String.raw`ip -4 addr            # solo direcciones IPv4
ip route              # tabla de rutas
ping -c 4 192.168.26.1
ifconfig              # Linux: requiere el paquete net-tools` },
                "Windows responde a los pings de fuera solo si se habilita la regla de entrada «Compartir archivos e impresoras (solicitud de eco - ICMPv4-In)» en el Firewall de Windows. Por eso Windows puede hacer ping al anfitrión y no al revés.",
                { clave: "ICMP no usa puertos: no se «abre un puerto» para el ping, se permite el tipo de mensaje de eco." }
            ]
        },
        {
            titulo: "Usuarios y privilegios",
            objetivo: "P1.3",
            bloques: [
                { codigo: String.raw`id usuario                     # UID, GID y grupos
gpasswd -d usuario wheel       # quitar del grupo
usermod -aG wheel usuario      # añadir al grupo
sudo passwd root               # dar contraseña a root (Mint, elementary, Fedora)
pw groupmod wheel -m usuario   # añadir a wheel en FreeBSD` },
                { aviso: "Los grupos se leen al iniciar sesión. Tras cambiarlos hay que cerrar la sesión y volver a entrar." },
                { clave: "Rocky, Fedora, openSUSE, Arch y los BSD usan `wheel`. Debian, Ubuntu, Mint y elementary usan `sudo`." }
            ]
        },
        {
            titulo: "Averiguar versiones y actualizar",
            objetivo: "P1.3",
            bloques: [
                { tabla: { cabecera: ["Qué quieres saber", "Orden"], filas: [
                    ["Distribución y versión", "`cat /etc/os-release`"],
                    ["Versión del kernel", "`uname -r`"],
                    ["Arquitectura", "`uname -m`"],
                    ["Versión del gestor", "`apt --version`, `dnf --version`, `zypper --version`, `pacman -V`, `pkg -v`, `winget --version`"],
                    ["Versión de Windows", "`winver` (ventana) o `systeminfo` (consola)"]
                ] } },
                "FreeBSD separa el sistema base de los paquetes:",
                { codigo: String.raw`freebsd-update fetch install   # sistema base y kernel
pkg update                     # solo el catálogo de paquetes
pkg upgrade                    # paquetes instalados` },
                { clave: "`freebsd-update` = sistema base. `pkg upgrade` = programas de terceros." }
            ]
        },
        {
            titulo: "Gestores de paquetes: tabla de equivalencias",
            objetivo: "P1.4",
            bloques: [
                { tabla: { cabecera: ["Acción", "apt", "dnf", "pacman", "zypper", "pkg", "winget"], filas: [
                    ["Ver repositorios", "`apt policy`", "`dnf repolist`", "`pacman-conf`", "`zypper repos`", "`pkg -vv`", "`winget source list`"],
                    ["Buscar", "`apt search`", "`dnf search`", "`-Ss`", "`zypper search`", "`pkg search`", "`winget search`"],
                    ["Dependencias", "`apt depends`", "`dnf repoquery --requires`", "`-Si`", "`zypper info --requires`", "`pkg rquery \"%dn\"`", "`winget show`"],
                    ["Instalar", "`apt install`", "`dnf install`", "`-S`", "`zypper install`", "`pkg install`", "`winget install`"],
                    ["Quitar", "`apt remove`", "`dnf remove`", "`-R` / `-Rns`", "`zypper remove`", "`pkg remove`", "`winget uninstall`"],
                    ["Solo descargar", "`apt download`", "`dnf download`", "`-Sw`", "`zypper download`", "`pkg fetch -d`", "`winget download`"],
                    ["Instalar fichero local", "`apt install ./x.deb`", "`dnf install ./x.rpm`", "`-U`", "`zypper install ./x.rpm`", "`pkg install ./x.pkg`", "Ejecutar el instalador"],
                    ["Actualizar todo", "`apt update && apt upgrade`", "`dnf upgrade`", "`-Syu`", "`zypper update`", "`pkg upgrade`", "`winget upgrade --all`"]
                ] } },
                { clave: "El `./` importa en apt: sin él busca un paquete con ese nombre en los repositorios." }
            ]
        },
        {
            titulo: "Detalles de cada gestor que suelen caer",
            objetivo: "P1.4",
            bloques: [
                { lista: [
                    "pacman: `-S` sincroniza, `-R` elimina, `-U` instala un fichero local y `-Q` consulta lo instalado. En `-Rns`, `s` quita las dependencias huérfanas y `n` no guarda la configuración.",
                    "Cachés de descarga: `/var/cache/pacman/pkg/` en Arch y `/var/cache/pkg/` en FreeBSD.",
                    "`dpkg -i` instala un .deb, pero no resuelve dependencias; `apt install ./x.deb` sí.",
                    "EPEL (`dnf install epel-release`) añade paquetes extra para Enterprise Linux, mantenidos por la comunidad Fedora. RPM Fusion añade sobre todo multimedia.",
                    "`build-essential` solo existe en Debian y derivadas. En Red Hat se instala el grupo «Development Tools» o gcc y make sueltos.",
                    "FreeBSD empaqueta PostgreSQL por versión: `postgresql15-server`.",
                    "`pkg rquery` consulta el catálogo remoto; `pkg query`, lo instalado."
                ] }
            ]
        }
    ],
    comandos: [
        ["nmcli device status", "Estado de las tarjetas según NetworkManager"],
        ["nmcli con add type ethernet ifname X con-name X autoconnect yes", "Crear un perfil que se activa al arrancar"],
        ["nmcli con mod X ipv4.method manual|auto", "IP fija o DHCP"],
        ["systemctl restart networking", "Aplicar /etc/network/interfaces en Debian"],
        ["service netif restart", "Aplicar la red en FreeBSD"],
        ["ip -4 addr", "Ver las direcciones IPv4"],
        ["gpasswd -d usuario grupo", "Quitar a un usuario de un grupo"],
        ["usermod -aG grupo usuario", "Añadir a un usuario a un grupo"],
        ["id usuario", "Ver UID, GID y grupos"],
        ["sudo passwd root", "Poner contraseña a root"],
        ["uname -r", "Versión del kernel"],
        ["freebsd-update fetch install", "Actualizar el sistema base de FreeBSD"],
        ["apt policy", "Repositorios y prioridades en Debian"],
        ["apt depends paquete", "Dependencias de un paquete"],
        ["apt install ./fichero.deb", "Instalar un .deb local con dependencias"],
        ["dnf repoquery --requires paquete", "Dependencias en Red Hat"],
        ["dnf install epel-release", "Activar el repositorio EPEL"],
        ["pacman -Syu", "Actualizar todo en Arch"],
        ["pacman -Rns paquete", "Quitar con huérfanas y configuración"],
        ["pacman -Sw paquete", "Descargar sin instalar"],
        ["pacman -U fichero", "Instalar un fichero local"],
        ["zypper repos", "Repositorios en openSUSE"],
        ["pkg fetch -d paquete", "Descargar con dependencias en FreeBSD"],
        ["pkg rquery \"%dn\" paquete", "Dependencias en FreeBSD"],
        ["winget download paquete", "Descargar un instalador en Windows"],
        ["winver / systeminfo", "Versión de Windows"]
    ],
    ficheros: [
        ["/etc/network/interfaces", "Red en Debian (ifupdown)"],
        ["/etc/rc.conf", "Red y servicios en FreeBSD"],
        ["/etc/fstab", "Montajes, incluido procfs en FreeBSD"],
        ["/etc/os-release", "Nombre y versión de la distribución"],
        ["/var/cache/pacman/pkg/", "Paquetes descargados en Arch"],
        ["/var/cache/pkg/", "Paquetes descargados en FreeBSD"]
    ],
    trampas: [
        "«NAT» y «Red NAT» no son lo mismo: solo en la segunda se ven las máquinas entre sí.",
        "`auto enp0s3` no significa DHCP, significa que se activa al arrancar. DHCP es `inet dhcp`.",
        "`nmcli con up` activa un perfil existente; `con add` lo crea y `con mod` lo modifica.",
        "`usermod -aG` añade y `gpasswd -d` quita. Sin la `-a`, `usermod -G` reemplaza todos los grupos secundarios.",
        "`uname -r` es la versión del kernel, no la de la distribución.",
        "`pkg update` solo refresca el catálogo; no actualiza nada instalado.",
        "En pacman, `-Ss` busca, `-Si` informa, `-Sw` descarga y `-Sc` limpia la caché.",
        "`apt depends` es de Debian; en Red Hat es `dnf repoquery --requires`.",
        "Que no responda al ping no implica que Windows no tenga red: es su cortafuegos."
    ],
    repaso: [
        ["¿Qué adaptador une al anfitrión con la máquina, sin Internet?", "Solo-anfitrión (Host-Only)."],
        ["¿Qué interfaz de FreeBSD tiene Internet en la práctica?", "`em0`."],
        ["¿Qué grupo hace falta en FreeBSD para usar su?", "`wheel`."],
        ["¿Fichero de red de Debian?", "`/etc/network/interfaces`."],
        ["¿Fichero de red de FreeBSD?", "`/etc/rc.conf`."],
        ["¿Cómo se aplica la red en FreeBSD?", "`service netif restart`."],
        ["¿Paquete de ifconfig en Debian?", "`net-tools`."],
        ["¿Grupo de sudo en Rocky? ¿Y en Mint?", "`wheel` en Rocky y `sudo` en Mint."],
        ["¿Cómo quitas a un usuario del grupo wheel?", "`gpasswd -d usuario wheel`."],
        ["¿Gestor de openSUSE?", "`zypper`."],
        ["¿Gestor y formato de paquetes de Haiku?", "`pkgman` y `.hpkg`."],
        ["¿Sistema de archivos de Haiku?", "BFS."],
        ["¿Actualizar todo en Arch?", "`pacman -Syu`."],
        ["¿Descargar sin instalar en Arch?", "`pacman -Sw`."],
        ["¿Instalar un fichero local en Arch?", "`pacman -U`."],
        ["¿Actualizar el sistema base de FreeBSD?", "`freebsd-update fetch install`."],
        ["¿Qué es EPEL?", "Un repositorio con paquetes extra para Enterprise Linux."],
        ["¿Qué regla de Windows permite el ping?", "Solicitud de eco ICMPv4-In, de entrada."]
    ]
});
