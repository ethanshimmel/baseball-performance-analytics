const express = require("express");
const router = express.Router();
const requireAuth = require("../middleware/authMiddleware");
const gameRepository = require("../repositories/gameRepository");
const statsService = require("../services/statsService");

router.get("/dashboard", requireAuth, (req, res) => {
    const filters = {
        startDate: req.query.startDate || "",
        endDate: req.query.endDate || "",
        opponent: req.query.opponent || ""
    };

    const games = gameRepository.getFilteredGames(
        req.session.userId,
        filters
    );

    const chartData = {
        labels: games.map(game =>
            `${game.game_date} - ${game.opponent}`
        ).reverse(),

        battingAverage: games.map(game => {
            return game.atBats === 0
                ? 0
                : game.hits / game.atBats;
        }).reverse(),

        ops: games.map(game => {
            const atBats = game.atBats;
            const hits = game.hits;
            const walks = game.walks;
            const hbp = game.hitByPitch;
            const sacrificeFlies = game.sacrificeFlies;

            const singles =
                hits - game.doubles - game.triples - game.homeRuns;

            const totalBases =
                singles +
                (game.doubles * 2) +
                (game.triples * 3) +
                (game.homeRuns * 4);

            const obpDenominator =
                atBats + walks + hbp + sacrificeFlies;

            const obp = obpDenominator === 0
                ? 0
                : (hits + walks + hbp) / obpDenominator;

            const slg = atBats === 0
                ? 0
                : totalBases / atBats;

            return obp + slg;
        }).reverse()
    };

    const totals = statsService.calculateSeasonStats(games);

    res.render("dashboard", {
        games,
        totals,
        filters,
        chartData
    });
});

module.exports = router;