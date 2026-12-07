const gameRepository = require("../repositories/gameRepository");

const statFields = [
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

function validateStats(stats) {
    for (const field of statFields) {
        if (!Number.isInteger(stats[field]) || stats[field] < 0) {
            throw new Error("Statistics must be nonnegative whole numbers.");
        }
    }

    if (stats.hits > stats.atBats) {
        throw new Error("Hits cannot exceed at-bats.");
    }

    if (stats.doubles + stats.triples + stats.homeRuns > stats.hits) {
        throw new Error("Extra-base hits cannot exceed total hits.");
    }

    if (stats.strikeouts > stats.atBats) {
        throw new Error("Strikeouts cannot exceed at-bats.");
    }
}


function saveGame(userId, game, stats) {
    // Accept the different date names that may come from CSV files.
    const gameDate = game.gameDate || game.date || game.game_date;

    if (!gameDate || !game.opponent || !game.opponent.trim()) {
        throw new Error("Enter a game date and opponent.");
    }

    validateStats(stats);

    return gameRepository.createGame(
        userId,
        {
            ...game,
            gameDate: gameDate,
            opponent: game.opponent.trim()
        },
        stats
    );
}


function updateGame(userId, gameId, data) {
    const game = {
        gameDate: data.gameDate,
        opponent: data.opponent
    };

    const stats = {
        atBats: Number(data.atBats),
        hits: Number(data.hits),
        doubles: Number(data.doubles),
        triples: Number(data.triples),
        homeRuns: Number(data.homeRuns),
        walks: Number(data.walks),
        hitByPitch: Number(data.hitByPitch),
        sacrificeFlies: Number(data.sacrificeFlies),
        strikeouts: Number(data.strikeouts),
        stolenBases: Number(data.stolenBases)
    };

    if (!game.gameDate || !game.opponent.trim()) {
        throw new Error("Date and opponent are required.");
    }

    console.log("Stats received when editing:", stats);
    validateStats(stats);

    return gameRepository.updateGame(
        gameId,
        userId,
        game,
        stats
    );
}

function deleteGame(userId, gameId) {
    return gameRepository.deleteGame(gameId, userId);
}

module.exports = {
    saveGame,
    validateStats,
    updateGame,
    deleteGame
};