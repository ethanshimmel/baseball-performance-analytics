const db = require("../database/database");

function createGame(userId, game, stats) {
    const saveGame = db.transaction(() => {
        const gameResult = db.prepare(`
            INSERT INTO Games (user_id, game_date, opponent)
            VALUES (?, ?, ?)
        `).run(userId, game.gameDate, game.opponent);

        db.prepare(`
            INSERT INTO BattingStats (
                game_id, at_bats, hits, doubles, triples,
                home_runs, walks, hit_by_pitch,
                sacrifice_flies, strikeouts, stolen_bases
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
            gameResult.lastInsertRowid,
            stats.atBats,
            stats.hits,
            stats.doubles,
            stats.triples,
            stats.homeRuns,
            stats.walks,
            stats.hitByPitch,
            stats.sacrificeFlies,
            stats.strikeouts,
            stats.stolenBases
        );

        return gameResult.lastInsertRowid;
    });

    return saveGame();
}


function getGamesByUser(userId) {
    return db.prepare(`
        SELECT
            Games.id AS gameId,
            Games.user_id AS userId,
            Games.game_date AS gameDate,
            Games.opponent AS opponent,

            BattingStats.at_bats AS atBats,
            BattingStats.hits AS hits,
            BattingStats.doubles AS doubles,
            BattingStats.triples AS triples,
            BattingStats.home_runs AS homeRuns,
            BattingStats.walks AS walks,
            BattingStats.hit_by_pitch AS hitByPitch,
            BattingStats.sacrifice_flies AS sacrificeFlies,
            BattingStats.strikeouts AS strikeouts,
            BattingStats.stolen_bases AS stolenBases

        FROM Games
        JOIN BattingStats
            ON Games.id = BattingStats.game_id

        WHERE Games.user_id = ?
        ORDER BY Games.game_date DESC
    `).all(userId);
}

function getGameByIdForUser(gameId, userId) {
    return db.prepare(`
        SELECT
            Games.id,
            Games.game_date AS gameDate,
            Games.opponent,
            BattingStats.at_bats AS atBats,
            BattingStats.hits AS hits,
            BattingStats.doubles AS doubles,
            BattingStats.triples AS triples,
            BattingStats.home_runs AS homeRuns,
            BattingStats.walks AS walks,
            BattingStats.hit_by_pitch AS hitByPitch,
            BattingStats.sacrifice_flies AS sacrificeFlies,
            BattingStats.strikeouts AS strikeouts,
            BattingStats.stolen_bases AS stolenBases
        FROM Games
        JOIN BattingStats
            ON Games.id = BattingStats.game_id
        WHERE Games.id = ?
        AND Games.user_id = ?
    `).get(gameId, userId);
}

function getFilteredGames(userId, filters) {
    let sql = `
        SELECT
            Games.id,
            Games.game_date AS gameDate,
            Games.opponent,
            BattingStats.at_bats AS atBats,
            BattingStats.hits AS hits,
            BattingStats.doubles AS doubles,
            BattingStats.triples AS triples,
            BattingStats.home_runs AS homeRuns,
            BattingStats.walks AS walks,
            BattingStats.hit_by_pitch AS hitByPitch,
            BattingStats.sacrifice_flies AS sacrificeFlies,
            BattingStats.strikeouts AS strikeouts,
            BattingStats.stolen_bases AS stolenBases
        FROM Games
        JOIN BattingStats
            ON Games.id = BattingStats.game_id
        WHERE Games.user_id = ?
    `;

    const params = [userId];

    if (filters.startDate) {
        sql += " AND Games.game_date >= ?";
        params.push(filters.startDate);
    }

    if (filters.endDate) {
        sql += " AND Games.game_date <= ?";
        params.push(filters.endDate);
    }

    if (filters.opponent) {
        sql += " AND Games.opponent LIKE ?";
        params.push(`%${filters.opponent}%`);
    }

    sql += " ORDER BY Games.game_date DESC";

    return db.prepare(sql).all(...params);
}

function updateGame(gameId, userId, game, stats) {
    const update = db.transaction(() => {
        const result = db.prepare(`
            UPDATE Games
            SET game_date = ?, opponent = ?
            WHERE id = ? AND user_id = ?
        `).run(
            game.gameDate,
            game.opponent,
            gameId,
            userId
        );

        if (result.changes === 0) {
            return false;
        }

        db.prepare(`
            UPDATE BattingStats
            SET at_bats = ?,
                hits = ?,
                doubles = ?,
                triples = ?,
                home_runs = ?,
                walks = ?,
                hit_by_pitch = ?,
                sacrifice_flies = ?,
                strikeouts = ?,
                stolen_bases = ?
            WHERE game_id = ?
        `).run(
            stats.atBats,
            stats.hits,
            stats.doubles,
            stats.triples,
            stats.homeRuns,
            stats.walks,
            stats.hitByPitch,
            stats.sacrificeFlies,
            stats.strikeouts,
            stats.stolenBases,
            gameId
        );

        return true;
    });

    return update();
}

function deleteGame(gameId, userId) {
    return db.prepare(`
        DELETE FROM Games
        WHERE id = ? AND user_id = ?
    `).run(gameId, userId).changes > 0;
}

module.exports = {
    createGame,
    getGamesByUser,
    getGameByIdForUser,
    updateGame,
    deleteGame,
    getFilteredGames
};