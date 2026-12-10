registrarPreguntas("oficial", 7, [
    // --- 211.1 Servidores de correo ---
    {
        objetivo: "211.1",
        text: "Quieres revisar solo los parámetros de Postfix que se han cambiado respecto a sus valores predeterminados en `main.cf`. ¿Qué comando usas?",
        options: [
            "postconf -d",
            "postconf -n",
            "postconf -e",
            "postfix check"
        ],
        correct: 1,
        justification: "`postconf -n` muestra solo los parámetros definidos explícitamente en main.cf. `-d` muestra los valores por defecto y `-e` edita main.cf."
    },
    {
        objetivo: "211.1",
        tipo: "texto",
        text: "Has añadido la línea `soporte: ana, luis` a `/etc/aliases`. Escribe el comando (solo el nombre) de la capa de compatibilidad sendmail que regenera la base de datos de alias.",
        answers: ["newaliases", "sendmail -bi", "postalias"],
        justification: "`newaliases` reconstruye `/etc/aliases.db` (en Postfix equivale a `postalias /etc/aliases`). Sin ello el MTA sigue usando la base de datos antigua."
    },
    {
        objetivo: "211.1",
        text: "¿Qué comando nativo de Postfix muestra la cola de correo, igual que el comando de compatibilidad `mailq`?",
        options: [
            "postqueue -p",
            "postqueue -f",
            "postsuper -p",
            "postcat -q"
        ],
        correct: 0,
        justification: "`postqueue -p` lista la cola (lo mismo que `mailq` o `sendmail -bp`). `postqueue -f` fuerza el envío de la cola y `postcat -q` muestra un mensaje concreto."
    },
    {
        objetivo: "211.1",
        text: "La cola diferida se ha llenado de rebotes de spam. ¿Qué comando elimina todos los mensajes de la cola `deferred` de Postfix?",
        options: [
            "postqueue -d ALL deferred",
            "postsuper -d ALL deferred",
            "postsuper -r ALL deferred",
            "mailq --delete deferred"
        ],
        correct: 1,
        justification: "`postsuper -d ID|ALL [cola]` borra mensajes (como root). `postsuper -r` los vuelve a encolar y `postqueue` no tiene opción de borrado."
    },
    {
        objetivo: "211.1",
        text: "¿Qué parámetro de `main.cf` define las redes de clientes de confianza a las que Postfix permite retransmitir (relay) correo hacia cualquier destino?",
        options: [
            "mydestination",
            "mynetworks",
            "relay_domains",
            "inet_interfaces"
        ],
        correct: 1,
        justification: "`mynetworks` lista las redes de confianza que pueden usar el servidor como relay (vía `permit_mynetworks`). `mydestination` son los dominios que el servidor entrega localmente."
    },
    {
        objetivo: "211.1",
        text: "En `main.cf` aparece `relayhost = [smtp.proveedor.es]:587`. ¿Qué indican los corchetes?",
        options: [
            "Que la conexión se cifra obligatoriamente con TLS",
            "Que Postfix no busca registros MX y conecta directamente al host indicado",
            "Que el valor es opcional y se ignora si el host no responde",
            "Que el host es una dirección IPv6"
        ],
        correct: 1,
        justification: "Entre corchetes, Postfix desactiva la búsqueda MX y usa el registro A/AAAA del nombre. Sin corchetes consultaría los MX del dominio."
    },
    {
        objetivo: "211.1",
        tipo: "texto",
        text: "Tras editar `/etc/postfix/virtual` (referenciado como `hash:/etc/postfix/virtual`), escribe el comando (solo el nombre) que genera el fichero indexado `virtual.db` que lee Postfix.",
        answers: ["postmap"],
        justification: "`postmap /etc/postfix/virtual` crea la tabla de búsqueda indexada. Para `/etc/aliases` se usa `postalias` o `newaliases`, porque su formato es distinto."
    },
    {
        objetivo: "211.1",
        text: "¿Para qué sirve el fichero `/etc/postfix/master.cf`?",
        options: [
            "Define los parámetros globales como myhostname o mydestination",
            "Define los servicios (demonios) que lanza el proceso master, su tipo de transporte, chroot y límites de procesos",
            "Contiene los alias del sistema",
            "Almacena el registro de mensajes enviados"
        ],
        correct: 1,
        justification: "master.cf describe cada servicio (smtp, submission, pickup, cleanup...) con sus columnas de tipo, privado, chroot, wakeup y maxproc. Los parámetros globales están en main.cf."
    },
    {
        objetivo: "211.1",
        text: "Para que el servidor SMTP de Postfix ofrezca STARTTLS, ¿qué DOS parámetros de `main.cf` indican el certificado y la clave privada del servidor? (Elige DOS)",
        options: [
            "smtpd_tls_cert_file",
            "smtpd_tls_key_file",
            "smtp_tls_CAfile",
            "ssl_cert",
            "smtpd_tls_security_level"
        ],
        correct: [0, 1],
        justification: "`smtpd_tls_cert_file` y `smtpd_tls_key_file` configuran el lado servidor (smtpd). `smtp_tls_*` es el lado cliente, `ssl_cert` es de Dovecot y `smtpd_tls_security_level` activa TLS pero no indica ficheros."
    },
    {
        objetivo: "211.1",
        text: "En una sesión SMTP manual, ¿qué código de respuesta envía el servidor tras aceptar el comando `DATA`, indicando que espera el cuerpo del mensaje terminado en una línea con un punto?",
        options: [
            "250",
            "220",
            "354",
            "221"
        ],
        correct: 2,
        justification: "354 significa \"Start mail input; end with <CRLF>.<CRLF>\". 220 es el saludo inicial, 250 la aceptación de un comando y 221 el cierre tras QUIT."
    },
    {
        objetivo: "211.1",
        text: "En un servidor con Sendmail, ¿cómo se aplica un cambio hecho en `/etc/mail/sendmail.mc`?",
        options: [
            "Se ejecuta `postmap sendmail.mc` y se recarga el servicio",
            "Se procesa con `m4` para generar `sendmail.cf` y se reinicia sendmail",
            "Se ejecuta `newaliases`, que también compila sendmail.mc",
            "Sendmail lee sendmail.mc directamente al recibir cada mensaje"
        ],
        correct: 1,
        justification: "sendmail.mc es un fichero de macros que se compila con `m4 sendmail.mc > sendmail.cf` (o con `make` en /etc/mail); sendmail solo lee sendmail.cf."
    },
    {
        objetivo: "211.1",
        text: "¿Qué comando muestra la cola de mensajes de Exim?",
        options: [
            "exim -bp",
            "exim -bt",
            "exim -qf",
            "exim -bV"
        ],
        correct: 0,
        justification: "`exim -bp` lista la cola (como `mailq`). `-bt` prueba el enrutado de una dirección, `-qf` fuerza un procesado de la cola y `-bV` muestra versión y configuración."
    },
    {
        objetivo: "211.1",
        text: "¿Qué DOS de los siguientes son subdirectorios de cola reales dentro de `/var/spool/postfix/`? (Elige DOS)",
        options: [
            "deferred",
            "active",
            "outgoing",
            "mailbox",
            "new"
        ],
        correct: [0, 1],
        justification: "Postfix usa, entre otras, las colas incoming, active, deferred, hold, corrupt y maildrop. `new` es un subdirectorio de los buzones Maildir, no de la cola."
    },

    // --- 211.2 Entrega de correo ---
    {
        objetivo: "211.2",
        text: "Un script Sieve contiene `if header :contains \"Subject\" \"factura\" { fileinto \"Facturas\"; }` y falla al compilarse. ¿Qué le falta?",
        options: [
            "La línea `require \"fileinto\";` al principio del script",
            "Un `stop;` al final del bloque",
            "La acción `keep;` antes de fileinto",
            "Escribir el nombre de la carpeta sin comillas"
        ],
        correct: 0,
        justification: "`fileinto` es una extensión y debe declararse con `require`. `keep`, `discard`, `redirect` y `stop` forman parte del núcleo de Sieve."
    },
    {
        objetivo: "211.2",
        text: "¿Qué regla Sieve descarta en silencio los mensajes de más de 5 MB?",
        options: [
            "if size :over 5M { discard; }",
            "if size > 5M { discard; }",
            "if header :over \"size\" \"5M\" { discard; }",
            "if size :greater 5M { reject; }"
        ],
        correct: 0,
        justification: "La prueba `size` usa `:over` o `:under` con sufijos K, M o G. `discard` descarta sin avisar al remitente; `reject` sí lo notifica."
    },
    {
        objetivo: "211.2",
        text: "¿Cuáles DOS de los siguientes son tipos de coincidencia (match types) del núcleo de Sieve? (Elige DOS)",
        options: [
            ":contains",
            ":matches",
            ":like",
            ":equals",
            ":startswith"
        ],
        correct: [0, 1],
        justification: "El núcleo define `:is`, `:contains` y `:matches` (comodines * y ?). `:regex` existe como extensión; las demás no existen."
    },
    {
        objetivo: "211.2",
        text: "En procmail, ¿qué significa que una receta empiece por `:0:` en lugar de `:0`?",
        options: [
            "Que la receta se aplica al cuerpo del mensaje",
            "Que se usa un fichero de bloqueo (lockfile) al entregar en el buzón",
            "Que el mensaje se copia y se sigue procesando",
            "Que la receta distingue mayúsculas y minúsculas"
        ],
        correct: 1,
        justification: "El segundo `:` pide un lockfile para evitar que dos entregas simultáneas corrompan un buzón mbox. La copia es el flag `c`, el cuerpo `B` y la distinción de mayúsculas `D`."
    },
    {
        objetivo: "211.2",
        tipo: "texto",
        text: "Escribe la acción de Sieve que finaliza el procesamiento del script para que no se evalúen las reglas siguientes.",
        answers: ["stop", "stop;"],
        justification: "`stop;` termina la ejecución; si no se ha ejecutado ninguna acción de entrega, se aplica el `keep` implícito."
    },
    {
        objetivo: "211.2",
        text: "¿Qué fragmento Sieve configura una respuesta automática de vacaciones que no se repite al mismo remitente más de una vez cada 7 días?",
        options: [
            "require \"vacation\"; vacation :days 7 :subject \"Fuera de la oficina\" \"Vuelvo el lunes.\";",
            "require \"autoreply\"; autoreply :days 7 \"Vuelvo el lunes.\";",
            "require \"vacation\"; vacation :interval 7d \"Vuelvo el lunes.\";",
            "vacation :days 7 :subject \"Fuera de la oficina\" \"Vuelvo el lunes.\"; require \"vacation\";"
        ],
        correct: 0,
        justification: "La extensión `vacation` se declara con `require` al principio del script; `:days` fija el intervalo mínimo entre respuestas al mismo remitente y `:subject` el asunto."
    },

    // --- 211.3 Acceso al buzón ---
    {
        objetivo: "211.3",
        text: "¿Qué comando muestra solo la configuración de Dovecot que difiere de los valores por defecto?",
        options: [
            "doveconf -n",
            "doveadm config",
            "dovecot -d",
            "doveconf -a"
        ],
        correct: 0,
        justification: "`doveconf -n` imprime los ajustes no predeterminados de todos los ficheros incluidos; es lo que se suele adjuntar al pedir ayuda. `doveconf` sin opciones muestra toda la configuración."
    },
    {
        objetivo: "211.3",
        text: "En una instalación de Dovecot con `conf.d/`, ¿en qué fichero se suele definir `mail_location = maildir:~/Maildir`?",
        options: [
            "/etc/dovecot/conf.d/10-auth.conf",
            "/etc/dovecot/conf.d/10-mail.conf",
            "/etc/dovecot/conf.d/10-ssl.conf",
            "/etc/dovecot/conf.d/10-master.conf"
        ],
        correct: 1,
        justification: "10-mail.conf contiene la ubicación y formato de los buzones. 10-auth.conf trata la autenticación, 10-ssl.conf TLS y 10-master.conf los servicios y puertos."
    },
    {
        objetivo: "211.3",
        text: "En `10-ssl.conf` de Dovecot 2.3 aparece `ssl_cert = </etc/ssl/certs/mail.pem`. ¿Qué significa el carácter `<`?",
        options: [
            "Que el fichero es opcional",
            "Que el valor se lee del contenido del fichero indicado",
            "Que se usa un certificado autofirmado",
            "Que el certificado se redirige a la entrada de doveadm"
        ],
        correct: 1,
        justification: "En Dovecot, `<ruta` hace que el valor del ajuste sea el contenido del fichero. Sin `<`, el ajuste tomaría literalmente la cadena de la ruta."
    },
    {
        objetivo: "211.3",
        text: "¿Qué DOS puertos TCP usan IMAP y POP3 sobre TLS implícito (IMAPS y POP3S)? (Elige DOS)",
        options: [
            "993",
            "995",
            "143",
            "110",
            "587"
        ],
        correct: [0, 1],
        justification: "IMAPS usa el 993 y POP3S el 995. 143 (IMAP) y 110 (POP3) son los puertos en claro, que pueden pasar a TLS con STARTTLS; 587 es submission SMTP."
    },
    {
        objetivo: "211.3",
        tipo: "texto",
        text: "Escribe el comando (solo el nombre) de administración de Dovecot que permite, entre otras cosas, probar la autenticación de un usuario, listar sus buzones o consultar su cuota.",
        answers: ["doveadm"],
        justification: "`doveadm` es la herramienta de administración: `doveadm auth test`, `doveadm mailbox list -u`, `doveadm quota get -u`, `doveadm reload`, etc."
    },
    {
        objetivo: "211.3",
        text: "¿Qué afirmación sobre Courier-IMAP es correcta?",
        options: [
            "Solo trabaja con buzones en formato Maildir",
            "Solo admite buzones mbox en /var/mail",
            "Se configura con el fichero dovecot.conf",
            "Almacena los buzones obligatoriamente en una base de datos SQL"
        ],
        correct: 0,
        justification: "Courier-IMAP/POP3 solo soporta Maildir y usa courier-authlib (authdaemond) para autenticar; su configuración está en /etc/courier/ (imapd, pop3d...)."
    }
]);
