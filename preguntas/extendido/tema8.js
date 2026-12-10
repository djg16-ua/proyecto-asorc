registrarPreguntas("extendido", 8, [
    // --- 207.1 Configuración básica del servidor DNS ---
    {
        objetivo: "207.1",
        text: "¿Dónde se encuentra habitualmente el archivo de configuración principal de BIND en Debian/Ubuntu y en Red Hat/CentOS, respectivamente?",
        options: [
            "`/etc/bind/named.conf` y `/etc/named.conf`",
            "`/etc/named.conf` y `/etc/bind/named.conf`",
            "`/var/named/named.conf` y `/etc/bind9/named.conf`",
            "`/etc/bind/bind.conf` y `/etc/named/named.conf`"
        ],
        correct: 0,
        justification: "Debian agrupa la configuración en `/etc/bind/` (named.conf con include de named.conf.options, etc.), mientras que Red Hat usa `/etc/named.conf` y guarda las zonas en `/var/named/`."
    },
    {
        objetivo: "207.1",
        text: "Has añadido una nueva sentencia `zone` a `named.conf` y no has tocado ninguna zona existente. ¿Qué comando carga la nueva zona sin volver a leer todos los archivos de zona ya cargados?",
        options: [
            "`rndc reconfig`",
            "`rndc reload`",
            "`rndc refresh`",
            "`rndc flush`"
        ],
        correct: 0,
        justification: "`rndc reconfig` relee named.conf y carga solo las zonas nuevas; `rndc reload` sin argumentos recarga la configuración y todas las zonas."
    },
    {
        objetivo: "207.1",
        text: "¿Qué hace el comando `rndc dumpdb -cache`?",
        options: [
            "Vuelca el contenido de la caché a un archivo (por defecto `named_dump.db`) en el directorio de trabajo",
            "Elimina de la caché todas las entradas y las guarda en el archivo de diario `.jnl`",
            "Muestra por pantalla las estadísticas de consultas de la caché desde el arranque",
            "Exporta la caché a formato raw para que la carguen los servidores secundarios"
        ],
        correct: 0,
        justification: "`rndc dumpdb` escribe la caché (o las zonas con `-zones`, o todo con `-all`) en el archivo indicado por la opción `dump-file`, por defecto named_dump.db."
    },
    {
        objetivo: "207.1",
        text: "¿Por qué puerto se comunica por defecto `rndc` con el servidor named?",
        options: [
            "TCP 953",
            "UDP 53",
            "TCP 53",
            "TCP 853"
        ],
        correct: 0,
        justification: "El canal de control de named escucha por defecto en 127.0.0.1, puerto TCP 953, y se define con la sentencia `controls`. El 853 es DNS sobre TLS."
    },
    {
        objetivo: "207.1",
        tipo: "texto",
        text: "Escribe el comando (solo el nombre) que genera la clave compartida y la configuración necesaria para que `rndc` pueda autenticarse ante named (archivo `rndc.key` o `rndc.conf`).",
        answers: ["rndc-confgen", "/usr/sbin/rndc-confgen"],
        justification: "`rndc-confgen` genera una clave HMAC; con `-a` crea directamente `rndc.key`, que leen tanto named como rndc."
    },
    {
        objetivo: "207.1",
        text: "Sobre el uso de puertos y protocolos en DNS, ¿qué afirmaciones son correctas? (Elige DOS)",
        options: [
            "Las transferencias de zona (AXFR) se realizan por TCP en el puerto 53",
            "Las consultas normales usan UDP 53, y se repiten por TCP 53 si la respuesta llega truncada",
            "Las consultas recursivas usan el puerto TCP 953 y las iterativas el UDP 53",
            "Las notificaciones NOTIFY entre primario y secundario usan el puerto TCP 953",
            "DNS solo usa UDP; TCP está reservado para el canal de control de rndc"
        ],
        correct: [0, 1],
        justification: "DNS usa el puerto 53 tanto en UDP como en TCP: TCP se usa para transferencias de zona y respuestas que no caben en UDP (bit TC). El 953 es el canal de control de rndc."
    },
    {
        objetivo: "207.1",
        text: "¿Cuáles de los siguientes son nombres de ACL predefinidos en BIND, utilizables sin declararlos con la sentencia `acl`? (Elige DOS)",
        options: [
            "`localnets`",
            "`any`",
            "`internal`",
            "`lan`",
            "`allhosts`"
        ],
        correct: [0, 1],
        justification: "BIND define `any`, `none`, `localhost` y `localnets`. Cualquier otro nombre debe declararse con `acl nombre { ... };` antes de usarse."
    },
    {
        objetivo: "207.1",
        text: "Un servidor tiene las IP 127.0.0.1, 192.168.1.10 y 203.0.113.5. Quieres que named solo atienda peticiones en las dos primeras. ¿Qué opción utilizas?",
        options: [
            "`listen-on port 53 { 127.0.0.1; 192.168.1.10; };`",
            "`allow-query { 127.0.0.1; 192.168.1.10; };`",
            "`query-source address { 127.0.0.1; 192.168.1.10; };`",
            "`allow-recursion { 127.0.0.1; 192.168.1.10; };`"
        ],
        correct: 0,
        justification: "`listen-on` fija las interfaces locales en las que escucha named. `allow-query` y `allow-recursion` filtran por dirección del cliente, no por dirección local."
    },
    {
        objetivo: "207.1",
        text: "Observa este fragmento de la salida de dig:\n```bash\n;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 4711\n;; flags: qr aa rd; QUERY: 1, ANSWER: 1, AUTHORITY: 2, ADDITIONAL: 3\n```\n¿Qué indica el flag `aa`?",
        options: [
            "Que la respuesta procede de un servidor autoritativo para la zona",
            "Que el servidor admite consultas recursivas de ese cliente",
            "Que la respuesta está validada criptográficamente con DNSSEC",
            "Que la respuesta se ha truncado y debe repetirse por TCP"
        ],
        correct: 0,
        justification: "`aa` (Authoritative Answer) significa que responde un servidor autoritativo. La recursión disponible se indica con `ra`, la validación DNSSEC con `ad` y el truncado con `tc`; aquí falta `ra`, así que el servidor no ofrece recursión."
    },
    {
        objetivo: "207.1",
        text: "¿Qué opción de dig muestra solo los datos de la respuesta, sin cabeceras ni secciones adicionales?",
        options: [
            "`+short`",
            "`+noall`",
            "`+trace`",
            "`+nocmd`"
        ],
        correct: 0,
        justification: "`+short` imprime únicamente el valor de los registros respondidos. `+noall` oculta todas las secciones (se combina con `+answer`), `+trace` sigue la delegación desde la raíz y `+nocmd` solo quita la línea inicial."
    },
    {
        objetivo: "207.1",
        tipo: "texto",
        text: "Escribe la opción de `dig` que realiza una búsqueda inversa a partir de una dirección IP, construyendo automáticamente el nombre `in-addr.arpa` (por ejemplo `dig ___ 192.0.2.10`).",
        answers: ["-x"],
        justification: "`dig -x 192.0.2.10` consulta el registro PTR de `10.2.0.192.in-addr.arpa.`."
    },
    {
        objetivo: "207.1",
        text: "Quieres ver paso a paso cómo se resuelve `www.example.com`, desde los servidores raíz hasta el servidor autoritativo. ¿Qué comando usas?",
        options: [
            "`dig +trace www.example.com`",
            "`dig +recurse www.example.com`",
            "`host -a www.example.com`",
            "`dig +norecurse www.example.com`"
        ],
        correct: 0,
        justification: "`dig +trace` realiza consultas iterativas empezando por la raíz y muestra cada delegación. `host -a` solo pide todos los registros (ANY) en modo detallado."
    },
    {
        objetivo: "207.1",
        text: "¿Qué hace el comando `host -l example.com ns1.example.com`?",
        options: [
            "Solicita una transferencia de zona (AXFR) y lista los registros de la zona",
            "Muestra la lista de servidores NS de la zona `example.com`",
            "Consulta de forma recursiva todos los tipos de registro del dominio",
            "Lista los registros de la caché local de ns1 para ese dominio"
        ],
        correct: 0,
        justification: "`host -l` realiza un listado de la zona mediante AXFR; solo funciona si el servidor permite la transferencia al cliente."
    },
    {
        objetivo: "207.1",
        text: "¿Qué caracteriza a un servidor BIND configurado como «solo caché» (caching-only)?",
        options: [
            "No es autoritativo para zonas propias (salvo localhost y las pistas raíz) y resuelve de forma recursiva guardando las respuestas",
            "Es autoritativo para sus zonas y rechaza todas las consultas recursivas de los clientes",
            "Mantiene una copia de las zonas del primario recibida mediante transferencia de zona",
            "Reenvía todas las consultas a otro servidor sin almacenar ninguna respuesta en memoria"
        ],
        correct: 0,
        justification: "Un servidor de caché solo tiene la zona de pistas y las de localhost; resuelve recursivamente y guarda las respuestas durante su TTL."
    },
    {
        objetivo: "207.1",
        text: "Un servidor BIND solo debe responder como autoritativo para sus propias zonas y no resolver nombres ajenos para nadie. ¿Qué opción es la más adecuada?",
        options: [
            "`recursion no;`",
            "`forward only;`",
            "`allow-transfer { none; };`",
            "`notify no;`"
        ],
        correct: 0,
        justification: "`recursion no;` desactiva la resolución recursiva, que es lo recomendable en un servidor autoritativo expuesto a Internet."
    },
    {
        objetivo: "207.1",
        text: "¿Qué hace `named-checkconf -z`?",
        options: [
            "Comprueba named.conf y además intenta cargar todas las zonas maestras definidas en él",
            "Comprueba named.conf dentro de la jaula chroot indicada a continuación",
            "Muestra la configuración ya procesada, sin comentarios, por la salida estándar",
            "Convierte las zonas definidas en named.conf al formato binario raw"
        ],
        correct: 0,
        justification: "Con `-z` named-checkconf hace una carga de prueba de las zonas master. Para el chroot se usa `-t` y para imprimir la configuración normalizada `-p`."
    },
    {
        objetivo: "207.1",
        text: "Sin disponer de rndc, ¿qué comando hace que named vuelva a leer su configuración y sus zonas?",
        options: [
            "`kill -HUP $(cat /run/named/named.pid)`",
            "`kill -USR1 $(cat /run/named/named.pid)`",
            "`kill -TERM $(cat /run/named/named.pid)`",
            "`kill -STOP $(cat /run/named/named.pid)`"
        ],
        correct: 0,
        justification: "named recarga la configuración y las zonas al recibir SIGHUP. SIGTERM lo detiene y SIGSTOP lo suspende; rndc es el método recomendado."
    },
    {
        objetivo: "207.1",
        text: "¿Qué servidor de nombres alternativo es ligero, lee `/etc/hosts` para responder consultas locales y suele integrar además un servidor DHCP, siendo habitual en routers domésticos?",
        options: [
            "dnsmasq",
            "PowerDNS",
            "djbdns",
            "Unbound"
        ],
        correct: 0,
        justification: "dnsmasq combina reenviador/caché DNS, que publica los nombres de `/etc/hosts`, con servidor DHCP y TFTP."
    },
    {
        objetivo: "207.1",
        text: "¿Qué servidor DNS alternativo, escrito por Daniel J. Bernstein, separa la función autoritativa (tinydns) de la caché recursiva (dnscache)?",
        options: [
            "djbdns",
            "PowerDNS",
            "dnsmasq",
            "Knot DNS"
        ],
        correct: 0,
        justification: "djbdns se compone de programas independientes: tinydns para servir zonas, dnscache para resolver y axfrdns para transferencias."
    },

    // --- 207.2 Creación y mantenimiento de zonas DNS ---
    {
        objetivo: "207.2",
        text: "named-checkzone rechaza este fragmento de la zona `example.com`:\n```bash\nftp     IN  CNAME  www.example.com.\nftp     IN  MX     10 mail.example.com.\nwww     IN  A      192.0.2.80\n```\n¿Cuál es el error?",
        options: [
            "Un nombre con registro CNAME no puede tener ningún otro registro",
            "Un registro CNAME debe apuntar a una dirección IP y no a un nombre",
            "El registro MX no puede tener valor de preferencia en un subdominio",
            "Los registros A deben aparecer antes que los CNAME en el archivo"
        ],
        correct: 0,
        justification: "Un alias (CNAME) no puede coexistir con otros datos para el mismo nombre (salvo registros DNSSEC). Además, un MX no debería apuntar a un alias."
    },
    {
        objetivo: "207.2",
        text: "En un archivo de zona aparece la directiva `$ORIGIN example.com.`. ¿Qué efecto tiene?",
        options: [
            "Define el dominio que se añade a los nombres que no terminan en punto en las líneas siguientes",
            "Define el TTL por defecto de los registros que no indican uno explícitamente",
            "Define el servidor primario de la zona que figurará en el registro SOA",
            "Define el dominio del que se permite recibir transferencias de zona"
        ],
        correct: 0,
        justification: "`$ORIGIN` cambia el origen usado para completar nombres relativos y el significado de `@`. El TTL por defecto lo fija `$TTL`."
    },
    {
        objetivo: "207.2",
        text: "En un archivo de zona, ¿qué representa el símbolo `@` en la columna del nombre?",
        options: [
            "El origen actual de la zona (normalmente el nombre de la zona definido en named.conf)",
            "La dirección de correo del administrador de la zona",
            "El mismo nombre que el registro de la línea anterior",
            "Cualquier nombre de host no definido en la zona (comodín)"
        ],
        correct: 0,
        justification: "`@` equivale al origen actual (`$ORIGIN` o el nombre de la zona). Un nombre en blanco repite el anterior y el comodín es `*`."
    },
    {
        objetivo: "207.2",
        text: "¿Cuál es el orden correcto de los valores numéricos entre paréntesis de un registro SOA?",
        options: [
            "serial, refresh, retry, expire, minimum",
            "serial, retry, refresh, minimum, expire",
            "refresh, retry, expire, serial, minimum",
            "serial, expire, refresh, retry, minimum"
        ],
        correct: 0,
        justification: "Tras el servidor primario y el correo del responsable, el SOA lleva serial, refresh, retry, expire y minimum (TTL negativo)."
    },
    {
        objetivo: "207.2",
        text: "Hoy es 10 de diciembre de 2026 y el serial de tu zona es `2026121002`, con formato AAAAMMDDnn. Vas a hacer un nuevo cambio hoy. ¿Qué serial debes poner?",
        options: [
            "`2026121003`",
            "`2026121001`",
            "`2026121100`",
            "`2026121002`"
        ],
        correct: 0,
        justification: "El serial debe aumentar en cada cambio; con el convenio AAAAMMDDnn se incrementa el contador nn del mismo día. Poner la fecha de mañana funcionaría, pero rompe el convenio."
    },
    {
        objetivo: "207.2",
        text: "Dado el registro:\n```bash\n@  IN  SOA  ns1.example.com. hostmaster.example.com. ( 2026121001 3H 15M 1W 1D )\n```\n¿Qué representa `hostmaster.example.com.`?",
        options: [
            "La dirección de correo del responsable: `hostmaster@example.com`",
            "El nombre del servidor de nombres primario de la zona",
            "El host al que se envían las notificaciones NOTIFY",
            "El servidor secundario que puede solicitar transferencias"
        ],
        correct: 0,
        justification: "El segundo campo del SOA es el correo del responsable, con el primer punto en lugar de la arroba. El primero (`ns1.example.com.`) es el servidor primario."
    },
    {
        objetivo: "207.2",
        text: "En el SOA del ejemplo `( 2026121001 3H 15M 1W 1D )`, ¿qué significa el último valor (`1D`) en BIND 9?",
        options: [
            "El tiempo durante el que otros servidores guardan en caché las respuestas negativas (NXDOMAIN)",
            "El tiempo que el secundario espera antes de comprobar si el serial ha cambiado",
            "El tiempo tras el cual el secundario deja de servir la zona si no contacta con el primario",
            "El tiempo que espera el secundario para reintentar tras un fallo de conexión"
        ],
        correct: 0,
        justification: "Según el RFC 2308, el campo minimum se usa como TTL de caché negativa. Las otras descripciones corresponden a refresh (3H), expire (1W) y retry (15M)."
    },
    {
        objetivo: "207.2",
        tipo: "texto",
        text: "Escribe el tipo de registro que asocia un nombre de host con una dirección IPv6.",
        answers: ["AAAA"],
        justification: "Los registros AAAA contienen direcciones IPv6 de 128 bits; los A contienen direcciones IPv4."
    },
    {
        objetivo: "207.2",
        text: "Analiza este registro:\n```bash\n_sip._tcp.example.com.  86400 IN SRV 10 60 5060 sip1.example.com.\n```\n¿Qué representan los valores `10`, `60` y `5060`?",
        options: [
            "Prioridad, peso y puerto",
            "Peso, prioridad y puerto",
            "Prioridad, TTL y puerto",
            "Puerto, peso y prioridad"
        ],
        correct: 0,
        justification: "El formato SRV es prioridad, peso, puerto y destino: menor prioridad se prefiere y el peso reparte la carga entre registros de igual prioridad."
    },
    {
        objetivo: "207.2",
        text: "¿Qué tipo de registro se usa para publicar en DNS la política SPF de los servidores autorizados a enviar correo de un dominio?",
        options: [
            "TXT",
            "MX",
            "HINFO",
            "PTR"
        ],
        correct: 0,
        justification: "SPF (y también DKIM y DMARC) se publica en registros TXT, por ejemplo `\"v=spf1 mx -all\"`."
    },
    {
        objetivo: "207.2",
        text: "¿Bajo qué dominio se definen las zonas inversas para direcciones IPv6?",
        options: [
            "`ip6.arpa`",
            "`in-addr.arpa`",
            "`ip6.int6`",
            "`in6-addr.arpa`"
        ],
        correct: 0,
        justification: "IPv6 usa `ip6.arpa`, con cada nibble (dígito hexadecimal) de la dirección en orden inverso y separado por puntos."
    },
    {
        objetivo: "207.2",
        text: "En la zona `1.168.192.in-addr.arpa`, ¿qué línea define correctamente la resolución inversa de 192.168.1.25 a `mail.example.com`?",
        options: [
            "`25    IN  PTR  mail.example.com.`",
            "`25    IN  PTR  mail.example.com`",
            "`mail  IN  PTR  192.168.1.25`",
            "`25    IN  A    mail.example.com.`"
        ],
        correct: 0,
        justification: "El propietario es el último octeto (relativo al origen) y el destino debe ser un FQDN con punto final; sin él se le añadiría `1.168.192.in-addr.arpa.`."
    },
    {
        objetivo: "207.2",
        text: "¿Qué sentencia define correctamente `example.com` como zona secundaria que se transfiere desde 192.0.2.1?",
        options: [
            "`zone \"example.com\" { type slave; masters { 192.0.2.1; }; file \"slaves/example.com\"; };`",
            "`zone \"example.com\" { type slave; forwarders { 192.0.2.1; }; file \"slaves/example.com\"; };`",
            "`zone \"example.com\" { type master; also-notify { 192.0.2.1; }; file \"slaves/example.com\"; };`",
            "`zone \"example.com\" { type hint; masters { 192.0.2.1; }; file \"slaves/example.com\"; };`"
        ],
        correct: 0,
        justification: "Una zona secundaria es `type slave` (o `secondary` en versiones recientes) y lista su primario en `masters` (o `primaries`). El archivo debe ser escribible por named."
    },
    {
        objetivo: "207.2",
        text: "En el servidor primario quieres avisar también a un secundario que NO aparece en los registros NS de la zona cada vez que esta cambie. ¿Qué opción usas?",
        options: [
            "`also-notify { 192.0.2.30; };`",
            "`allow-notify { 192.0.2.30; };`",
            "`notify-source 192.0.2.30;`",
            "`masters { 192.0.2.30; };`"
        ],
        correct: 0,
        justification: "Con `notify yes` el primario avisa a los NS de la zona; `also-notify` añade destinatarios extra. `allow-notify` se usa en el secundario para aceptar NOTIFY de otros hosts."
    },
    {
        objetivo: "207.2",
        text: "¿Qué comando solicita al servidor `ns1.example.com` una transferencia completa de la zona `example.com`?",
        options: [
            "`dig @ns1.example.com example.com AXFR`",
            "`dig @ns1.example.com example.com ANY`",
            "`dig @ns1.example.com example.com SOA +all`",
            "`rndc retransfer ns1.example.com example.com`"
        ],
        correct: 0,
        justification: "El tipo AXFR pide la zona completa (IXFR solo los cambios incrementales). ANY no garantiza todos los registros y `rndc retransfer` se ejecuta en el secundario indicando solo la zona."
    },
    {
        objetivo: "207.2",
        text: "¿Cuál es la sintaxis correcta de named-checkzone para validar el archivo `/var/named/example.com.zone`?",
        options: [
            "`named-checkzone example.com /var/named/example.com.zone`",
            "`named-checkzone /var/named/example.com.zone example.com`",
            "`named-checkzone -f /var/named/example.com.zone`",
            "`named-checkzone --zone=example.com /var/named/example.com.zone`"
        ],
        correct: 0,
        justification: "named-checkzone recibe primero el nombre de la zona (el origen) y después el archivo; `-f` indica el formato del archivo, no su nombre."
    },
    {
        objetivo: "207.2",
        text: "Un administrador añade `masterfile-format text;` en la definición de las zonas secundarias. ¿Qué consigue?",
        options: [
            "Que los archivos transferidos desde el primario se guarden en texto legible en lugar de en formato raw",
            "Que el primario envíe la zona en texto plano en vez de comprimida durante la transferencia",
            "Que named-checkzone acepte archivos de zona sin la directiva `$TTL`",
            "Que la zona se guarde como texto firmado con DNSSEC tras cada transferencia"
        ],
        correct: 0,
        justification: "Desde BIND 9.9 los secundarios guardan las zonas en formato raw; `masterfile-format text` restaura el formato de texto."
    },
    {
        objetivo: "207.2",
        text: "¿Qué tipos de registro son obligatorios en el vértice (apex) de toda zona autoritativa? (Elige DOS)",
        options: [
            "SOA",
            "NS",
            "MX",
            "A",
            "PTR"
        ],
        correct: [0, 1],
        justification: "Toda zona necesita exactamente un SOA y al menos un registro NS en su vértice; MX y A son opcionales y PTR es propio de zonas inversas."
    },
    {
        objetivo: "207.2",
        text: "Observa este fragmento:\n```bash\n$TTL 1D\nwww     IN  A      192.0.2.80\n        IN  AAAA   2001:db8::80\n```\n¿A qué nombre pertenece el registro AAAA?",
        options: [
            "A `www`, porque un nombre en blanco hereda el propietario de la línea anterior",
            "Al vértice de la zona, porque un nombre en blanco equivale a `@`",
            "A ninguno; named-checkzone lo rechazará por falta de nombre",
            "A todos los nombres de la zona, porque actúa como comodín"
        ],
        correct: 0,
        justification: "Si la primera columna empieza con espacio o tabulador, el registro usa el último propietario indicado; así se agrupan varios registros de un mismo nombre."
    },

    // --- 207.3 Securización del servidor DNS ---
    {
        objetivo: "207.3",
        text: "Al preparar una jaula chroot para named en `/var/named/chroot`, ¿qué elemento es necesario crear dentro de la jaula?",
        options: [
            "Los dispositivos `dev/null` y `dev/random` (o `dev/urandom`) y el árbol `etc/` con named.conf",
            "Una copia completa de `/bin` y `/sbin` para que named pueda invocar a rndc",
            "Una copia de `/etc/shadow` para que named pueda cambiar al usuario `named`",
            "El directorio `/home/named` como directorio personal del usuario del servicio"
        ],
        correct: 0,
        justification: "Dentro de la jaula named solo ve lo que se copie en ella: su configuración, las zonas, `/dev/null` y una fuente de aleatoriedad (creados con mknod). No necesita binarios ni contraseñas."
    },
    {
        objetivo: "207.3",
        text: "En `/etc/passwd` aparece la línea `named:x:25:25:Named:/var/named:/sbin/nologin`. ¿Por qué se usa una cuenta así para el servicio DNS?",
        options: [
            "Para que named, tras arrancar como root y abrir el puerto 53, siga ejecutándose sin privilegios y sin shell de inicio de sesión",
            "Para que los administradores de DNS puedan iniciar sesión directamente en /var/named",
            "Para que rndc se autentique contra named con la contraseña del usuario named",
            "Para que named pueda escribir en cualquier archivo del sistema durante la recarga"
        ],
        correct: 0,
        justification: "named se inicia con `-u named` para renunciar a los privilegios de root; si se compromete el servicio, el atacante obtiene una cuenta sin shell y con permisos limitados."
    },
    {
        objetivo: "207.3",
        text: "¿Qué opción de `dnssec-keygen` genera una clave de firma de claves (KSK) en lugar de una clave de firma de zona (ZSK)?",
        options: [
            "`-f KSK`",
            "`-n KSK`",
            "`-t KSK`",
            "`-k KSK`"
        ],
        correct: 0,
        justification: "`-f KSK` activa el flag SEP de la clave. `-n` indica el tipo de propietario (ZONE, HOST...) y `-a` el algoritmo."
    },
    {
        objetivo: "207.3",
        text: "Tras ejecutar `dnssec-keygen -a RSASHA256 -b 2048 example.com`, ¿qué archivos se generan?",
        options: [
            "`Kexample.com.+008+NNNNN.key` y `Kexample.com.+008+NNNNN.private`",
            "`example.com.key` y `example.com.pem`",
            "`dsset-example.com.` y `keyset-example.com.`",
            "`Kexample.com.zsk` y `Kexample.com.ksk`"
        ],
        correct: 0,
        justification: "dnssec-keygen crea `K<nombre>+<algoritmo>+<id>`: el .key contiene el registro DNSKEY público y el .private la clave privada. El 008 identifica RSASHA256."
    },
    {
        objetivo: "207.3",
        text: "¿Dónde debe publicarse el registro DS correspondiente a la KSK de `example.com` para completar la cadena de confianza DNSSEC?",
        options: [
            "En la zona padre (`com`), normalmente a través del registrador",
            "En la propia zona `example.com`, junto a los registros DNSKEY",
            "En la zona inversa del servidor primario de `example.com`",
            "En el archivo `named.conf` de los servidores secundarios"
        ],
        correct: 0,
        justification: "El DS es un resumen de la KSK hija y se publica firmado en la zona padre; así el resolvedor encadena la confianza desde la raíz."
    },
    {
        objetivo: "207.3",
        text: "En el servidor secundario se ha definido la misma clave TSIG que en el primario (`key \"xfer-key\" { ... };`). ¿Qué sentencia hace que el secundario firme con esa clave sus peticiones al primario 192.0.2.1?",
        options: [
            "`server 192.0.2.1 { keys { xfer-key; }; };`",
            "`masters { 192.0.2.1; }; allow-transfer { key xfer-key; };`",
            "`controls { inet 192.0.2.1 keys { xfer-key; }; };`",
            "`forwarders { 192.0.2.1 key xfer-key; };`"
        ],
        correct: 0,
        justification: "La sentencia `server` indica que la comunicación con ese servidor se firme con la clave. `controls` configura el canal de rndc y `allow-transfer` se aplica en quien sirve la zona."
    },
    {
        objetivo: "207.3",
        text: "Las transferencias de zona con TSIG fallan con errores `BADTIME` aunque la clave es idéntica en ambos servidores. ¿Cuál es la causa más probable?",
        options: [
            "Los relojes de los servidores no están sincronizados",
            "El serial del SOA del primario no se ha incrementado",
            "La clave usa el algoritmo hmac-sha256 en lugar de hmac-md5",
            "El secundario no tiene permiso de escritura en /var/named"
        ],
        correct: 0,
        justification: "Las firmas TSIG incluyen una marca de tiempo con un margen limitado (300 s por defecto), por lo que los relojes deben estar sincronizados, por ejemplo con NTP."
    },
    {
        objetivo: "207.3",
        text: "¿Qué opción global es recomendable en los servidores secundarios para que nadie pueda obtener de ellos una copia completa de las zonas?",
        options: [
            "`allow-transfer { none; };`",
            "`allow-query { none; };`",
            "`recursion no;`",
            "`notify no;`"
        ],
        correct: 0,
        justification: "Si nadie necesita transferir zonas desde los secundarios, `allow-transfer { none; }` evita que cualquiera las descargue. `allow-query { none; }` impediría incluso responder consultas."
    },
    {
        objetivo: "207.3",
        text: "Un auditor obtiene la versión de BIND con `dig @ns1.example.com version.bind CHAOS TXT`. ¿Cómo lo evitas?",
        options: [
            "Con `version \"no disponible\";` en el bloque `options`",
            "Con `server-id none;` en el bloque `options`",
            "Con `allow-query { none; };` en la zona `version.bind`",
            "Con `recursion no;` en el bloque `options`"
        ],
        correct: 0,
        justification: "La opción `version` sustituye la cadena que se devuelve para `version.bind`. `server-id` controla la respuesta a `id.server`."
    },
    {
        objetivo: "207.3",
        text: "¿Qué nombre de propietario es correcto para un registro TLSA de DANE que protege un servidor HTTPS en `www.example.com`?",
        options: [
            "`_443._tcp.www.example.com.`",
            "`_https._tls.www.example.com.`",
            "`www.example.com._443._tcp.`",
            "`_tcp._443.www.example.com.`"
        ],
        correct: 0,
        justification: "Los TLSA usan `_puerto._protocolo.nombre`, como en `_443._tcp.www.example.com. IN TLSA 3 1 1 <hash>`."
    },
    {
        objetivo: "207.3",
        text: "En una zona firmada con DNSSEC, ¿qué tipo de registro permite demostrar de forma autenticada que un nombre NO existe?",
        options: [
            "NSEC (o NSEC3)",
            "DS",
            "DNSKEY",
            "TLSA"
        ],
        correct: 0,
        justification: "NSEC/NSEC3 encadenan los nombres existentes y su firma prueba que no hay ningún nombre entre dos de ellos; NSEC3 usa hashes para dificultar la enumeración de la zona."
    },
    {
        objetivo: "207.3",
        text: "Quieres un DNS dividido (split DNS) en el mismo servidor BIND: los clientes de 192.168.0.0/16 deben ver una versión interna de `example.com` y el resto la versión pública. ¿Qué mecanismo usas?",
        options: [
            "Dos sentencias `view` con `match-clients` distintos, cada una con su propia definición de la zona",
            "Dos sentencias `zone \"example.com\"` en el bloque global, una con `allow-query` para cada red",
            "Una única zona con `forwarders` hacia el servidor interno para las direcciones privadas",
            "Una zona `type hint` para los clientes internos y otra `type master` para los externos"
        ],
        correct: 0,
        justification: "Las vistas (`view`) eligen qué zonas ven los clientes según `match-clients`. No se puede declarar la misma zona dos veces fuera de vistas distintas."
    }
]);
