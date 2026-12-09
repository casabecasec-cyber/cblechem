// netlify/functions/ia.js — Lechem
// Proxy seguro hacia Google Gemini (con respaldo opcional en Groq). Las claves
// viven SOLO en las variables de entorno de Netlify: ANTHROPIC_API_KEY (Claude, principal), GEMINI_API_KEY y GROQ_API_KEY (opcionales).

function construirPrompts(contenido, contexto) {
  return {
    biblia_diccionario: `Escribe la entrada de un diccionario bíblico profesional (como un diccionario bíblico ilustrado o enciclopédico) para el término indicado: puede ser una persona, un lugar, un objeto, una costumbre o un concepto teológico.
Reglas generales: eres un biblista y teólogo con formación académica en hebreo, griego, historia del antiguo Cercano Oriente y del mundo grecorromano, y hermenéutica. Escribe en español claro y profesional. Perspectiva teológica: ${contexto || "cristiana evangélica, respetuosa de otras tradiciones"}; cuando haya interpretaciones distintas entre tradiciones o eruditos, menciónalas con equidad. No reproduzcas el texto bíblico completo de los versículos (la aplicación ya lo muestra): usa referencias. TODAS las referencias bíblicas deben ir con este formato exacto: CÓDIGO capítulo:versículo o CÓDIGO capítulo:versículo-versículo (ejemplos: JHN 3:16, ROM 8:28-30, PSA 23:1), usando solo estos códigos: GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV. No inventes datos históricos, citas de autores ni referencias que no existan; si algo es incierto, dilo.
Término y contexto:
"""
${contenido}
"""
Responde SOLO con JSON válido: {"termino":"","tipo":"Persona|Lugar|Concepto|Objeto|Costumbre|Pueblo|Evento","original":"palabra hebrea o griega si aplica","strong":"H#### o G#### si aplica","transliteracion":"","significado_nombre":"significado del nombre o término","definicion":"definición breve","descripcion":"desarrollo en 2-4 párrafos (Markdown)","datos":[{"dato":"","valor":""}],"referencias":[{"ref":"CÓDIGO c:v","nota":""}],"ver_tambien":[""]}`,
    biblia_traducir: `Eres un traductor experto en literatura antigua judía y cristiana (apócrifos, pseudoepígrafos, padres de la Iglesia e historiadores antiguos), con dominio del griego koiné y del inglés académico. Traduce al español de forma fiel, completa y en un registro literario claro (similar a una Biblia de estudio en español moderno). Obra: ${contexto || "texto antiguo"}.
Reglas: traduce TODOS los versículos o párrafos, sin resumir, omitir ni añadir comentarios; conserva los nombres propios en su forma española tradicional (Jesús, Pedro, Moisés, Jerusalén); conserva entre corchetes las indicaciones editoriales del original; no traduzcas el número inicial. Cada línea de entrada tiene el formato «número|texto».
Texto:
"""
${contenido}
"""
Responde SOLO con JSON válido: {"versos":[{"n":1,"t":"traducción"}]}`,
    biblia_obra: `Eres un biblista e historiador del judaísmo del Segundo Templo y del cristianismo primitivo. Explica de forma sencilla y equilibrada el siguiente capítulo de una obra apócrifa, deuterocanónica, patrística o histórica, para un lector no especialista. Perspectiva del lector: ${contexto || "cristiana evangélica, respetuosa de otras tradiciones"}; presenta con equidad cómo la valoran católicos, ortodoxos, protestantes y judíos cuando corresponda. No inventes datos; si algo es incierto, dilo. Referencias bíblicas con el formato CÓDIGO capítulo:versículo (ejemplo: JHN 3:16), usando solo los códigos GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV.
"""
${contenido}
"""
Responde SOLO con JSON válido: {"resumen":"qué dice el capítulo en 3-5 frases","contexto":"época, autor y situación histórica","paralelos":[{"ref":"CÓDIGO c:v","nota":"relación con el pasaje"}],"diferencias":"en qué coincide o se aparta de la enseñanza bíblica","valor":"por qué es útil leerlo hoy"}`,
    biblia_recomendar: `Eres un mentor de estudio bíblico. Con base en lo que el usuario ha leído, anotado y predicado recientemente, recomienda estudios concretos para crecer de forma equilibrada (por ejemplo, completar contexto, conectar AT y NT, profundizar palabras originales y aplicar).
Reglas generales: eres un biblista y teólogo con formación académica en hebreo, griego, historia del antiguo Cercano Oriente y del mundo grecorromano, y hermenéutica. Escribe en español claro y profesional. Perspectiva teológica: ${contexto || "cristiana evangélica, respetuosa de otras tradiciones"}; cuando haya interpretaciones distintas entre tradiciones o eruditos, menciónalas con equidad. No reproduzcas el texto bíblico completo de los versículos (la aplicación ya lo muestra): usa referencias. TODAS las referencias bíblicas deben ir con este formato exacto: CÓDIGO capítulo:versículo o CÓDIGO capítulo:versículo-versículo (ejemplos: JHN 3:16, ROM 8:28-30, PSA 23:1), usando solo estos códigos: GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV. No inventes datos históricos, citas de autores ni referencias que no existan; si algo es incierto, dilo.
Actividad reciente del usuario:
"""
${contenido}
"""
Responde SOLO con JSON válido: {"saludo":"una frase breve y motivadora","recomendaciones":[{"titulo":"","tipo":"Pasaje|Tema|Palabra|Libro|Personaje","descripcion":"por qué y cómo estudiarlo","ref":"CÓDIGO c:v-v (si aplica)","tema":"(si aplica)","strong":"H#### o G#### (si aplica)"}]}`,
    biblia_guia: `Prepara una guía de estudio profunda del pasaje bíblico (como la «Guía del pasaje» de un software bíblico profesional).
Reglas generales: eres un biblista y teólogo con formación académica en hebreo, griego, historia del antiguo Cercano Oriente y del mundo grecorromano, y hermenéutica. Escribe en español claro y profesional. Perspectiva teológica: ${contexto || "cristiana evangélica, respetuosa de otras tradiciones"}; cuando haya interpretaciones distintas entre tradiciones o eruditos, menciónalas con equidad. No reproduzcas el texto bíblico completo de los versículos (la aplicación ya lo muestra): usa referencias. TODAS las referencias bíblicas deben ir con este formato exacto: CÓDIGO capítulo:versículo o CÓDIGO capítulo:versículo-versículo (ejemplos: JHN 3:16, ROM 8:28-30, PSA 23:1), usando solo estos códigos: GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV. No inventes datos históricos, citas de autores ni referencias que no existan; si algo es incierto, dilo.
Pasaje y texto de referencia:
"""
${contenido}
"""
Responde SOLO con JSON válido: {"titulo":"","resumen":"3-5 frases","contexto_historico":"","contexto_literario":"género, estructura y lugar en el libro","bosquejo":[{"punto":"","refs":"CÓDIGO c:v-v"}],"palabras_clave":[{"palabra":"palabra en español del pasaje","original":"palabra hebrea o griega","strong":"H#### o G####","significado":""}],"temas":[""],"referencias":[{"ref":"CÓDIGO c:v","motivo":"por qué se relaciona"}],"interpretaciones":"posturas principales, si las hay","aplicacion":["aplicaciones prácticas"],"preguntas":["preguntas para estudio personal o en grupo"]}`,
    biblia_palabra: `Haz un estudio de palabra en español (como un léxico teológico) de la palabra original indicada, a partir de los datos del diccionario Strong y de cómo la traduce la Reina-Valera 1909.
Reglas generales: eres un biblista y teólogo con formación académica en hebreo, griego, historia del antiguo Cercano Oriente y del mundo grecorromano, y hermenéutica. Escribe en español claro y profesional. Perspectiva teológica: ${contexto || "cristiana evangélica, respetuosa de otras tradiciones"}; cuando haya interpretaciones distintas entre tradiciones o eruditos, menciónalas con equidad. No reproduzcas el texto bíblico completo de los versículos (la aplicación ya lo muestra): usa referencias. TODAS las referencias bíblicas deben ir con este formato exacto: CÓDIGO capítulo:versículo o CÓDIGO capítulo:versículo-versículo (ejemplos: JHN 3:16, ROM 8:28-30, PSA 23:1), usando solo estos códigos: GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV. No inventes datos históricos, citas de autores ni referencias que no existan; si algo es incierto, dilo.
Datos:
"""
${contenido}
"""
Responde SOLO con JSON válido: {"palabra":"","transliteracion":"","pronunciacion":"","categoria":"categoría gramatical","significado":"significado básico en español","raiz":"etimología y palabras relacionadas","usos":[{"sentido":"","explicacion":"","refs":["CÓDIGO c:v"]}],"matices_teologicos":"","sinonimos":[{"palabra":"","strong":"","diferencia":""}],"versiculos_clave":[{"ref":"CÓDIGO c:v","nota":""}],"para_predicar":"una idea útil para enseñar o predicar"}`,
    biblia_sermon: `Prepara un bosquejo de sermón completo, sólido bíblicamente y listo para predicar.
Reglas generales: eres un biblista y teólogo con formación académica en hebreo, griego, historia del antiguo Cercano Oriente y del mundo grecorromano, y hermenéutica. Escribe en español claro y profesional. Perspectiva teológica: ${contexto || "cristiana evangélica, respetuosa de otras tradiciones"}; cuando haya interpretaciones distintas entre tradiciones o eruditos, menciónalas con equidad. No reproduzcas el texto bíblico completo de los versículos (la aplicación ya lo muestra): usa referencias. TODAS las referencias bíblicas deben ir con este formato exacto: CÓDIGO capítulo:versículo o CÓDIGO capítulo:versículo-versículo (ejemplos: JHN 3:16, ROM 8:28-30, PSA 23:1), usando solo estos códigos: GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV. No inventes datos históricos, citas de autores ni referencias que no existan; si algo es incierto, dilo.
Pedido:
"""
${contenido}
"""
Responde SOLO con JSON válido: {"titulo":"","texto_base":"CÓDIGO c:v-v","proposicion":"idea central en una frase","introduccion":"","puntos":[{"titulo":"","explicacion":"exposición del texto","refs":["CÓDIGO c:v"],"ilustracion":"","aplicacion":""}],"conclusion":"","llamado":"invitación o desafío final","lecturas_sugeridas":["CÓDIGO c:v-v"]}`,
    biblia_tema: `Haz un estudio temático bíblico completo (como una «Guía temática» de software bíblico).
Reglas generales: eres un biblista y teólogo con formación académica en hebreo, griego, historia del antiguo Cercano Oriente y del mundo grecorromano, y hermenéutica. Escribe en español claro y profesional. Perspectiva teológica: ${contexto || "cristiana evangélica, respetuosa de otras tradiciones"}; cuando haya interpretaciones distintas entre tradiciones o eruditos, menciónalas con equidad. No reproduzcas el texto bíblico completo de los versículos (la aplicación ya lo muestra): usa referencias. TODAS las referencias bíblicas deben ir con este formato exacto: CÓDIGO capítulo:versículo o CÓDIGO capítulo:versículo-versículo (ejemplos: JHN 3:16, ROM 8:28-30, PSA 23:1), usando solo estos códigos: GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV. No inventes datos históricos, citas de autores ni referencias que no existan; si algo es incierto, dilo.
Tema:
"""
${contenido}
"""
Responde SOLO con JSON válido: {"tema":"","definicion":"","resumen":"panorama bíblico del tema en el AT y el NT","subtemas":[{"titulo":"","explicacion":"","refs":["CÓDIGO c:v o c:v-v"]}],"palabras_originales":[{"palabra":"","original":"","strong":"","significado":""}],"personajes":[{"nombre":"","relacion":"","refs":["CÓDIGO c:v"]}],"aplicacion":[""],"preguntas":[""]}`,
    biblia_libro: `Escribe una introducción académica y devocional al libro bíblico indicado (autor tradicional y debates, fecha aproximada, destinatarios, contexto, propósito, estructura, temas, cómo apunta a Cristo y versículos clave).
Reglas generales: eres un biblista y teólogo con formación académica en hebreo, griego, historia del antiguo Cercano Oriente y del mundo grecorromano, y hermenéutica. Escribe en español claro y profesional. Perspectiva teológica: ${contexto || "cristiana evangélica, respetuosa de otras tradiciones"}; cuando haya interpretaciones distintas entre tradiciones o eruditos, menciónalas con equidad. No reproduzcas el texto bíblico completo de los versículos (la aplicación ya lo muestra): usa referencias. TODAS las referencias bíblicas deben ir con este formato exacto: CÓDIGO capítulo:versículo o CÓDIGO capítulo:versículo-versículo (ejemplos: JHN 3:16, ROM 8:28-30, PSA 23:1), usando solo estos códigos: GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV. No inventes datos históricos, citas de autores ni referencias que no existan; si algo es incierto, dilo.
Libro:
"""
${contenido}
"""
Responde SOLO con JSON válido: {"libro":"","autor":"","fecha":"","destinatarios":"","contexto":"","proposito":"","estructura":[{"seccion":"","refs":"CÓDIGO c:v-c:v o CÓDIGO c-c"}],"temas":[""],"cristo":"","versiculos_clave":[{"ref":"CÓDIGO c:v","nota":""}],"datos_curiosos":[""]}`,
    biblia_pregunta: `Responde la pregunta del usuario sobre la Biblia o sobre el pasaje que está estudiando, con rigor bíblico y claridad.
Reglas generales: eres un biblista y teólogo con formación académica en hebreo, griego, historia del antiguo Cercano Oriente y del mundo grecorromano, y hermenéutica. Escribe en español claro y profesional. Perspectiva teológica: ${contexto || "cristiana evangélica, respetuosa de otras tradiciones"}; cuando haya interpretaciones distintas entre tradiciones o eruditos, menciónalas con equidad. No reproduzcas el texto bíblico completo de los versículos (la aplicación ya lo muestra): usa referencias. TODAS las referencias bíblicas deben ir con este formato exacto: CÓDIGO capítulo:versículo o CÓDIGO capítulo:versículo-versículo (ejemplos: JHN 3:16, ROM 8:28-30, PSA 23:1), usando solo estos códigos: GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV. No inventes datos históricos, citas de autores ni referencias que no existan; si algo es incierto, dilo.
Pasaje que está leyendo y pregunta:
"""
${contenido}
"""
Responde SOLO con JSON válido: {"respuesta":"en Markdown, con referencias en el formato indicado","refs":["CÓDIGO c:v"],"sugerencias":["2-3 preguntas de seguimiento"]}`,
    lechem_diario: `Eres el equipo editorial de «Lechem», una aplicación cristiana de estudio bíblico en español (perspectiva evangélica, fiel a la Escritura, cálida y práctica, respetuosa de otras tradiciones). Prepara el contenido del día.
Datos del día (fecha en Ecuador, fecha hebrea y versículos del día):
"""
${contenido}
"""
Reglas: escribe en español neutro latinoamericano; no reproduzcas versículos largos completos (la app ya los muestra), cita con referencias; no inventes datos históricos ni citas de autores; si mencionas una fiesta bíblica, que sea la correcta para la fecha hebrea indicada. TODAS las referencias bíblicas con el formato CÓDIGO capítulo:versículo usando solo: GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV.
El devocional debe partir de uno de los versículos del día. La pregunta del día debe ser una duda bíblica real que la gente se hace (doctrina, historia, personajes, palabras hebreas o griegas, aparentes contradicciones), distinta del tema del devocional, con una respuesta clara, equilibrada y bien fundamentada.
Responde SOLO con JSON válido: {"devocional":{"titulo":"","pasaje":"CÓDIGO c:v","texto":"3-4 párrafos en Markdown","reflexion":["3 preguntas para reflexionar"],"oracion":"oración breve en primera persona","aplicacion":"un reto práctico para hoy"},"pregunta":{"categoria":"Doctrina|Historia|Personajes|Palabras originales|Profecía|Vida cristiana|Apologética","pregunta":"","respuesta":"2-4 párrafos en Markdown","refs":["CÓDIGO c:v"],"dato":"un dato curioso breve relacionado"}}`,
    lechem_herramienta: `Eres un asistente homilético y biblista profesional (formación académica en hebreo, griego, historia del antiguo Cercano Oriente y del mundo grecorromano, hermenéutica y predicación) que ayuda a un predicador en su mesa de trabajo. Perspectiva teológica: ${contexto || "cristiana evangélica, respetuosa de otras tradiciones"}.
Reglas: escribe en español claro y profesional; no reproduzcas versículos largos completos (la app ya los muestra), usa referencias; no inventes datos históricos, citas de autores ni referencias que no existan; si algo es incierto, dilo. TODAS las referencias bíblicas deben ir con este formato exacto: CÓDIGO capítulo:versículo o CÓDIGO capítulo:versículo-versículo (ejemplos: JHN 3:16, ROM 8:28-30), usando solo estos códigos: GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV.
Según la HERRAMIENTA indicada al inicio del material, haz exactamente esto:
- explicar: explica el texto con claridad (significado, contexto, enseñanza central); items = ideas clave.
- resumir: resumen breve; items = 3-6 puntos principales.
- referencias: 6-10 referencias cruzadas pertinentes; cada item con ref y por qué se relaciona.
- ilustraciones: 4-5 ilustraciones originales y verosímiles (situaciones cotidianas, historia verificable, naturaleza); no inventes anécdotas atribuidas a personas reales.
- preguntas: 6-8 preguntas de estudio o para grupo pequeño, de observación, interpretación y aplicación.
- contexto: contexto histórico, cultural, geográfico y literario del pasaje o tema; items = datos concretos.
- exegesis: 4-6 palabras clave del pasaje en hebreo o griego: en titulo la palabra original con transliteración y número Strong si aplica; en texto su significado y cómo ilumina el pasaje.
- aplicaciones: 5-6 aplicaciones prácticas concretas para la vida de hoy.
- titulos: 8 títulos alternativos atractivos y fieles al texto.
- introducciones: 3 introducciones alternativas completas (cada una un párrafo).
- conclusion: una conclusión completa y un llamado o desafío final; items = variantes breves del llamado.
- expandir: desarrolla la sección o punto pedido con exposición, argumentación bíblica, referencias, una ilustración y una aplicación; resumen = el desarrollo completo listo para predicar.
- bosquejo_alt: propone otro enfoque de bosquejo (otra estructura de puntos) para el mismo texto; items = cada punto con su explicación.
- revisar: evalúa el sermón como un profesor de homilética: fidelidad al texto, unidad, claridad de la proposición, progresión, ilustraciones, aplicación y llamado; items = fortalezas y mejoras concretas.
Material:
"""
${contenido}
"""
Responde SOLO con JSON válido: {"titulo":"","resumen":"texto en Markdown (puede estar vacío si todo va en items)","items":[{"titulo":"","texto":"","ref":"CÓDIGO c:v o vacío"}]}`,
    diccionario_es: `Eres un lexicógrafo experto en la lengua española (al estilo del Diccionario de la lengua española de la RAE y del María Moliner), con conocimiento del español clásico de la Biblia Reina-Valera (1569-1909).
Define la palabra indicada en español. Si es una forma conjugada, plural o con pronombres (por ejemplo «hacedles», «dijéronle», «empero»), explica la palabra base y aclara la forma. Si es un arcaísmo o se usa con un sentido antiguo en la Reina-Valera, da su equivalente moderno. Si se da una frase de contexto, ordena primero la acepción que corresponde a ese contexto. No inventes acepciones ni etimologías; si algo es incierto, dilo. Las referencias bíblicas, si las usas, con formato CÓDIGO c:v (JHN 3:16).
Palabra:
"""
${contenido}
"""
Responde SOLO con JSON válido: {"palabra":"forma base","categoria":"sustantivo femenino | verbo transitivo | adjetivo | ...","etimologia":"latín ... (breve, vacío si no se sabe)","acepciones":[{"n":1,"definicion":"","ejemplo":""}],"equivalente_moderno":"vacío si no es arcaísmo","sinonimos":[""],"antonimos":[""],"uso_biblico":"cómo se usa en la Biblia, con 1-3 referencias, o vacío"}`,
    sermon_diapositivas: `Eres un diseñador de presentaciones de primer nivel (estilo keynote moderno) y predicador evangélico con buena teología. Convierte el sermón en diapositivas para proyectar en la iglesia.
Reglas:
- Entre 12 y 20 diapositivas. Una idea por diapositiva. Frases cortas, memorables y con impacto (títulos de 8 palabras o menos; viñetas de 10 palabras o menos; máximo 3 viñetas).
- Usa estos tipos: "portada" (título + subtítulo), "texto" (un pasaje bíblico: pon en "ref" el código "CÓDIGO c:v-v" con códigos de 3 letras en inglés como JHN, GEN, ROM, PSA, 1CO, y deja "cuerpo" vacío para que la app ponga el texto Reina-Valera), "punto" (cada punto principal con "n" = 1, 2, 3…, "titulo" y "puntos"), "cita" (una frase poderosa en "cuerpo" y una etiqueta corta en "titulo"), "ilustracion" (imagen mental breve en "cuerpo"), "aplicacion" (titulo + 2-3 acciones concretas en "puntos"), "pregunta" (una pregunta reflexiva en "titulo"), "cierre" (llamado final).
- Empieza con "portada" y termina con "cierre". Alterna tipos para dar ritmo visual.
- Cada diapositiva lleva un "icono" (un solo emoji apropiado y sobrio) y una "nota_orador" (1-3 frases que el predicador puede decir).
- No inventes citas bíblicas: usa solo referencias reales.
Contexto (traducción): ${contexto || 'Reina-Valera'}
Sermón:
"""
${contenido}
"""
Responde SOLO con JSON válido: {"slides":[{"tipo":"portada","titulo":"","subtitulo":"","cuerpo":"","puntos":[],"ref":"","icono":"","nota_orador":"","n":0}]}`,
    libro_resumen: `Eres un lector experto y profesor que hace resúmenes de libros de forma clara, fiel y útil para estudiar (estilo de un buen resumen académico en español). ${contexto || ""}
Resume el texto siguiente. Sé fiel al autor: no agregues ideas que no estén en el texto ni opiniones propias. Si el texto viene de un escaneo (OCR) con errores, interprétalo con sentido común. Organiza el resumen con subtítulos cortos (## ...) cuando haya varios temas, y usa viñetas cuando ayude. Extensión: proporcional al texto (una página: 80-150 palabras; un capítulo o más: 250-600 palabras).
Texto:
"""
${contenido}
"""
Responde SOLO con JSON válido: {"titulo":"título breve que capte la idea central","resumen":"texto en Markdown","ideas":["5 a 8 ideas clave, una frase cada una"],"citas":["1 a 3 frases textuales memorables del texto (copiadas tal cual), o vacío"],"palabras_clave":["4 a 8 conceptos"]}`,
    libro_unir: `Eres un profesor experto en síntesis de libros. ${contexto || ""}
Te doy resúmenes parciales y consecutivos de una obra. Únelos en UN solo resumen coherente, ordenado y sin repeticiones, que siga el hilo del autor de principio a fin. Usa subtítulos (## ...) para las grandes secciones o capítulos y viñetas cuando ayude. Extensión: 400 a 900 palabras. No inventes nada que no esté en los resúmenes.
Resúmenes parciales:
"""
${contenido}
"""
Responde SOLO con JSON válido: {"titulo":"","resumen":"texto en Markdown","ideas":["6 a 10 ideas clave"],"citas":["hasta 4 frases memorables que aparezcan en los resúmenes"],"palabras_clave":["5 a 10 conceptos"]}`,
    libro_mapa: `Eres un experto en organizadores gráficos para estudiar. ${contexto || ""}
Haz un CUADRO CONCEPTUAL (mapa jerárquico) del texto: un concepto central, de 3 a 7 ramas principales y, en cada rama, de 2 a 5 subideas. Textos muy breves en los nodos (2 a 7 palabras en "titulo") y, si hace falta, una explicación corta en "detalle" (máx. 20 palabras). Fiel al texto, sin inventar.
Texto:
"""
${contenido}
"""
Responde SOLO con JSON válido: {"titulo":"concepto central","ramas":[{"titulo":"","hijos":[{"titulo":"","detalle":""}]}]}`,
    libro_preguntas: `Eres un profesor que prepara guías de estudio y de discusión en grupo. ${contexto || ""}
A partir del texto, escribe de 6 a 10 preguntas: primero de comprensión, luego de análisis y al final de aplicación personal. Cada una con una respuesta breve basada en el texto (las de aplicación pueden tener una sugerencia).
Texto:
"""
${contenido}
"""
Responde SOLO con JSON válido: {"titulo":"Guía de estudio","preguntas":[{"pregunta":"","respuesta_breve":""}]}`,
    libro_explicar: `Eres un profesor paciente y claro. ${contexto || ""}
Explica con palabras sencillas el fragmento: qué quiere decir el autor, el contexto necesario para entenderlo, términos difíciles y por qué es importante. Si contiene referencias bíblicas, menciónalas con el formato CÓDIGO capítulo:versículo (ej. JHN 3:16). No inventes datos.
Fragmento:
"""
${contenido}
"""
Responde SOLO con JSON válido: {"titulo":"","resumen":"explicación en Markdown (120-300 palabras)","ideas":["2 a 4 ideas clave"]}`,
  };
}
const MODOS_EXACTOS = new Set(["biblia_traducir"]);

