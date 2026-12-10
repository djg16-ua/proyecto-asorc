registrarResumen(11, {
    intro: "Tema 11 del examen 202: cómo DHCP reparte la configuración de red (incluido DHCPv6 y radvd), cómo PAM aplica la política de autenticación (con NSS y SSSD) y cómo LDAP/OpenLDAP centraliza usuarios y grupos. Suma un peso de 11 (210.1 = 2, 210.2 = 3, 210.3 = 2, 210.4 = 4), unas 11 preguntas de las 60 del 202. Idea central: DHCP no es DNS, PAM no es LDAP; NSS localiza identidades y PAM decide si se autentican.",
    secciones: [
        {
            titulo: "Mapa del tema: DHCP, NSS, PAM y LDAP",
            objetivo: "210.2",
            bloques: [
                "Son cuatro piezas complementarias pero distintas. Un equipo obtiene su IP por DHCP, resuelve quién es un usuario mediante NSS (ficheros locales, LDAP o SSSD) y PAM comprueba credenciales y reglas de acceso. LDAP es solo el almacén/protocolo de directorio que puede alimentar a NSS y PAM.",
                { tabla: { cabecera: ["Pieza", "Pregunta que responde", "Configuración"], filas: [
                    ["DHCP", "¿Qué IP, máscara, gateway y DNS uso?", "`/etc/dhcp/dhcpd.conf`"],
                    ["NSS", "¿Existe este usuario/grupo y cuál es su UID?", "`/etc/nsswitch.conf`"],
                    ["PAM", "¿Se autentica y se le permite el acceso?", "`/etc/pam.d/`, `/etc/pam.conf`"],
                    ["LDAP / OpenLDAP", "¿Dónde se guardan las cuentas centralizadas?", "`slapd.conf` o `cn=config` (`slapd.d`)"]
                ] } },
                { clave: "DHCP no es DNS. PAM no es LDAP. NSS busca cuentas en fuentes locales o remotas; PAM decide cómo autenticarlas." }
            ]
        },
        {
            titulo: "DHCP: concesiones y ciclo DORA",
            objetivo: "210.1",
            bloques: [
                "DHCP evita configurar a mano cada equipo: el servidor gestiona un pool de direcciones y entrega IP, máscara, router, DNS, dominio y duración de la concesión (lease). La lease es temporal y el cliente debe renovarla; una reserva asocia siempre la misma IP a una MAC.",
                { lista: [
                    "DISCOVER (cliente, broadcast) -> OFFER (servidor) -> REQUEST (cliente) -> ACK (servidor).",
                    "DHCPv4 usa UDP 67 en el servidor y UDP 68 en el cliente.",
                    "Renovación: hacia T1 (≈50 % de la lease) el cliente pide renovar con REQUEST unicast; en T2 (≈87,5 %) lo intenta por broadcast con cualquier servidor.",
                    "DHCPNAK: el servidor rechaza la petición; DHCPRELEASE: el cliente devuelve la IP; DHCPDECLINE: el cliente detecta que la IP ya está en uso.",
                    "Los routers no reenvían broadcasts: para servir otra subred hace falta un relay (agente de retransmisión)."
                ] },
                { clave: "DORA describe la asignación inicial; DHCPREQUEST también sirve para renovar. Lease = temporal; reserva = misma IP para una MAC concreta (el cliente sigue usando DHCP)." }
            ]
        },
        {
            titulo: "Opciones DHCP más preguntadas",
            objetivo: "210.1",
            bloques: [
                "Cada opción DHCP tiene un código numérico y un nombre en `dhcpd.conf`. Conviene saber qué entrega cada una y no solo el número.",
                { tabla: { cabecera: ["Código", "Nombre en dhcpd.conf", "Significado"], filas: [
                    ["1", "`subnet-mask`", "Máscara de red"],
                    ["3", "`routers`", "Puerta de enlace por defecto"],
                    ["6", "`domain-name-servers`", "Servidores DNS"],
                    ["12", "`host-name`", "Nombre del host"],
                    ["15", "`domain-name`", "Dominio DNS"],
                    ["28", "`broadcast-address`", "Dirección de broadcast"],
                    ["50 / 51", "(IP solicitada) / lease time", "IP pedida por el cliente / duración de la concesión"],
                    ["66 / 67", "`tftp-server-name` / `bootfile-name`", "Servidor TFTP / fichero de arranque (PXE)"]
                ] } },
                { aviso: "Si el cliente obtiene IP pero no navega, el fallo suele estar en la opción routers, DNS o máscara anunciada: DHCP funciona, pero entrega datos incorrectos." }
            ]
        },
        {
            titulo: "Servidor ISC dhcpd: instalación, ficheros y logs",
            objetivo: "210.1",
            bloques: [
                "El libro usa ISC dhcpd (paquete `isc-dhcp-server` en Debian, `dhcp` en Red Hat). Configuración en `/etc/dhcp/dhcpd.conf` (en sistemas antiguos `/etc/dhcpd.conf`); las concesiones activas se guardan en `dhcpd.leases` (`/var/lib/dhcp/` en Debian, `/var/lib/dhcpd/` en Red Hat). En Debian la interfaz de escucha se fija en `/etc/default/isc-dhcp-server`.",
                { codigo: "sudo apt install isc-dhcp-server\nsudo dhcpd -t -cf /etc/dhcp/dhcpd.conf     # comprobar sintaxis\nsudo systemctl restart isc-dhcp-server\njournalctl -u isc-dhcp-server -b            # logs (systemd journal)\ngrep dhcpd /var/log/syslog                  # logs vía syslog (o /var/log/messages)\ncat /var/lib/dhcp/dhcpd.leases              # concesiones entregadas\narp -n                                      # comprobar IP <-> MAC en la red" },
                "dhcpd registra cada DHCPDISCOVER, OFFER, REQUEST y ACK en syslog o en el journal: es la primera fuente para saber si las peticiones llegan al servidor. `arp` (o `ip neigh`) ayuda a ver qué MAC tiene una IP y detectar conflictos.",
                { aviso: "ISC DHCP está discontinuado aguas arriba (sustituto: Kea; también dnsmasq). Para el examen basado en el libro hay que dominar dhcpd.conf y dhcpd.leases." }
            ]
        },
        {
            titulo: "dhcpd.conf: global, subnet, host, group",
            objetivo: "210.1",
            bloques: [
                "Las opciones globales (fuera de llaves) son los valores por defecto; un bloque `subnet` define red, máscara, rango dinámico y opciones del segmento; un bloque `host` fija una IP para una MAC (cliente estático). `group` aplica opciones comunes a varios hosts y `shared-network` agrupa subredes en el mismo segmento físico. Las directivas terminan en punto y coma.",
                { codigo: "authoritative;                         # este servidor manda en esta red\ndefault-lease-time 600;                # segundos si el cliente no pide otra\nmax-lease-time 7200;                   # máximo concedible\noption domain-name \"laboratorio.test\";\noption domain-name-servers 192.0.2.53;\n\nsubnet 192.0.2.0 netmask 255.255.255.0 {\n    range 192.0.2.100 192.0.2.180;     # pool dinámico\n    option routers 192.0.2.1;\n    option broadcast-address 192.0.2.255;\n}\n\nhost impresora {                       # reserva por MAC\n    hardware ethernet 02:11:22:33:44:55;\n    fixed-address 192.0.2.20;          # fuera del range\n}" },
                { lista: [
                    "Opciones por cliente: dentro de `host` se pueden poner `option` específicas que sobrescriben las globales.",
                    "La IP de `fixed-address` debe quedar fuera del `range` para evitar conflictos.",
                    "Debe existir una declaración `subnet` para cada red en la que escucha el servidor, aunque no reparta direcciones en ella."
                ] },
                { clave: "Saber leer: range = pool; fixed-address + hardware ethernet = reserva; default-lease-time / max-lease-time en segundos." }
            ]
        },
        {
            titulo: "BOOTP, PXE y DHCP relay",
            objetivo: "210.1",
            bloques: [
                "BOOTP es el antecesor de DHCP, pensado para equipos sin disco que necesitan IP y un fichero de arranque. En PXE, el cliente recibe por DHCP su IP y la ubicación del programa de arranque (`next-server` y `filename`), y lo descarga por TFTP.",
                { codigo: "allow booting;\nallow bootp;                       # admitir clientes BOOTP\n\nhost puesto-pxe {\n    hardware ethernet 02:AA:BB:CC:DD:EE;\n    fixed-address 192.0.2.30;\n    next-server 192.0.2.5;         # servidor TFTP\n    filename \"pxelinux.0\";         # fichero de arranque\n}" },
                "Relay: como el DISCOVER es broadcast, no cruza routers. El router (o un Linux con `dhcrelay`, incluido en ISC DHCP) reenvía las peticiones como unicast al servidor central.",
                { codigo: "sudo dhcrelay -i eth1 192.0.2.10      # escucha en eth1 y reenvía al servidor" },
                { clave: "DHCP asigna parámetros; TFTP transporta el fichero. No confundas BOOTP (protocolo) con PXELINUX (cargador). Clientes BOOTP se declaran con host + fixed-address y allow bootp." }
            ]
        },
        {
            titulo: "Clientes DHCP, DHCPv6 y anuncios de router (radvd)",
            objetivo: "210.1",
            bloques: [
                "Clientes citados por el libro: `dhclient` (ISC), `dhcpcd` y `pump` (antiguo). En la práctica, NetworkManager o systemd-networkd suelen gestionar el cliente.",
                { codigo: "sudo dhclient -v eth0      # pedir concesión\nsudo dhclient -r eth0      # liberarla (DHCPRELEASE)\nip address show dev eth0\nip route                   # ¿gateway correcto?\ncat /var/lib/dhcp/dhclient.leases   # lease del cliente (ruta variable)" },
                "En IPv6 hay dos mecanismos: SLAAC, donde el router envía Router Advertisements (RA) con el prefijo y el host construye su dirección, y DHCPv6 (UDP 546 cliente, 547 servidor), servido por `dhcpd -6` con `range6`. En Linux los RA los envía el demonio `radvd`, configurado en `/etc/radvd.conf`.",
                { codigo: "# /etc/radvd.conf\ninterface eth0 {\n    AdvSendAdvert on;          # enviar anuncios de router\n    AdvManagedFlag off;        # on = direcciones por DHCPv6\n    AdvOtherConfigFlag on;     # on = otros datos (DNS) por DHCPv6\n    prefix 2001:db8:1::/64 {\n        AdvOnLink on;\n        AdvAutonomous on;      # permite SLAAC\n    };\n};" },
                { lista: [
                    "radvd exige reenvío IPv6 activo (`net.ipv6.conf.all.forwarding=1`).",
                    "Flag M (Managed) = dirección por DHCPv6 con estado; flag O (Other) = solo información adicional por DHCPv6.",
                    "DHCPv6 no anuncia la puerta de enlace: la ruta por defecto llega siempre por RA."
                ] },
                { clave: "radvd = anuncios de router IPv6 (SLAAC), no es un servidor DHCPv6. Fichero: radvd.conf con AdvSendAdvert on." }
            ]
        },
        {
            titulo: "PAM: tipos de módulo y flags de control",
            objetivo: "210.2",
            bloques: [
                "PAM (Pluggable Authentication Modules) separa la autenticación de las aplicaciones: login, sudo, sshd, su... consultan una pila de módulos. Cada línea indica tipo, control, módulo y argumentos; las líneas del mismo tipo se evalúan en orden.",
                { tabla: { cabecera: ["Tipo", "Qué hace"], filas: [
                    ["auth", "Verifica identidad y credenciales (contraseña, token)"],
                    ["account", "Reglas de acceso no ligadas a la credencial: caducidad, horario, origen"],
                    ["password", "Cambio y actualización de credenciales"],
                    ["session", "Acciones al abrir y cerrar sesión (límites, montar home, logs)"]
                ] } },
                { tabla: { cabecera: ["Control", "Si el módulo falla", "Si tiene éxito"], filas: [
                    ["required", "La pila fallará, pero se siguen evaluando los demás módulos", "Continúa"],
                    ["requisite", "Fallo inmediato, devuelve el control a la aplicación", "Continúa"],
                    ["sufficient", "Se ignora y se sigue", "Éxito inmediato si no falló antes un required"],
                    ["optional", "Solo importa si es el único módulo del tipo", "Solo importa si es el único"],
                    ["include / substack", "Incorpora las líneas de otro fichero", "-"]
                ] } },
                { clave: "required sigue evaluando (para no revelar qué falló); requisite corta en el acto. Autenticar (auth) no es autorizar (account): una cuenta puede pasar auth y caer por una regla account." },
                { aviso: "Un error en PAM puede bloquear incluso a root. Prueba en una VM, guarda copia y deja una sesión root abierta mientras cambias." }
            ]
        },
        {
            titulo: "Ficheros y módulos PAM; passwd y shadow",
            objetivo: "210.2",
            bloques: [
                "Hoy cada servicio tiene su fichero en `/etc/pam.d/` (el nombre del fichero es el servicio). El método antiguo es un único `/etc/pam.conf` con una columna extra para el servicio; si existe `/etc/pam.d/`, `pam.conf` se ignora. Debian usa `@include common-auth`; Red Hat usa `system-auth` y `password-auth`.",
                { codigo: "# /etc/pam.d/sshd (formato: tipo control módulo argumentos)\nauth     required   pam_env.so\nauth     required   pam_listfile.so item=user sense=deny file=/etc/ssh/denyusers onerr=succeed\nauth     sufficient pam_sss.so                 # usuarios de SSSD/LDAP\nauth     required   pam_unix.so try_first_pass  # usuarios locales\naccount  required   pam_unix.so\npassword requisite  pam_cracklib.so retry=3 minlen=10 difok=3\npassword required   pam_unix.so sha512 shadow use_authtok\nsession  required   pam_limits.so\n\n# /etc/pam.conf (formato antiguo: servicio tipo control módulo args)\nlogin auth required pam_unix.so" },
                { tabla: { cabecera: ["Módulo", "Función"], filas: [
                    ["pam_unix.so", "Autenticación clásica con /etc/passwd y /etc/shadow"],
                    ["pam_cracklib.so", "Comprueba la robustez de la nueva contraseña (hoy pam_pwquality)"],
                    ["pam_limits.so", "Aplica límites de recursos de /etc/security/limits.conf"],
                    ["pam_listfile.so", "Permite/deniega según una lista en un fichero (item, sense, file, onerr)"],
                    ["pam_sss.so", "Delega en SSSD (por ejemplo, usuarios LDAP)"],
                    ["pam_ldap.so", "Autenticación directa contra LDAP (método antiguo)"],
                    ["pam_deny.so / pam_permit.so", "Siempre deniega / siempre permite"],
                    ["pam_env.so, pam_nologin.so, pam_securetty.so", "Entorno; bloqueo si existe /etc/nologin; root solo en terminales de /etc/securetty"]
                ] } },
                "`/etc/passwd` es legible por todos y guarda usuario, UID, GID, GECOS, home y shell; una `x` en el segundo campo indica que la contraseña está en `/etc/shadow` (solo root), junto con el hash (`$6$` = SHA-512, `$y$` = yescrypt) y los datos de caducidad que gestiona `chage`. `pwconv` mueve las contraseñas a shadow.",
                { aviso: "pam_cracklib es el nombre del objetivo y del libro; las distribuciones actuales usan pam_pwquality con opciones equivalentes (minlen, difok, retry)." }
            ]
        },
        {
            titulo: "NSS y SSSD: usuarios LDAP en el cliente Linux",
            objetivo: "210.2",
            bloques: [
                "NSS (Name Service Switch) decide de dónde salen usuarios, grupos, hosts, etc. según `/etc/nsswitch.conf`. SSSD (System Security Services Daemon) es el intermediario actual entre el sistema y LDAP/Kerberos/AD: hace de proveedor NSS (`sss`) y de módulo PAM (`pam_sss.so`) y cachea credenciales para trabajar sin conexión.",
                { codigo: "# /etc/nsswitch.conf\npasswd: files sss\ngroup:  files sss\nshadow: files sss\n\n# /etc/sssd/sssd.conf  (propietario root, permisos 0600 o sssd no arranca)\n[sssd]\nservices = nss, pam\ndomains = EJEMPLO\n\n[domain/EJEMPLO]\nid_provider = ldap\nauth_provider = ldap\nldap_uri = ldap://ldap.ejemplo.com\nldap_search_base = dc=ejemplo,dc=com\nldap_id_use_start_tls = true\ncache_credentials = true" },
                { codigo: "getent passwd ana         # ¿NSS encuentra al usuario?\nid ana                    # UID, GID y grupos\nsss_cache -E              # vaciar la caché de SSSD\njournalctl -u sssd -b" },
                { clave: "getent prueba la resolución de identidad (NSS), no que la contraseña funcione (PAM). Para login con LDAP hacen falta ambos: sss en nsswitch.conf y pam_sss en la pila PAM." },
                { aviso: "Herramientas para generar esta configuración: authconfig (RHEL antiguo), authselect (RHEL 8+), pam-auth-update (Debian). El libro cita también nss_ldap/pam_ldap, hoy sustituidos por SSSD." }
            ]
        },
        {
            titulo: "LDAP: DIT, DN, objectClass, esquemas y OID",
            objetivo: "210.4",
            bloques: [
                "LDAP es un protocolo para consultar y modificar un directorio jerárquico (DIT, Directory Information Tree) optimizado para lectura. Cada entrada tiene un DN único (ruta completa) y un RDN (parte que la distingue de sus hermanas). El base DN o sufijo es la raíz del árbol que sirve el servidor.",
                { codigo: "dc=ejemplo,dc=com                          # sufijo / base DN\nou=personas,dc=ejemplo,dc=com              # unidad organizativa\nuid=ana,ou=personas,dc=ejemplo,dc=com      # DN de una entrada; RDN = uid=ana\ncn=admin,dc=ejemplo,dc=com                 # rootdn típico" },
                { tabla: { cabecera: ["Abreviatura", "Significado"], filas: [
                    ["dc", "domainComponent: trozo del dominio DNS"],
                    ["ou", "organizationalUnit: contenedor"],
                    ["cn / sn", "commonName / surname"],
                    ["uid", "Identificador de usuario"],
                    ["o / c", "organization / country"]
                ] } },
                { lista: [
                    "objectClass define qué atributos son obligatorios (MUST) y opcionales (MAY). Tipos: structural (una por entrada), auxiliary (se añade) y abstract (top).",
                    "El esquema (schema) es el conjunto de clases y atributos: core, cosine, inetorgperson, nis (posixAccount, posixGroup, shadowAccount).",
                    "Cada clase y atributo tiene un OID único (por ejemplo, cn = 2.5.4.3) asignado jerárquicamente; para esquemas propios se pide un OID a IANA.",
                    "Páginas blancas (white pages): uso del directorio como guía de personas (nombre, teléfono, correo), típicamente con inetOrgPerson."
                ] },
                { clave: "DN = identificador único; RDN = componente más a la izquierda; base + scope + filtro = qué y dónde se busca. Atributo y clase no son lo mismo: la clase dicta los atributos permitidos." }
            ]
        },
        {
            titulo: "LDIF y operaciones changetype",
            objetivo: "210.4",
            bloques: [
                "LDIF es el formato de texto para importar, exportar y modificar entradas: líneas `atributo: valor`, empezando por `dn:`, y entradas separadas por una línea en blanco. Los valores binarios o no ASCII van en base64 con `::`.",
                { codigo: "dn: uid=ana,ou=personas,dc=ejemplo,dc=com\nobjectClass: inetOrgPerson\nobjectClass: posixAccount\ncn: Ana López\nsn: López\nuid: ana\nuidNumber: 10001\ngidNumber: 10000\nhomeDirectory: /home/ana\nmail: ana@ejemplo.com" },
                { codigo: "# cambio.ldif para ldapmodify\ndn: uid=ana,ou=personas,dc=ejemplo,dc=com\nchangetype: modify\nreplace: mail\nmail: ana.lopez@ejemplo.com\n-\nadd: telephoneNumber\ntelephoneNumber: +34 600 000 000\n-\ndelete: description\n\ndn: uid=ana,ou=personas,dc=ejemplo,dc=com\nchangetype: modrdn\nnewrdn: uid=alopez\ndeleteoldrdn: 1" },
                { lista: [
                    "changetype: add, delete, modify (con add/replace/delete de atributos) y modrdn (o moddn) para renombrar/mover.",
                    "Dentro de un modify, cada cambio de atributo se separa con una línea `-`.",
                    "`deleteoldrdn: 1` borra el valor antiguo del RDN; `newsuperior:` mueve la entrada a otra rama."
                ] },
                { clave: "Reconoce las cuatro operaciones changetype y el separador `-` entre cambios del mismo DN." }
            ]
        },
        {
            titulo: "Cliente LDAP: ldapsearch, ldapadd, ldapmodify, ldapdelete, ldappasswd",
            objetivo: "210.3",
            bloques: [
                "Las utilidades `ldap*` (paquete ldap-utils / openldap-clients) hablan el protocolo LDAP con el servidor en marcha. Valores por defecto en `/etc/ldap/ldap.conf` o `/etc/openldap/ldap.conf` (BASE, URI) y `~/.ldaprc`.",
                { tabla: { cabecera: ["Opción", "Significado"], filas: [
                    ["-x", "Autenticación simple (no SASL)"],
                    ["-D dn", "DN con el que se hace bind"],
                    ["-W / -w clave", "Pedir contraseña / darla en la línea (desaconsejado)"],
                    ["-H uri", "Servidor: ldap://, ldaps:// o ldapi:///"],
                    ["-b base", "Base de la búsqueda"],
                    ["-s base|one|sub", "Alcance: la entrada, hijos directos o todo el subárbol (por defecto sub)"],
                    ["-LLL", "Salida LDIF sin comentarios ni versión"],
                    ["-f fichero", "Leer el LDIF de un fichero"],
                    ["-Z / -ZZ", "Intentar StartTLS / exigirlo"],
                    ["-Y EXTERNAL", "SASL externo (con ldapi:/// como root local)"]
                ] } },
                { codigo: "ldapsearch -x -LLL -H ldap://ldap.ejemplo.com -b \"ou=personas,dc=ejemplo,dc=com\" \"(uid=ana)\" cn mail\nldapsearch -x -LLL -b dc=ejemplo,dc=com \"(&(objectClass=inetOrgPerson)(sn=López))\"\nldapsearch -x -LLL -b dc=ejemplo,dc=com \"(|(uid=ana)(uid=juan))\" dn\nldapadd    -x -D \"cn=admin,dc=ejemplo,dc=com\" -W -f alta.ldif\nldapmodify -x -D \"cn=admin,dc=ejemplo,dc=com\" -W -f cambio.ldif\nldapdelete -x -D \"cn=admin,dc=ejemplo,dc=com\" -W \"uid=ana,ou=personas,dc=ejemplo,dc=com\"\nldappasswd -x -D \"cn=admin,dc=ejemplo,dc=com\" -W -S \"uid=ana,ou=personas,dc=ejemplo,dc=com\"   # -S pide la nueva\nldapwhoami -x -D \"uid=ana,ou=personas,dc=ejemplo,dc=com\" -W   # ¿con qué identidad estoy?" },
                { lista: [
                    "Filtros: `(atributo=valor)`, comodín `(cn=An*)`, presencia `(mail=*)`, `&` AND, `|` OR, `!` NOT, también `>=`, `<=` y `~=` (aproximado). Los operadores van delante (notación prefija).",
                    "`ldapadd` equivale a `ldapmodify -a` (todas las entradas se tratan como add).",
                    "`ldappasswd` cambia la contraseña (userPassword) usando la operación extendida Password Modify; `-s` da la nueva clave, `-S` la pide.",
                    "Lo que va tras el filtro es la lista de atributos a mostrar."
                ] },
                { aviso: "Buscar con una base equivocada devuelve 0 entradas aunque el usuario exista; eso no es un error de credenciales. Y un simple bind sin TLS envía la contraseña en claro." }
            ]
        },
        {
            titulo: "Servidor OpenLDAP: slapd.conf frente a cn=config",
            objetivo: "210.4",
            bloques: [
                "El demonio es `slapd`. Hay dos formas de configurarlo: el fichero clásico `slapd.conf` (se edita y se reinicia) y la configuración dinámica slapd-config (`cn=config`), guardada como LDIF en `/etc/ldap/slapd.d/` o `/etc/openldap/slapd.d/` y modificada en caliente con `ldapmodify`. Los datos de la base suelen estar en `/var/lib/ldap/` (o `/var/lib/openldap/`).",
                { codigo: "# slapd.conf (método clásico)\ninclude   /etc/openldap/schema/core.schema\ninclude   /etc/openldap/schema/cosine.schema\ninclude   /etc/openldap/schema/inetorgperson.schema\nloglevel  256                         # stats: conexiones y operaciones\ndatabase  mdb                         # backend (antes bdb/hdb)\nsuffix    \"dc=ejemplo,dc=com\"\nrootdn    \"cn=admin,dc=ejemplo,dc=com\"\nrootpw    {SSHA}hash_generado_con_slappasswd\ndirectory /var/lib/ldap\nindex     objectClass,uid eq" },
                { tabla: { cabecera: ["slapd.conf", "cn=config (slapd.d)"], filas: [
                    ["Un solo fichero de texto", "Árbol LDAP con entradas LDIF en slapd.d"],
                    ["Cambios: editar y reiniciar slapd", "Cambios en caliente con ldapmodify, sin reinicio"],
                    ["Directivas suffix, rootdn, rootpw, access, loglevel", "Atributos olcSuffix, olcRootDN, olcRootPW, olcAccess, olcLogLevel"],
                    ["Método histórico del libro", "Método recomendado y por defecto en paquetes actuales"]
                ] } },
                { codigo: "slappasswd                                    # genera hash {SSHA} para rootpw\nsudo slaptest -u                              # validar configuración\nsudo slaptest -f slapd.conf -F slapd.d        # convertir slapd.conf a cn=config\nsudo ldapsearch -Y EXTERNAL -H ldapi:/// -b cn=config \"(olcDatabase=*)\"\n# cambiar el nivel de log en caliente\nprintf 'dn: cn=config\\nchangetype: modify\\nreplace: olcLogLevel\\nolcLogLevel: stats\\n' | sudo ldapmodify -Y EXTERNAL -H ldapi:///" },
                { lista: [
                    "loglevel / olcLogLevel: 0 o none (sin depuración), 256 = stats (lo más útil), -1 = todo. Los mensajes van a syslog (facilidad local4) o al journal.",
                    "Puertos: LDAP TCP 389 (con StartTLS opcional) y LDAPS TCP 636 (TLS desde el inicio).",
                    "No edites a mano los ficheros de slapd.d: están protegidos con checksum y se modifican por LDAP."
                ] },
                { clave: "rootdn = superusuario del directorio, no sujeto a ACL. slappasswd genera el hash. slapd-config = cn=config = configuración basada en directorio." }
            ]
        },
        {
            titulo: "Control de acceso (ACL) en OpenLDAP",
            objetivo: "210.4",
            bloques: [
                "Las ACL se escriben con `access to <qué> by <quién> <nivel>` en slapd.conf o como valores `olcAccess` en cn=config. Se evalúan en orden y gana la primera cláusula `to` que coincide; dentro de ella, el primer `by` que encaja.",
                { codigo: "access to attrs=userPassword\n    by self write              # el usuario cambia su clave\n    by anonymous auth          # permite hacer bind\n    by * none\naccess to *\n    by dn.exact=\"cn=lector,dc=ejemplo,dc=com\" read\n    by users read              # cualquiera autenticado\n    by * none" },
                { lista: [
                    "Niveles de menor a mayor: none, disclose, auth, compare, search, read, write, manage.",
                    "Quién: `*` (todos), `anonymous`, `users` (autenticados), `self` (la propia entrada), `dn.exact=`, `dn.subtree=`, `group=`.",
                    "Sin ninguna ACL, por defecto todos pueden leer (`access to * by * read`); el rootdn siempre tiene acceso total."
                ] },
                { aviso: "El orden importa: pon las reglas específicas (userPassword) antes de la general `access to *`, o nunca se aplicarán." }
            ]
        },
        {
            titulo: "Herramientas slap* del servidor y diagnóstico",
            objetivo: "210.4",
            bloques: [
                "Las herramientas `slap*` trabajan directamente sobre los ficheros de la base, sin protocolo; las `ldap*` hablan con slapd por red. slapadd e slapindex deben ejecutarse con slapd detenido.",
                { tabla: { cabecera: ["Herramienta", "Qué hace", "slapd"], filas: [
                    ["slapadd", "Importa LDIF masivamente en la base", "Parado"],
                    ["slapcat", "Exporta la base (o cn=config con -n 0) a LDIF; copia de seguridad", "Puede seguir en marcha"],
                    ["slapindex", "Regenera índices tras cambiar directivas index", "Parado"],
                    ["slaptest", "Comprueba la configuración", "Indiferente"],
                    ["slappasswd", "Genera hashes de contraseña", "Indiferente"],
                    ["ldapadd", "Alta de entradas a través del protocolo", "En marcha"]
                ] } },
                { codigo: "sudo slapcat -n 1 -l copia.ldif            # exportar base de datos 1\nsudo systemctl stop slapd\nsudo slapadd -n 1 -l copia.ldif            # restaurar\nsudo slapindex -n 1\nsudo chown -R openldap:openldap /var/lib/ldap   # los ficheros creados por root dan problemas\nsudo systemctl start slapd" },
                { tabla: { cabecera: ["Síntoma", "Revisar primero"], filas: [
                    ["No se obtiene IP", "Enlace, cliente DHCP activo, servidor/relay, pool libre, UDP 67/68, logs de dhcpd"],
                    ["IP correcta pero sin navegación", "Opción routers, DNS, máscara, rutas"],
                    ["Usuario existe pero no puede entrar", "getent, id, pila PAM, reglas account, logs (auth.log / secure)"],
                    ["ldapsearch devuelve 0 entradas", "Base DN, scope, filtro, ACL, si se hizo bind"],
                    ["Invalid credentials (49)", "DN completo de bind, contraseña, TLS"],
                    ["slapd no arranca", "slaptest, permisos de /var/lib/ldap, loglevel y journal"]
                ] } },
                { clave: "slapadd (offline, directo a la base) frente a ldapadd (online, por protocolo, aplica ACL y esquema). slapcat es la forma habitual de copia de seguridad." }
            ]
        }
    ],
    comandos: [
        ["dhcpd -t -cf /etc/dhcp/dhcpd.conf", "Comprobar la sintaxis de la configuración del servidor DHCP"],
        ["dhcpd -6", "Arrancar dhcpd en modo DHCPv6"],
        ["dhcrelay -i eth1 IP_servidor", "Agente relay: reenvía peticiones DHCP a otra subred"],
        ["dhclient -v eth0 / dhclient -r eth0", "Pedir / liberar una concesión DHCP"],
        ["dhcpcd eth0, pump", "Otros clientes DHCP citados en el libro"],
        ["journalctl -u isc-dhcp-server", "Logs de dhcpd en el journal (o grep dhcpd en syslog)"],
        ["arp -n / ip neigh", "Tabla ARP: relación IP-MAC, detectar conflictos"],
        ["radvd", "Demonio de anuncios de router IPv6 (lee /etc/radvd.conf)"],
        ["getent passwd usuario", "Resolver un usuario a través de NSS (local, LDAP, SSSD)"],
        ["id usuario", "UID, GID y grupos del usuario"],
        ["chage -l usuario", "Datos de caducidad de la contraseña (shadow)"],
        ["pwconv", "Mover contraseñas de /etc/passwd a /etc/shadow"],
        ["sss_cache -E", "Invalidar la caché de SSSD"],
        ["authselect / authconfig / pam-auth-update", "Generar la configuración de PAM y NSS según la distribución"],
        ["ldapsearch -x -LLL -b base \"(filtro)\" atributos", "Buscar en el directorio"],
        ["ldapadd -x -D dn -W -f fichero.ldif", "Añadir entradas por protocolo (ldapmodify -a)"],
        ["ldapmodify -x -D dn -W -f cambio.ldif", "Aplicar cambios LDIF (changetype)"],
        ["ldapdelete -x -D dn -W \"dn_a_borrar\"", "Borrar una entrada"],
        ["ldappasswd -x -D dn -W -S \"dn_usuario\"", "Cambiar la contraseña de un usuario LDAP"],
        ["ldapwhoami -x -D dn -W", "Comprobar con qué identidad se hace bind"],
        ["ldapsearch -Y EXTERNAL -H ldapi:/// -b cn=config", "Consultar la configuración dinámica como root local"],
        ["slapd", "Demonio servidor de OpenLDAP"],
        ["slapcat -n 1 -l copia.ldif", "Exportar la base a LDIF (backup)"],
        ["slapadd -n 1 -l copia.ldif", "Importar LDIF directamente (slapd parado)"],
        ["slapindex", "Regenerar índices (slapd parado)"],
        ["slaptest -u / slaptest -f slapd.conf -F slapd.d", "Validar configuración / convertir a cn=config"],
        ["slappasswd", "Generar un hash {SSHA} para rootpw o userPassword"]
    ],
    ficheros: [
        ["/etc/dhcp/dhcpd.conf", "Configuración del servidor ISC DHCP (antes /etc/dhcpd.conf)"],
        ["/var/lib/dhcp/dhcpd.leases", "Concesiones entregadas por el servidor (/var/lib/dhcpd/ en Red Hat)"],
        ["/etc/default/isc-dhcp-server", "Debian: interfaces en las que escucha dhcpd"],
        ["/var/lib/dhcp/dhclient.leases", "Concesiones obtenidas por el cliente dhclient"],
        ["/etc/radvd.conf", "Configuración de radvd (anuncios de router IPv6)"],
        ["/var/log/syslog, /var/log/messages", "Mensajes de dhcpd y slapd si se usa syslog"],
        ["/etc/pam.d/", "Un fichero de configuración PAM por servicio"],
        ["/etc/pam.conf", "Configuración PAM única antigua (ignorada si existe /etc/pam.d/)"],
        ["/etc/security/limits.conf", "Límites de recursos aplicados por pam_limits"],
        ["/etc/nsswitch.conf", "Orden de fuentes NSS (files, sss, ldap...)"],
        ["/etc/sssd/sssd.conf", "Configuración de SSSD (permisos 0600, root)"],
        ["/etc/passwd", "Cuentas locales (legible por todos)"],
        ["/etc/shadow", "Hashes de contraseñas y caducidad (solo root)"],
        ["/etc/openldap/slapd.conf", "Configuración clásica de slapd (o /etc/ldap/slapd.conf)"],
        ["/etc/ldap/slapd.d/ (/etc/openldap/slapd.d/)", "Configuración dinámica cn=config en LDIF"],
        ["/etc/openldap/schema/", "Esquemas: core, cosine, inetorgperson, nis"],
        ["/var/lib/ldap/", "Ficheros de la base de datos de OpenLDAP"],
        ["/etc/ldap/ldap.conf, /etc/openldap/ldap.conf", "Valores por defecto (BASE, URI) de los clientes ldap*"]
    ],
    trampas: [
        "Confundir required y requisite: ambos son obligatorios, pero solo requisite detiene la pila en el acto.",
        "Creer que sufficient da éxito siempre: no si antes ha fallado un módulo required.",
        "Pensar que una reserva DHCP convierte al cliente en IP estática: el cliente sigue usando DHCP.",
        "Poner la fixed-address de una reserva dentro del range dinámico.",
        "Olvidar que los routers no reenvían broadcasts DHCP: hace falta un relay (dhcrelay).",
        "Atribuir a radvd el papel de servidor DHCPv6: solo envía Router Advertisements; DHCPv6 tampoco entrega la puerta de enlace.",
        "Intercambiar puertos: DHCP servidor 67 / cliente 68; DHCPv6 547 / 546; LDAP 389, LDAPS 636.",
        "Suponer que getent passwd correcto garantiza poder iniciar sesión: eso es NSS, la autenticación es PAM.",
        "Usar slapadd o slapindex con slapd en marcha, o confundir slapadd (offline) con ldapadd (protocolo).",
        "Editar a mano los LDIF de slapd.d en vez de usar ldapmodify sobre cn=config.",
        "Confundir DN (ruta completa) con RDN (solo el primer componente) o con base DN (inicio de la búsqueda).",
        "En filtros LDAP, escribir el operador en medio: es (&(a=1)(b=2)), notación prefija.",
        "Colocar una ACL general (access to *) antes de la específica de userPassword: la segunda nunca se aplica.",
        "Dejar sssd.conf con permisos amplios: SSSD se niega a arrancar si no es 0600 de root.",
        "Olvidar que -ZZ exige StartTLS y falla si no puede negociarlo, mientras -Z solo lo intenta."
    ],
    repaso: [
        ["Orden de los mensajes DORA", "DISCOVER, OFFER, REQUEST, ACK"],
        ["Puertos de DHCPv4", "UDP 67 servidor, UDP 68 cliente"],
        ["Opciones DHCP 3, 6 y 51", "Router, DNS y duración de la lease"],
        ["¿Cómo se reserva una IP para una MAC?", "Bloque host con hardware ethernet y fixed-address"],
        ["¿Dónde guarda dhcpd las concesiones?", "En dhcpd.leases (/var/lib/dhcp/ o /var/lib/dhcpd/)"],
        ["Programa relay de ISC DHCP", "dhcrelay"],
        ["¿Qué anuncia radvd y dónde se configura?", "Router Advertisements IPv6 (prefijos SLAAC), en /etc/radvd.conf"],
        ["Opciones next-server y filename", "Servidor TFTP y fichero de arranque para BOOTP/PXE"],
        ["Los cuatro tipos de módulo PAM", "auth, account, password, session"],
        ["Diferencia entre required y requisite", "required sigue evaluando y falla al final; requisite falla de inmediato"],
        ["Módulo PAM para robustez de contraseñas", "pam_cracklib (hoy pam_pwquality)"],
        ["Módulo PAM que aplica limits.conf", "pam_limits"],
        ["Módulo PAM para permitir/denegar según un fichero", "pam_listfile (item, sense, file, onerr)"],
        ["Módulo PAM y entrada NSS para SSSD", "pam_sss.so y sss en nsswitch.conf"],
        ["¿Qué indica una x en el campo 2 de /etc/passwd?", "Que la contraseña está en /etc/shadow"],
        ["DN, RDN y base DN", "Ruta única / componente local / punto de inicio de búsqueda"],
        ["Los cuatro valores de changetype", "add, delete, modify, modrdn"],
        ["Scopes de ldapsearch", "base, one, sub (por defecto sub)"],
        ["Qué significan -x, -D, -W, -b, -H", "Bind simple, DN de bind, pedir clave, base, URI del servidor"],
        ["Utilidad para cambiar la contraseña de un usuario LDAP", "ldappasswd"],
        ["slapadd frente a ldapadd", "slapadd escribe directo en la base con slapd parado; ldapadd usa el protocolo"],
        ["Herramienta para regenerar índices", "slapindex"],
        ["¿Qué genera slappasswd?", "Un hash de contraseña ({SSHA}) para rootpw o userPassword"],
        ["Raíz de la configuración dinámica", "cn=config (slapd-config, directorio slapd.d)"],
        ["Directiva para depurar slapd", "loglevel (olcLogLevel), por ejemplo 256 = stats"]
    ]
});
