registrarResumen(8, {
    intro: "Servidor DNS con BIND 9: conceptos (zona, autoritativo, recursivo, TTL), configuración de named.conf como servidor caché/recursivo y autoritativo, creación de zonas directas, inversas y de pistas raíz, delegación, herramientas de consulta y, por último, seguridad: chroot y usuario sin privilegios, forwarders, TSIG, DNSSEC y DANE. Pertenece al examen 202 (objetivos 207.1, 207.2 y 207.3, peso total 8), unas 5-6 preguntas; los ficheros de zona y named-checkzone/rndc caen casi seguro.",
    secciones: [
        {
            titulo: "Conceptos: dominio, zona, autoritativo y recursivo",
            objetivo: "207.1",
            bloques: [
                "DNS es una base de datos distribuida y jerárquica: raíz (`.`), TLD (`.com`, `.es`), dominio y subdominios. Un dominio es una rama del árbol de nombres; una zona es la parte de ese árbol que administra un conjunto concreto de servidores. Si se delega un subdominio, la zona padre ya no lo contiene: zona y dominio no coinciden.",
                { lista: [
                    "FQDN: nombre completo terminado en punto, p. ej. `www.ejemplo.test.`. El punto final es la raíz e impide que se añadan sufijos.",
                    "Servidor autoritativo: responde con datos de zonas que él mismo administra (primario o secundario).",
                    "Servidor recursivo (o caché): resuelve por el cliente preguntando a raíz, TLD y autoritativos, y guarda las respuestas en caché.",
                    "Stub resolver: la parte del sistema (glibc, /etc/resolv.conf) que pregunta a un recursivo.",
                    "TTL: segundos que una respuesta puede permanecer en caché. Por eso un cambio tarda en verse en otros servidores.",
                    "Puertos: 53/udp para consultas y 53/tcp para respuestas grandes y transferencias de zona; rndc usa 953/tcp."
                ] },
                { clave: "Autoritativo publica la zona; recursivo busca y cachea. Un servidor caching-only no es autoritativo de nada (salvo localhost)." }
            ]
        },
        {
            titulo: "BIND, named y servidores alternativos",
            objetivo: "207.1",
            bloques: [
                "BIND 9 (Berkeley Internet Name Domain) es el software; `named` es el demonio; `rndc` es la herramienta de control. El nombre del paquete y del servicio cambia por distribución.",
                { tabla: { cabecera: ["", "RHEL / Fedora", "Debian / Ubuntu"], filas: [
                    ["Paquete / servicio", "bind / named", "bind9 / named (antes bind9)"],
                    ["Configuración", "/etc/named.conf", "/etc/bind/named.conf (+ named.conf.options, named.conf.local, named.conf.default-zones)"],
                    ["Ficheros de zona", "/var/named/", "/etc/bind/ (primarias) y /var/cache/bind/ (secundarias)"],
                    ["Usuario", "named", "bind"],
                    ["Pistas raíz", "/var/named/named.ca", "/usr/share/dns/root.hints o /etc/bind/db.root"]
                ] } },
                { codigo: "named -v                     # versión de BIND\nsystemctl status named       # o bind9 en Debian antiguos\nss -tulnp | grep ':53 '      # escucha en 53 udp y tcp" },
                "Alternativas que hay que conocer:",
                { lista: [
                    "dnsmasq: caché DNS + DHCP + TFTP ligero para redes pequeñas; sirve los nombres de /etc/hosts. Configuración en /etc/dnsmasq.conf.",
                    "djbdns (D. J. Bernstein): separa funciones en programas distintos: `tinydns` (autoritativo), `dnscache` (recursivo), `axfrdns` (transferencias).",
                    "PowerDNS: `pdns_server` (autoritativo con backends: ficheros BIND, MySQL, PostgreSQL, LDAP) y `pdns_recursor` (recursivo) por separado.",
                    "Otros actuales: Unbound (recursivo validador), Knot, NSD."
                ] },
                { clave: "BIND = software, named = demonio, rndc = control. tinydns/dnscache son djbdns; el que integra DHCP es dnsmasq; el de backends SQL es PowerDNS." }
            ]
        },
        {
            titulo: "named.conf: options, ACL y servidor caché",
            objetivo: "207.1",
            bloques: [
                "named.conf está formado por sentencias (`options`, `acl`, `zone`, `key`, `server`, `controls`, `logging`, `view`, `include`) que terminan en `};`. Cada directiva acaba en `;` y los comentarios pueden ser `//`, `#` o `/* */`. Un punto y coma olvidado es el error más típico.",
                { codigo: 'acl "internos" { 127.0.0.1; 192.168.10.0/24; };   // lista reutilizable\n\noptions {\n    directory "/var/named";             // ruta base de los ficheros de zona relativos\n    listen-on port 53 { 127.0.0.1; 192.168.10.53; };\n    listen-on-v6 { ::1; };\n    allow-query { internos; };          // quién puede preguntar\n    recursion yes;                      // actuar como recursivo\n    allow-recursion { internos; };      // quién puede usar la recursión\n    allow-transfer { none; };           // nadie copia zonas salvo que se indique en la zona\n    forwarders { 1.1.1.1; 9.9.9.9; };   // reenviar consultas a estos DNS\n    forward first;                      // si fallan, resolver por cuenta propia (only = nunca)\n    dnssec-validation auto;\n    version "no disponible";            // ocultar la versión\n};' },
                { lista: [
                    "ACL predefinidas: `any`, `none`, `localhost` (direcciones del propio host), `localnets` (redes conectadas).",
                    "`forward first`: usa los forwarders y, si no responden, resuelve él mismo. `forward only`: solo los forwarders.",
                    "Un servidor solo caché (caching-only) es esto mismo sin zonas propias, aparte de localhost, la inversa de 127.0.0 y la zona de pistas raíz."
                ] },
                { clave: "allow-query (consultar), allow-recursion (usar la recursión) y allow-transfer (copiar la zona) son permisos distintos. directory fija dónde se buscan los ficheros de zona con ruta relativa." }
            ]
        },
        {
            titulo: "Declaraciones zone: master, slave, hint, forward y stub",
            objetivo: "207.2",
            bloques: [
                "Cada zona se declara en named.conf con su tipo y la ubicación del fichero (`file`, relativo a `directory`).",
                { codigo: 'zone "." IN {                       // pistas de los servidores raíz\n    type hint;\n    file "named.ca";\n};\nzone "ejemplo.test" IN {            // primaria (editable)\n    type master;                    // = primary en BIND 9.16+\n    file "ejemplo.test.zone";\n    allow-transfer { 192.168.10.54; };\n    also-notify { 192.168.10.54; };\n};\nzone "10.168.192.in-addr.arpa" IN { // inversa\n    type master;\n    file "192.168.10.rev";\n};\n// En el secundario\nzone "ejemplo.test" IN {\n    type slave;                     // = secondary\n    masters { 192.168.10.53; };     // = primaries\n    file "slaves/ejemplo.test.zone";\n};\n// Reenviar solo un dominio concreto\nzone "corp.interna" IN {\n    type forward;\n    forward only;\n    forwarders { 10.0.0.53; };\n};' },
                { tabla: { cabecera: ["Tipo", "Para qué sirve"], filas: [
                    ["master / primary", "Copia original y editable de la zona; autoritativo"],
                    ["slave / secondary", "Copia obtenida por transferencia desde el primario; también autoritativo"],
                    ["hint", "Lista de servidores raíz para arrancar la recursión (zona \".\")"],
                    ["forward", "Reenvía las consultas de ese dominio a otros servidores"],
                    ["stub", "Copia solo los NS de una zona para saber a quién preguntar"]
                ] } },
                "La zona de pistas (root hints) contiene los NS y direcciones de los 13 servidores raíz (a.root-servers.net a m.root-servers.net). Se puede actualizar con `dig @a.root-servers.net . NS > named.ca`.",
                { aviso: "El libro (2016) y el examen usan master/slave y masters; BIND moderno acepta además primary/secondary y primaries. Ambos aparecen en preguntas." }
            ]
        },
        {
            titulo: "Recargar y controlar BIND: rndc y kill",
            objetivo: "207.1",
            bloques: [
                "`rndc` habla con named por el puerto 953 autenticándose con una clave compartida (`/etc/rndc.key` o `rndc.conf`, generada por `rndc-confgen -a`). La sentencia `controls` de named.conf define quién puede usarlo.",
                { codigo: "named-checkconf                 # comprobar sintaxis de named.conf (sin salida = OK)\nnamed-checkconf -z              # además carga y comprueba todas las zonas\nrndc reload                     # recargar configuración y zonas modificadas\nrndc reload ejemplo.test        # recargar una sola zona\nrndc reconfig                   # solo named.conf (zonas nuevas), sin releer las existentes\nrndc status                     # estado del servidor\nrndc flush                      # vaciar la caché\nrndc flushname www.ejemplo.test # quitar un nombre de la caché\nrndc dumpdb -cache              # volcar la caché a named_dump.db\nrndc retransfer ejemplo.test    # (secundario) forzar transferencia completa\nrndc notify ejemplo.test        # (primario) avisar a los secundarios\nrndc querylog on                # registrar consultas\nrndc stop                       # parar named\nkill -HUP $(pidof named)        # método clásico de recarga con la señal SIGHUP\nsystemctl reload named" },
                { clave: "Para aplicar cambios: rndc reload (o kill -HUP / systemctl reload). rndc flush vacía caché, no recarga zonas. named-checkconf valida named.conf; named-checkzone valida un fichero de zona." }
            ]
        },
        {
            titulo: "Ficheros de zona: sintaxis y registros",
            objetivo: "207.2",
            bloques: [
                "Cada registro de recurso (RR) tiene la forma `nombre [TTL] [clase] tipo datos`. La clase casi siempre es `IN`. Si se omite el nombre, se reutiliza el del registro anterior. Los comentarios empiezan por `;`.",
                { lista: [
                    "`$TTL 86400`: TTL por defecto de los registros (obligatorio al principio en BIND 9).",
                    "`$ORIGIN ejemplo.test.`: dominio que se añade a los nombres relativos (por defecto, el nombre de la zona).",
                    "`@`: representa el origen actual (el nombre de la zona).",
                    "`$INCLUDE fichero`: incluir otro fichero (p. ej. las claves DNSKEY).",
                    "`$GENERATE 1-50 host$ A 192.168.10.$`: crear registros en serie.",
                    "Nombre sin punto final = relativo (se le añade el origen). `www.ejemplo.test` sin punto se convierte en `www.ejemplo.test.ejemplo.test.`"
                ] },
                { tabla: { cabecera: ["Registro", "Uso"], filas: [
                    ["SOA", "Inicio de autoridad: NS primario, correo del responsable, serial, refresh, retry, expire, minimum (TTL negativo)"],
                    ["NS", "Servidores autoritativos de la zona o de un subdominio delegado"],
                    ["A / AAAA", "Nombre a IPv4 / IPv6"],
                    ["PTR", "Dirección a nombre (zonas in-addr.arpa e ip6.arpa)"],
                    ["MX", "Servidor de correo con prioridad (menor = preferido); debe apuntar a un nombre con A, no a un CNAME"],
                    ["CNAME", "Alias a un nombre canónico; no puede coexistir con otros registros del mismo nombre ni usarse en el @ de la zona"],
                    ["TXT", "Texto libre (SPF, DKIM, verificaciones)"],
                    ["SRV", "Servicio: `_servicio._proto.nombre TTL IN SRV prioridad peso puerto destino`"],
                    ["CAA", "Qué autoridades pueden emitir certificados (actual)"],
                    ["DNSKEY, RRSIG, DS, NSEC/NSEC3, TLSA", "Registros de DNSSEC y DANE"]
                ] } },
                { clave: "En el SOA, el correo del responsable se escribe con punto en lugar de @: admin.ejemplo.test. = admin@ejemplo.test. Olvidar el punto final de un FQDN es el error de zona más preguntado." }
            ]
        },
        {
            titulo: "Zona directa completa y cómo añadir un host",
            objetivo: "207.2",
            bloques: [
                { codigo: "$TTL 86400\n$ORIGIN ejemplo.test.\n@   IN  SOA ns1.ejemplo.test. admin.ejemplo.test. (\n        2026121001  ; serial (AAAAMMDDnn), incrementar en cada cambio\n        3600        ; refresh: cada cuánto el secundario comprueba el serial\n        900         ; retry: reintento si falla el refresh\n        604800      ; expire: el secundario deja de responder si no contacta\n        3600 )      ; minimum: TTL de las respuestas negativas (NXDOMAIN)\n    IN  NS  ns1.ejemplo.test.\n    IN  NS  ns2.ejemplo.test.\n    IN  MX  10 mail.ejemplo.test.\n    IN  MX  20 mail2\nns1  IN A    192.168.10.53\nns2  IN A    192.168.10.54\nmail IN A    192.168.10.25\nmail2 IN A   192.168.10.26\nwww  IN A    192.168.10.80\nwww  IN AAAA 2001:db8::80\nftp  IN CNAME www\n_ldap._tcp IN SRV 0 5 389 ldap.ejemplo.test." },
                "Pasos para añadir un host (por ejemplo `pc1` con 192.168.10.101):",
                { lista: [
                    "Añadir `pc1 IN A 192.168.10.101` en la zona directa.",
                    "Añadir `101 IN PTR pc1.ejemplo.test.` en la zona inversa.",
                    "Incrementar el serial del SOA en ambas zonas (si no, los secundarios no se enteran).",
                    "Validar con `named-checkzone` y recargar con `rndc reload`.",
                    "Comprobar con `dig @servidor pc1.ejemplo.test` y `dig -x 192.168.10.101`."
                ] },
                { codigo: "named-checkzone ejemplo.test /var/named/ejemplo.test.zone\nrndc reload ejemplo.test\ndig @192.168.10.53 pc1.ejemplo.test +short" },
                { clave: "Secuencia de examen: editar registro, aumentar serial, named-checkzone, named-checkconf, rndc reload y consultar al primario y al secundario." }
            ]
        },
        {
            titulo: "Zonas inversas (IPv4 e IPv6)",
            objetivo: "207.2",
            bloques: [
                "La resolución inversa (IP a nombre) usa registros PTR en zonas especiales: `in-addr.arpa` para IPv4 con los octetos de la red invertidos, e `ip6.arpa` para IPv6 con cada dígito hexadecimal (nibble) invertido y separado por puntos.",
                { codigo: '// named.conf: red 192.168.10.0/24\nzone "10.168.192.in-addr.arpa" IN { type master; file "192.168.10.rev"; };\n\n; 192.168.10.rev\n$TTL 86400\n@   IN SOA ns1.ejemplo.test. admin.ejemplo.test. ( 2026121001 3600 900 604800 3600 )\n    IN NS  ns1.ejemplo.test.\n53  IN PTR ns1.ejemplo.test.     ; 192.168.10.53\n25  IN PTR mail.ejemplo.test.\n80  IN PTR www.ejemplo.test.\n\n; IPv6 2001:db8::80 dentro de la zona 8.b.d.0.1.0.0.2.ip6.arpa\n0.8.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0 IN PTR www.ejemplo.test.\n\ndig -x 192.168.10.25 +short     # consulta inversa' },
                { aviso: "En la zona inversa el nombre de destino del PTR debe llevar punto final; si no, se convierte en mail.ejemplo.test.10.168.192.in-addr.arpa. La zona inversa contiene PTR, no registros A." }
            ]
        },
        {
            titulo: "Delegación de subdominios y registros glue",
            objetivo: "207.2",
            bloques: [
                "Delegar es ceder la autoridad de un subdominio a otros servidores. En la zona padre se ponen los NS del hijo; si el servidor del hijo está dentro del propio subdominio delegado, hace falta además su A/AAAA en el padre (registro glue) para romper la dependencia circular.",
                { codigo: "; En la zona padre ejemplo.test\nlab       IN NS  ns1.lab.ejemplo.test.\nlab       IN NS  ns.otro.test.          ; este no necesita glue (está fuera)\nns1.lab   IN A   192.168.20.53           ; glue\n\n; En el servidor 192.168.20.53 se define la zona \"lab.ejemplo.test\" como master\ndig +trace www.lab.ejemplo.test          # ver la cadena de delegaciones\ndig @192.168.10.53 lab.ejemplo.test NS +norecurse" },
                { clave: "Delegación = registros NS en el padre. Glue = A/AAAA en el padre, solo necesario cuando el NS delegado está dentro del subdominio. Lame delegation: el padre apunta a un servidor que no es autoritativo de la zona." }
            ]
        },
        {
            titulo: "Transferencias de zona y formatos de fichero",
            objetivo: "207.2",
            bloques: [
                "Los secundarios comparan el serial del SOA del primario con el suyo (cada refresh o al recibir un NOTIFY) y, si es mayor, transfieren la zona.",
                { tabla: { cabecera: ["Mecanismo", "Descripción"], filas: [
                    ["NOTIFY", "El primario avisa a los secundarios de que hay cambios"],
                    ["AXFR", "Transferencia completa de la zona (TCP 53)"],
                    ["IXFR", "Transferencia incremental, solo los cambios"],
                    ["allow-transfer", "Restringe quién puede pedir AXFR/IXFR (por IP o por clave TSIG)"]
                ] } },
                { codigo: "dig @192.168.10.53 ejemplo.test AXFR      # pedir la zona completa (si se permite)\ndig @192.168.10.54 ejemplo.test SOA +short # comparar serial en el secundario\nrndc retransfer ejemplo.test" },
                "Formato de los ficheros: `masterfile-format text | raw` (en options o en cada zona). Muchas distribuciones guardan las zonas secundarias en formato `raw` (binario, carga más rápida), que no se puede leer con un editor. `named-compilezone` convierte entre formatos; `named-checkzone` es la misma herramienta en modo comprobación.",
                { codigo: "named-checkzone ejemplo.test ejemplo.test.zone                 # validar\nnamed-compilezone -f raw -F text -o ejemplo.txt ejemplo.test slaves/ejemplo.test.zone   # raw a texto\nnamed-compilezone -F raw -o ejemplo.raw ejemplo.test ejemplo.test.zone                    # texto a raw" },
                { aviso: "Permitir AXFR a cualquiera expone todos los nombres internos. Limítalo con allow-transfer y, mejor, con TSIG. Los ficheros de zonas secundarias no se editan a mano: se regeneran desde el primario." }
            ]
        },
        {
            titulo: "Consultas: dig, host y nslookup",
            objetivo: "207.2",
            bloques: [
                { codigo: "dig www.ejemplo.test                  # A por defecto, servidor de /etc/resolv.conf\ndig @192.168.10.53 ejemplo.test MX    # servidor y tipo concretos\ndig ejemplo.test ANY +noall +answer\ndig +short ejemplo.test NS\ndig -x 192.168.10.25                  # inversa\ndig +norecurse @ns1 www.ejemplo.test  # ver si el servidor es autoritativo\ndig +trace www.ejemplo.test           # recorrer la delegación desde la raíz\ndig +dnssec ejemplo.test SOA\nhost www.ejemplo.test\nhost -t MX ejemplo.test\nhost -l ejemplo.test 192.168.10.53    # listar la zona (AXFR)\nnslookup www.ejemplo.test\nnslookup -type=MX ejemplo.test 192.168.10.53\ngetent hosts www.ejemplo.test         # resolución vía NSS (/etc/hosts + DNS)" },
                { tabla: { cabecera: ["En la salida de dig", "Significado"], filas: [
                    ["Secciones", "QUESTION, ANSWER, AUTHORITY, ADDITIONAL"],
                    ["flag aa", "Respuesta autoritativa"],
                    ["flags rd / ra", "Recursión solicitada / disponible"],
                    ["flag ad", "Datos validados con DNSSEC"],
                    ["NOERROR sin ANSWER", "El nombre existe pero no tiene ese tipo de registro"],
                    ["NXDOMAIN", "El nombre no existe"],
                    ["SERVFAIL", "El servidor no pudo resolver (zona rota, DNSSEC bogus, sin respuesta del autoritativo)"],
                    ["REFUSED", "Consulta denegada por política (allow-query / allow-recursion)"]
                ] } },
                { clave: "dig es la herramienta preferida (@servidor, tipo, +short, +trace, +norecurse, -x). nslookup admite modo interactivo. Una respuesta de caché no demuestra que la zona del primario esté bien: pregunta al autoritativo con @." }
            ]
        },
        {
            titulo: "Logging de BIND",
            objetivo: "207.1",
            bloques: [
                "La sentencia `logging` define canales (`channel`: dónde y con qué severidad se escribe) y categorías (`category`: qué tipo de eventos va a cada canal).",
                { codigo: 'logging {\n    channel consultas {\n        file "/var/log/named/queries.log" versions 3 size 5m;  // rotación\n        severity info;\n        print-time yes;\n    };\n    channel seguridad { syslog daemon; severity warning; };\n    category queries  { consultas; };\n    category security { seguridad; };\n    category lame-servers { null; };    // descartar\n};' },
                "Categorías a reconocer: `default`, `general`, `queries`, `query-errors`, `security`, `xfer-in`, `xfer-out`, `notify`, `lame-servers`, `dnssec`, `config`. Canales predefinidos: `default_syslog`, `default_debug`, `default_stderr`, `null`.",
                { aviso: "Si named está en chroot, la ruta del fichero de log es relativa a la jaula y el directorio debe ser escribible por el usuario named. Sin logging explícito, los mensajes van a syslog/journal (journalctl -u named)." }
            ]
        },
        {
            titulo: "Seguridad básica: recursión, vistas y DNS dividido",
            objetivo: "207.3",
            bloques: [
                "Un autoritativo publicado en Internet no debe ofrecer recursión abierta (se usa para ataques de amplificación). Hay que separar la recursión para clientes internos de las respuestas autoritativas para todos.",
                { lista: [
                    "`recursion no;` en servidores solo autoritativos, o `allow-recursion { internos; };`.",
                    "`allow-transfer` limitado a los secundarios (o `none`).",
                    "`version \"none\";` para no revelar la versión de BIND.",
                    "Ejecutar named como usuario sin privilegios y en chroot (siguiente sección)."
                ] },
                "DNS dividido (split DNS): dar respuestas distintas a clientes internos y externos. Se hace con vistas (`view` + `match-clients`, se evalúan en orden y, si hay vistas, todas las zonas deben estar dentro de alguna) o con un servidor interno que reenvía (forwarders) al exterior lo que no conoce.",
                { codigo: 'view "interna" {\n    match-clients { internos; };\n    recursion yes;\n    zone "ejemplo.test" { type master; file "interna/ejemplo.test.zone"; };\n};\nview "externa" {\n    match-clients { any; };\n    recursion no;\n    zone "ejemplo.test" { type master; file "externa/ejemplo.test.zone"; };\n};\n\n// Alternativa con reenviadores: el DNS interno resuelve lo suyo y reenvía el resto\noptions { forwarders { 203.0.113.53; }; forward only; };' },
                { clave: "Una vista (interna/externa) elige datos según quién pregunta; no es lo mismo que zona directa/inversa. forward only nunca resuelve por su cuenta; forward first sí lo intenta si fallan los forwarders." }
            ]
        },
        {
            titulo: "named sin root y en una jaula chroot",
            objetivo: "207.3",
            bloques: [
                "named necesita root solo para abrir el puerto 53; luego cambia a un usuario sin privilegios con `-u`. Ese usuario (named o bind) existe en `/etc/passwd` sin shell de login. Con `-t` el proceso hace chroot a un directorio y no ve nada fuera de él.",
                { codigo: "grep named /etc/passwd     # named:x:25:25:Named:/var/named:/sbin/nologin\nnamed -u named -t /var/named/chroot -c /etc/named.conf   # -c es relativo a la jaula\n\n# RHEL: paquete bind-chroot y servicio dedicado\ndnf install bind-chroot\nsystemctl enable --now named-chroot\n# Antiguo: /etc/sysconfig/named -> ROOTDIR=/var/named/chroot\n# Debian: /etc/default/named -> OPTIONS=\"-u bind -t /var/bind9/chroot\"" },
                "Preparar una jaula a mano:",
                { lista: [
                    "Crear el árbol: `etc/`, `var/named/`, `var/run/named/` (o `run/named`), `dev/` dentro de la jaula.",
                    "Copiar named.conf, rndc.key, /etc/localtime y los ficheros de zona.",
                    "Crear `dev/null`, `dev/random` y `dev/urandom` con `mknod` (c 1 3, c 1 8, c 1 9).",
                    "Dar propiedad al usuario named en los directorios donde escribe (secundarias, logs, PID).",
                    "Para que siga registrando en syslog: socket `dev/log` en la jaula (rsyslog `$AddUnixListenSocket`)."
                ] },
                { aviso: "Dentro del chroot todas las rutas de named.conf son relativas a la jaula. Un error frecuente es dejar las zonas fuera de ella o sin permisos de lectura para named. chroot reduce el daño, no es una barrera de seguridad completa." }
            ]
        },
        {
            titulo: "TSIG: autenticar transferencias y actualizaciones",
            objetivo: "207.3",
            bloques: [
                "TSIG (Transaction SIGnature) firma los mensajes DNS entre dos servidores con una clave secreta compartida y un HMAC (hmac-sha256). Se usa para transferencias de zona, NOTIFY, actualizaciones dinámicas (nsupdate) y rndc. No firma los datos de la zona: eso es DNSSEC.",
                { codigo: '# Generar la clave (BIND moderno)\ntsig-keygen -a hmac-sha256 primario-secundario > /etc/named/transfer.key\n# Legacy (BIND < 9.13): dnssec-keygen -a HMAC-MD5 -b 128 -n HOST primario-secundario\n\n// transfer.key (mismo contenido en primario y secundario, permisos 640)\nkey "primario-secundario" {\n    algorithm hmac-sha256;\n    secret "q2H3c0...base64...=";\n};\n\n// PRIMARIO named.conf\ninclude "/etc/named/transfer.key";\nzone "ejemplo.test" { type master; file "ejemplo.test.zone";\n    allow-transfer { key primario-secundario; }; };\n\n// SECUNDARIO named.conf\ninclude "/etc/named/transfer.key";\nserver 192.168.10.53 { keys { primario-secundario; }; };   // firmar lo que se pide a ese servidor\n\n# Probar\ndig @192.168.10.53 ejemplo.test AXFR -k /etc/named/transfer.key\ndig @192.168.10.53 ejemplo.test AXFR -y hmac-sha256:primario-secundario:q2H3c0...=\nnsupdate -k /etc/named/transfer.key       # actualización dinámica (allow-update { key ...; })' },
                { clave: "TSIG = clave simétrica compartida y HMAC, entre servidores. Se usa en allow-transfer { key nombre; } y en la sentencia server del secundario. Ambos extremos deben tener el mismo nombre de clave, algoritmo y secreto, y los relojes sincronizados (la firma lleva hora)." }
            ]
        },
        {
            titulo: "DNSSEC y DANE",
            objetivo: "207.3",
            bloques: [
                "DNSSEC añade firmas digitales (criptografía asimétrica) a los registros para garantizar autenticidad e integridad, con una cadena de confianza desde la raíz. No cifra nada: las consultas siguen viajando en claro (eso lo hacen DoT/DoH).",
                { tabla: { cabecera: ["Registro / término", "Función"], filas: [
                    ["DNSKEY", "Clave pública de la zona"],
                    ["RRSIG", "Firma de cada conjunto de registros (RRset)"],
                    ["DS", "Hash de la KSK del hijo, publicado en la zona padre: enlaza la cadena"],
                    ["NSEC / NSEC3", "Prueba firmada de que un nombre o tipo no existe (NSEC3 con hash, evita enumerar la zona)"],
                    ["ZSK", "Zone Signing Key: firma los registros de la zona; se rota a menudo"],
                    ["KSK", "Key Signing Key: firma las DNSKEY; su DS va al padre"],
                    ["Ancla de confianza", "Clave raíz que el validador da por buena (trust-anchors)"]
                ] } },
                { codigo: "cd /var/named\ndnssec-keygen -a ECDSAP256SHA256 -n ZONE ejemplo.test          # ZSK -> Kejemplo.test.+013+12345.key/.private\ndnssec-keygen -a ECDSAP256SHA256 -f KSK -n ZONE ejemplo.test   # KSK\ncat Kejemplo.test.+013+*.key >> ejemplo.test.zone             # o $INCLUDE de cada .key\ndnssec-signzone -o ejemplo.test -k Kejemplo.test.+013+KSK.key ejemplo.test.zone Kejemplo.test.+013+ZSK.key\n#   -> genera ejemplo.test.zone.signed (y dsset-ejemplo.test.)\n# En named.conf: file \"ejemplo.test.zone.signed\";  rndc reload\ndnssec-dsfromkey Kejemplo.test.+013+KSK.key     # registro DS para entregar al padre\ndig +dnssec ejemplo.test DNSKEY\ndelv @127.0.0.1 www.ejemplo.test                # validar y explicar la cadena" },
                { aviso: "BIND moderno automatiza todo esto con `dnssec-policy default;` en la zona (sustituye a `auto-dnssec maintain` e `inline-signing`). En el resolvedor basta `dnssec-validation auto;`. dnssec-enable ya no existe. Firmas caducadas o relojes desincronizados provocan SERVFAIL (respuesta bogus)." },
                "DANE (DNS-based Authentication of Named Entities) publica en DNS, firmado con DNSSEC, qué certificado o clave TLS debe presentar un servicio, mediante registros TLSA con nombre `_puerto._protocolo.host`. Muy usado entre servidores de correo (SMTP en puerto 25).",
                { codigo: "_25._tcp.mail.ejemplo.test. IN TLSA 3 1 1 8cb0fc6c...e3a1   ; uso selector tipo-hash datos\n_443._tcp.www.ejemplo.test. IN TLSA 2 0 1 a9f1...\ndig _25._tcp.mail.ejemplo.test TLSA +dnssec" },
                { tabla: { cabecera: ["Campo TLSA", "Valores"], filas: [
                    ["Uso del certificado", "0 PKIX-TA (CA), 1 PKIX-EE (certificado), 2 DANE-TA (CA propia), 3 DANE-EE (certificado del servidor sin CA)"],
                    ["Selector", "0 certificado completo, 1 solo la clave pública (SubjectPublicKeyInfo)"],
                    ["Tipo de coincidencia", "0 exacto, 1 SHA-256, 2 SHA-512"]
                ] } },
                { clave: "DNSKEY publica la clave, RRSIG firma, DS enlaza con el padre, NSEC/NSEC3 niegan existencia. DNSSEC = firma pública de datos; TSIG = secreto compartido entre servidores; DANE = registros TLSA que necesitan DNSSEC." }
            ]
        }
    ],
    comandos: [
        ["named-checkconf", "Comprueba la sintaxis de named.conf"],
        ["named-checkconf -z", "Comprueba named.conf y carga de prueba todas las zonas"],
        ["named-checkzone zona fichero", "Valida un fichero de zona"],
        ["named-compilezone -f raw -F text -o salida zona fichero", "Convierte una zona entre formatos raw y texto"],
        ["named -u named -t /jaula", "Arranca named sin root y dentro de un chroot"],
        ["named -v", "Muestra la versión de BIND"],
        ["rndc reload [zona]", "Recarga configuración y zonas (o una zona)"],
        ["rndc reconfig", "Relee named.conf para zonas nuevas sin recargar las existentes"],
        ["rndc status", "Estado del servidor"],
        ["rndc flush", "Vacía la caché del servidor"],
        ["rndc flushname nombre", "Elimina un nombre de la caché"],
        ["rndc dumpdb -cache", "Vuelca la caché a named_dump.db"],
        ["rndc retransfer zona", "Fuerza una transferencia completa en el secundario"],
        ["rndc notify zona", "Envía NOTIFY a los secundarios"],
        ["rndc querylog on|off", "Activa o desactiva el registro de consultas"],
        ["rndc-confgen -a", "Genera la clave rndc.key"],
        ["kill -HUP $(pidof named)", "Recarga named con la señal SIGHUP (método clásico)"],
        ["systemctl reload named", "Recarga el servicio (bind9 en Debian antiguos)"],
        ["dig @servidor nombre tipo", "Consulta detallada a un servidor concreto"],
        ["dig +short / +trace / +norecurse", "Salida breve / seguir delegaciones / sin recursión"],
        ["dig -x IP", "Consulta inversa (PTR)"],
        ["dig zona AXFR", "Solicita una transferencia de zona completa"],
        ["dig +dnssec nombre", "Pide también los registros RRSIG"],
        ["dig -k fichero.key", "Firma la consulta con TSIG"],
        ["host -t tipo nombre", "Consulta rápida de un tipo de registro"],
        ["host -l zona servidor", "Lista una zona mediante AXFR"],
        ["nslookup [-type=X] nombre [servidor]", "Consulta DNS clásica, con modo interactivo"],
        ["getent hosts nombre", "Resuelve por NSS (/etc/hosts y DNS)"],
        ["delv nombre", "Consulta validando DNSSEC y muestra la cadena"],
        ["tsig-keygen -a hmac-sha256 nombre", "Genera una clave TSIG"],
        ["dnssec-keygen -a ALG -n ZONE [-f KSK] zona", "Genera una ZSK o una KSK de DNSSEC"],
        ["dnssec-signzone -o zona fichero", "Firma una zona y genera fichero.signed"],
        ["dnssec-dsfromkey K*.key", "Genera el registro DS para el padre"],
        ["nsupdate -k clave", "Actualización dinámica de una zona autenticada con TSIG"]
    ],
    ficheros: [
        ["/etc/named.conf", "Configuración principal de BIND (RHEL)"],
        ["/etc/bind/named.conf", "Configuración principal en Debian/Ubuntu"],
        ["/etc/bind/named.conf.options", "Bloque options en Debian"],
        ["/etc/bind/named.conf.local", "Zonas locales en Debian"],
        ["/var/named/", "Directorio de ficheros de zona en RHEL (directory)"],
        ["/var/named/slaves/", "Zonas secundarias en RHEL"],
        ["/var/cache/bind/", "Directorio de trabajo y zonas secundarias en Debian"],
        ["/var/named/named.ca", "Pistas de los servidores raíz (db.root / root.hints en Debian)"],
        ["/var/named/named.localhost, named.loopback", "Zonas de localhost (db.local, db.127 en Debian)"],
        ["/etc/rndc.key, /etc/rndc.conf", "Clave y configuración de rndc"],
        ["/var/named/chroot/", "Jaula chroot de bind-chroot en RHEL"],
        ["/etc/sysconfig/named", "Opciones de arranque de named en RHEL (ROOTDIR, OPTIONS)"],
        ["/etc/default/named", "Opciones de arranque en Debian (OPTIONS=\"-u bind\")"],
        ["/etc/passwd", "Contiene el usuario sin privilegios named/bind"],
        ["/run/named/named.pid", "PID de named"],
        ["/var/named/data/named_dump.db", "Volcado de caché de rndc dumpdb"],
        ["Kzona.+alg+id.key / .private", "Clave pública y privada DNSSEC generadas por dnssec-keygen"],
        ["zona.signed, dsset-zona.", "Zona firmada y registros DS generados por dnssec-signzone"],
        ["/etc/resolv.conf", "Servidores DNS que usa el stub resolver del sistema"],
        ["/etc/dnsmasq.conf", "Configuración de dnsmasq"]
    ],
    trampas: [
        "Modificar una zona sin incrementar el serial del SOA: el primario puede servirla, pero los secundarios nunca la transfieren.",
        "Olvidar el punto final de un FQDN en una zona: www.ejemplo.test se convierte en www.ejemplo.test.ejemplo.test.",
        "En el SOA el correo del responsable usa punto en vez de @ (admin.ejemplo.test.).",
        "MX: el número más bajo es el preferido; y un MX o NS no debe apuntar a un CNAME.",
        "CNAME no puede coexistir con otros registros del mismo nombre ni ponerse en el @ de la zona.",
        "allow-query, allow-recursion y allow-transfer son permisos independientes.",
        "rndc flush vacía la caché; para aplicar cambios de zona es rndc reload.",
        "named-checkconf valida named.conf; named-checkzone valida ficheros de zona (necesita el nombre de la zona y el fichero).",
        "forward only nunca resuelve por sí mismo; forward first sí si fallan los forwarders.",
        "La zona inversa de 192.168.10.0/24 es 10.168.192.in-addr.arpa (octetos invertidos) y contiene PTR, no A.",
        "Los registros glue solo son necesarios si el NS delegado está dentro del subdominio delegado.",
        "Con chroot, las rutas de named.conf son relativas a la jaula; las zonas deben estar dentro y legibles por named.",
        "DNSSEC no cifra las consultas: firma los datos. TSIG usa clave simétrica entre servidores; DNSSEC usa claves públicas.",
        "La KSK firma las DNSKEY y su hash (DS) va al padre; la ZSK firma el resto de registros.",
        "SERVFAIL en un resolvedor validador puede deberse a firmas DNSSEC caducadas o a un reloj desincronizado; NXDOMAIN significa que el nombre no existe."
    ],
    repaso: [
        ["¿Qué es named y qué es rndc?", "named es el demonio de BIND; rndc la herramienta de control (puerto 953)"],
        ["Fichero de configuración de BIND en RHEL y directorio de zonas", "/etc/named.conf y /var/named/"],
        ["¿Qué directiva de options indica dónde están los ficheros de zona?", "directory"],
        ["Comprobar sintaxis de named.conf", "named-checkconf"],
        ["Comprobar un fichero de zona", "named-checkzone zona fichero"],
        ["Pasar una zona en formato raw a texto", "named-compilezone -f raw -F text -o salida zona fichero"],
        ["Directiva que fija el formato de los ficheros de zona", "masterfile-format (text o raw)"],
        ["Recargar named sin rndc", "kill -HUP al PID de named (o systemctl reload named)"],
        ["Tipo de zona para los servidores raíz", "type hint (fichero named.ca / db.root)"],
        ["Campos del SOA tras el contacto", "serial, refresh, retry, expire, minimum"],
        ["¿Qué representa @ en un fichero de zona?", "El origen actual (nombre de la zona)"],
        ["Zona inversa de 172.16.5.0/24", "5.16.172.in-addr.arpa"],
        ["Registro para la resolución inversa", "PTR"],
        ["¿Qué es un registro glue?", "A/AAAA en la zona padre de un NS que está dentro del subdominio delegado"],
        ["AXFR frente a IXFR", "Transferencia completa frente a incremental"],
        ["Restringir quién copia una zona", "allow-transfer { IP o key nombre; };"],
        ["Diferencia forward first / forward only", "first resuelve por sí mismo si fallan los forwarders; only nunca"],
        ["Flag de dig para respuesta autoritativa", "aa"],
        ["Ver la cadena de delegaciones desde la raíz", "dig +trace nombre"],
        ["Ejecutar named sin root y en chroot", "named -u named -t /var/named/chroot"],
        ["Generar una clave TSIG", "tsig-keygen -a hmac-sha256 nombre (antes dnssec-keygen -a HMAC-MD5 -n HOST)"],
        ["Usar TSIG en el secundario", "server IP_primario { keys { nombre; }; };"],
        ["Herramientas básicas de DNSSEC", "dnssec-keygen y dnssec-signzone (más dnssec-dsfromkey)"],
        ["Registro que enlaza la zona hija con el padre en DNSSEC", "DS"],
        ["Registro de DANE y su formato de nombre", "TLSA, _puerto._tcp.host"]
    ]
});
