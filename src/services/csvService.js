
const { stringify } = require("csv-stringify/sync");
const gameRepository = require("../repositories/gameRepository");

const csvHeaders = [
    "gameDate",
    "opponent",
    "atBats",
    "hits",
    "doubles",
    "triples",
    "homeRuns",
    "walks",
    "hitByPitch",
    "sacrificeFlies",
    "strikeouts",
    "stolenBases"
];

function exportGames(userId) {
    const games = gameRepository.getGamesByUser(userId);

    if (!games || games.length === 0) {
        return stringify([], {
            header: true,
            columns: csvHeaders
        });
    }

    const rows = games.map((game) => ({
        gameDate: game.gameDate ?? "",
        opponent: game.opponent ?? "",
        atBats: game.atBats ?? 0,
        hits: game.hits ?? 0,
        doubles: game.doubles ?? 0,
        triples: game.triples ?? 0,
        homeRuns: game.homeRuns ?? 0,
        walks: game.walks ?? 0,
        hitByPitch: game.hitByPitch ?? 0,
        sacrificeFlies: game.sacrificeFlies ?? 0,
        strikeouts: game.strikeouts ?? 0,
        stolenBases: game.stolenBases ?? 0
    }));

    return stringify(rows, {
        header: true,
        columns: csvHeaders
    });
}

module.exports = {
    exportGames
};
