registrarResumen(7, {
    intro: "Servicios de correo electrónico en Linux: cómo viaja un mensaje (MUA, MTA, MDA), el protocolo SMTP y sus puertos, el MTA Postfix (con Sendmail y Exim como alternativas que hay que conocer), el filtrado de la entrega con Sieve y Procmail, y el acceso a buzones por POP3/IMAP con Dovecot y Courier. Pertenece al examen 202 (objetivos 211.1, 211.2 y 211.3, peso total 8), lo que supone unas 5-6 preguntas, casi la mitad sobre Postfix y SMTP.",
    secciones: [
        {
            titulo: "El recorrido de un mensaje: MUA, MTA y MDA",
            objetivo: "211.1",
            bloques: [
                "El correo en Linux es modular: cada pieza hace una cosa. Hay que saber identificar qué programa cumple cada papel, porque el examen pregunta mucho \"¿qué tipo de agente es X?\".",
                { tabla: { cabecera: ["Agente", "Función", "Ejemplos"], filas: [
                    ["MUA (Mail User Agent)", "Cliente que redacta y lee correo", "Thunderbird, mutt, `mail`, Evolution"],
                    ["MTA (Mail Transfer Agent)", "Acepta, encamina y transmite correo entre servidores por SMTP", "Postfix, Sendmail, Exim, qmail"],
                    ["MDA (Mail Delivery Agent)", "Deposita el mensaje en el buzón local, a veces filtrando", "`local` de Postfix, Procmail, Dovecot LDA/LMTP, binmail"],
                    ["Servidor de acceso (MAA)", "Publica el buzón por POP3/IMAP para que lo lea el MUA", "Dovecot, Courier"]
                ] } },
                { codigo: "MUA emisor --SMTP 587--> MTA origen --SMTP 25--> MTA destino (MX)\n   --> MDA (+ Sieve/Procmail) --> buzón mbox/Maildir\n   --> Dovecot/Courier (IMAP 143/993, POP3 110/995) --> MUA receptor" },
                { clave: "Cadena a memorizar: MUA redacta, MTA transfiere, MDA entrega, mbox/Maildir almacena, Dovecot/Courier sirve por IMAP/POP3, MUA lee. SMTP solo envía/transporta; POP3 e IMAP solo leen. Un MTA no es un servidor IMAP." }
            ]
        },
        {
            titulo: "Direcciones, MX, puertos, TLS y relay",
            objetivo: "211.1",
            bloques: [
                "Una dirección tiene la forma `usuario@dominio`. El MTA mira el dominio: si es local (está en `mydestination`) entrega aquí; si no, busca los registros MX del dominio en DNS y conecta con el de menor prioridad numérica que responda.",
                { lista: [
                    "Sobre SMTP (envelope): `MAIL FROM` y `RCPT TO`. Es lo que usa el MTA para encaminar.",
                    "Cabeceras del mensaje: `From:`, `To:`, `Subject:`, `Date:`, `Received:`. Las ve el usuario y no tienen por qué coincidir con el sobre (Bcc, listas, spam).",
                    "Estructura: cabeceras, una línea en blanco y el cuerpo. MIME permite adjuntos, varias partes y codificaciones.",
                    "MX: menor número = mayor preferencia. Si un dominio no tiene MX, el MTA intenta su registro A/AAAA."
                ] },
                { codigo: "dig MX ejemplo.test +short      # 10 mail1.ejemplo.test. / 20 mail2.ejemplo.test.\nhost -t MX ejemplo.test\ndig A mail1.ejemplo.test" },
                { aviso: "SPF, DKIM y DMARC (registros TXT) son la autenticación de dominios actual. No están en los objetivos, pero conviene saber que existen y que no son parte de SMTP en sí." },
                { tabla: { cabecera: ["Servicio", "Puerto", "Uso"], filas: [
                    ["SMTP", "25/tcp", "Intercambio entre MTAs"],
                    ["Submission", "587/tcp", "Envío desde clientes, autenticado y con STARTTLS"],
                    ["SMTPS (submissions)", "465/tcp", "Envío desde clientes con TLS implícito"],
                    ["POP3 / POP3S", "110 / 995", "Descarga de buzón; 995 con TLS implícito"],
                    ["IMAP / IMAPS", "143 / 993", "Acceso a buzón en servidor; 993 con TLS implícito"],
                    ["ManageSieve", "4190/tcp", "Subir scripts Sieve al servidor (Dovecot Pigeonhole)"]
                ] } },
                "STARTTLS empieza la conexión en claro y la eleva a TLS si el servidor anuncia la extensión; TLS implícito cifra desde el primer byte. TLS protege el transporte entre dos saltos, no cifra el mensaje de extremo a extremo.",
                "Relay: reenviar correo hacia un dominio que no es local. Un open relay acepta reenviar de cualquiera a cualquiera y acaba en listas negras por spam. Se limita a redes de confianza (`mynetworks`) y usuarios autenticados (SASL).",
                { clave: "Puertos que caen seguro: 25, 587, 465, 110, 995, 143, 993. 4xx = temporal, 5xx = permanente. Open relay = error grave de configuración." }
            ]
        },
        {
            titulo: "SMTP: la conversación y los códigos de respuesta",
            objetivo: "211.1",
            bloques: [
                "SMTP es un protocolo de texto: se puede probar a mano con `telnet` o `nc` al puerto 25. Comandos básicos: `HELO`/`EHLO`, `MAIL FROM`, `RCPT TO` (uno por destinatario), `DATA`, `RSET`, `VRFY`, `EXPN`, `NOOP`, `HELP`, `QUIT`.",
                { codigo: "$ nc mail.ejemplo.test 25\n220 mail.ejemplo.test ESMTP Postfix\nEHLO cliente.ejemplo.test        # EHLO = ESMTP: el servidor lista extensiones\n250-PIPELINING\n250-STARTTLS\n250 8BITMIME\nMAIL FROM:<alice@ejemplo.test>\n250 2.1.0 Ok\nRCPT TO:<bob@ejemplo.test>\n250 2.1.5 Ok\nDATA\n354 End data with <CR><LF>.<CR><LF>\nSubject: Prueba\n\nHola Bob\n.                                # una línea con solo un punto termina DATA\n250 2.0.0 Ok: queued as 4F2A81C0\nQUIT\n221 2.0.0 Bye" },
                { tabla: { cabecera: ["Código", "Significado"], filas: [
                    ["2xx", "Éxito (220 servicio listo, 221 cierre, 250 OK)"],
                    ["3xx", "Falta información (354 empieza a enviar DATA)"],
                    ["4xx", "Error temporal, se reintenta (421 servicio no disponible, 450 buzón ocupado)"],
                    ["5xx", "Error permanente, se devuelve (550 buzón inexistente/rechazado, 554 transacción fallida)"]
                ] } },
                "ESMTP (EHLO) permite anunciar extensiones: `AUTH` (autenticación SASL), `STARTTLS`, `SIZE`, `8BITMIME`, `PIPELINING`. `VRFY` y `EXPN` revelan usuarios y alias, por eso suelen desactivarse (`disable_vrfy_command = yes` en Postfix).",
                { codigo: "openssl s_client -starttls smtp -connect mail.ejemplo.test:587   # probar STARTTLS\nopenssl s_client -connect mail.ejemplo.test:465                   # TLS implícito\nss -tlnp | grep -E ':(25|465|587) '" },
                { clave: "Diferencia sobre/cabecera, 4xx frente a 5xx, que DATA acaba con una línea con un único punto y que EHLO (no HELO) es lo que muestra STARTTLS y AUTH." }
            ]
        },
        {
            titulo: "Postfix: arquitectura y procesos",
            objetivo: "211.1",
            bloques: [
                "Postfix es el MTA de referencia del objetivo 211.1. A diferencia de Sendmail (un único binario grande), está dividido en pequeños procesos con pocos privilegios, coordinados por `master`.",
                { tabla: { cabecera: ["Proceso", "Función"], filas: [
                    ["master", "Demonio principal: arranca y vigila al resto (según master.cf)"],
                    ["smtpd", "Recibe correo por SMTP de la red"],
                    ["pickup", "Recoge el correo enviado localmente (directorio maildrop vía `postdrop`)"],
                    ["cleanup", "Normaliza cabeceras, aplica reescrituras y mete el mensaje en la cola incoming"],
                    ["qmgr", "Gestor de colas: decide a quién y cuándo se entrega"],
                    ["smtp / lmtp", "Entrega a otros servidores (o por LMTP a Dovecot)"],
                    ["local / virtual", "Entrega en buzones locales / de dominios virtuales"],
                    ["bounce / defer", "Genera avisos de no entrega"]
                ] } },
                "Colas bajo `/var/spool/postfix/`: `maildrop`, `incoming`, `active`, `deferred` (pendientes de reintento), `hold` (retenidos por el administrador), `corrupt`. Un mensaje en deferred no se ha perdido: se reintentará hasta `maximal_queue_lifetime` (5 días por defecto).",
                { aviso: "Postfix trabaja normalmente dentro de un chroot en /var/spool/postfix (columna chroot de master.cf). Por eso a veces hay copias de /etc/resolv.conf y /etc/hosts dentro de /var/spool/postfix/etc." }
            ]
        },
        {
            titulo: "Postfix: main.cf, master.cf y TLS",
            objetivo: "211.1",
            bloques: [
                "`/etc/postfix/main.cf` contiene parámetros globales `nombre = valor` (se pueden referenciar con `$nombre`). `/etc/postfix/master.cf` define los servicios (smtp, submission, pickup...) y cómo se lanzan: tipo, privado, chroot, número de procesos, comando y opciones `-o`.",
                { codigo: "# /etc/postfix/main.cf (ejemplo de laboratorio)\nmyhostname = mail.ejemplo.test          # FQDN del servidor\nmydomain = ejemplo.test\nmyorigin = $mydomain                    # dominio que se añade al remitente local\nmydestination = $myhostname, localhost.$mydomain, localhost, $mydomain   # dominios que se entregan aquí\ninet_interfaces = all                   # en qué interfaces escucha smtpd\nmynetworks = 127.0.0.0/8, 192.168.10.0/24   # clientes de confianza que pueden hacer relay\nrelayhost = [smtp.isp.test]:587         # smarthost para todo el correo saliente\nhome_mailbox = Maildir/                 # entrega en ~/Maildir en vez de /var/mail\nalias_maps = hash:/etc/aliases\nmessage_size_limit = 20480000           # tamaño máximo de mensaje (bytes)\nmailbox_size_limit = 51200000           # cuota simple de buzón mbox (bytes)\nsmtpd_relay_restrictions = permit_mynetworks, permit_sasl_authenticated, reject_unauth_destination" },
                { codigo: "# /etc/postfix/master.cf\n# service type  private unpriv chroot wakeup maxproc command\nsmtp       inet  n       -       y       -       -       smtpd\nsubmission inet  n       -       y       -       -       smtpd\n  -o smtpd_tls_security_level=encrypt\n  -o smtpd_sasl_auth_enable=yes" },
                { codigo: "postconf -n                 # solo parámetros distintos del valor por defecto\npostconf -d myhostname      # valor por defecto de un parámetro\npostconf -e 'relayhost = [smtp.isp.test]:587'   # modificar main.cf desde la línea de órdenes\npostfix check               # comprobar configuración y permisos\npostfix reload              # releer configuración (o systemctl reload postfix)\npostfix start | stop" },
                { clave: "main.cf = parámetros globales; master.cf = servicios/procesos. Parámetros típicos de pregunta: myhostname, mydomain, myorigin, mydestination, mynetworks, relayhost, inet_interfaces. Tras editar: postfix reload (o kill -HUP al master)." },
                "TLS básico. Los parámetros que empiezan por `smtpd_` afectan al Postfix servidor (correo entrante) y los que empiezan por `smtp_` al Postfix cliente (cuando entrega a otros MTAs). Es un detalle muy preguntable.",
                { codigo: "# Lado servidor (recibir)\nsmtpd_tls_cert_file = /etc/ssl/certs/mail.pem\nsmtpd_tls_key_file  = /etc/ssl/private/mail.key\nsmtpd_tls_security_level = may        # may = STARTTLS opcional; encrypt = obligatorio\nsmtpd_tls_auth_only = yes             # solo AUTH tras STARTTLS\nsmtpd_tls_loglevel = 1\n# Lado cliente (enviar a otros MTAs)\nsmtp_tls_security_level = may\nsmtp_tls_CAfile = /etc/ssl/certs/ca-certificates.crt" },
                { aviso: "`smtpd_use_tls = yes` y `smtpd_enforce_tls` son los parámetros antiguos (legacy). Los actuales son `smtpd_tls_security_level` y `smtp_tls_security_level` (none/may/encrypt). En el puerto 25 entre MTAs no se debe exigir encrypt: usa may." }
            ]
        },
        {
            titulo: "Alias, dominios virtuales y tablas de búsqueda",
            objetivo: "211.1",
            bloques: [
                "`/etc/aliases` redirige nombres locales a otros usuarios, listas, ficheros o programas. Tras editarlo hay que reconstruir la base de datos (`/etc/aliases.db`) con `newaliases` (o `postalias /etc/aliases`). `~/.forward` permite al propio usuario reenviar su correo.",
                { codigo: "# /etc/aliases\npostmaster: root\nroot:       admin\nsoporte:    ana, luis              # lista de distribución\nbackup:     /var/backups/mail.mbox  # a un fichero\nalertas:    \"|/usr/local/bin/ticket\" # a un programa\n\nnewaliases                         # reconstruye aliases.db" },
                "Dominios virtuales: permiten aceptar correo de dominios que no están en `mydestination`.",
                { lista: [
                    "Alias virtuales: `virtual_alias_domains` + `virtual_alias_maps = hash:/etc/postfix/virtual`. Cada dirección se reescribe a una cuenta real o a otra dirección.",
                    "Buzones virtuales: `virtual_mailbox_domains`, `virtual_mailbox_maps`, `virtual_mailbox_base` (usuarios sin cuenta UNIX, entrega con el agente `virtual` o LMTP a Dovecot).",
                    "Tipos de tabla: `hash:` y `lmdb:` (ficheros compilados con postmap), `regexp:`, `pcre:`, `ldap:`, `mysql:`.",
                    "Otras tablas: `transport` (por dónde se entrega cada dominio), `canonical` (reescritura de direcciones), `access` (aceptar/rechazar por cliente o remitente)."
                ] },
                { codigo: "# /etc/postfix/virtual\ninfo@tienda.test     ana\nventas@tienda.test   luis@ejemplo.test\n@tienda.test         admin               # catch-all\n\npostmap /etc/postfix/virtual        # genera virtual.db\npostmap -q info@tienda.test hash:/etc/postfix/virtual   # consultar\npostfix reload" },
                { clave: "Cambias /etc/aliases: newaliases. Cambias una tabla hash de Postfix (virtual, transport, access): postmap fichero. Olvidarlo es la trampa clásica." }
            ]
        },
        {
            titulo: "Colas, emulación de sendmail y logs",
            objetivo: "211.1",
            bloques: [
                "Todos los MTAs instalan un `/usr/sbin/sendmail` compatible (capa de emulación de Sendmail), junto con `mailq` y `newaliases`. Que exista el comando `sendmail` no significa que el MTA sea Sendmail.",
                { codigo: "mailq                       # = postqueue -p = sendmail -bp: listar cola\npostqueue -p                # listar cola de Postfix\npostqueue -f                # = sendmail -q: reintentar ya toda la cola\npostqueue -s ejemplo.test   # reintentar solo un destino\npostsuper -d 4F2A81C0       # borrar un mensaje por ID\npostsuper -d ALL deferred   # vaciar la cola deferred (cuidado)\npostsuper -h ID / -H ID     # retener (hold) / liberar\npostcat -q 4F2A81C0         # ver el contenido de un mensaje en cola\nqshape deferred             # resumen de la cola por dominio\nsendmail -bv usuario        # comprobar cómo se resolvería una dirección\necho 'cuerpo' | mail -s 'prueba' bob@ejemplo.test" },
                "Logs: en Debian/Ubuntu `/var/log/mail.log` (y `mail.err`, `mail.warn`); en RHEL `/var/log/maillog`. Los genera syslog con la facility `mail`. En sistemas con systemd también `journalctl -u postfix`.",
                { codigo: "tail -f /var/log/mail.log\ngrep 4F2A81C0 /var/log/mail.log      # seguir un mensaje por su queue ID\njournalctl -u postfix --since today\npflogsumm /var/log/mail.log          # informe resumen (si está instalado)" },
                { clave: "mailq, postqueue -p y sendmail -bp hacen lo mismo. postqueue -f fuerza el reintento; postsuper -d borra. Logs en /var/log/mail.log o /var/log/maillog." }
            ]
        },
        {
            titulo: "Sendmail y Exim (conocer)",
            objetivo: "211.1",
            bloques: [
                "Sendmail es el MTA clásico: un solo binario con reglas de reescritura muy crípticas en `/etc/mail/sendmail.cf`. Ese fichero no se edita a mano: se escribe `sendmail.mc` con macros y se genera con el preprocesador `m4`.",
                { codigo: "cd /etc/mail\nm4 sendmail.mc > sendmail.cf      # o simplemente: make\nmakemap hash access < access       # tablas: access, virtusertable, mailertable\nsystemctl restart sendmail\nsendmail -bp                       # ver cola\nsendmail -q                        # procesar cola" },
                { lista: [
                    "Macros m4 de sendmail.mc: `define`, `DOMAIN`, `FEATURE`, `MAILER`, `MASQUERADE_AS`, `OSTYPE`.",
                    "Ficheros en /etc/mail: `access` (permitir relay/rechazar), `virtusertable` (direcciones virtuales), `mailertable` (enrutado por dominio), `domaintable`, `local-host-names` (dominios locales), `relay-domains`.",
                    "Sintaxis de sendmail.cf por letra inicial: C clases, D macros, F clases desde fichero, H cabeceras, K bases de datos, M mailers, O opciones, P precedencia, R reglas, S conjuntos de reglas.",
                    "Cola: `/var/spool/mqueue`."
                ] },
                "Exim (Experimental Internet Mailer) sigue el modelo monolítico de Sendmail pero con un único fichero de configuración legible, dividido en secciones (main, acl, routers, transports, retry, rewrite, authenticators). Es el MTA por defecto en Debian.",
                { codigo: "exim -bp                  # listar cola (también mailq)\nexim -bt usuario@dominio  # probar cómo se enruta una dirección\nexim -bV                  # versión y configuración\n# Debian: /etc/exim4/update-exim4.conf.conf -> update-exim4.conf\n# Fichero: /etc/exim4/exim4.conf.template o /etc/exim/exim.conf" },
                { clave: "sendmail.mc (macros, editable) se convierte con m4 en sendmail.cf (operativo). Exim: un solo binario y un único fichero de configuración por secciones." }
            ]
        },
        {
            titulo: "Buzones locales: mbox y Maildir",
            objetivo: "211.2",
            bloques: [
                { tabla: { cabecera: ["", "mbox", "Maildir"], filas: [
                    ["Estructura", "Un único fichero por buzón", "Un fichero por mensaje"],
                    ["Ubicación típica", "/var/mail/usuario o /var/spool/mail/usuario", "~/Maildir/ con cur/, new/ y tmp/"],
                    ["Bloqueo", "Necesita bloqueo (lockfile)", "No necesita bloqueo, más robusto"],
                    ["En Postfix", "por defecto", "home_mailbox = Maildir/ (la barra final indica Maildir)"]
                ] } },
                "mbox y Maildir son formatos de almacenamiento, no protocolos. binmail (`/bin/mail`) es el MDA/cliente histórico de entrega local.",
                { aviso: "En Postfix `home_mailbox = Mailbox` entrega en mbox dentro del home; `home_mailbox = Maildir/` (con barra final) en Maildir. Sin barra final se trata como un fichero mbox." }
            ]
        },
        {
            titulo: "Sieve: sintaxis, pruebas y acciones",
            objetivo: "211.2",
            bloques: [
                "Sieve (RFC 5228) es un lenguaje de filtrado declarativo y seguro: no puede ejecutar programas. Lo ejecuta el MDA (en Linux, Dovecot con el plugin Pigeonhole, durante la entrega por LDA o LMTP). Cada script declara con `require` las extensiones que usa.",
                { codigo: 'require ["fileinto", "reject", "vacation", "envelope"];\n\n# Por remitente (address compara solo la dirección, no el nombre)\nif address :is "from" "jefe@ejemplo.test" {\n    fileinto "Jefe";\n    stop;                          # no seguir evaluando reglas\n}\n# Por cabecera, con comodines\nif header :matches "Subject" "*[SPAM]*" { discard; stop; }\n# Por tamaño\nif size :over 10M { reject "Mensaje demasiado grande"; stop; }\n# Varias condiciones: allof = AND, anyof = OR, not = negación\nif anyof (header :contains "List-Id" "linux", address :domain "to" "lists.test") {\n    fileinto "Listas";\n}\n# Por destinatario del sobre\nif envelope :localpart :is "to" "ventas" { redirect "comercial@ejemplo.test"; }\n# keep: guardar en INBOX (acción implícita si no se hace nada)\nkeep;' },
                { tabla: { cabecera: ["Elemento", "Valores"], filas: [
                    ["Pruebas", "`header`, `address`, `envelope`, `size`, `exists`, `true`, `false`, `allof`, `anyof`, `not`"],
                    ["Comparadores (match types)", "`:is` (exacto), `:contains` (subcadena), `:matches` (comodines * y ?), `:regex` (extensión regex)"],
                    ["Partes de dirección", "`:all` (por defecto), `:localpart`, `:domain`"],
                    ["Tamaño", "`:over` y `:under`, con sufijos K, M, G"],
                    ["Acciones", "`keep`, `fileinto` (a carpeta), `redirect` (reenviar), `reject` (rechazar con mensaje al remitente), `discard` (tirar en silencio), `stop` (terminar)"]
                ] } },
                "Extensión vacation (autorespuesta), incluida en Pigeonhole de Dovecot. Solo responde una vez cada `:days` días al mismo remitente para evitar bucles.",
                { codigo: 'require "vacation";\nvacation :days 7 :subject "Fuera de la oficina"\n    :addresses ["ana@ejemplo.test"]\n    "Estoy de vacaciones hasta el lunes 12.";' },
                { codigo: "# Dovecot (conf.d/90-sieve.conf, Pigeonhole)\nplugin {\n  sieve = file:~/sieve;active=~/.dovecot.sieve   # script activo del usuario\n  sieve_default = /var/lib/dovecot/sieve/default.sieve\n}\nprotocol lda  { mail_plugins = $mail_plugins sieve }\nprotocol lmtp { mail_plugins = $mail_plugins sieve }\n\nsievec ~/.dovecot.sieve      # compilar/comprobar sintaxis" },
                { clave: "Distingue reject (avisa al remitente) de discard (silencioso); redirect (reenvía) de fileinto (mueve a carpeta); keep es la acción implícita. allof = Y, anyof = O. Toda extensión usada (fileinto, reject, vacation, regex...) debe ir en require." }
            ]
        },
        {
            titulo: "Procmail (conocer)",
            objetivo: "211.2",
            bloques: [
                "Procmail es el MDA/filtro clásico, hoy sin mantenimiento. Lee recetas de `/etc/procmailrc` (global) y `~/.procmailrc` (usuario). Postfix lo usa con `mailbox_command = /usr/bin/procmail`; también se invoca desde `~/.forward`.",
                { codigo: "# ~/.procmailrc\nMAILDIR=$HOME/Mail\nDEFAULT=$MAILDIR/inbox\nLOGFILE=$HOME/procmail.log\n\n:0:                          # receta; el segundo ':' pide fichero de bloqueo\n* ^Subject:.*factura          # condición: regex sobre cabeceras\nfacturas                      # acción: guardar en carpeta\n\n:0\n* ^From:.*jefe@ejemplo\\.test\n! ana@movil.test              # '!' reenvía a otra dirección\n\n:0c                           # 'c' = copia: sigue procesando\n| /usr/local/bin/registro     # '|' pasa el mensaje a un programa\n\n:0\n* ^X-Spam-Status: Yes\n/dev/null                     # descartar" },
                { tabla: { cabecera: ["", "Procmail", "Sieve"], filas: [
                    ["Tipo", "Recetas con regex, histórico", "Lenguaje declarativo estándar (RFC)"],
                    ["Ejecutar programas", "Sí (`|`)", "No (más seguro, apto para usuarios virtuales)"],
                    ["Fichero de usuario", "~/.procmailrc", "~/.dovecot.sieve (en Dovecot)"],
                    ["Quién lo ejecuta", "El propio procmail como MDA", "El MDA (Dovecot LDA/LMTP)"]
                ] } },
                { aviso: "Procmail no está mantenido desde 2001 y muchas distribuciones lo han retirado. Para el examen basta reconocer su sintaxis (:0, *, !, |) y saber que Sieve es la alternativa actual." }
            ]
        },
        {
            titulo: "POP3 e IMAP: protocolos de acceso",
            objetivo: "211.3",
            bloques: [
                "POP3 descarga los mensajes al cliente (y normalmente los borra del servidor). IMAP deja el correo en el servidor, con carpetas y estados sincronizados entre varios dispositivos.",
                { codigo: "# POP3 (respuestas +OK / -ERR)\nUSER alumno\nPASS secreto\nSTAT          # número de mensajes y tamaño total\nLIST          # número y tamaño de cada mensaje\nRETR 1        # descargar el mensaje 1\nDELE 1        # MARCAR para borrar (se borra al hacer QUIT)\nRSET          # quitar las marcas de borrado\nQUIT          # fase UPDATE: se aplican los borrados" },
                { codigo: '# IMAP: cada orden lleva una etiqueta (a001...) para casar la respuesta\na001 LOGIN alumno secreto\na002 LIST "" "*"\na003 SELECT INBOX            # EXAMINE = igual pero solo lectura\na004 FETCH 1 BODY[HEADER]\na005 SEARCH UNSEEN\na006 STORE 1 +FLAGS (\\Deleted)\na007 EXPUNGE                 # purga los marcados como \\Deleted\na008 LOGOUT' },
                { tabla: { cabecera: ["", "POP3", "IMAP"], filas: [
                    ["Modelo", "Descargar y (normalmente) borrar", "Trabajar sobre el servidor"],
                    ["Carpetas / flags", "No (solo INBOX)", "Sí: \\Seen, \\Answered, \\Flagged, \\Deleted, \\Draft"],
                    ["Varios dispositivos", "Mal", "Bien, estado sincronizado"],
                    ["Estados de sesión", "AUTHORIZATION, TRANSACTION, UPDATE", "Not authenticated, Authenticated, Selected, Logout"],
                    ["Puertos", "110 / 995", "143 / 993"]
                ] } },
                { clave: "En POP3, DELE solo marca: el borrado real ocurre en QUIT. En IMAP, \\Deleted marca y EXPUNGE purga." }
            ]
        },
        {
            titulo: "Dovecot: configuración, TLS, doveconf y doveadm",
            objetivo: "211.3",
            bloques: [
                "Dovecot es el servidor IMAP/POP3 más usado. Configuración en `/etc/dovecot/dovecot.conf`, que incluye los ficheros de `/etc/dovecot/conf.d/` (10-mail.conf, 10-auth.conf, 10-ssl.conf, 10-master.conf, 20-imap.conf, 90-sieve.conf...).",
                { codigo: "# /etc/dovecot/dovecot.conf + conf.d/\nprotocols = imap pop3 lmtp            # servicios activos\nlisten = *, ::                        # interfaces\nmail_location = maildir:~/Maildir     # o mbox:~/mail:INBOX=/var/mail/%u\ndisable_plaintext_auth = yes          # no permitir contraseñas en claro sin TLS\nauth_mechanisms = plain login\npassdb { driver = pam }               # cómo se validan las credenciales\nuserdb { driver = passwd }            # uid, gid y home del usuario\n\n# conf.d/10-ssl.conf\nssl = required                        # yes = permitido; required = obligatorio\nssl_cert = </etc/ssl/certs/dovecot.pem   # el '<' significa 'leer contenido del fichero'\nssl_key  = </etc/ssl/private/dovecot.pem\nssl_min_protocol = TLSv1.2" },
                { aviso: "Dovecot 2.4 (2025) ha renombrado bastantes opciones: `mail_location` pasa a `mail_driver`/`mail_path`, `ssl_cert` a `ssl_server_cert_file`, `disable_plaintext_auth` a `auth_allow_cleartext`. El examen (y casi toda la documentación) usa la sintaxis 2.3 mostrada arriba. En Dovecot 1.x el fichero era `/etc/dovecot.conf`." },
                "Para que Postfix entregue a través de Dovecot (y así se apliquen Sieve y las cuotas) se usa LMTP: `mailbox_transport = lmtp:unix:private/dovecot-lmtp` o `virtual_transport` para buzones virtuales. Dovecot también puede ofrecer autenticación SASL a Postfix (`smtpd_sasl_type = dovecot`).",
                { clave: "protocols = qué servicios ofrece; mail_location = formato y ruta de buzones; passdb = comprobar contraseña; userdb = datos del usuario; ssl = yes/required con ssl_cert y ssl_key." },
                "Administración: `doveconf` muestra la configuración efectiva; `doveadm` administra el servidor de buzones (usuarios, buzones, procesos, cuotas). No confundir con `postqueue`, que administra la cola del MTA.",
                { codigo: "doveconf -n                      # solo lo que difiere de los valores por defecto\ndoveconf mail_location           # valor de un parámetro concreto\ndoveadm reload                   # releer configuración\ndoveadm who                      # sesiones activas\ndoveadm user ana                 # datos userdb del usuario\ndoveadm auth test ana            # probar autenticación\ndoveadm mailbox list -u ana\ndoveadm search -u ana mailbox INBOX SEEN\ndoveadm expunge -u ana mailbox Trash savedbefore 30d\ndoveadm quota get -u ana\ndoveadm force-resync -u ana INBOX   # reparar índices\ndoveadm pw -s SHA512-CRYPT       # generar hash de contraseña\ndoveadm log errors               # últimos errores" },
                "Otros subcomandos a reconocer: `fetch`, `copy`, `move`, `sync`, `backup`, `index`, `kick` (expulsar sesiones), `stop`.",
                { clave: "doveconf -n es el equivalente de postconf -n. doveadm actúa sobre buzones y usuarios de Dovecot, no sobre la cola de correo." }
            ]
        },
        {
            titulo: "Courier (conocer)",
            objetivo: "211.3",
            bloques: [
                "Courier es una suite de correo (MTA incluido) que se usa sobre todo como servidor IMAP/POP3 sobre buzones Maildir (no soporta mbox). Configuración en `/etc/courier/`.",
                { lista: [
                    "`authdaemonrc`: módulos de autenticación (`authmodulelist`: authpam, authldap, authmysql...). Demonio `authdaemond`.",
                    "`imapd`, `imapd-ssl`, `pop3d`, `pop3d-ssl`: configuración de cada servicio.",
                    "Parámetros: `ADDRESS` (IP de escucha, 0 = todas), `PORT`, `MAXDAEMONS` (procesos máximos), `MAXPERIP` (conexiones por IP), `MAILDIRPATH` (ruta del Maildir), `TLS_CERTFILE`.",
                    "Utilidad `maildirmake` para crear Maildirs; `courier-imap` como nombre de servicio habitual."
                ] },
                { codigo: "systemctl status courier-imap courier-authdaemon\nmaildirmake ~/Maildir\nss -tln | grep -E ':(110|143|993|995) '" },
                { aviso: "Courier está prácticamente en desuso frente a Dovecot; las preguntas suelen ser de reconocimiento (que es IMAP/POP3, que usa Maildir y authdaemonrc)." }
            ]
        },
        {
            titulo: "Diagnóstico por capas: por qué no llega un correo",
            objetivo: "211.1",
            bloques: [
                "Primero hay que saber si falla la transferencia (MTA) o el acceso (IMAP/POP3). Que el usuario no vea el mensaje no significa que no haya llegado.",
                { lista: [
                    "No sale correo: DNS/MX del destino, conectividad al puerto 25 (muchos ISP lo bloquean: usar relayhost), cola (`mailq`) y log.",
                    "SMTP dice 250 pero no aparece: alias, `mydestination`, `home_mailbox`/`mail_location` que no coinciden, filtros Sieve/Procmail que lo movieron, buzón equivocado.",
                    "El correo existe pero el cliente no entra: `protocols`, puertos 143/993, TLS (`ssl`), `disable_plaintext_auth`, `doveadm auth test`.",
                    "El servidor reenvía de todo: open relay. Revisar `mynetworks` y `smtpd_relay_restrictions` antes de exponerlo."
                ] },
                { codigo: "dig MX ejemplo.test +short\nnc -vz mx.destino.test 25\npostfix check; postconf -n\nmailq\nss -tlnp | grep -E ':(25|587|143|993) '\ndoveconf -n\njournalctl -u postfix -u dovecot -n 80\ntail -f /var/log/mail.log" }
            ]
        }
    ],
    comandos: [
        ["postconf -n", "Muestra los parámetros de main.cf distintos del valor por defecto"],
        ["postconf -d parámetro", "Valor por defecto de un parámetro de Postfix"],
        ["postconf -e 'p = v'", "Modifica un parámetro de main.cf"],
        ["postfix check", "Comprueba configuración, permisos y ficheros de Postfix"],
        ["postfix reload", "Relee la configuración sin parar el servicio"],
        ["postfix start | stop", "Arranca o detiene Postfix"],
        ["postqueue -p", "Lista la cola (igual que mailq y sendmail -bp)"],
        ["postqueue -f", "Fuerza el reintento de toda la cola (equivale a sendmail -q)"],
        ["postsuper -d ID", "Borra un mensaje de la cola (ALL para todos)"],
        ["postsuper -h ID / -H ID", "Retiene un mensaje en hold / lo libera"],
        ["postcat -q ID", "Muestra el contenido de un mensaje en cola"],
        ["postmap fichero", "Compila una tabla de búsqueda (virtual, transport, access) a .db"],
        ["postmap -q clave hash:fichero", "Consulta una tabla de búsqueda"],
        ["postalias /etc/aliases", "Compila la tabla de alias (como newaliases)"],
        ["newaliases", "Reconstruye /etc/aliases.db tras editar /etc/aliases"],
        ["mailq", "Lista la cola de correo (capa de emulación sendmail)"],
        ["sendmail -bp", "Lista la cola (sintaxis Sendmail)"],
        ["sendmail -q", "Procesa la cola ahora"],
        ["sendmail -bv dirección", "Verifica cómo se entregaría una dirección"],
        ["m4 sendmail.mc > sendmail.cf", "Genera la configuración operativa de Sendmail"],
        ["makemap hash access < access", "Compila una tabla de Sendmail"],
        ["exim -bp", "Lista la cola de Exim"],
        ["exim -bt dirección", "Prueba el enrutado de una dirección en Exim"],
        ["mail -s 'asunto' usuario", "Envía un correo de prueba desde la consola"],
        ["nc servidor 25 / telnet servidor 25", "Habla SMTP a mano para probar"],
        ["openssl s_client -starttls smtp -connect host:587", "Prueba STARTTLS en SMTP"],
        ["openssl s_client -connect host:993", "Prueba IMAPS"],
        ["dig MX dominio", "Consulta los servidores de correo de un dominio"],
        ["doveconf -n", "Configuración de Dovecot distinta de los valores por defecto"],
        ["doveadm reload", "Recarga la configuración de Dovecot"],
        ["doveadm who", "Sesiones IMAP/POP3 activas"],
        ["doveadm user usuario", "Información userdb de un usuario"],
        ["doveadm auth test usuario", "Prueba la autenticación de un usuario"],
        ["doveadm mailbox list -u usuario", "Lista las carpetas de un usuario"],
        ["doveadm expunge -u u mailbox X criterio", "Borra mensajes que cumplen un criterio"],
        ["doveadm quota get -u usuario", "Uso de cuota del usuario"],
        ["doveadm force-resync -u usuario INBOX", "Repara índices de un buzón"],
        ["sievec script.sieve", "Compila y comprueba la sintaxis de un script Sieve"],
        ["maildirmake ~/Maildir", "Crea un Maildir (Courier)"],
        ["journalctl -u postfix -u dovecot", "Logs de los servicios de correo en systemd"]
    ],
    ficheros: [
        ["/etc/postfix/main.cf", "Parámetros globales de Postfix (nombre = valor)"],
        ["/etc/postfix/master.cf", "Servicios y procesos de Postfix (smtp, submission, pickup...)"],
        ["/etc/postfix/virtual", "Tabla de alias virtuales (compilar con postmap)"],
        ["/etc/postfix/transport, access, canonical", "Otras tablas de búsqueda de Postfix"],
        ["/var/spool/postfix/", "Colas de Postfix (incoming, active, deferred, hold...) y chroot"],
        ["/etc/aliases", "Alias locales; tras editar, newaliases"],
        ["/etc/aliases.db", "Versión compilada de los alias"],
        ["~/.forward", "Reenvío del correo de un usuario"],
        ["/var/log/mail.log", "Log de correo en Debian/Ubuntu (también mail.err, mail.warn)"],
        ["/var/log/maillog", "Log de correo en RHEL y derivadas"],
        ["/var/mail/usuario o /var/spool/mail/usuario", "Buzón mbox del usuario"],
        ["~/Maildir/{cur,new,tmp}", "Buzón en formato Maildir"],
        ["/usr/sbin/sendmail", "Binario de compatibilidad que instalan todos los MTAs"],
        ["/etc/mail/sendmail.mc", "Macros m4 de Sendmail (lo que se edita)"],
        ["/etc/mail/sendmail.cf", "Configuración operativa de Sendmail (generada)"],
        ["/etc/mail/access, virtusertable, mailertable", "Tablas de Sendmail"],
        ["/var/spool/mqueue", "Cola de Sendmail"],
        ["/etc/exim4/ o /etc/exim/exim.conf", "Configuración de Exim"],
        ["/etc/procmailrc, ~/.procmailrc", "Recetas global y de usuario de Procmail"],
        ["~/.dovecot.sieve", "Script Sieve activo del usuario en Dovecot"],
        ["/etc/dovecot/dovecot.conf", "Configuración principal de Dovecot"],
        ["/etc/dovecot/conf.d/", "Ficheros parciales de Dovecot (10-mail, 10-auth, 10-ssl, 90-sieve...)"],
        ["/etc/courier/authdaemonrc", "Autenticación de Courier"],
        ["/etc/courier/imapd, pop3d, imapd-ssl, pop3d-ssl", "Servicios IMAP/POP3 de Courier"]
    ],
    trampas: [
        "Editar /etc/aliases o una tabla hash de Postfix y no ejecutar newaliases o postmap: el cambio no se aplica.",
        "Pensar que existir /usr/sbin/sendmail, mailq o newaliases implica que el MTA es Sendmail: son la capa de emulación de cualquier MTA.",
        "Confundir main.cf (parámetros) con master.cf (servicios y procesos).",
        "smtpd_* es el Postfix que recibe; smtp_* es el Postfix que envía a otros MTAs.",
        "Editar sendmail.cf directamente en lugar de sendmail.mc y regenerar con m4.",
        "4xx es temporal (el mensaje queda en deferred y se reintenta); 5xx es permanente (rebote).",
        "En POP3, DELE no borra al momento: el borrado se aplica en QUIT (fase UPDATE).",
        "mbox y Maildir son formatos de buzón, no protocolos; Courier solo trabaja con Maildir.",
        "home_mailbox = Maildir/ necesita la barra final; sin ella es un fichero mbox.",
        "Sieve: reject avisa al remitente, discard tira el mensaje en silencio; si usas fileinto, reject o vacation sin declararlos en require, el script falla.",
        "Sieve no puede ejecutar programas; Procmail sí (con |).",
        "Dovecot y Courier no envían correo: son servidores de acceso (MAA), el envío es cosa del MTA.",
        "doveadm administra buzones de Dovecot; la cola de correo se gestiona con postqueue/postsuper.",
        "Un mynetworks demasiado amplio o la ausencia de reject_unauth_destination convierte el servidor en open relay.",
        "MX: el número más bajo es el preferido, no el más alto."
    ],
    repaso: [
        ["¿Qué hace un MTA, un MDA y un MUA?", "MTA transfiere por SMTP, MDA deposita en el buzón, MUA es el cliente que redacta y lee"],
        ["Puerto de submission con STARTTLS", "587/tcp (465 con TLS implícito)"],
        ["Puertos de POP3S e IMAPS", "995 y 993"],
        ["¿Qué indica un código SMTP 4xx?", "Error temporal: el MTA reintentará"],
        ["¿Cómo termina el comando DATA?", "Con una línea que contiene solo un punto"],
        ["¿Qué comando SMTP muestra las extensiones (STARTTLS, AUTH)?", "EHLO"],
        ["Fichero de parámetros globales de Postfix", "/etc/postfix/main.cf"],
        ["¿Qué contiene master.cf?", "La definición de los servicios/procesos de Postfix"],
        ["Ver solo parámetros no por defecto de Postfix", "postconf -n"],
        ["¿Qué parámetro define los dominios que se entregan localmente?", "mydestination"],
        ["¿Qué parámetro fija el smarthost para el correo saliente?", "relayhost"],
        ["¿Qué parámetro define los clientes de confianza para relay?", "mynetworks"],
        ["Tras editar /etc/aliases...", "newaliases"],
        ["Tras editar /etc/postfix/virtual...", "postmap /etc/postfix/virtual y postfix reload"],
        ["Tres formas de ver la cola", "mailq, postqueue -p, sendmail -bp"],
        ["Forzar el envío de la cola en Postfix", "postqueue -f"],
        ["Borrar un mensaje concreto de la cola", "postsuper -d ID"],
        ["¿Cómo se genera sendmail.cf?", "Con m4 a partir de sendmail.mc"],
        ["Parámetro Postfix para TLS opcional al recibir", "smtpd_tls_security_level = may"],
        ["Acción Sieve para mover a una carpeta", "fileinto (requiere require \"fileinto\")"],
        ["Diferencia Sieve reject / discard", "reject devuelve aviso al remitente; discard descarta en silencio"],
        ["Comparadores de Sieve", ":is, :contains, :matches (y :regex como extensión)"],
        ["¿Qué marca :0: en Procmail?", "Inicio de receta con fichero de bloqueo"],
        ["Parámetro Dovecot de formato y ruta de buzones", "mail_location (p. ej. maildir:~/Maildir)"],
        ["Hacer TLS obligatorio en Dovecot", "ssl = required, con ssl_cert y ssl_key"],
        ["Herramienta de administración de Dovecot", "doveadm (configuración: doveconf)"]
    ]
});
