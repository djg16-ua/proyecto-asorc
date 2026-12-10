registrarPreguntas("oficial", 8, [
    // --- 207.1 Configuración básica del servidor DNS ---
    {
        objetivo: "207.1",
        text: "Has editado el archivo de zona de `example.com` en un servidor BIND (incrementando el número de serie). ¿Qué comando hace que named vuelva a cargar únicamente esa zona sin reiniciar el servicio?",
        options: [
            "`rndc reload example.com`",
            "`rndc reconfig example.com`",
            "`rndc flush example.com`",
            "`rndc refresh example.com`"
        ],
        correct: 0,
        justification: "`rndc reload zona` recarga solo la zona indicada. `rndc reconfig` no admite nombre de zona (relee named.conf y carga solo zonas nuevas), `flush` vacía la caché y `refresh` programa el mantenimiento de una zona secundaria."
    },
    {
        objetivo: "207.1",
        tipo: "texto",
        text: "Escribe el comando (solo el nombre) que comprueba la sintaxis de `/etc/named.conf` sin arrancar el servidor DNS.",
        answers: ["named-checkconf", "/usr/sbin/named-checkconf", "/usr/bin/named-checkconf"],
        justification: "`named-checkconf` analiza named.conf (y sus include) e informa de errores de sintaxis; con `-z` además intenta cargar las zonas maestras."
    },
    {
        objetivo: "207.1",
        text: "Observa este fragmento de `named.conf`:\n```bash\noptions {\n    ________ \"/var/named\";\n};\nzone \"example.com\" {\n    type master;\n    file \"example.com.zone\";\n};\n```\n¿Qué sentencia debe ir en el hueco para que BIND busque el archivo de zona en `/var/named/example.com.zone`?",
        options: [
            "`directory`",
            "`zone-dir`",
            "`pid-file`",
            "`dump-file`"
        ],
        correct: 0,
        justification: "La opción `directory` fija el directorio de trabajo de named; las rutas relativas de las cláusulas `file` se resuelven respecto a él."
    },
    {
        objetivo: "207.1",
        text: "Quieres que un servidor BIND de caché envíe todas las consultas recursivas a `192.0.2.1` y que NUNCA intente resolverlas por sí mismo contactando con los servidores raíz, aunque el reenviador no responda. ¿Qué configuración es la correcta?",
        options: [
            "`forwarders { 192.0.2.1; }; forward only;`",
            "`forwarders { 192.0.2.1; }; forward first;`",
            "`masters { 192.0.2.1; }; recursion no;`",
            "`also-notify { 192.0.2.1; }; forward only;`"
        ],
        correct: 0,
        justification: "`forward only` obliga a usar solo los reenviadores. Con `forward first` (valor por defecto) BIND intenta la resolución iterativa si los reenviadores fallan."
    },
    {
        objetivo: "207.1",
        text: "¿Cuáles de los siguientes programas son servidores de nombres alternativos a BIND? (Elige DOS)",
        options: [
            "dnsmasq",
            "PowerDNS",
            "nscd",
            "slapd",
            "dhcpd"
        ],
        correct: [0, 1],
        justification: "dnsmasq y PowerDNS (junto con djbdns) son servidores DNS alternativos. nscd es una caché local de nombres para glibc, slapd es OpenLDAP y dhcpd es el servidor DHCP."
    },
    {
        objetivo: "207.1",
        text: "¿Qué comando consulta los registros MX de `example.com` directamente al servidor `192.0.2.53`?",
        options: [
            "`dig @192.0.2.53 example.com MX`",
            "`dig example.com MX server=192.0.2.53`",
            "`dig -s 192.0.2.53 example.com MX`",
            "`dig example.com MX #192.0.2.53`"
        ],
        correct: 0,
        justification: "En dig el servidor a consultar se indica con `@servidor`; después van el nombre y el tipo de registro."
    },
    {
        objetivo: "207.1",
        text: "En la sentencia `zone` de `named.conf`, ¿qué cláusula indica la ubicación del archivo de datos de la zona?",
        options: [
            "`file`",
            "`database`",
            "`path`",
            "`zonefile`"
        ],
        correct: 0,
        justification: "La cláusula `file \"nombre\";` indica el archivo de zona; si la ruta es relativa se toma respecto a la opción `directory`."
    },
    {
        objetivo: "207.1",
        text: "Un servidor BIND debe responder consultas recursivas solo a la red interna `192.168.1.0/24`. ¿Qué opción de `named.conf` lo consigue?",
        options: [
            "`allow-recursion { 192.168.1.0/24; };`",
            "`allow-transfer { 192.168.1.0/24; };`",
            "`allow-notify { 192.168.1.0/24; };`",
            "`listen-on { 192.168.1.0/24; };`"
        ],
        correct: 0,
        justification: "`allow-recursion` limita qué clientes pueden pedir resolución recursiva. `allow-transfer` controla las transferencias de zona y `listen-on` indica las direcciones locales en las que escucha named."
    },
    {
        objetivo: "207.1",
        tipo: "texto",
        text: "Escribe el subcomando de `rndc` (solo la palabra) que vacía la caché del servidor DNS.",
        answers: ["flush"],
        justification: "`rndc flush` vacía la caché de named (de todas las vistas o de la vista indicada)."
    },

    // --- 207.2 Creación y mantenimiento de zonas DNS ---
    {
        objetivo: "207.2",
        text: "Has añadido un host al archivo de zona del servidor primario y has recargado la zona, pero los servidores secundarios no reciben el cambio. ¿Cuál es la causa más probable?",
        options: [
            "No se incrementó el número de serie del registro SOA",
            "No se modificó el valor de `$TTL` de la zona",
            "No se reinició el servicio named en los secundarios",
            "No se añadió un registro PTR para el nuevo host"
        ],
        correct: 0,
        justification: "Los secundarios comparan el serial del SOA; si no es mayor que el que tienen, consideran la zona sin cambios y no la transfieren."
    },
    {
        objetivo: "207.2",
        tipo: "texto",
        text: "Escribe el tipo de registro de recurso que, en una zona inversa, asocia una dirección IP con un nombre de host.",
        answers: ["PTR"],
        justification: "Los registros PTR de las zonas `in-addr.arpa` (IPv4) e `ip6.arpa` (IPv6) apuntan al nombre canónico del host."
    },
    {
        objetivo: "207.2",
        text: "¿Cuál es el nombre de la zona inversa para la red `192.168.10.0/24`?",
        options: [
            "`10.168.192.in-addr.arpa`",
            "`192.168.10.in-addr.arpa`",
            "`0.10.168.192.in-addr.arpa`",
            "`10.168.192.ip6.arpa`"
        ],
        correct: 0,
        justification: "Las zonas inversas IPv4 escriben los octetos de red en orden inverso seguidos de `in-addr.arpa`."
    },
    {
        objetivo: "207.2",
        text: "En el archivo de zona de `example.com` aparece esta línea:\n```bash\n@    IN  MX  10  mail.example.com\n```\n¿Qué problema tiene?",
        options: [
            "Falta el punto final, así que el nombre se expande a `mail.example.com.example.com.`",
            "El valor de preferencia debe ir después del nombre del servidor de correo",
            "El símbolo `@` no se puede usar como propietario de un registro MX",
            "Los registros MX deben apuntar a una dirección IP y no a un nombre"
        ],
        correct: 0,
        justification: "Un nombre sin punto final es relativo y se le añade el origen de la zona. Debe escribirse `mail.example.com.` o simplemente `mail`."
    },
    {
        objetivo: "207.2",
        text: "Una zona tiene dos registros MX: `10 mx1.example.com.` y `20 mx2.example.com.`. ¿Cómo los utilizan los servidores de correo remitentes?",
        options: [
            "Intentan primero mx1, porque el valor de preferencia más bajo tiene mayor prioridad",
            "Intentan primero mx2, porque el valor de preferencia más alto tiene mayor prioridad",
            "Reparten el correo entre ambos en proporción 1 a 2 según los valores",
            "Solo usan mx1; mx2 se ignora mientras exista un registro con valor menor"
        ],
        correct: 0,
        justification: "En los MX, a menor número de preferencia mayor prioridad; los de valor más alto se usan como respaldo si los primeros no responden."
    },
    {
        objetivo: "207.2",
        tipo: "texto",
        text: "Escribe el comando (solo el nombre) que comprueba la sintaxis y la integridad de un archivo de zona de BIND, por ejemplo `____ example.com /var/named/example.com.zone`.",
        answers: ["named-checkzone", "/usr/sbin/named-checkzone", "/usr/bin/named-checkzone"],
        justification: "`named-checkzone zona archivo` valida un archivo de zona como lo haría named al cargarlo."
    },
    {
        objetivo: "207.2",
        text: "¿Qué comandos muestran los registros NS de la zona `example.com`? (Elige DOS)",
        options: [
            "`dig example.com NS`",
            "`host -t ns example.com`",
            "`named-checkzone -t ns example.com`",
            "`rndc query example.com NS`",
            "`dig -x example.com NS`"
        ],
        correct: [0, 1],
        justification: "dig acepta el tipo como argumento y host lo recibe con `-t`. named-checkzone valida archivos (su `-t` es un directorio chroot), rndc no tiene subcomando `query` y `dig -x` es para búsquedas inversas de direcciones IP."
    },
    {
        objetivo: "207.2",
        text: "Quieres delegar el subdominio `lab.example.com` a un servidor llamado `ns1.lab.example.com`. ¿Qué debes añadir a la zona padre `example.com`?",
        options: [
            "Un registro NS para `lab` que apunte a `ns1.lab.example.com.` y un registro A de pegamento (glue) para ese servidor",
            "Un registro CNAME de `lab` hacia `ns1.lab.example.com.` y un registro SOA para el subdominio",
            "Un registro SOA para `lab` y una sentencia `forwarders` que apunte a `ns1.lab.example.com`",
            "Un registro PTR de `lab` hacia `ns1.lab.example.com.` y un registro MX del subdominio"
        ],
        correct: 0,
        justification: "La delegación se hace con registros NS en la zona padre. Como el servidor está dentro del subdominio delegado, hace falta un registro A de pegamento para poder localizarlo."
    },
    {
        objetivo: "207.2",
        text: "¿Qué sentencia de `named.conf` define la zona de pistas (hints) con la lista de servidores raíz?",
        options: [
            "`zone \".\" { type hint; file \"named.ca\"; };`",
            "`zone \"root\" { type master; file \"named.ca\"; };`",
            "`zone \".\" { type forward; file \"named.ca\"; };`",
            "`zone \"in-addr.arpa\" { type hint; file \"named.ca\"; };`"
        ],
        correct: 0,
        justification: "La zona raíz `.` de tipo `hint` carga el archivo (named.ca, root.hints o db.root según la distribución) con los servidores raíz que se usan para iniciar la resolución."
    },
    {
        objetivo: "207.2",
        text: "En un servidor secundario con BIND 9.9 o posterior, los archivos de zona transferidos se guardan en formato binario `raw`. ¿Qué comando convierte uno de ellos a texto legible?",
        options: [
            "`named-compilezone -f raw -F text -o example.com.txt example.com example.com.raw`",
            "`named-checkconf -f raw -o example.com.txt example.com.raw`",
            "`rndc dumpdb -zones example.com > example.com.txt`",
            "`named-checkzone -F raw example.com example.com.txt`"
        ],
        correct: 0,
        justification: "`named-compilezone` convierte entre formatos: `-f` es el formato de entrada, `-F` el de salida y `-o` el archivo resultante. Para que los secundarios guarden texto se puede usar `masterfile-format text;`."
    },

    // --- 207.3 Securización del servidor DNS ---
    {
        objetivo: "207.3",
        text: "¿Qué orden ejecuta named como usuario sin privilegios `named` y encerrado en la jaula chroot `/var/named/chroot`?",
        options: [
            "`named -u named -t /var/named/chroot`",
            "`named -u named -c /var/named/chroot`",
            "`named -t named -u /var/named/chroot`",
            "`named -u named -d /var/named/chroot`"
        ],
        correct: 0,
        justification: "`-u` indica el usuario con el que se ejecuta named tras abrir los puertos y `-t` el directorio chroot. `-c` señala el archivo de configuración y `-d` el nivel de depuración."
    },
    {
        objetivo: "207.3",
        text: "El primario tiene definida una clave TSIG:\n```bash\nkey \"xfer-key\" {\n    algorithm hmac-sha256;\n    secret \"bWlTZWNyZXRvRGVQcnVlYmE=\";\n};\nzone \"example.com\" {\n    type master;\n    file \"example.com.zone\";\n    ________;\n};\n```\n¿Qué debe ir en el hueco para que solo se permitan transferencias de zona firmadas con esa clave?",
        options: [
            "`allow-transfer { key xfer-key; }`",
            "`allow-update { key xfer-key; }`",
            "`also-notify { key xfer-key; }`",
            "`allow-query { key xfer-key; }`"
        ],
        correct: 0,
        justification: "`allow-transfer` controla quién puede hacer AXFR/IXFR y acepta claves TSIG como elemento de la lista. `allow-update` es para actualizaciones dinámicas."
    },
    {
        objetivo: "207.3",
        tipo: "texto",
        text: "Escribe el comando (solo el nombre) de BIND que genera los pares de claves ZSK y KSK usados para firmar una zona con DNSSEC.",
        answers: ["dnssec-keygen", "/usr/sbin/dnssec-keygen"],
        justification: "`dnssec-keygen` crea los archivos `K<zona>.+<alg>+<id>.key` y `.private`; con `-f KSK` genera una clave de firma de claves."
    },
    {
        objetivo: "207.3",
        text: "¿Qué tipos de registro se añaden a una zona al firmarla con DNSSEC? (Elige DOS)",
        options: [
            "RRSIG",
            "DNSKEY",
            "TLSA",
            "SPF",
            "HINFO"
        ],
        correct: [0, 1],
        justification: "DNSSEC publica las claves públicas en registros DNSKEY y las firmas de cada conjunto de registros en RRSIG (además de NSEC/NSEC3). TLSA pertenece a DANE, no a la firma de la zona."
    },
    {
        objetivo: "207.3",
        text: "¿Qué tipo de registro DNS usa DANE para publicar el certificado o la clave TLS de un servicio?",
        options: [
            "TLSA",
            "CERT",
            "DS",
            "SSHFP"
        ],
        correct: 0,
        justification: "DANE publica en registros TLSA (por ejemplo `_443._tcp.www.example.com.`) la huella del certificado del servicio; su autenticidad depende de que la zona esté firmada con DNSSEC."
    },
    {
        objetivo: "207.3",
        text: "Tras ejecutar `dnssec-signzone -o example.com db.example.com`, ¿en qué archivo queda por defecto la zona firmada que debe indicarse en la cláusula `file` de named.conf?",
        options: [
            "`db.example.com.signed`",
            "`db.example.com.private`",
            "`db.example.com.key`",
            "`db.example.com.jnl`"
        ],
        correct: 0,
        justification: "dnssec-signzone escribe la zona firmada en `<archivo>.signed`. Los .key/.private corresponden a las claves y .jnl es el diario de actualizaciones dinámicas."
    }
]);
