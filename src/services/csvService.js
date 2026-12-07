const { stringify } = require("csv-stringify/sync");
const gameRepository = require("../repositories/gameRepository");
const { parse } = require("csv-parse/sync");
const gameService = require("./gameService");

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

const requiredHeaders = [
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



function importGames(userId, fileBuffer) {
    let headers = [];

    const records = parse(fileBuffer, {
        columns: (header) => {
            headers = header;
            return header;
        },
        skip_empty_lines: true,
        trim: true,
        bom: true
    });

    const results = {
        imported: 0,
        failed: 0,
        errors: []
    };

    // Check headers before processing rows
    const missingHeaders = requiredHeaders.filter(
        header => !headers.includes(header)
    );

    if (missingHeaders.length > 0) {
        return {
            imported: 0,
            failed: 1,
            errors: [{
                row: 1,
                message: `Missing columns: ${missingHeaders.join(", ")}`
            }]
        };
    }

    records.forEach((record, index) => {
        const rowNumber = index + 2;

        try {
            if (!record.gameDate || !record.gameDate.trim()) {
                throw new Error("Game date is required.");
            }

            if (!record.opponent || !record.opponent.trim()) {
                throw new Error("Opponent is required.");
            }

            const stats = {};
            const statFields = requiredHeaders.slice(2);

            statFields.forEach(field => {
                const value = record[field];

                if (value === undefined || value.trim() === "") {
                    throw new Error(`${field} is required.`);
                }

                const number = Number(value);

                if (!Number.isInteger(number) || number < 0) {
                    throw new Error(
                        `${field} must be a nonnegative whole number.`
                    );
                }

                stats[field] = number;
            });

            gameService.saveGame(
                userId,
                {
                    gameDate: record.gameDate,
                    opponent: record.opponent
                },
                stats
            );

            results.imported++;

        } catch (error) {
            results.failed++;

            results.errors.push({
                row: rowNumber,
                message: error.message
            });
        }
    });

    return results;
}


module.exports = {
    exportGames,
    importGames
};
