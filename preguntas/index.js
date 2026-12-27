/*
 * Índice de temas LPIC-2 (v4.5) y registro de bancos de preguntas.
 *
 * Los 12 temas siguen los capítulos de la guía "LPIC-2 Study Guide" (Sybex, 2ª ed.)
 * y cada uno agrupa los objetivos oficiales de LPI con su peso en el examen.
 *
 * Bancos:
 *   - "oficial":   preguntas con el formato del examen real de LPI (respuesta única,
 *                  "elige DOS" y escribir la respuesta), centradas en lo que más cae.
 *   - "extendido": preguntas de ampliación que cubren cada objetivo a fondo.
 *
 * Formato de una pregunta (en preguntas/<banco>/temaN.js):
 *   {
 *     objetivo: "202.1",                  // objetivo LPI (opcional pero recomendado)
 *     text: "Enunciado. Admite `código` y bloques ```bash ...```",
 *     options: ["a", "b", "c", "d"],
 *     correct: 1,                         // índice (0 = a) ...
 *     // correct: [0, 2],                 // ... o array => pregunta de selección múltiple
 *     justification: "Por qué es correcta."
 *   }
 * Pregunta de escribir la respuesta (fill-in-the-blank del examen real):
 *   { objetivo, tipo: "texto", text, answers: ["modprobe"], justification }
 */

