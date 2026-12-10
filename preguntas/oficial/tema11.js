registrarPreguntas("oficial", 11, [
    // --- 210.1 DHCP ---
    {
        objetivo: "210.1",
        text: "¿Qué declaración de `dhcpd.conf` asigna siempre la dirección 192.168.1.50 a la impresora con MAC 00:1a:2b:3c:4d:5e?",
        options: [
            "host impresora { hardware ethernet 00:1a:2b:3c:4d:5e; fixed-address 192.168.1.50; }",
            "host impresora { mac-address 00:1a:2b:3c:4d:5e; fixed-address 192.168.1.50; }",
            "host impresora { hardware ethernet 00:1a:2b:3c:4d:5e; range 192.168.1.50; }",
            "client impresora { hardware ethernet 00:1a:2b:3c:4d:5e; static-address 192.168.1.50; }"
        ],
        correct: 0,
        justification: "Las reservas se declaran con un bloque host que identifica al cliente con hardware ethernet y le asigna la IP con fixed-address."
    },
    {
        objetivo: "210.1",
        text: "Dentro de una declaración `subnet` de dhcpd.conf, ¿qué línea entrega a los clientes la puerta de enlace predeterminada 192.168.1.1?",
        options: ["option routers 192.168.1.1;", "option gateway 192.168.1.1;", "option default-route 192.168.1.1;", "option domain-name-servers 192.168.1.1;"],
        correct: 0,
        justification: "La opción DHCP 3 se configura en ISC dhcpd como option routers. option domain-name-servers entrega los servidores DNS."
    },
    {
        objetivo: "210.1",
        tipo: "texto",
        text: "Escribe el nombre del archivo (solo el nombre, o su ruta completa) en el que el servidor ISC dhcpd registra las concesiones de direcciones que ha asignado.",
        answers: ["dhcpd.leases", "/var/lib/dhcp/dhcpd.leases", "/var/lib/dhcpd/dhcpd.leases"],
        justification: "dhcpd guarda las concesiones en dhcpd.leases (en /var/lib/dhcp/ o /var/lib/dhcpd/ según la distribución), con inicio, fin, MAC y estado de cada una."
    },
    {
        objetivo: "210.1",
        text: "Un router Linux separa la subred de los clientes de la subred en la que está el servidor DHCP (10.0.0.5). ¿Qué debes ejecutar en el router para que las peticiones DHCP lleguen al servidor?",
        options: ["dhcrelay 10.0.0.5", "dhclient -s 10.0.0.5", "dhcpd --relay 10.0.0.5", "radvd -r 10.0.0.5"],
        correct: 0,
        justification: "dhcrelay es el agente de retransmisión de ISC: recibe los broadcasts DHCP en una subred y los reenvía como unicast al servidor indicado."
    },
    {
        objetivo: "210.1",
        text: "Quieres que un router Linux anuncie el prefijo 2001:db8:1::/64 para que los equipos de la LAN se autoconfiguren con SLAAC. ¿Qué dos pasos son necesarios? (Elige DOS)",
        options: [
            "Activar el reenvío IPv6 (net.ipv6.conf.all.forwarding=1)",
            "Definir en /etc/radvd.conf un bloque interface con AdvSendAdvert on y el prefix correspondiente",
            "Definir una sentencia range6 en dhcpd.conf",
            "Poner AdvManagedFlag on en el bloque interface",
            "Ejecutar dhcrelay -6 en la interfaz de la LAN"
        ],
        correct: [0, 1],
        justification: "radvd envía los Router Advertisements y exige que el reenvío IPv6 esté activado. AdvManagedFlag on indicaría a los clientes que usen DHCPv6 con estado, no SLAAC."
    },

    // --- 210.2 PAM ---
    {
        objetivo: "210.2",
        text: "¿Qué indicador de control de PAM hace que, si el módulo falla, se devuelva el fallo de inmediato sin ejecutar el resto de módulos de la pila?",
        options: ["requisite", "required", "sufficient", "optional"],
        correct: 0,
        justification: "requisite termina la pila en cuanto falla. required también provoca un fallo final, pero deja que se ejecuten los módulos restantes."
    },
    {
        objetivo: "210.2",
        text: "Observa este fragmento de `/etc/pam.d/login`. Un usuario local (definido en /etc/passwd y /etc/shadow) introduce su contraseña correctamente. ¿Qué ocurre?\n```bash\nauth  sufficient  pam_unix.so\nauth  required    pam_sss.so use_first_pass\n```",
        options: [
            "Se autentica sin que se consulte pam_sss, porque pam_unix tiene éxito y no había fallos previos de módulos required",
            "Se consulta también pam_sss y, si el usuario no existe en LDAP, se deniega el acceso",
            "Se deniega el acceso porque pam_sss es required y siempre debe ejecutarse",
            "Se le pide la contraseña dos veces, una por cada módulo"
        ],
        correct: 0,
        justification: "Si un módulo sufficient tiene éxito y no ha fallado antes ningún required, PAM devuelve éxito y no evalúa el resto de módulos de ese tipo."
    },
    {
        objetivo: "210.2",
        text: "Quieres limitar a 2 las sesiones simultáneas de los miembros del grupo `alumnos`. ¿Qué línea añadirías a `/etc/security/limits.conf`?",
        options: [
            "@alumnos  hard  maxlogins  2",
            "alumnos  hard  nproc  2",
            "%alumnos  maxlogins  hard  2",
            "@alumnos  session  maxlogins=2"
        ],
        correct: 0,
        justification: "El formato es <dominio> <tipo> <elemento> <valor>; @ indica un grupo y maxlogins el número máximo de sesiones. Lo aplica pam_limits en la fase session."
    },
    {
        objetivo: "210.2",
        tipo: "texto",
        text: "Escribe la ruta completa del directorio que contiene un archivo de configuración PAM por cada servicio (login, sshd, su, etc.).",
        answers: ["/etc/pam.d", "/etc/pam.d/"],
        justification: "Cada aplicación que usa PAM tiene su archivo en /etc/pam.d/ con el nombre del servicio. Si este directorio existe, se ignora /etc/pam.conf."
    },
    {
        objetivo: "210.2",
        text: "Quieres que `getent passwd` y el inicio de sesión resuelvan primero los usuarios locales y después los de LDAP a través de SSSD. ¿Qué línea necesitas y en qué archivo?",
        options: [
            "passwd: files sss  en /etc/nsswitch.conf",
            "passwd: sss files  en /etc/nsswitch.conf",
            "passwd = files, sss  en /etc/sssd/sssd.conf",
            "auth sufficient pam_sss.so files  en /etc/pam.d/passwd"
        ],
        correct: 0,
        justification: "nsswitch.conf determina las fuentes y el orden de las bases de datos de nombres; sss es el módulo NSS de SSSD. Poner sss antes de files invertiría el orden pedido."
    },
    {
        objetivo: "210.2",
        text: "¿Qué dos de los siguientes son tipos de módulo (grupos de gestión) válidos en un archivo de /etc/pam.d/? (Elige DOS)",
        options: ["auth", "session", "login", "verify", "identity"],
        correct: [0, 1],
        justification: "Los cuatro tipos de PAM son auth, account, password y session. login es un servicio, no un tipo de módulo."
    },
    {
        objetivo: "210.2",
        text: "El servicio sssd no arranca y el registro indica un problema con los permisos de `/etc/sssd/sssd.conf`. ¿Qué requisito clásico debe cumplir el archivo?",
        options: [
            "Debe ser propiedad de root y tener permisos 0600",
            "Debe tener permisos 0644 para que los clientes NSS puedan leerlo",
            "Debe ser propiedad del usuario nobody con permisos 0755",
            "Debe ser ejecutable (0700), ya que sssd lo carga como script"
        ],
        correct: 0,
        justification: "sssd.conf puede contener contraseñas de bind, por lo que SSSD se niega a usarlo si es legible por otros. Lo habitual es root:root con modo 0600."
    },

    // --- 210.3 Cliente LDAP ---
    {
        objetivo: "210.3",
        text: "¿Qué comando busca la entrada con `uid=jlopez` bajo la base `dc=empresa,dc=com` usando autenticación simple anónima?",
        options: [
            "ldapsearch -x -b \"dc=empresa,dc=com\" \"(uid=jlopez)\"",
            "ldapsearch -x -D \"dc=empresa,dc=com\" \"(uid=jlopez)\"",
            "ldapsearch -x -s \"dc=empresa,dc=com\" \"(uid=jlopez)\"",
            "ldapsearch -x -H \"dc=empresa,dc=com\" \"(uid=jlopez)\""
        ],
        correct: 0,
        justification: "-b fija la base de búsqueda y -x usa autenticación simple. -D indica el DN de bind, -s el ámbito (base, one, sub) y -H la URI del servidor."
    },
    {
        objetivo: "210.3",
        tipo: "texto",
        text: "Escribe el comando (solo el nombre) de las utilidades cliente de OpenLDAP que cambia la contraseña de una entrada mediante la operación extendida LDAP Password Modify.",
        answers: ["ldappasswd"],
        justification: "ldappasswd envía la operación extendida Password Modify; el servidor guarda el atributo userPassword con el hash configurado."
    },
    {
        objetivo: "210.3",
        text: "Tienes este archivo `cambio.ldif`. ¿Qué comando lo aplica sobre el servidor LDAP en ejecución?\n```bash\ndn: uid=ana,ou=People,dc=empresa,dc=com\nchangetype: modify\nreplace: mail\nmail: ana.garcia@empresa.com\n```",
        options: [
            "ldapmodify -x -D \"cn=admin,dc=empresa,dc=com\" -W -f cambio.ldif",
            "slapadd -l cambio.ldif",
            "ldapsearch -x -D \"cn=admin,dc=empresa,dc=com\" -W -f cambio.ldif",
            "ldapdelete -x -D \"cn=admin,dc=empresa,dc=com\" -W -f cambio.ldif"
        ],
        correct: 0,
        justification: "ldapmodify aplica cambios LDIF (changetype modify) a través del protocolo LDAP. slapadd escribe directamente en la base y solo añade entradas, no aplica modificaciones."
    },
    {
        objetivo: "210.3",
        text: "¿Qué comando elimina la entrada `uid=temp,ou=People,dc=empresa,dc=com`, autenticándose como administrador?",
        options: [
            "ldapdelete -x -D \"cn=admin,dc=empresa,dc=com\" -W \"uid=temp,ou=People,dc=empresa,dc=com\"",
            "ldapmodrdn -x -D \"cn=admin,dc=empresa,dc=com\" -W \"uid=temp,ou=People,dc=empresa,dc=com\"",
            "ldapsearch -x -D \"cn=admin,dc=empresa,dc=com\" -W -r \"uid=temp,ou=People,dc=empresa,dc=com\"",
            "slapcat -D \"cn=admin,dc=empresa,dc=com\" -W \"uid=temp,ou=People,dc=empresa,dc=com\""
        ],
        correct: 0,
        justification: "ldapdelete recibe el DN completo de la entrada a borrar (que no debe tener hijos, salvo con -r). ldapmodrdn cambia el nombre de una entrada."
    },
    {
        objetivo: "210.3",
        text: "¿Qué dos afirmaciones sobre las opciones de `ldapsearch` son correctas? (Elige DOS)",
        options: [
            "-W pide de forma interactiva la contraseña del DN de bind",
            "-H indica la URI del servidor, por ejemplo ldap://ldap.empresa.com",
            "-b indica el DN con el que autenticarse",
            "-x activa el cifrado StartTLS",
            "-s indica el archivo LDIF de salida"
        ],
        correct: [0, 1],
        justification: "-W solicita la contraseña y -H la URI. -b es la base de búsqueda, -x significa autenticación simple (no SASL), -ZZ exige StartTLS y -s fija el ámbito."
    },

    // --- 210.4 Servidor OpenLDAP ---
    {
        objetivo: "210.4",
        text: "¿Qué comando vuelca el contenido de la base de datos de OpenLDAP a un archivo LDIF, por ejemplo para hacer una copia de seguridad?",
        options: ["slapcat -l backup.ldif", "slapadd -l backup.ldif", "slapindex -l backup.ldif", "ldapadd -f backup.ldif"],
        correct: 0,
        justification: "slapcat lee directamente la base de datos y genera LDIF. slapadd hace la operación inversa (carga LDIF) y slapindex regenera índices."
    },
    {
        objetivo: "210.4",
        tipo: "texto",
        text: "Has añadido una nueva directiva `index` a la configuración de slapd sobre una base que ya contiene datos. Escribe el comando (solo el nombre) que regenera los índices, ejecutado con slapd detenido.",
        answers: ["slapindex"],
        justification: "slapindex reconstruye los índices a partir del contenido actual de la base de datos según la configuración vigente."
    },
    {
        objetivo: "210.4",
        text: "En las versiones actuales de OpenLDAP, ¿dónde se almacena la configuración dinámica del servidor (slapd-config)?",
        options: [
            "En el directorio slapd.d, como un árbol LDIF bajo cn=config que se modifica en caliente con ldapmodify",
            "En slapd.conf, que slapd relee automáticamente cada minuto",
            "En /var/lib/ldap/DB_CONFIG, junto a los datos del directorio",
            "En /etc/openldap/ldap.conf, compartido con las utilidades cliente"
        ],
        correct: 0,
        justification: "La configuración basada en directorio (OLC) guarda cn=config en slapd.d y permite cambios sin reiniciar. slapd.conf es el método antiguo y ldap.conf es la configuración de los clientes."
    },
    {
        objetivo: "210.4",
        text: "¿Qué efecto tiene esta regla de control de acceso de slapd?\n```bash\naccess to attrs=userPassword\n    by self write\n    by anonymous auth\n    by * none\n```",
        options: [
            "Cada usuario puede cambiar su contraseña, los anónimos solo pueden usarla para autenticarse (bind) y nadie más tiene acceso",
            "Cada usuario puede leer las contraseñas de todos, y los anónimos pueden leer la suya",
            "Los anónimos pueden cambiar cualquier contraseña tras autenticarse, y los usuarios solo leer la suya",
            "Nadie puede acceder a userPassword porque by * none anula las líneas anteriores"
        ],
        correct: 0,
        justification: "Las cláusulas by se evalúan en orden y se aplica la primera que coincide: self obtiene write, anonymous auth (solo bind) y el resto none."
    },
    {
        objetivo: "210.4",
        text: "En el DN `uid=ana,ou=People,dc=empresa,dc=com`, ¿cuál es el RDN (Relative Distinguished Name) de la entrada?",
        options: ["uid=ana", "dc=empresa,dc=com", "ou=People,dc=empresa,dc=com", "ana"],
        correct: 0,
        justification: "El RDN es el componente más a la izquierda del DN, que distingue la entrada entre sus hermanas. El resto del DN identifica a su entrada padre."
    },
    {
        objetivo: "210.4",
        text: "En la configuración cn=config, ¿qué atributo de la entrada `olcDatabase={1}mdb,cn=config` define el DN base (sufijo) de la base de datos?",
        options: ["olcSuffix", "olcRootDN", "olcDbDirectory", "olcAccess"],
        correct: 0,
        justification: "olcSuffix equivale a la directiva suffix de slapd.conf. olcRootDN es el administrador, olcDbDirectory el directorio de datos y olcAccess las ACL."
    },
    {
        objetivo: "210.4",
        text: "¿Qué dos utilidades leen o escriben directamente en la base de datos de OpenLDAP, sin pasar por el protocolo LDAP? (Elige DOS)",
        options: ["slapadd", "slapcat", "ldapadd", "ldapsearch", "ldapwhoami"],
        correct: [0, 1],
        justification: "Las herramientas slap* trabajan en el propio servidor sobre los archivos de la base. Las ldap* son clientes que se conectan a slapd por la red."
    },
    {
        objetivo: "210.4",
        tipo: "texto",
        text: "Escribe la directiva de `slapd.conf` que define el nivel de registro y depuración de slapd (por ejemplo, `___ stats`).",
        answers: ["loglevel", "olcLogLevel"],
        justification: "loglevel (olcLogLevel en cn=config) acepta niveles por nombre o número; stats (256) registra conexiones, operaciones y resultados."
    }
]);
