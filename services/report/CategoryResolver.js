// ==========================================================
// ENGEL GeoPortal
// CategoryResolver
// ==========================================================

const SectionCategory = {

    ACTIVITY: "activity",

    MEASUREMENT: "measurement",

    PHOTOS: "photos",

    SIGNATURE: "signature",

    ATTACHMENTS: "attachments",

    NOTES: "notes",

    CHECKLIST: "checklist",

    TABLE: "table",

    CUSTOM: "custom"

};


// ==========================================================
// Mappa dei nomi conosciuti
// ==========================================================

const CATEGORY_MAP = {

    photos: [
        "foto",
        "fotografie",
        "fotografías",
        "imagenes",
        "imágenes",
        "galeria",
        "galería",
        "gallery"
    ],

    signature: [
        "firma",
        "firma cliente",
        "firma operador",
        "signature"
    ],

    attachments: [
        "adjuntos",
        "allegati",
        "attachments",
        "documentos"
    ],

    measurement: [
        "mediciones",
        "misure",
        "measurements",
        "parámetros",
        "parametros",
        "valores"
      
    ],

    checklist: [
        "checklist"
    ],

    notes: [
        "notas",
        "note",
        "observaciones"
    ]

};


// ==========================================================
// Resolve
// ==========================================================

function resolve(container) {

       if (!container) {
        return SectionCategory.CUSTOM;
    }

        const title = (
        container.label ||
        container.name ||
        ""
    )
        .toLowerCase()
        .trim();

    for (const [category, aliases] of Object.entries(CATEGORY_MAP)) {

       if (aliases.some(alias => title.includes(alias))) {
    return category;
}

    }

    return SectionCategory.CUSTOM;

}


module.exports = {

    resolve,

    SectionCategory

};