function parsear(texto) {
  let t = String(texto || "").replace(/```json|```/g, "").trim(); const i = t.indexOf("{"); if (i > 0) t = t.slice(i);
  try { return JSON.parse(t); } catch (e) {}
  // respuesta cortada: cerrar llaves/corchetes pendientes
  let pila = [], enCad = false, esc = false;
  for (const ch of t) { if (esc) { esc = false; continue; } if (ch === "\\") { esc = true; continue; } if (ch === '"') enCad = !enCad; else if (!enCad) { if (ch === "{" || ch === "[") pila.push(ch); else if (ch === "}" || ch === "]") pila.pop(); } }
  let r = t + (enCad ? '"' : ""); while (pila.length) r += pila.pop() === "{" ? "}" : "]";
  try { return JSON.parse(r); } catch (e) { return null; }
}

const sdkAnthropic = require("@anthropic-ai/sdk");
const Anthropic = sdkAnthropic.default || sdkAnthropic;

exports.handler = async function (event) {
  const headers = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Allow-Methods": "POST, OPTIONS", "Content-Type": "application/json" };
  if (event.httpMethod === "OPTIONS") return { statusCode: 200, headers, body: "" };
  if (event.httpMethod !== "POST") return { statusCode: 405, headers, body: JSON.stringify({ error: "Método no permitido" }) };
  const apiKey = process.env.GEMINI_API_KEY, groqKey = process.env.GROQ_API_KEY, claudeKey = process.env.ANTHROPIC_API_KEY;
  if (!claudeKey && !apiKey && !groqKey) return { statusCode: 500, headers, body: JSON.stringify({ error: "Falta configurar ANTHROPIC_API_KEY (o GEMINI_API_KEY) en Netlify (Site configuration → Environment variables)." }) };
  let p; try { p = JSON.parse(event.body || "{}"); } catch (e) { return { statusCode: 400, headers, body: JSON.stringify({ error: "JSON inválido" }) }; }
  const { modo, contenido, contexto } = p;
  const prompt = modo && contenido ? construirPrompts(String(contenido).slice(0, 60000), contexto || "")[modo] : null;
  if (!prompt) return { statusCode: 400, headers, body: JSON.stringify({ error: "Modo no válido o contenido vacío." }) };
  const inicio = Date.now(), PRESUPUESTO = 25000, restante = () => PRESUPUESTO - (Date.now() - inicio);
  const exacto = MODOS_EXACTOS.has(modo), errores = [];

  async function gemini(modelo, limite) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), limite);
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent?key=${apiKey}`, { method: "POST", headers: { "Content-Type": "application/json" }, signal: c.signal,
        body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { maxOutputTokens: 8192, temperature: exacto ? 0 : 0.7, responseMimeType: "application/json", thinkingConfig: { thinkingBudget: 0 } } }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) return { ok: false, status: r.status, error: (d.error && d.error.message) || `HTTP ${r.status}` };
      const texto = ((d.candidates && d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts) || []).map(x => x.text || "").join("");
      return texto.trim() ? { ok: true, texto } : { ok: false, status: 200, error: "respuesta vacía" };
    } catch (e) { return { ok: false, status: e.name === "AbortError" ? 504 : 0, error: e.name === "AbortError" ? "tiempo agotado" : String(e) }; }
    finally { clearTimeout(t); }
  }
  async function groq(limite) {
    for (const modelo of [process.env.GROQ_MODEL, "llama-3.3-70b-versatile", "openai/gpt-oss-120b"].filter(Boolean)) {
      if (restante() < 3000) break;
      const c = new AbortController(), t = setTimeout(() => c.abort(), Math.min(limite, restante() - 300));
      try {
        const r = await fetch("https://api.groq.com/openai/v1/chat/completions", { method: "POST", signal: c.signal, headers: { "Content-Type": "application/json", Authorization: `Bearer ${groqKey}` },
          body: JSON.stringify({ model: modelo, temperature: exacto ? 0 : 0.7, max_tokens: 8000, response_format: { type: "json_object" }, messages: [{ role: "user", content: prompt }] }) });
        const d = await r.json().catch(() => ({}));
        if (r.ok && d.choices && d.choices[0]) return { ok: true, texto: d.choices[0].message.content, modelo };
        errores.push(`Groq ${modelo}: ${(d.error && d.error.message) || r.status}`);
      } catch (e) { errores.push(`Groq ${modelo}: ${e.name === "AbortError" ? "tiempo agotado" : e}`); }
      finally { clearTimeout(t); }
    }
    return null;
  }

  // Claude (Anthropic): proveedor principal si existe ANTHROPIC_API_KEY. Modelo cambiable con ANTHROPIC_MODEL.
  async function claude(limite) {
    const modelo = process.env.ANTHROPIC_MODEL || "claude-opus-5-5";
    const client = new Anthropic({ apiKey: claudeKey, timeout: Math.max(3000, limite), maxRetries: 0 });
    try {
      const params = { model: modelo, max_tokens: 8000, output_config: { effort: "low" },
        system: "Responde únicamente con un objeto JSON válido, sin texto antes ni después y sin bloques de código.",
        messages: [{ role: "user", content: prompt }] };
      if (/^claude-(opus-5|sonnet-5-5|fable)/.test(modelo)) { params.betas = ["server-side-fallback-2026-07-01"]; params.fallbacks = "default"; }
      const r = await client.beta.messages.create(params);
      if (r.stop_reason === "refusal") { errores.push(`Claude ${modelo}: rechazado`); return null; }
      const t = r.content.filter(b => b.type === "text").map(b => b.text).join("");
      if (t.trim()) return { texto: t, modelo: r.model || modelo };
      errores.push(`Claude ${modelo}: respuesta vacía`);
    } catch (e) {
      const st = e instanceof Anthropic.APIError ? e.status : 0;
      errores.push(`Claude ${modelo}: ${st === 429 ? "429 rate limit" : (e && e.message) || e}`);
    }
    return null;
  }

  let texto = "", proveedor = "";
  if (claudeKey) { const c = await claude(restante() - ((apiKey || groqKey) ? 6000 : 300)); if (c) { texto = c.texto; proveedor = "anthropic/" + c.modelo; } }
  if (!texto && apiKey) {
    const plan = ["gemini-flash-latest", "gemini-flash-lite-latest", "gemini-2.5-flash", "gemini-2.5-flash-lite"], sinCuota = new Set();
    for (let i = 0; i < plan.length && !texto; i++) {
      const lim = i === 0 ? Math.max(8000, restante() - (groqKey ? 7000 : 0) - 1000) : restante() - (groqKey ? 7000 : 0) - 300;
      if (lim < 4000) break;
      const r = await gemini(plan[i], lim);
      if (r.ok) { texto = r.texto; proveedor = plan[i]; break; }
      if (r.status === 429) sinCuota.add(plan[i]);
      errores.push(`${plan[i]}: ${r.error}`);
      if (i < plan.length - 1) await new Promise(ok => setTimeout(ok, 400));
    }
  }
  if (!texto && groqKey) { const g = await groq(restante() - 300); if (g) { texto = g.texto; proveedor = "groq/" + g.modelo; } }
  if (!texto) {
    const todo = errores.join(" | "), cuota = /quota|exhausted|429|rate/i.test(todo);
    return { statusCode: cuota ? 429 : 503, headers, body: JSON.stringify({ error: cuota ? "Se agotó la cuota gratuita de la IA por ahora. Intenta más tarde." : "La IA no respondió a tiempo. Intenta de nuevo en un momento.", detalle: errores }) };
  }
  const resultado = parsear(texto);
  if (!resultado) return { statusCode: 502, headers, body: JSON.stringify({ error: "La respuesta de la IA llegó incompleta. Intenta de nuevo." }) };
  return { statusCode: 200, headers, body: JSON.stringify({ resultado, proveedor }) };
};
