// ==========================================================
// ENGEL GeoPortal
// Renderer Factory
// ==========================================================

const GenericRenderer = require("./GenericRenderer");

function get(category) {

    switch (category) {

        case "measurement":
            return GenericRenderer;

        case "photos":
            return GenericRenderer;

        case "signature":
            return GenericRenderer;

        case "attachments":
            return GenericRenderer;

        case "activity":
            return GenericRenderer;

        default:
            return GenericRenderer;

    }

}

module.exports = {

    get

};