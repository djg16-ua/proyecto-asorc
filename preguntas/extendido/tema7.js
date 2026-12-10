registrarPreguntas("extendido", 7, [
    // --- 211.1 Servidores de correo ---
    {
        objetivo: "211.1",
        text: "¿Qué define el parámetro `mydestination` de Postfix?",
        options: [
            "Los dominios para los que el servidor es destino final y entrega el correo localmente",
            "Los dominios a los que se permite reenviar correo como relay",
            "El servidor al que se envía todo el correo saliente",
            "Las redes desde las que se acepta correo para cualquier destino"
        ],
        correct: 0,
        justification: "Los dominios de `mydestination` se entregan con el transporte local (buzones de usuarios de /etc/passwd y alias). El relay saliente es `relayhost` y las redes de confianza `mynetworks`."
    },
    {
        objetivo: "211.1",
        text: "Con `mydomain = ejemplo.es` y `myorigin = $mydomain`, el usuario local `ana` envía un correo con `mail`. ¿Qué dirección de remitente aparecerá?",
        options: [
            "ana@localhost",
            "ana@ejemplo.es",
            "ana@<myhostname completo, por ejemplo mx1.ejemplo.es>",
            "ana@$mydomain"
        ],
        correct: 1,
        justification: "`myorigin` es el dominio que se añade a las direcciones locales sin dominio. Por defecto vale `$myhostname`; aquí se ha cambiado a `$mydomain`."
    },
    {
        objetivo: "211.1",
        text: "Un servidor Postfix solo debe aceptar correo generado en la propia máquina, sin escuchar conexiones SMTP de la red. ¿Qué ajuste de `main.cf` lo consigue?",
        options: [
            "inet_interfaces = loopback-only",
            "mynetworks = 127.0.0.0/8",
            "mydestination = localhost",
            "inet_protocols = ipv4"
        ],
        correct: 0,
        justification: "`inet_interfaces` decide en qué direcciones escucha smtpd; `loopback-only` lo limita a 127.0.0.1/::1. `mynetworks` controla quién puede retransmitir, no dónde se escucha."
    },
    {
        objetivo: "211.1",
        text: "Se configura `home_mailbox = Maildir/` en Postfix. ¿Qué efecto tiene?",
        options: [
            "Los mensajes se entregan en formato mbox en /var/mail/usuario",
            "Los mensajes se entregan en formato Maildir en ~/Maildir/ del usuario",
            "Se crea un buzón compartido llamado Maildir para todos los usuarios",
            "Se desactiva la entrega local"
        ],
        correct: 1,
        justification: "La barra final de `home_mailbox` indica formato Maildir (subdirectorios cur, new y tmp) relativo al home. Sin barra, sería un fichero mbox dentro del home."
    },
    {
        objetivo: "211.1",
        text: "¿Qué comando cambia el límite de tamaño de mensaje de Postfix a unos 20 MB sin abrir un editor?",
        options: [
            "postconf -e 'message_size_limit = 20480000'",
            "postconf -n 'message_size_limit = 20480000'",
            "postfix set message_size_limit=20480000",
            "postmap -e 'message_size_limit = 20480000'"
        ],
        correct: 0,
        justification: "`postconf -e` edita main.cf en el lugar. Después hay que ejecutar `postfix reload` para que el cambio tenga efecto."
    },
    {
        objetivo: "211.1",
        text: "Tras modificar `main.cf`, ¿qué comando hace que Postfix relea la configuración sin interrumpir las entregas en curso?",
        options: [
            "postfix reload",
            "postfix flush",
            "postfix stop",
            "postsuper -s"
        ],
        correct: 0,
        justification: "`postfix reload` relee los ficheros de configuración de forma ordenada. `postfix flush` intenta entregar la cola diferida y `postsuper -s` repara la estructura de la cola."
    },
    {
        objetivo: "211.1",
        text: "Quieres retener un mensaje sospechoso en la cola para que no se entregue mientras lo investigas, sin borrarlo. ¿Qué comando usas?",
        options: [
            "postsuper -h 4F1A22C0F3",
            "postsuper -d 4F1A22C0F3",
            "postqueue -i 4F1A22C0F3",
            "postcat -h 4F1A22C0F3"
        ],
        correct: 0,
        justification: "`postsuper -h` mueve el mensaje a la cola `hold`; `postsuper -H` lo libera. `postqueue -i` intenta entregarlo de inmediato."
    },
    {
        objetivo: "211.1",
        text: "¿Qué comando muestra el contenido (cabeceras y cuerpo) de un mensaje que está en la cola de Postfix con identificador 4F1A22C0F3?",
        options: [
            "postcat -q 4F1A22C0F3",
            "postqueue -p 4F1A22C0F3",
            "postmap -q 4F1A22C0F3",
            "mailq -v 4F1A22C0F3"
        ],
        correct: 0,
        justification: "`postcat -q ID` busca el fichero en la cola y lo muestra. `postmap -q` consulta una clave en una tabla de búsqueda, no en la cola."
    },
    {
        objetivo: "211.1",
        text: "Se ha corregido un problema de DNS y quieres que Postfix reintente de inmediato todos los mensajes diferidos. ¿Qué comando usas?",
        options: [
            "postqueue -f",
            "postqueue -p",
            "postsuper -r deferred",
            "newaliases"
        ],
        correct: 0,
        justification: "`postqueue -f` (igual que `postfix flush` o `sendmail -q`) fuerza el procesado de la cola. `postsuper -r` reencola mensajes pero no está pensado para forzar reintentos."
    },
    {
        objetivo: "211.1",
        text: "Observa esta línea del log de correo:\n```bash\nDec 10 10:02:11 mx1 postfix/smtp[2231]: 4F1A22C0F3: to=<ana@ejemplo.org>, relay=mx.ejemplo.org[203.0.113.8]:25, delay=2.1, dsn=4.7.1, status=deferred (host mx.ejemplo.org[203.0.113.8] said: 450 4.7.1 Greylisted, please try again later (in reply to RCPT TO command))\n```\n¿Qué ocurrirá con el mensaje?",
        options: [
            "Se devuelve inmediatamente al remitente como no entregable",
            "Queda en la cola diferida y Postfix lo reintentará más tarde",
            "Se ha entregado correctamente a ana@ejemplo.org",
            "Se descarta porque el destino es un spammer"
        ],
        correct: 1,
        justification: "Un código 4xx (dsn 4.x.x) es un error temporal: el mensaje pasa a `deferred` y se reintenta. Los 5xx son permanentes y generan rebote."
    },
    {
        objetivo: "211.1",
        text: "Observa:\n```bash\npostfix/smtp[3110]: 7C21A2C0F9: to=<pepe@cliente.com>, relay=mx.cliente.com[198.51.100.4]:25, dsn=5.1.1, status=bounced (host mx.cliente.com said: 550 5.1.1 User unknown)\n```\n¿Qué significa?",
        options: [
            "Error temporal; se volverá a intentar",
            "El servidor remoto rechaza de forma permanente porque el buzón no existe; se genera una notificación de no entrega al remitente",
            "El mensaje está retenido en la cola hold",
            "El servidor local no tiene ruta hacia cliente.com"
        ],
        correct: 1,
        justification: "550/5.1.1 indica destinatario inexistente, error permanente: `status=bounced` y el remitente recibe un aviso de no entrega."
    },
    {
        objetivo: "211.1",
        text: "¿Cuáles son DOS ubicaciones habituales del registro de correo en distribuciones con syslog? (Elige DOS)",
        options: [
            "/var/log/mail.log",
            "/var/log/maillog",
            "/var/spool/postfix/log",
            "/etc/postfix/postfix.log",
            "/var/mail/log"
        ],
        correct: [0, 1],
        justification: "Debian/Ubuntu usan /var/log/mail.log y Red Hat/CentOS /var/log/maillog. En sistemas solo con journal: `journalctl -u postfix`."
    },
    {
        objetivo: "211.1",
        text: "Dado este `/etc/aliases` (ya procesado con `newaliases`):\n```bash\npostmaster: root\nroot: admin\nventas: ana, luis\nbackup: \"|/usr/local/bin/procesar.sh\"\n```\n¿Quién recibe un correo enviado a `postmaster`?",
        options: [
            "root, que lo guarda en /var/mail/root",
            "admin, porque los alias se resuelven de forma recursiva",
            "ana y luis",
            "Nadie: postmaster no puede ser un alias"
        ],
        correct: 1,
        justification: "postmaster → root → admin: los alias se expanden recursivamente hasta llegar a un usuario sin alias. postmaster es un alias obligatorio según los RFC."
    },
    {
        objetivo: "211.1",
        text: "En el mismo `/etc/aliases`, ¿qué hace la línea `backup: \"|/usr/local/bin/procesar.sh\"`?",
        options: [
            "Guarda el correo en el fichero procesar.sh",
            "Pasa cada mensaje enviado a backup por la entrada estándar del script",
            "Reenvía el correo al usuario procesar",
            "Incluye las direcciones listadas en el script"
        ],
        correct: 1,
        justification: "El prefijo `|` entrega el mensaje a un programa por tubería. Una ruta absoluta sin `|` lo añadiría a un fichero y `:include:` leería una lista de destinatarios."
    },
    {
        objetivo: "211.1",
        text: "Un usuario sin privilegios quiere que su correo local se reenvíe a una dirección externa sin pedirle nada al administrador. ¿Qué fichero crea?",
        options: [
            "~/.forward",
            "~/.aliases",
            "/etc/aliases",
            "~/.mailrc"
        ],
        correct: 0,
        justification: "El MTA consulta `~/.forward` al entregar localmente y reenvía a las direcciones que contiene. `/etc/aliases` solo puede editarlo root."
    },
    {
        objetivo: "211.1",
        text: "Tienes `virtual_alias_domains = ejemplo.com` y el fichero `/etc/postfix/virtual` con la línea `info@ejemplo.com  ana`. ¿Qué parámetro de `main.cf` debe apuntar a ese fichero?",
        options: [
            "virtual_alias_maps = hash:/etc/postfix/virtual",
            "alias_maps = hash:/etc/postfix/virtual",
            "virtual_mailbox_base = /etc/postfix/virtual",
            "transport_maps = hash:/etc/postfix/virtual"
        ],
        correct: 0,
        justification: "`virtual_alias_maps` redirige direcciones de dominios virtuales a otras direcciones; después hay que ejecutar `postmap /etc/postfix/virtual`. `alias_maps` es solo para alias locales."
    },
    {
        objetivo: "211.1",
        text: "En `smtpd_relay_restrictions = permit_mynetworks, permit_sasl_authenticated, reject_unauth_destination`, ¿qué evita `reject_unauth_destination`?",
        options: [
            "Que usuarios no autenticados lean el correo por IMAP",
            "Que el servidor actúe como relay abierto para destinos que no gestiona",
            "Que se acepten mensajes con remitentes falsos",
            "Que se entregue correo a usuarios locales inexistentes"
        ],
        correct: 1,
        justification: "Rechaza los destinatarios que no son locales ni de dominios de relay autorizados, salvo que una regla anterior (mynetworks o SASL) haya permitido al cliente."
    },
    {
        objetivo: "211.1",
        text: "Quieres limitar a 100 MB el tamaño de los buzones mbox locales en Postfix. ¿Qué parámetro ajustas?",
        options: [
            "mailbox_size_limit",
            "message_size_limit",
            "queue_minfree",
            "virtual_mailbox_base"
        ],
        correct: 0,
        justification: "`mailbox_size_limit` limita el tamaño de los ficheros de buzón (debe ser mayor o igual que `message_size_limit`, que limita cada mensaje). Para cuotas por usuario más finas se usa el plugin quota de Dovecot."
    },
    {
        objetivo: "211.1",
        text: "¿Qué comportamiento produce `smtpd_tls_security_level = may` en Postfix?",
        options: [
            "Obliga a todos los clientes a usar TLS",
            "Anuncia STARTTLS pero acepta también sesiones sin cifrar (TLS oportunista)",
            "Desactiva TLS en el servidor",
            "Solo cifra el tráfico saliente hacia otros servidores"
        ],
        correct: 1,
        justification: "`may` ofrece TLS sin exigirlo; `encrypt` lo hace obligatorio (no recomendable en el puerto 25 público). El lado saliente se configura con `smtp_tls_security_level`."
    },
    {
        objetivo: "211.1",
        text: "Quieres que Postfix intente usar TLS cuando entrega correo a otros servidores (actuando como cliente SMTP). ¿Qué ajuste necesitas?",
        options: [
            "smtp_tls_security_level = may",
            "smtpd_tls_security_level = may",
            "smtpd_tls_auth_only = yes",
            "smtpd_use_tls = yes"
        ],
        correct: 0,
        justification: "Los parámetros `smtp_*` afectan al cliente (entrega saliente) y los `smtpd_*` al servidor (recepción)."
    },
    {
        objetivo: "211.1",
        text: "Pruebas un servidor a mano con `nc mx1 25`. ¿Cuál es el orden correcto de comandos SMTP para enviar un mensaje?",
        options: [
            "EHLO, MAIL FROM, RCPT TO, DATA, (cuerpo y línea con `.`), QUIT",
            "HELO, RCPT TO, MAIL FROM, DATA, QUIT",
            "EHLO, DATA, MAIL FROM, RCPT TO, (cuerpo y línea con `.`), QUIT",
            "MAIL FROM, EHLO, RCPT TO, SEND, QUIT"
        ],
        correct: 0,
        justification: "Tras el saludo (EHLO/HELO) se indica el remitente del sobre, uno o varios destinatarios, y DATA; el mensaje termina con una línea que contiene solo un punto."
    },
    {
        objetivo: "211.1",
        text: "Para impedir que atacantes comprueben qué cuentas existen con el comando SMTP `VRFY`, ¿qué parámetro de Postfix activas?",
        options: [
            "disable_vrfy_command = yes",
            "smtpd_helo_required = yes",
            "smtpd_vrfy_restrictions = permit",
            "strict_rfc821_envelopes = yes"
        ],
        correct: 0,
        justification: "`disable_vrfy_command = yes` hace que Postfix rechace VRFY. `smtpd_helo_required` obliga a saludar con HELO/EHLO antes de MAIL FROM."
    },
    {
        objetivo: "211.1",
        text: "Observa este fragmento de `master.cf`:\n```bash\nsubmission inet n       -       y       -       -       smtpd\n  -o smtpd_tls_security_level=encrypt\n  -o smtpd_sasl_auth_enable=yes\n```\n¿Qué hace?",
        options: [
            "Activa smtpd en el puerto 465 con TLS implícito",
            "Activa smtpd en el puerto 587, exigiendo TLS y permitiendo autenticación SASL solo para ese servicio",
            "Cambia globalmente los parámetros TLS de main.cf",
            "Define un transporte de salida hacia el relayhost"
        ],
        correct: 1,
        justification: "`submission` corresponde al puerto 587 en /etc/services. Las opciones `-o` sobrescriben parámetros de main.cf solo para ese servicio; el puerto 465 sería `smtps` con `smtpd_tls_wrappermode=yes`."
    },
    {
        objetivo: "211.1",
        text: "¿Qué comando de Exim muestra cómo se enrutaría una dirección (qué router y transporte se usarían) sin enviar ningún mensaje?",
        options: [
            "exim -bt usuario@ejemplo.com",
            "exim -bp usuario@ejemplo.com",
            "exim -M usuario@ejemplo.com",
            "exim -qff usuario@ejemplo.com"
        ],
        correct: 0,
        justification: "`exim -bt` (address test) verifica el enrutado de una dirección. `-bp` lista la cola, `-M ID` fuerza la entrega de un mensaje y `-qff` procesa toda la cola."
    },
    {
        objetivo: "211.1",
        text: "Postfix incluye una capa de compatibilidad con Sendmail. ¿Qué DOS comandos de esa capa funcionan en un servidor Postfix? (Elige DOS)",
        options: [
            "mailq",
            "newaliases",
            "postmap",
            "postsuper",
            "doveadm"
        ],
        correct: [0, 1],
        justification: "Postfix instala `sendmail`, `mailq` y `newaliases` por compatibilidad. `postmap` y `postsuper` son comandos propios de Postfix y `doveadm` pertenece a Dovecot."
    },

    // --- 211.2 Entrega de correo ---
    {
        objetivo: "211.2",
        text: "Dado el script Sieve:\n```bash\nrequire [\"fileinto\"];\nif header :contains \"Subject\" \"[lista-dev]\" {\n    fileinto \"Listas.dev\";\n} elsif address :is \"from\" \"jefe@empresa.es\" {\n    fileinto \"Importante\";\n}\n```\n¿Dónde acaba un mensaje de jefe@empresa.es con asunto `[lista-dev] build roto`?",
        options: [
            "En Listas.dev",
            "En Importante",
            "En Listas.dev y en Importante",
            "En INBOX"
        ],
        correct: 0,
        justification: "La primera condición se cumple, así que se ejecuta su bloque y no se evalúa el `elsif`. Al ejecutarse `fileinto` se cancela el `keep` implícito."
    },
    {
        objetivo: "211.2",
        text: "¿Qué prueba Sieve coincide con cualquier remitente del dominio `proveedor.com`, sea cual sea la parte local?",
        options: [
            "address :domain :is \"from\" \"proveedor.com\"",
            "address :localpart :is \"from\" \"proveedor.com\"",
            "header :is \"from\" \"proveedor.com\"",
            "envelope :all :is \"to\" \"proveedor.com\""
        ],
        correct: 0,
        justification: "La prueba `address` permite comparar solo una parte de la dirección: `:domain`, `:localpart` o `:all`. `header :is` compararía la cabecera completa."
    },
    {
        objetivo: "211.2",
        text: "¿En qué se diferencia la prueba Sieve `envelope` de `address`?",
        options: [
            "`envelope` analiza el remitente y destinatario del sobre SMTP (MAIL FROM / RCPT TO) y requiere `require \"envelope\";`",
            "`envelope` compara el tamaño del mensaje",
            "`envelope` solo funciona con cabeceras Received",
            "No hay diferencia; son sinónimos"
        ],
        correct: 0,
        justification: "`address` trabaja sobre cabeceras como From o To, que pueden no coincidir con el sobre (listas, Bcc). `envelope` usa los datos del sobre SMTP y es una extensión opcional."
    },
    {
        objetivo: "211.2",
        text: "¿Cuándo se cumple la condición `if allof (exists \"X-Spam-Flag\", size :over 100K)`?",
        options: [
            "Cuando existe la cabecera X-Spam-Flag o el mensaje supera 100 KB",
            "Cuando existe la cabecera X-Spam-Flag y además el mensaje supera 100 KB",
            "Cuando no existe la cabecera y el mensaje es menor de 100 KB",
            "Siempre, porque `exists` devuelve verdadero para cualquier cabecera"
        ],
        correct: 1,
        justification: "`allof` es un AND lógico y `anyof` un OR; `not` niega una prueba. `exists` comprueba la presencia de una cabecera."
    },
    {
        objetivo: "211.2",
        text: "¿Qué prueba Sieve detecta un asunto que contenga la palabra `factura` en cualquier posición usando comodines?",
        options: [
            "header :matches \"Subject\" \"*factura*\"",
            "header :is \"Subject\" \"*factura*\"",
            "header :matches \"Subject\" \"%factura%\"",
            "header :contains \"Subject\" \"*factura*\""
        ],
        correct: 0,
        justification: "`:matches` interpreta `*` (cualquier secuencia) y `?` (un carácter). `:is` y `:contains` tratan el asterisco como carácter literal (`:contains \"factura\"` también serviría, pero sin asteriscos)."
    },
    {
        objetivo: "211.2",
        text: "Un usuario quiere reenviar todos sus mensajes a otra cuenta y conservar además una copia en su buzón. ¿Qué script Sieve es correcto?",
        options: [
            "redirect \"otra@ejemplo.org\"; keep;",
            "redirect \"otra@ejemplo.org\";",
            "fileinto \"otra@ejemplo.org\";",
            "redirect \"otra@ejemplo.org\"; discard;"
        ],
        correct: 0,
        justification: "`redirect` cancela el `keep` implícito, por lo que sin un `keep` explícito el mensaje no quedaría en el buzón local (alternativa: `redirect :copy` con la extensión copy)."
    },
    {
        objetivo: "211.2",
        text: "¿Qué diferencia hay entre las acciones Sieve `reject` y `discard`?",
        options: [
            "`reject` rechaza el mensaje notificando al remitente; `discard` lo elimina en silencio",
            "`discard` notifica al remitente; `reject` lo elimina en silencio",
            "Ambas guardan el mensaje en la carpeta Trash",
            "`reject` solo funciona en procmail"
        ],
        correct: 0,
        justification: "`reject` (extensión que requiere `require \"reject\";`) devuelve una notificación con el texto indicado. `discard` es del núcleo y no avisa a nadie."
    },
    {
        objetivo: "211.2",
        text: "Con la extensión vacation de Dovecot activa y `vacation :days 3 ...`, un mismo remitente envía 5 mensajes en un día. ¿Cuántas respuestas automáticas recibe?",
        options: [
            "Cinco, una por mensaje",
            "Una, porque no se le vuelve a responder hasta pasados 3 días",
            "Ninguna, porque :days retrasa la primera respuesta 3 días",
            "Tres, una por cada día configurado"
        ],
        correct: 1,
        justification: "vacation lleva un registro de remitentes respondidos y no repite la respuesta dentro del periodo de `:days`. Tampoco responde a listas de correo ni a mensajes automáticos."
    },
    {
        objetivo: "211.2",
        tipo: "texto",
        text: "Escribe el número de puerto TCP estándar del protocolo ManageSieve, que permite a los clientes subir y activar scripts Sieve en Dovecot Pigeonhole.",
        answers: ["4190"],
        justification: "ManageSieve (RFC 5804) usa el puerto 4190. Se activa añadiendo `sieve` a `protocols` en Dovecot."
    },
    {
        objetivo: "211.2",
        text: "En una configuración típica de Dovecot Pigeonhole, ¿qué fichero contiene (o enlaza a) el script Sieve activo del usuario?",
        options: [
            "~/.dovecot.sieve",
            "~/.procmailrc",
            "/etc/dovecot/sieve.conf",
            "~/.forward"
        ],
        correct: 0,
        justification: "Por defecto Pigeonhole usa `~/.dovecot.sieve`, normalmente un enlace simbólico al script activo dentro de `~/sieve/`. Sieve lo ejecuta el LDA o LMTP de Dovecot con `mail_plugins = $mail_plugins sieve`."
    },
    {
        objetivo: "211.2",
        text: "¿Qué hace esta receta de procmail?\n```bash\n:0:\n* ^From:.*boletin@\nboletines\n```",
        options: [
            "Reenvía a la dirección boletines los mensajes de boletin@",
            "Guarda en la carpeta `boletines` (dentro de $MAILDIR) los mensajes cuya cabecera From contiene boletin@, usando un fichero de bloqueo",
            "Borra los mensajes de boletin@",
            "Ejecuta el programa boletines con cada mensaje"
        ],
        correct: 1,
        justification: "Las líneas `*` son condiciones (expresiones regulares sobre la cabecera por defecto) y la línea de acción sin prefijo es una carpeta. `!` reenviaría y `|` pasaría a un programa."
    },
    {
        objetivo: "211.2",
        text: "En procmail, ¿qué hace la receta siguiente?\n```bash\n:0c\n! copia@ejemplo.org\n```",
        options: [
            "Reenvía una copia a copia@ejemplo.org y continúa procesando el mensaje con las recetas siguientes",
            "Reenvía el mensaje y detiene el procesamiento",
            "Guarda el mensaje en una carpeta llamada `! copia@ejemplo.org`",
            "Compara el cuerpo del mensaje con copia@ejemplo.org"
        ],
        correct: 0,
        justification: "El flag `c` (carbon copy) hace que la receta trabaje sobre una copia, así que la entrega no termina ahí. La acción `!` reenvía a las direcciones indicadas."
    },
    {
        objetivo: "211.2",
        tipo: "texto",
        text: "Escribe el nombre del fichero de configuración personal de procmail que se encuentra en el directorio home de cada usuario.",
        answers: [".procmailrc", "~/.procmailrc", "$HOME/.procmailrc"],
        justification: "procmail lee `~/.procmailrc` (y la configuración global `/etc/procmailrc`). En Postfix se usa como agente de entrega con `mailbox_command = /usr/bin/procmail`."
    },

    // --- 211.3 Acceso al buzón ---
    {
        objetivo: "211.3",
        text: "Quieres que Dovecot deje de ofrecer POP3 y solo sirva IMAP. ¿Qué ajuste modificas?",
        options: [
            "protocols = imap",
            "listen = imap",
            "service pop3 { enable = no }",
            "mail_location = imap"
        ],
        correct: 0,
        justification: "`protocols` enumera los protocolos que sirve Dovecot (imap, pop3, lmtp, sieve). `listen` define las direcciones IP de escucha."
    },
    {
        objetivo: "211.3",
        text: "En `mail_location = mbox:~/mail:INBOX=/var/mail/%u`, ¿qué representa `%u`?",
        options: [
            "El UID numérico del usuario",
            "El nombre de usuario",
            "El dominio del usuario",
            "El directorio home del usuario"
        ],
        correct: 1,
        justification: "`%u` se sustituye por el nombre de usuario completo, `%n` por la parte local, `%d` por el dominio y `~` por el home."
    },
    {
        objetivo: "211.3",
        text: "En Dovecot 2.3, ¿qué efecto tiene `disable_plaintext_auth = yes`?",
        options: [
            "Prohíbe cualquier autenticación con contraseña",
            "Rechaza la autenticación en texto plano salvo que la conexión esté cifrada con TLS (o sea local)",
            "Obliga a cifrar las contraseñas almacenadas",
            "Desactiva los puertos 143 y 110"
        ],
        correct: 1,
        justification: "Con este ajuste, los mecanismos PLAIN/LOGIN solo se aceptan sobre TLS o desde localhost. En Dovecot 2.4 se sustituye por `auth_allow_cleartext`."
    },
    {
        objetivo: "211.3",
        text: "¿Qué significa `ssl = required` en la configuración de Dovecot?",
        options: [
            "Que TLS es obligatorio: los clientes deben usar STARTTLS o puertos con TLS implícito antes de autenticarse",
            "Que se desactiva TLS",
            "Que TLS se ofrece pero es opcional para autenticarse en claro",
            "Que el certificado debe estar firmado por una CA pública"
        ],
        correct: 0,
        justification: "`ssl = yes` ofrece TLS, `ssl = required` lo exige para autenticarse y `ssl = no` lo desactiva."
    },
    {
        objetivo: "211.3",
        text: "Un usuario no puede iniciar sesión por IMAP. ¿Qué comando comprueba directamente contra el servicio de autenticación de Dovecot si sus credenciales son válidas?",
        options: [
            "doveadm auth test ana",
            "doveconf -n ana",
            "doveadm who ana",
            "dovecot --test-user ana"
        ],
        correct: 0,
        justification: "`doveadm auth test usuario [contraseña]` realiza una autenticación de prueba. `doveadm who` lista las sesiones activas y `doveconf` solo trata la configuración."
    },
    {
        objetivo: "211.3",
        text: "¿Qué comando lista las carpetas (buzones) IMAP del usuario `ana`?",
        options: [
            "doveadm mailbox list -u ana",
            "doveadm user list ana",
            "doveconf mailbox ana",
            "doveadm fetch -u ana folders"
        ],
        correct: 0,
        justification: "`doveadm mailbox list -u usuario` muestra sus buzones. `doveadm user` muestra la información de usuario (uid, home, mail) obtenida de userdb."
    },
    {
        objetivo: "211.3",
        text: "Para dar de alta un usuario en un fichero passwd-file de Dovecot necesitas el hash de su contraseña. ¿Qué comando lo genera?",
        options: [
            "doveadm pw -s SHA512-CRYPT",
            "doveconf -p SHA512-CRYPT",
            "dovecot --hash SHA512",
            "doveadm auth hash SHA512"
        ],
        correct: 0,
        justification: "`doveadm pw` pide la contraseña y devuelve el hash con el prefijo del esquema, por ejemplo `{SHA512-CRYPT}$6$...`."
    },
    {
        objetivo: "211.3",
        text: "Con el plugin quota de Dovecot activo, ¿qué comando muestra el uso y el límite de cuota del usuario `luis`?",
        options: [
            "doveadm quota get -u luis",
            "quota -u luis",
            "doveconf quota luis",
            "postconf -q luis"
        ],
        correct: 0,
        justification: "`doveadm quota get -u usuario` muestra almacenamiento y número de mensajes frente a sus límites; `doveadm quota recalc` recalcula el uso. `quota` consulta cuotas de disco del sistema de ficheros, no las de Dovecot."
    },
    {
        objetivo: "211.3",
        text: "¿Qué muestra `doveconf mail_location`?",
        options: [
            "El valor efectivo de ese ajuste concreto",
            "Todos los buzones de todos los usuarios",
            "Un error, porque doveconf solo admite `-n`",
            "La ruta del fichero donde está definido el ajuste"
        ],
        correct: 0,
        justification: "doveconf acepta nombres de ajustes como argumento y muestra solo su valor, por ejemplo `mail_location = maildir:~/Maildir`."
    },
    {
        objetivo: "211.3",
        text: "En Dovecot 2.3, ¿qué ajuste de `10-ssl.conf` impide que los clientes negocien versiones de TLS anteriores a 1.2?",
        options: [
            "ssl_min_protocol = TLSv1.2",
            "ssl_protocols = !SSLv3",
            "ssl_cipher_list = TLSv1.2",
            "ssl_prefer_server_ciphers = TLSv1.2"
        ],
        correct: 0,
        justification: "`ssl_min_protocol` fija la versión mínima (en 2.3 sustituyó a `ssl_protocols`). `ssl_cipher_list` controla los cifrados, no la versión del protocolo."
    },
    {
        objetivo: "211.3",
        text: "En un servidor con Courier, ¿qué utilidad se usa para crear la estructura de un buzón nuevo (directorios cur, new y tmp)?",
        options: [
            "maildirmake",
            "mkmaildir",
            "doveadm mailbox create",
            "courier-mkbox"
        ],
        correct: 0,
        justification: "`maildirmake ~/Maildir` crea un Maildir válido. Courier autentica mediante courier-authlib (authdaemond, configurado en authdaemonrc)."
    },
    {
        objetivo: "211.3",
        text: "¿Qué DOS afirmaciones sobre IMAP y POP3 son correctas? (Elige DOS)",
        options: [
            "IMAP mantiene los mensajes y carpetas en el servidor, permitiendo acceder desde varios dispositivos",
            "POP3 suele descargar los mensajes al cliente y borrarlos del servidor",
            "POP3 permite gestionar carpetas en el servidor igual que IMAP",
            "IMAP solo funciona con buzones mbox",
            "POP3 usa por defecto el puerto 143"
        ],
        correct: [0, 1],
        justification: "IMAP está pensado para trabajar en el servidor con varias carpetas; POP3 solo accede a la bandeja de entrada y normalmente descarga y borra. POP3 usa el puerto 110 e IMAP el 143."
    }
]);
