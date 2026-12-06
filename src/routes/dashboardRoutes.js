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

    const totals = statsService.calculateSeasonStats(games);

    res.render("dashboard", {
        games,
        totals,
        filters
    });
});

module.exports = router;