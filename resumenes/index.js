/*
 * Registro de apuntes por tema (los temas y objetivos están en preguntas/index.js).
 *
 * Cada fichero resumenes/temaN.js llama a:
 *
 * registrarResumen(N, {
 *   intro: "Qué cubre el tema y qué peso tiene, en 2-4 frases.",
 *   secciones: [
 *     {
 *       titulo: "BIOS, POST y MBR",
 *       objetivo: "202.2",                 // objetivo LPI al que pertenece
 *       bloques: [
 *         "Párrafo. Admite `código en línea`.",
 *         { lista: ["punto 1", "punto 2 con `cmd`"] },
 *         { codigo: "dmesg -T | tail   # comentario\njournalctl -k -b" },
 *         { tabla: { cabecera: ["Col A", "Col B"], filas: [["a1", "b1"], ["a2", "b2"]] } },
 *         { clave: "Lo que el examen suele preguntar de esto." },
 *         { aviso: "Matiz, diferencia legacy/actual o error frecuente." }
 *       ]
 *     }
 *   ],
 *   comandos: [["dmesg -T", "Mensajes del kernel con hora legible"]],   // chuleta de comandos
 *   ficheros: [["/etc/default/grub", "Opciones de GRUB 2 (luego grub-mkconfig)"]],
 *   trampas: ["Error típico o confusión que el examen aprovecha."],
 *   repaso: [["Pregunta corta de repaso", "Respuesta corta"]]           // tarjetas
 * });
 *
 * Todo es texto plano: no se admite HTML (los < > se escapan). Usa `backticks` para código.
 */

const RESUMENES = {};

function registrarResumen(tema, datos) {
    RESUMENES[tema] = datos;
}