const TEMAS = [
    {
        id: 1, examen: 201, nombre: "Inicio del sistema", en: "Starting a System",
        objetivos: [
            { id: "202.1", nombre: "Personalizar el inicio del sistema (SysV, systemd)", peso: 3 },
            { id: "202.2", nombre: "Recuperación del sistema (GRUB, rescate, chroot)", peso: 4 },
            { id: "202.3", nombre: "Gestores de arranque alternativos (SYSLINUX, PXE, UEFI)", peso: 2 }
        ]
    },
    {
        id: 2, examen: 201, nombre: "Mantenimiento del sistema", en: "Maintaining the System",
        objetivos: [
            { id: "200.1", nombre: "Medir el uso de recursos y resolver problemas", peso: 6 },
            { id: "200.2", nombre: "Predecir necesidades futuras de recursos", peso: 2 },
            { id: "206.1", nombre: "Compilar e instalar programas desde el código fuente", peso: 2 },
            { id: "206.2", nombre: "Operaciones de respaldo (backups)", peso: 3 },
            { id: "206.3", nombre: "Notificar a los usuarios", peso: 1 }
        ]
    },
    {
        id: 3, examen: 201, nombre: "El kernel Linux", en: "Mastering the Kernel",
        objetivos: [
            { id: "201.1", nombre: "Componentes del kernel", peso: 2 },
            { id: "201.2", nombre: "Compilación de un kernel", peso: 3 },
            { id: "201.3", nombre: "Gestión en ejecución y resolución de problemas (módulos, udev, sysctl)", peso: 4 }
        ]
    },
    {
        id: 4, examen: 201, nombre: "Sistemas de archivos", en: "Managing the Filesystem",
        objetivos: [
            { id: "203.1", nombre: "Manejar el sistema de archivos (fstab, swap, systemd mount)", peso: 4 },
            { id: "203.2", nombre: "Mantenimiento (fsck, tune2fs, xfs, btrfs, SMART)", peso: 3 },
            { id: "203.3", nombre: "Opciones del sistema de archivos (autofs, ISO, LUKS)", peso: 2 }
        ]
    },
    {
        id: 5, examen: 201, nombre: "Almacenamiento avanzado", en: "Administering Advanced Storage Devices",
        objetivos: [
            { id: "204.1", nombre: "Configuración de RAID por software (mdadm)", peso: 3 },
            { id: "204.2", nombre: "Ajustes de acceso a dispositivos (hdparm, nvme, iSCSI)", peso: 2 },
            { id: "204.3", nombre: "Gestión de volúmenes lógicos (LVM)", peso: 3 }
        ]
    },
    {
        id: 6, examen: 201, nombre: "Configuración de red", en: "Navigating Network Services",
        objetivos: [
            { id: "205.1", nombre: "Configuración básica de red (ip, iw, rutas)", peso: 3 },
            { id: "205.2", nombre: "Configuración avanzada (VLAN, bonding, nmap, tcpdump)", peso: 4 },
            { id: "205.3", nombre: "Resolución de problemas de red", peso: 4 }
        ]
    },
    {
        id: 7, examen: 202, nombre: "Servicios de correo", en: "Organizing Email Services",
        objetivos: [
            { id: "211.1", nombre: "Servidores de correo (Postfix, Sendmail, Exim)", peso: 4 },
            { id: "211.2", nombre: "Entrega de correo (Sieve, procmail)", peso: 2 },
            { id: "211.3", nombre: "Acceso al buzón (Dovecot, Courier)", peso: 2 }
        ]
    },
    {
        id: 8, examen: 202, nombre: "Servidor DNS", en: "Directing DNS",
        objetivos: [
            { id: "207.1", nombre: "Configuración básica de BIND", peso: 3 },
            { id: "207.2", nombre: "Creación y mantenimiento de zonas", peso: 3 },
            { id: "207.3", nombre: "Securización del DNS (chroot, TSIG, DNSSEC)", peso: 2 }
        ]
    },
    {
        id: 9, examen: 202, nombre: "Servicios web", en: "Offering Web Services",
        objetivos: [
            { id: "208.1", nombre: "Configuración básica de Apache", peso: 4 },
            { id: "208.2", nombre: "Apache con HTTPS", peso: 3 },
            { id: "208.3", nombre: "Squid como proxy caché", peso: 2 },
            { id: "208.4", nombre: "Nginx como servidor web y proxy inverso", peso: 2 }
        ]
    },
    {
        id: 10, examen: 202, nombre: "Compartición de archivos", en: "Sharing Files",
        objetivos: [
            { id: "209.1", nombre: "Servidor Samba", peso: 5 },
            { id: "209.2", nombre: "Servidor NFS", peso: 3 },
            { id: "212.2", nombre: "Servidores FTP (vsftpd, Pure-FTPd)", peso: 2 }
        ]
    },
    {
        id: 11, examen: 202, nombre: "Clientes de red", en: "Managing Network Clients",
        objetivos: [
            { id: "210.1", nombre: "Configuración de DHCP", peso: 2 },
            { id: "210.2", nombre: "Autenticación PAM", peso: 3 },
            { id: "210.3", nombre: "Uso del cliente LDAP", peso: 2 },
            { id: "210.4", nombre: "Servidor OpenLDAP", peso: 4 }
        ]
    },
    {
        id: 12, examen: 202, nombre: "Seguridad del sistema", en: "Setting Up System Security",
        objetivos: [
            { id: "212.1", nombre: "Configuración del enrutador (iptables, NAT)", peso: 3 },
            { id: "212.3", nombre: "Secure Shell (SSH)", peso: 4 },
            { id: "212.4", nombre: "Tareas de seguridad (nmap, fail2ban, IDS)", peso: 3 },
            { id: "212.5", nombre: "OpenVPN", peso: 2 }
        ]
    },

    // ===== Prácticas de la asignatura =====
    // Los pesos reparten las 40 preguntas del simulacro de prácticas; son orientativos.
    {
        id: 101, examen: "practicas", nombre: "Instalación, red y paquetes", en: "Lab 1",
        objetivos: [
            { id: "P1.1", nombre: "VirtualBox e instalación de sistemas", peso: 1 },
            { id: "P1.2", nombre: "Configuración de red", peso: 2 },
            { id: "P1.3", nombre: "Usuarios, privilegios y versiones", peso: 1 },
            { id: "P1.4", nombre: "Gestión de paquetes", peso: 3 }
        ]
    },
    {
        id: 102, examen: "practicas", nombre: "Servicios básicos e infraestructura", en: "Lab 2",
        objetivos: [
            { id: "P2.0", nombre: "Red del laboratorio y servicios", peso: 1 },
            { id: "P2.1", nombre: "SSH", peso: 2 },
            { id: "P2.2", nombre: "Escritorio remoto: VNC y RDP", peso: 1 },
            { id: "P2.3", nombre: "iSCSI y TrueNAS", peso: 2 },
            { id: "P2.4", nombre: "RAID 5", peso: 2 },
            { id: "P2.5", nombre: "Copias de seguridad y cron", peso: 1 },
            { id: "P2.6", nombre: "Monitorización: Nagios y PRTG", peso: 1 },
            { id: "P2.7", nombre: "Arranque por red (PXE)", peso: 1 },
            { id: "P2.8", nombre: "Kickstart y Wake-on-LAN", peso: 1 },
            { id: "P2.9", nombre: "Impresión con CUPS", peso: 1 },
            { id: "P2.10", nombre: "DHCP", peso: 1 },
            { id: "P2.11", nombre: "DNS con BIND", peso: 2 }
        ]
    },
    {
        id: 103, examen: "practicas", nombre: "Aplicaciones, directorio y seguridad", en: "Lab 3",
        objetivos: [
            { id: "P3.1", nombre: "FTP con vsftpd", peso: 1 },
            { id: "P3.2", nombre: "NFS y Samba", peso: 2 },
            { id: "P3.3", nombre: "Servidor web y CMS", peso: 2 },
            { id: "P3.4", nombre: "Base de datos MariaDB", peso: 1 },
            { id: "P3.5", nombre: "Proxy Squid", peso: 2 },
            { id: "P3.6", nombre: "Git y Nextcloud", peso: 1 },
            { id: "P3.7", nombre: "Correo, antispam y antivirus", peso: 2 },
            { id: "P3.8", nombre: "Trabajo en grupo con SOGo", peso: 1 },
            { id: "P3.9", nombre: "Chat XMPP", peso: 1 },
            { id: "P3.10", nombre: "LDAP y Active Directory", peso: 2 },
            { id: "P3.11", nombre: "Router, cortafuegos y VPN", peso: 2 }
        ]
    }
];

// Grupos en los que se reparten los temas (campo «examen» de cada tema)
const GRUPOS = [
    { id: 201, titulo: 'Examen 201' },
    { id: 202, titulo: 'Examen 202' },
    { id: 'practicas', titulo: '🧪 Prácticas' }
];

// Las prácticas usan los identificadores 101, 102 y 103
const etiquetaTema = id => id > 100 ? `Práctica ${id - 100}` : `Tema ${id}`;

// Compatibilidad con la versión anterior del índice
const temasDisponibles = TEMAS.map(t => ({ id: t.id, nombre: `${etiquetaTema(t.id)}: ${t.nombre}` }));

const BANCO = [];

function registrarPreguntas(banco, tema, lista) {
    lista.forEach((q, i) => {
        BANCO.push(Object.assign({}, q, { banco, tema, uid: `${banco}-${tema}-${i + 1}` }));
    });
}
