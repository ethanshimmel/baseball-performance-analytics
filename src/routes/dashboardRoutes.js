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
            return game.at_bats === 0
                ? 0
                : game.hits / game.at_bats;
        }).reverse(),

        ops: games.map(game => {
            const atBats = game.at_bats;
            const hits = game.hits;
            const walks = game.walks;
            const hbp = game.hit_by_pitch;
            const sacrificeFlies = game.sacrifice_flies;

            const singles =
                hits - game.doubles - game.triples - game.home_runs;

            const totalBases =
                singles +
                (game.doubles * 2) +
                (game.triples * 3) +
                (game.home_runs * 4);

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