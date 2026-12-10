registrarPreguntas("extendido", 11, [
    // --- 210.1 DHCP ---
    {
        objetivo: "210.1",
        tipo: "texto",
        text: "Escribe el número de puerto UDP en el que escucha un servidor DHCP para IPv4.",
        answers: ["67"],
        justification: "El servidor DHCPv4 escucha en UDP 67 y los clientes en UDP 68 (los mismos puertos que BOOTP)."
    },
    {
        objetivo: "210.1",
        text: "¿Cuál es el orden correcto de los mensajes en una asignación DHCPv4 completa?",
        options: [
            "DHCPDISCOVER, DHCPOFFER, DHCPREQUEST, DHCPACK",
            "DHCPREQUEST, DHCPOFFER, DHCPDISCOVER, DHCPACK",
            "DHCPDISCOVER, DHCPREQUEST, DHCPOFFER, DHCPACK",
            "DHCPOFFER, DHCPDISCOVER, DHCPACK, DHCPREQUEST"
        ],
        correct: 0,
        justification: "El proceso DORA: el cliente busca servidores (Discover), recibe ofertas (Offer), solicita una (Request) y el servidor la confirma (Ack)."
    },
    {
        objetivo: "210.1",
        text: "Con esta configuración global en dhcpd.conf, ¿qué duración de concesión recibe un cliente que pide 10000 segundos y otro que no pide ninguna?\n```bash\ndefault-lease-time 600;\nmax-lease-time 7200;\n```",
        options: [
            "El primero recibe 7200 s y el segundo 600 s",
            "El primero recibe 10000 s y el segundo 600 s",
            "El primero recibe 600 s y el segundo 7200 s",
            "Ambos reciben 7200 s"
        ],
        correct: 0,
        justification: "default-lease-time se aplica cuando el cliente no pide una duración y max-lease-time es el máximo que se concede aunque el cliente pida más."
    },
    {
        objetivo: "210.1",
        text: "Para el arranque por red (PXE/BOOTP), ¿qué dos parámetros de dhcpd.conf indican al cliente el servidor TFTP y el archivo que debe descargar?",
        options: [
            "next-server y filename",
            "tftp-server y boot-image",
            "option routers y range dynamic-bootp",
            "server-identifier y option domain-name"
        ],
        correct: 0,
        justification: "next-server indica la IP del servidor desde el que se descarga el arranque y filename el archivo, por ejemplo pxelinux.0."
    },
    {
        objetivo: "210.1",
        text: "¿Cómo compruebas la sintaxis de `/etc/dhcp/dhcpd.conf` sin arrancar el servicio?",
        options: ["dhcpd -t -cf /etc/dhcp/dhcpd.conf", "dhcpd -T -cf /etc/dhcp/dhcpd.conf", "dhcpd --check /etc/dhcp/dhcpd.conf", "dhclient -t /etc/dhcp/dhcpd.conf"],
        correct: 0,
        justification: "dhcpd -t solo comprueba el archivo de configuración y termina. -T comprueba el archivo de concesiones (dhcpd.leases)."
    },
    {
        objetivo: "210.1",
        text: "¿Qué puertos UDP usa DHCPv6?",
        options: ["546 en el cliente y 547 en el servidor/relay", "67 en el servidor y 68 en el cliente", "547 en el cliente y 546 en el servidor", "68 en el servidor y 546 en el cliente"],
        correct: 0,
        justification: "DHCPv6 usa UDP 546 para los clientes y 547 para servidores y agentes de retransmisión. En ISC dhcpd se arranca con dhcpd -6 y su propio archivo de configuración."
    },
    {
        objetivo: "210.1",
        text: "¿Qué indica a los hosts de la LAN la opción `AdvManagedFlag on` en un bloque interface de radvd.conf?",
        options: [
            "Que obtengan su dirección IPv6 mediante DHCPv6 (configuración con estado)",
            "Que se autoconfiguren solo con SLAAC e ignoren DHCPv6",
            "Que el router deja de enviar anuncios periódicos",
            "Que el prefijo anunciado no es válido para el enlace local"
        ],
        correct: 0,
        justification: "El flag M (managed) indica que las direcciones se obtienen por DHCPv6. AdvOtherConfigFlag (flag O) indica que solo la información adicional, como el DNS, llega por DHCPv6."
    },
    {
        objetivo: "210.1",
        text: "El registro de dhcpd muestra conflictos con una IP del rango y sospechas que un equipo la tiene configurada de forma estática. ¿Qué comando muestra en el servidor la correspondencia IP-MAC aprendida en la red local?",
        options: ["arp -n", "route -n", "dhcrelay -n", "radvdump -n"],
        correct: 0,
        justification: "arp -n muestra la caché ARP (IP y MAC) sin resolver nombres; con la MAC puedes identificar el equipo. route muestra la tabla de rutas."
    },
    {
        objetivo: "210.1",
        text: "Observa esta entrada de dhcpd.leases. ¿Qué indica?\n```bash\nlease 192.168.1.120 {\n  starts 3 2026/12/09 10:00:00;\n  ends 3 2026/12/09 22:00:00;\n  binding state active;\n  hardware ethernet 52:54:00:aa:bb:cc;\n  client-hostname \"portatil01\";\n}\n```",
        options: [
            "La IP 192.168.1.120 está concedida durante 12 horas al equipo con MAC 52:54:00:aa:bb:cc, que se identifica como portatil01",
            "La IP 192.168.1.120 está reservada de forma permanente para portatil01 mediante fixed-address",
            "La concesión ha caducado y la IP está libre para otro cliente",
            "El equipo portatil01 ha rechazado la oferta con DHCPDECLINE"
        ],
        correct: 0,
        justification: "La concesión va de starts a ends (12 horas), binding state active indica que está en uso y hardware ethernet identifica al cliente. Las reservas fixed-address no aparecen como concesiones."
    },

    // --- 210.2 PAM ---
    {
        objetivo: "210.2",
        text: "En un sistema que tiene el directorio `/etc/pam.d/`, ¿qué ocurre con el archivo `/etc/pam.conf`?",
        options: [
            "Linux-PAM lo ignora y usa los archivos de /etc/pam.d/",
            "Se lee primero y /etc/pam.d/ solo complementa los servicios que falten",
            "Se combina con /etc/pam.d/ y, en caso de conflicto, prevalece pam.conf",
            "Solo se usa para el servicio other"
        ],
        correct: 0,
        justification: "Si existe /etc/pam.d/, Linux-PAM ignora /etc/pam.conf. Ambos métodos son alternativos."
    },
    {
        objetivo: "210.2",
        text: "¿En qué se diferencia una línea de `/etc/pam.conf` de una línea de un archivo de `/etc/pam.d/`?",
        options: [
            "pam.conf incluye un primer campo con el nombre del servicio, que en pam.d viene dado por el nombre del archivo",
            "pam.conf no admite argumentos para los módulos",
            "pam.conf usa valores numéricos en lugar de required o sufficient",
            "pam.conf no incluye el tipo de módulo, que se deduce del nombre del módulo"
        ],
        correct: 0,
        justification: "El formato de pam.conf es: servicio tipo control módulo argumentos. En /etc/pam.d/<servicio> el servicio es el nombre del archivo."
    },
    {
        objetivo: "210.2",
        text: "Si un módulo marcado como `required` falla, ¿cómo se comporta la pila PAM?",
        options: [
            "El resultado final será un fallo, pero se ejecutan los módulos restantes para no revelar en qué punto falló",
            "Se devuelve el fallo de inmediato sin ejecutar ningún módulo más",
            "Se ignora el fallo si algún módulo posterior tiene éxito",
            "Se repite el módulo hasta que tiene éxito o se agota retry"
        ],
        correct: 0,
        justification: "required marca la pila como fallida pero continúa, lo que dificulta a un atacante saber qué módulo ha fallado. El fallo inmediato corresponde a requisite."
    },
    {
        objetivo: "210.2",
        text: "¿Cuándo es determinante el resultado de un módulo marcado como `optional`?",
        options: [
            "Solo cuando es el único módulo de ese tipo para el servicio",
            "Siempre, porque su fallo detiene la pila",
            "Nunca, porque PAM descarta su resultado en todos los casos",
            "Solo cuando el módulo anterior es sufficient y ha fallado"
        ],
        correct: 0,
        justification: "El resultado de un módulo optional solo influye si es el único módulo de ese tipo en la pila del servicio; normalmente se usa para tareas accesorias."
    },
    {
        objetivo: "210.2",
        text: "¿Qué hace la línea `auth include system-auth` en un archivo de /etc/pam.d/?",
        options: [
            "Inserta en ese punto las líneas de tipo auth del archivo /etc/pam.d/system-auth",
            "Carga el módulo pam_system-auth.so con el tipo auth",
            "Ejecuta system-auth como un servicio independiente y usa su resultado como si fuera optional",
            "Incluye todas las líneas de system-auth, de cualquier tipo, en ese punto"
        ],
        correct: 0,
        justification: "include añade las líneas del tipo indicado del archivo referenciado, como si estuvieran escritas ahí. substack es parecido, pero aísla el efecto de done y die de la subpila."
    },
    {
        objetivo: "210.2",
        text: "¿Qué efecto tiene esta línea en /etc/pam.d/vsftpd?\n```bash\nauth  required  pam_listfile.so item=user sense=deny file=/etc/vsftpd/ftpusers onerr=succeed\n```",
        options: [
            "Deniega el acceso a los usuarios listados en ftpusers; si el archivo no se puede leer, no bloquea a nadie",
            "Solo permite el acceso a los usuarios listados en ftpusers",
            "Deniega el acceso a todos los usuarios si el archivo ftpusers no existe",
            "Registra en ftpusers el nombre de cada usuario que inicia sesión"
        ],
        correct: 0,
        justification: "item=user compara el nombre de usuario, sense=deny rechaza a quien aparece en la lista y onerr=succeed devuelve éxito si hay un error, como que falte el archivo."
    },
    {
        objetivo: "210.2",
        text: "En esta línea, ¿qué exige el parámetro `difok=4`?\n```bash\npassword  requisite  pam_cracklib.so retry=3 minlen=10 difok=4\n```",
        options: [
            "Que la nueva contraseña tenga al menos 4 caracteres que no estén en la anterior",
            "Que la contraseña contenga al menos 4 tipos de caracteres distintos",
            "Que no se reutilice ninguna de las 4 contraseñas anteriores",
            "Que el usuario disponga de 4 intentos para escribirla"
        ],
        correct: 0,
        justification: "difok es el número de caracteres de la nueva contraseña que deben no estar presentes en la antigua. retry fija los intentos y remember (de pam_unix o pam_pwhistory) el historial."
    },
    {
        objetivo: "210.2",
        tipo: "texto",
        text: "Escribe el nombre del módulo PAM que sustituye a pam_cracklib en muchas distribuciones actuales y que se configura en `/etc/security/pwquality.conf`.",
        answers: ["pam_pwquality", "pam_pwquality.so"],
        justification: "pam_pwquality es compatible con las opciones de pam_cracklib y comprueba la calidad de las contraseñas, con su configuración en pwquality.conf."
    },
    {
        objetivo: "210.2",
        text: "¿Qué opción de pam_unix, en una línea de tipo password, impide reutilizar cualquiera de las últimas 5 contraseñas?",
        options: ["remember=5", "history=5", "difok=5", "retry=5"],
        correct: 0,
        justification: "remember=N guarda las N contraseñas anteriores en /etc/security/opasswd y rechaza su reutilización. difok y retry son opciones de pam_cracklib o pam_pwquality."
    },
    {
        objetivo: "210.2",
        text: "En `/etc/shadow`, el campo de contraseña de un usuario empieza por `$6$`. ¿Qué indica?",
        options: [
            "Que el hash es SHA-512 (crypt), seguido de la sal y del hash",
            "Que la contraseña caduca en 6 días",
            "Que el hash es MD5 con 6 rondas",
            "Que la cuenta está bloqueada tras 6 intentos fallidos"
        ],
        correct: 0,
        justification: "El prefijo identifica el algoritmo de crypt: $1$ MD5, $5$ SHA-256, $6$ SHA-512 y $y$ yescrypt."
    },
    {
        objetivo: "210.2",
        text: "El campo de contraseña de un usuario en /etc/shadow empieza por `!`. ¿Qué significa?",
        options: [
            "Que la cuenta está bloqueada para la autenticación por contraseña (p. ej. tras passwd -l o usermod -L)",
            "Que el usuario debe cambiar la contraseña en el próximo inicio de sesión",
            "Que la contraseña está vacía y se permite entrar sin ella",
            "Que la contraseña se valida contra LDAP mediante pam_sss"
        ],
        correct: 0,
        justification: "passwd -l y usermod -L anteponen ! al hash, lo que lo invalida sin perderlo; passwd -u lo elimina. Forzar el cambio se hace poniendo a 0 la fecha del último cambio (chage -d 0)."
    },
    {
        objetivo: "210.2",
        text: "¿En qué tipo de módulo se carga normalmente pam_limits para aplicar los límites de /etc/security/limits.conf?",
        options: ["session", "auth", "account", "password"],
        correct: 0,
        justification: "pam_limits establece los límites de recursos al abrir la sesión del usuario, por eso se declara como session required pam_limits.so."
    },
    {
        objetivo: "210.2",
        text: "En este `sssd.conf`, ¿qué efecto tiene `cache_credentials = True`?\n```bash\n[sssd]\nservices = nss, pam\ndomains = EMPRESA\n\n[domain/EMPRESA]\nid_provider = ldap\nauth_provider = ldap\nldap_uri = ldaps://ldap.empresa.com\nldap_search_base = dc=empresa,dc=com\ncache_credentials = True\n```",
        options: [
            "Permite que los usuarios LDAP inicien sesión con credenciales guardadas en caché si el servidor LDAP no está disponible",
            "Guarda las contraseñas de los usuarios LDAP en /etc/shadow",
            "Hace que SSSD guarde en caché la contraseña de bind del administrador LDAP en sssd.conf",
            "Desactiva la consulta al servidor LDAP mientras haya entradas en caché"
        ],
        correct: 0,
        justification: "Con cache_credentials SSSD almacena un hash de las credenciales tras un login correcto, lo que permite autenticarse sin conexión (útil en portátiles)."
    },
    {
        objetivo: "210.2",
        text: "Has configurado SSSD con un dominio LDAP. ¿Qué dos cambios adicionales son necesarios para que los usuarios LDAP puedan iniciar sesión en el sistema? (Elige DOS)",
        options: [
            "Añadir sss a las bases passwd y group de /etc/nsswitch.conf",
            "Incluir pam_sss.so en la pila PAM (por ejemplo, en system-auth o common-auth)",
            "Crear las cuentas de los usuarios en /etc/shadow con contraseña vacía",
            "Activar pam_listfile con sense=allow y la lista de usuarios LDAP",
            "Ejecutar slapindex en el cliente"
        ],
        correct: [0, 1],
        justification: "NSS (nsswitch.conf con sss) permite resolver los usuarios y grupos, y PAM (pam_sss) permite autenticarlos. Herramientas como authselect o pam-auth-update suelen hacer ambos cambios."
    },

    // --- 210.3 Cliente LDAP ---
    {
        objetivo: "210.3",
        text: "¿Qué efecto tiene la opción `-LLL` en ldapsearch?",
        options: [
            "Muestra los resultados en LDIF sin comentarios y sin la línea de versión",
            "Limita la búsqueda a tres niveles de profundidad",
            "Activa el modo de depuración máximo",
            "Lista solo los DN, sin atributos"
        ],
        correct: 0,
        justification: "-L muestra LDIFv1, -LL quita los comentarios y -LLL además la versión, lo que da una salida limpia para scripts."
    },
    {
        objetivo: "210.3",
        text: "¿Qué devuelve una búsqueda con `ldapsearch -x -b \"ou=People,dc=empresa,dc=com\" -s one`?",
        options: [
            "Solo las entradas que cuelgan directamente de ou=People, sin incluir la propia ou=People ni niveles inferiores",
            "Solo la entrada ou=People",
            "ou=People y todo su subárbol",
            "Una única entrada, la primera que coincida"
        ],
        correct: 0,
        justification: "El ámbito base devuelve solo la entrada base, one sus hijos inmediatos y sub (el valor por defecto) la base y todo su subárbol."
    },
    {
        objetivo: "210.3",
        text: "¿Qué filtro LDAP selecciona las entradas con objectClass posixAccount cuyo uid empieza por `j`?",
        options: [
            "(&(objectClass=posixAccount)(uid=j*))",
            "(|(objectClass=posixAccount)(uid=j*))",
            "(objectClass=posixAccount)&(uid=j*)",
            "(&(objectClass=posixAccount),(uid=j*))"
        ],
        correct: 0,
        justification: "Los filtros usan notación prefija: & (Y), | (O) y ! (NO), seguidos de los filtros entre paréntesis y sin separadores. | devolvería las entradas que cumplan cualquiera de las dos condiciones."
    },
    {
        objetivo: "210.3",
        text: "¿A qué invocación equivale `ldapadd`?",
        options: ["ldapmodify -a", "ldapmodify -c", "slapadd -l", "ldapmodrdn -a"],
        correct: 0,
        justification: "ldapadd es ldapmodify con -a, que toma add como tipo de cambio por defecto. -c sirve para continuar tras errores."
    },
    {
        objetivo: "210.3",
        text: "¿Qué hace este LDIF al aplicarlo con ldapmodify?\n```bash\ndn: uid=ana,ou=People,dc=empresa,dc=com\nchangetype: modify\nreplace: telephoneNumber\ntelephoneNumber: +34 600 000 000\n-\nadd: mail\nmail: ana@empresa.com\n-\ndelete: description\n```",
        options: [
            "Sustituye el teléfono, añade un valor a mail y elimina todos los valores de description",
            "Añade un segundo teléfono, sustituye mail y elimina solo el primer valor de description",
            "Falla porque no se pueden combinar varias operaciones en un mismo changetype: modify",
            "Crea una entrada nueva para ana con esos tres atributos"
        ],
        correct: 0,
        justification: "Un modify admite varias operaciones separadas por una línea con un guion. delete sin valores elimina el atributo completo y add añade valores a los ya existentes."
    },
    {
        objetivo: "210.3",
        tipo: "texto",
        text: "Escribe el comando (solo el nombre) que muestra la identidad (authzid) con la que el servidor LDAP te reconoce tras autenticarte, útil para comprobar credenciales.",
        answers: ["ldapwhoami"],
        justification: "ldapwhoami usa la operación extendida Who am I? y devuelve, por ejemplo, dn:uid=ana,ou=People,dc=empresa,dc=com, o anonymous."
    },
    {
        objetivo: "210.3",
        text: "¿Qué hace este comando?\n```bash\nldappasswd -x -D \"cn=admin,dc=empresa,dc=com\" -W -S \"uid=ana,ou=People,dc=empresa,dc=com\"\n```",
        options: [
            "Pide la contraseña del administrador (-W) y la nueva contraseña de ana (-S), y la cambia",
            "Muestra el hash actual de la contraseña de ana",
            "Genera una contraseña aleatoria para el administrador y la muestra",
            "Comprueba si la contraseña de ana coincide con la del administrador"
        ],
        correct: 0,
        justification: "-W solicita la contraseña del DN de bind y -S la nueva contraseña del usuario. Sin -s ni -S, el servidor puede generar una contraseña aleatoria."
    },
    {
        objetivo: "210.3",
        text: "¿Qué archivo define los valores por defecto (BASE, URI, TLS_CACERT) que usan utilidades cliente como ldapsearch?",
        options: [
            "/etc/openldap/ldap.conf (o /etc/ldap/ldap.conf en Debian/Ubuntu)",
            "/etc/openldap/slapd.conf",
            "/etc/nsswitch.conf",
            "/etc/sssd/sssd.conf"
        ],
        correct: 0,
        justification: "ldap.conf, junto con ~/.ldaprc en cada usuario, configura los clientes OpenLDAP. slapd.conf es la configuración del servidor."
    },
    {
        objetivo: "210.3",
        text: "¿Qué dos formas permiten que ldapsearch se comunique con el servidor por un canal cifrado? (Elige DOS)",
        options: [
            "Usar -ZZ para exigir StartTLS sobre ldap://",
            "Usar -H ldaps://servidor (puerto 636)",
            "Usar -x para que la contraseña viaje cifrada",
            "Usar -H ldap://servidor:389 sin más opciones",
            "Usar -W para cifrar la sesión"
        ],
        correct: [0, 1],
        justification: "StartTLS (-ZZ falla si no se puede negociar) y LDAPS en el puerto 636 cifran la conexión. -x es autenticación simple, que envía la contraseña en claro si no hay TLS."
    },

    // --- 210.4 Servidor OpenLDAP ---
    {
        objetivo: "210.4",
        text: "¿Cuáles son los puertos TCP por defecto de LDAP y de LDAPS?",
        options: ["389 y 636", "636 y 389", "389 y 443", "3268 y 3269"],
        correct: 0,
        justification: "LDAP (en claro o con StartTLS) usa el 389 y LDAP sobre SSL/TLS el 636. 3268/3269 son los del catálogo global de Active Directory."
    },
    {
        objetivo: "210.4",
        text: "¿Por qué se recomienda detener slapd (o dejarlo en solo lectura) antes de cargar datos con slapadd?",
        options: [
            "Porque slapadd escribe directamente en los archivos de la base sin pasar por slapd, y ambos a la vez pueden dejarla inconsistente",
            "Porque slapadd necesita usar el puerto 389 para conectarse",
            "Porque slapadd reinicia slapd automáticamente al terminar",
            "Porque slapd bloquea el archivo slapd.conf mientras está en marcha"
        ],
        correct: 0,
        justification: "slapadd es una herramienta offline que accede directamente al backend. Su página de manual indica que slapd no debe estar en marcha, al menos en modo lectura/escritura, para garantizar la consistencia."
    },
    {
        objetivo: "210.4",
        text: "¿Qué comando vuelca a LDIF la base de configuración cn=config de un servidor que usa slapd.d?",
        options: ["slapcat -n 0 -l config.ldif", "slapcat -n 1 -l config.ldif", "slapindex -n 0 -l config.ldif", "ldapsearch -n 0 -l config.ldif"],
        correct: 0,
        justification: "La base de configuración es siempre la número 0 ({0}config). -n 1 suele ser la primera base de datos de usuario."
    },
    {
        objetivo: "210.4",
        text: "¿Qué comando convierte un slapd.conf antiguo al formato de configuración dinámica slapd.d?",
        options: [
            "slaptest -f /etc/openldap/slapd.conf -F /etc/openldap/slapd.d",
            "slapcat -f /etc/openldap/slapd.conf -l /etc/openldap/slapd.d",
            "slapindex -f /etc/openldap/slapd.conf -F /etc/openldap/slapd.d",
            "ldapadd -f /etc/openldap/slapd.conf -H ldapi:///"
        ],
        correct: 0,
        justification: "slaptest valida la configuración y, con -F, la escribe en el directorio slapd.d. Conviene vaciar antes el directorio y revisar los permisos del resultado."
    },
    {
        objetivo: "210.4",
        tipo: "texto",
        text: "Escribe el comando (solo el nombre) que genera el hash de una contraseña (por defecto {SSHA}) para usarlo en rootpw u olcRootPW.",
        answers: ["slappasswd"],
        justification: "slappasswd pide la contraseña y muestra el hash (por ejemplo {SSHA}...), que se copia a la configuración para no guardar la contraseña en claro."
    },
    {
        objetivo: "210.4",
        text: "Eres root en el servidor y quieres modificar cn=config sin conocer ninguna contraseña LDAP, autenticándote con tu UID local por el socket Unix. ¿Qué comando usarías?",
        options: [
            "ldapmodify -Y EXTERNAL -H ldapi:/// -f cambio.ldif",
            "ldapmodify -x -H ldap:/// -f cambio.ldif",
            "slapadd -n 0 -l cambio.ldif",
            "ldapmodify -ZZ -H ldaps:/// -f cambio.ldif"
        ],
        correct: 0,
        justification: "SASL EXTERNAL sobre ldapi:// presenta el UID/GID del proceso; muchas distribuciones conceden a gidNumber=0+uidNumber=0 acceso de gestión a cn=config. slapadd no aplica modificaciones."
    },
    {
        objetivo: "210.4",
        text: "En la configuración cn=config, ¿qué atributo contiene las reglas de control de acceso de una base de datos?",
        options: ["olcAccess", "olcACL", "olcAccessControl", "olcAuthzPolicy"],
        correct: 0,
        justification: "olcAccess equivale a las directivas access to de slapd.conf. Sus valores llevan un prefijo {n} que fija el orden de evaluación."
    },
    {
        objetivo: "210.4",
        text: "¿Cómo evalúa slapd las reglas de control de acceso (`access to ... by ...`)?",
        options: [
            "En orden: aplica la primera regla cuyo what (to) coincide y, dentro de ella, la primera cláusula by que coincide con el solicitante",
            "Combina todas las reglas que coinciden y concede el permiso más amplio",
            "Evalúa las reglas de la última a la primera y aplica la última coincidente",
            "Aplica la regla más específica, sin importar el orden en que esté escrita"
        ],
        correct: 0,
        justification: "El orden de las ACL es fundamental: las reglas más específicas deben ir antes que las generales. Si nada coincide, se deniega el acceso."
    },
    {
        objetivo: "210.4",
        text: "¿Qué nivel de acceso debe tener un cliente anónimo sobre userPassword para poder autenticarse (bind) sin poder leer el atributo?",
        options: ["auth", "read", "compare", "search"],
        correct: 0,
        justification: "auth permite usar el atributo solo en la operación de bind. Los niveles, de menor a mayor, son none, disclose, auth, compare, search, read, write y manage."
    },
    {
        objetivo: "210.4",
        text: "Toda entrada LDAP debe tener exactamente una cadena de clases de objeto de tipo:",
        options: ["STRUCTURAL", "AUXILIARY", "ABSTRACT", "EXTENSIBLE"],
        correct: 0,
        justification: "Una entrada tiene una única clase estructural (por ejemplo inetOrgPerson) y puede añadir clases AUXILIARY (como posixAccount). top es ABSTRACT."
    },
    {
        objetivo: "210.4",
        text: "En la definición de un objectClass de un esquema LDAP, ¿qué indican las cláusulas MUST y MAY?",
        options: [
            "Los atributos obligatorios y los opcionales, respectivamente, de las entradas de esa clase",
            "Las clases de las que hereda de forma obligatoria y opcional",
            "Los permisos de escritura y de lectura sobre la clase",
            "Las reglas de comparación de igualdad y de subcadena"
        ],
        correct: 0,
        justification: "Por ejemplo, inetOrgPerson hereda de person, que exige cn y sn (MUST) y permite otros como telephoneNumber (MAY)."
    },
    {
        objetivo: "210.4",
        text: "¿Qué es un OID en un esquema LDAP?",
        options: [
            "Un identificador numérico jerárquico y único (p. ej. 2.5.4.3) que identifica una clase de objeto o un atributo",
            "El DN del objeto raíz del directorio",
            "El identificador interno que slapd asigna a cada entrada al crearla",
            "El número de versión del protocolo LDAP que admite el esquema"
        ],
        correct: 0,
        justification: "Cada atributo y clase tiene un OID registrado de forma única; 2.5.4.3 corresponde a cn. Las organizaciones pueden obtener una rama propia para sus esquemas."
    },
    {
        objetivo: "210.4",
        text: "Para almacenar cuentas Unix con las clases posixAccount, shadowAccount y posixGroup, ¿qué esquema de OpenLDAP debe estar cargado (además de sus dependencias core y cosine)?",
        options: ["nis.schema", "inetorgperson.schema", "misc.schema", "dyngroup.schema"],
        correct: 0,
        justification: "nis.schema (RFC 2307) define posixAccount, shadowAccount y posixGroup. inetorgperson.schema define inetOrgPerson, que se usa para directorios de personas."
    },
    {
        objetivo: "210.4",
        text: "En el contexto de LDAP, ¿a qué se refiere el término «páginas blancas» (white pages)?",
        options: [
            "A un directorio de personas con datos de contacto (nombre, teléfono, correo), normalmente con la clase inetOrgPerson",
            "A la lista de servidores LDAP réplica de un dominio",
            "Al registro de entradas eliminadas pendientes de purgar",
            "A los esquemas por defecto incluidos con OpenLDAP"
        ],
        correct: 0,
        justification: "Un servicio de páginas blancas es una agenda corporativa consultable, por ejemplo la libreta de direcciones de un cliente de correo."
    },
    {
        objetivo: "210.4",
        text: "¿Qué hace este LDIF al aplicarlo con ldapmodify?\n```bash\ndn: uid=ana,ou=People,dc=empresa,dc=com\nchangetype: modrdn\nnewrdn: uid=ana.garcia\ndeleteoldrdn: 1\n```",
        options: [
            "Renombra la entrada a uid=ana.garcia en la misma rama y elimina del atributo uid el valor antiguo ana",
            "Renombra la entrada y conserva ana como segundo valor de uid",
            "Copia la entrada como uid=ana.garcia y borra la original junto con sus hijos",
            "Mueve la entrada a la rama ana.garcia"
        ],
        correct: 0,
        justification: "modrdn cambia el RDN; deleteoldrdn: 1 elimina el valor antiguo del atributo y 0 lo conservaría. Para cambiar de rama se usa además newsuperior."
    },
    {
        objetivo: "210.4",
        text: "¿Qué dos directivas de slapd.conf definen, para una base de datos, el DN base que gestiona y el DN del administrador sin restricciones? (Elige DOS)",
        options: [
            "suffix \"dc=empresa,dc=com\"",
            "rootdn \"cn=admin,dc=empresa,dc=com\"",
            "olcSuffix \"dc=empresa,dc=com\"",
            "basedn \"dc=empresa,dc=com\"",
            "ldap_search_base \"dc=empresa,dc=com\""
        ],
        correct: [0, 1],
        justification: "suffix y rootdn (con rootpw) son directivas de slapd.conf. olcSuffix es su equivalente en cn=config y ldap_search_base es una opción de sssd.conf."
    },
    {
        objetivo: "210.4",
        text: "¿Qué consigue la directiva `index uid eq,sub` en la definición de una base de datos?",
        options: [
            "Mantener índices de igualdad y de subcadena para uid, lo que acelera filtros como (uid=ana) y (uid=an*)",
            "Hacer que uid sea único en todo el directorio",
            "Ordenar los resultados de las búsquedas por uid",
            "Permitir búsquedas por uid solo a los usuarios autenticados"
        ],
        correct: 0,
        justification: "index define qué atributos y tipos de coincidencia (pres, eq, sub, approx) se indexan. Si se añade sobre una base con datos, hay que ejecutar slapindex."
    },
    {
        objetivo: "210.4",
        tipo: "texto",
        text: "Escribe la ruta completa del directorio donde OpenLDAP guarda por defecto los archivos de la base de datos (por ejemplo, data.mdb) en la mayoría de distribuciones.",
        answers: ["/var/lib/ldap", "/var/lib/ldap/"],
        justification: "La directiva directory u olcDbDirectory suele apuntar a /var/lib/ldap, que debe pertenecer al usuario con el que se ejecuta slapd (ldap u openldap)."
    }
]);
